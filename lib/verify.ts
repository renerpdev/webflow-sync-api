export function verifyWebhookSecret(secret: string | null): boolean {
  const expected = process.env.WEBHOOK_SECRET;
  if (!expected || !secret) return false;

  // Constant-time comparison to prevent timing attacks
  if (secret.length !== expected.length) return false;

  let mismatch = 0;
  for (let i = 0; i < expected.length; i++) {
    mismatch |= secret.charCodeAt(i) ^ expected.charCodeAt(i);
  }
  return mismatch === 0;
}
