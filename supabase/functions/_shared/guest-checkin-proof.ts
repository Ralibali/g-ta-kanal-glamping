const encoder = new TextEncoder();
const UUID = /^[a-f0-9]{8}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{4}-[a-f0-9]{12}$/i;
export function parseProof(value: string) {
  const parts = value.split(".");
  if (parts.length !== 3 || !UUID.test(parts[0]) || !/^\d{13}$/.test(parts[1]) || !/^[a-f0-9]{64}$/.test(parts[2])) return null;
  return { id: parts[0], expires: Number(parts[1]), signature: parts[2] };
}
async function proofKey(binding: string) {
  return crypto.subtle.importKey("raw", encoder.encode(binding), { name: "HMAC", hash: "SHA-256" }, false, ["sign","verify"]);
}
const payload = (id: string, expires: number) => encoder.encode(`bergs-guest-checkin/v1/${id}/${expires}`);
export async function makeProof(id: string, binding: string, now = Date.now()) {
  const expires = now + 20 * 60_000;
  const signature = await crypto.subtle.sign("HMAC", await proofKey(binding), payload(id, expires));
  return `${id}.${expires}.${Array.from(new Uint8Array(signature), b => b.toString(16).padStart(2, "0")).join("")}`;
}
export async function verifyProof(value: string, binding: string, now = Date.now()) {
  const proof = parseProof(value);
  if (!proof || proof.expires <= now || proof.expires > now + 20 * 60_000) return false;
  const signature = Uint8Array.from(proof.signature.match(/../g)!, s => Number.parseInt(s, 16));
  return crypto.subtle.verify("HMAC", await proofKey(binding), signature, payload(proof.id, proof.expires));
}
