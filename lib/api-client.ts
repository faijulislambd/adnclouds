/** Browser fetch of our own API routes; throws with the server's `error` text. */
export async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { signal, headers: { accept: "application/json" } });
  } catch (err) {
    if ((err as Error)?.name === "AbortError") throw err;
    throw new Error("Could not reach the server. Check your connection and try again.");
  }
  let body: { error?: string } | undefined;
  try {
    body = (await res.json()) as { error?: string };
  } catch (err) {
    if ((err as Error)?.name === "AbortError") throw err;
  }
  if (!res.ok) throw new Error(body?.error || `Request failed (HTTP ${res.status})`);
  if (!body || typeof body !== "object") throw new Error("Unexpected response from the server. Please try again.");
  return body as T;
}
