export const writingDuration = 780;

// Start the request immediately and let the pencil finish before changing screens.
export async function withWriting<T>(request: Promise<T>): Promise<T> {
  const [result] = await Promise.all([
    request,
    new Promise<void>((resolve) => setTimeout(resolve, writingDuration + 100)),
  ]);
  return result;
}
