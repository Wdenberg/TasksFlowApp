import axios, { CanceledError, type AxiosRequestConfig } from "axios";
import type { LoginRequest, RegisterRequest, TokenResponse } from "../types/auth";

const authPath = "/api/v1/auth/";

interface CsrfToken {
  token: string;
  headerName: string;
}

interface SessionRequest extends AxiosRequestConfig {
  sessionVersion?: number;
  tokenVersion?: number;
  retried?: boolean;
}

// Unhandled API exceptions reach Spring's /error route, which answers 401 even with
// valid credentials. Treat them as server failures so writes are not replayed.
function exposeServerFailure(error: unknown): never {
  if (axios.isAxiosError(error) && error.response?.status === 401 && error.response.data?.instance === "/error") {
    error.response.status = 500;
    error.status = 500;
  }
  throw error;
}

export function createApiClient(primary: string, alternate: string | undefined, onExpired: () => Promise<void>) {
  const defaults = { baseURL: primary, timeout: 15_000, withCredentials: true, withXSRFToken: false };
  const transport = axios.create(defaults);
  const api = axios.create(defaults);
  transport.interceptors.response.use(undefined, exposeServerFailure);
  api.interceptors.response.use(undefined, exposeServerFailure);
  let tokens: TokenResponse | undefined;
  let version = 0;
  let tokenVersion = 0;
  let operations = Promise.resolve();
  let pendingRefresh: Promise<void> | undefined;
  const csrfReads = new Map<string, Promise<CsrfToken>>();

  function csrf(route: string, timeout = 15_000) {
    let read = csrfReads.get(route);
    if (!read) {
      read = transport.get<CsrfToken>(authPath + "csrf", { baseURL: route, timeout })
        .then(response => response.data).finally(() => csrfReads.delete(route));
      csrfReads.set(route, read);
    }
    return read;
  }

  async function writeConfig(route: string, allowFallback = false) {
    const fallback = allowFallback && alternate && alternate !== route ? alternate : undefined;
    let token;
    try {
      token = await csrf(route, fallback ? 3000 : 15_000);
    } catch (error) {
      if (!fallback || !axios.isAxiosError(error) || error.response || axios.isCancel(error)) throw error;
      route = fallback;
      token = await csrf(route);
    }
    return { baseURL: route, headers: { [token.headerName]: token.token } };
  }

  function serialize<T>(operation: () => Promise<T>): Promise<T> {
    const result = operations.then(() => {
      const locks = globalThis.navigator?.locks;
      return locks ? locks.request("taskflow.auth:" + primary, operation) : operation();
    });
    operations = result.then(() => {}, () => {});
    return result;
  }

  function checkVersion(expected: number) {
    if (version !== expected) throw new CanceledError("Session changed");
  }

  function reset() {
    version++;
    tokens = undefined;
    pendingRefresh = undefined;
  }

  function accept(next: TokenResponse) {
    if (!next?.accessToken || !next.sessionId || next.tokenType?.toLowerCase() !== "bearer") {
      throw new Error("Invalid login or refresh response");
    }
    tokens = next;
    tokenVersion++;
  }

  function refresh(expected: number, route: string) {
    checkVersion(expected);
    if (pendingRefresh) return pendingRefresh;
    const operation = serialize(async () => {
      checkVersion(expected);
      try {
        const config = await writeConfig(route);
        checkVersion(expected);
        const { data } = await transport.post<TokenResponse>(authPath + "refresh", null, config);
        checkVersion(expected);
        if (tokens && data.sessionId !== tokens.sessionId) {
          reset();
          await onExpired();
          throw new CanceledError("Session changed");
        }
        accept(data);
      } catch (error) {
        if (version === expected && axios.isAxiosError(error) && error.response?.status === 401) {
          reset();
          await onExpired();
        }
        throw error;
      }
    }).finally(() => {
      if (pendingRefresh === operation) pendingRefresh = undefined;
    });
    pendingRefresh = operation;
    return operation;
  }

  api.interceptors.request.use(async config => {
    const request: SessionRequest = config;
    request.sessionVersion ??= version;
    checkVersion(request.sessionVersion);
    if (!tokens) throw new CanceledError("No active session");
    if (pendingRefresh) await pendingRefresh;
    checkVersion(request.sessionVersion);
    if (["post", "put", "patch", "delete"].includes(config.method ?? "")) {
      const { headers } = await writeConfig(config.baseURL ?? primary);
      config.headers.set(headers);
    }
    checkVersion(request.sessionVersion);
    request.tokenVersion = tokenVersion;
    config.headers.set("Authorization", "Bearer " + tokens.accessToken);
    return config;
  });

  api.interceptors.response.use(response => {
    checkVersion((response.config as SessionRequest).sessionVersion!);
    return response;
  }, async (error: unknown) => {
    if (!axios.isAxiosError(error)) throw error;
    const request = error.config as SessionRequest | undefined;
    if (error.response?.status !== 401 || request?.sessionVersion === undefined || request.retried) throw error;
    checkVersion(request.sessionVersion);
    if (request.tokenVersion === tokenVersion) {
      await refresh(request.sessionVersion, request.baseURL ?? primary);
    }
    checkVersion(request.sessionVersion);
    return api.request({ ...request, retried: true } as SessionRequest);
  });

  return {
    api,
    getSessionId: () => tokens?.sessionId,
    register: async (data: RegisterRequest) => {
      await transport.post(authPath + "register", data, await writeConfig(primary, true));
    },
    login(data: LoginRequest, device: string) {
      reset();
      const expected = version;
      return serialize(async () => {
        const config = await writeConfig(primary, true);
        checkVersion(expected);
        const response = await transport.post<TokenResponse>(authPath + "login", data, {
          ...config, headers: { ...config.headers, "X-Device-Name": device },
        });
        checkVersion(expected);
        accept(response.data);
        api.defaults.baseURL = config.baseURL;
        return config.baseURL;
      });
    },
    restore(route: string) {
      api.defaults.baseURL = route;
      return refresh(version, route);
    },
    logout() {
      const token = tokens?.accessToken;
      const route = api.defaults.baseURL ?? primary;
      reset();
      return serialize(async () => {
        const config = await writeConfig(route);
        await transport.post(authPath + "logout", null, {
          ...config, headers: { ...config.headers, ...(token && { Authorization: "Bearer " + token }) },
        });
      });
    },
    reset,
  };
}
