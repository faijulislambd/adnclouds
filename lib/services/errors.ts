/** Bad input from the browser → HTTP 400. */
export class ValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ValidationError";
  }
}

/** "WHMCS: Authentication Failed" → "Authentication Failed". */
export function reason(err: unknown): string {
  const message = err instanceof Error ? err.message : String(err);
  return message.replace(/^(WHMCS|Reseller):\s*/, "");
}
