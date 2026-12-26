const { withAndroidManifest, withDangerousMod } = require("expo/config-plugins");
const fs = require("node:fs/promises");
const path = require("node:path");

module.exports = function withPreviewApi(config) {
  if (process.env.EAS_BUILD_PROFILE !== "preview") return config;
  const hosts = [process.env.EXPO_PUBLIC_API_URL, process.env.EXPO_PUBLIC_API_VPN_URL]
    .filter(Boolean)
    .map((url) => new URL(url))
    .filter((url) => url.protocol === "http:")
    .map((url) => url.hostname);
  if (!hosts.length) return config;

  withAndroidManifest(config, (mod) => {
    mod.modResults.manifest.application[0].$["android:networkSecurityConfig"] =
      "@xml/taskflow_network";
    return mod;
  });

  return withDangerousMod(config, ["android", async (mod) => {
    const dir = path.join(mod.modRequest.platformProjectRoot, "app/src/main/res/xml");
    await fs.mkdir(dir, { recursive: true });
    await fs.writeFile(path.join(dir, "taskflow_network.xml"), `<network-security-config>
  <base-config cleartextTrafficPermitted="false"/>
  <domain-config cleartextTrafficPermitted="true">
    ${hosts.map(host => `<domain includeSubdomains="false">${host}</domain>`).join("\n    ")}
  </domain-config>
</network-security-config>
`);
    return mod;
  }]);
};
