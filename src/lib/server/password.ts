import "server-only";
import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const keyLength = 64;
const options = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

function deriveKey(password: string, salt: Buffer) {
  return new Promise<Buffer>((resolve, reject) => {
    scrypt(password, salt, keyLength, options, (error, key) => {
      if (error) reject(error);
      else resolve(key);
    });
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16);
  const hash = await deriveKey(password, salt);
  return ["scrypt-v1", salt.toString("hex"), hash.toString("hex")].join(":");
}

export async function verifyPassword(password: string, storedHash?: string) {
  const [version, saltHex, hashHex] = storedHash?.split(":") ?? [];
  const valid = version === "scrypt-v1" && /^[a-f0-9]{32}$/.test(saltHex) && /^[a-f0-9]{128}$/.test(hashHex);
  // Unknown users incur the same password-derivation work as existing users.
  const salt = valid ? Buffer.from(saltHex, "hex") : Buffer.alloc(16);
  const expected = valid ? Buffer.from(hashHex, "hex") : Buffer.alloc(keyLength);
  const actual = await deriveKey(password, salt);
  return timingSafeEqual(actual, expected) && valid;
}
