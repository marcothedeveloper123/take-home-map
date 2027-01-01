/** More than the longest letter needs. */
const MOST = 50_000;

/** The JSON a request carries, or undefined when it is too long or isn't JSON. It stops reading as soon as it is too long. */
export async function readBody(request: Request): Promise<unknown> {
  if (!request.body || !/^application\/json\b/i.test(request.headers.get("Content-Type") ?? "")) return undefined;
  const reader = request.body.getReader();
  const decoder = new TextDecoder();
  let text = "";
  for (let size = 0; ;) {
    const { done, value } = await reader.read();
    if (done) break;
    size += value.byteLength;
    if (size > MOST) {
      await reader.cancel();
      return undefined;
    }
    text += decoder.decode(value, { stream: true });
  }
  try {
    return JSON.parse(text + decoder.decode());
  } catch {
    return undefined;
  }
}
