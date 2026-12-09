/**
 * Enterprise Single-Line AES-256-GCM Encryption for Web Browsers (Web Crypto API)
 * Fully interoperable with ServiceHub Backend Node.js crypto module.
 * Formats encrypted payload as: `ivHex:tagHex:cipherHex`
 */

const SECRET_KEY_STRING = 'servicehub-enterprise-aes-key-2026';

function bufferToHex(bytes: Uint8Array): string {
  let hex = '';
  for (let i = 0; i < bytes.length; i++) {
    hex += bytes[i].toString(16).padStart(2, '0');
  }
  return hex;
}

function hexToBuffer(hex: string): Uint8Array {
  const bytes = new Uint8Array(hex.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hex.substr(i * 2, 2), 16);
  }
  return bytes;
}

let cachedCryptoKey: CryptoKey | null = null;

async function getAESKey(): Promise<CryptoKey> {
  if (cachedCryptoKey) return cachedCryptoKey;
  const enc = new TextEncoder();
  const rawHash = await window.crypto.subtle.digest(
    'SHA-256',
    enc.encode(SECRET_KEY_STRING)
  );
  cachedCryptoKey = await window.crypto.subtle.importKey(
    'raw',
    rawHash,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );
  return cachedCryptoKey;
}

/**
 * Encrypts a plaintext string (e.g. JSON object string) using AES-256-GCM.
 * DevTools Network tab will show only the single-line encrypted ciphertext.
 */
export async function encryptAES(plainText: string): Promise<string> {
  try {
    const key = await getAESKey();
    const iv = window.crypto.getRandomValues(new Uint8Array(12));
    const enc = new TextEncoder();

    const encryptedBuffer = await window.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv, tagLength: 128 },
      key,
      enc.encode(plainText)
    );

    const encryptedArray = new Uint8Array(encryptedBuffer);
    // In Web Crypto API AES-GCM, the last 16 bytes is the authentication tag
    const tagBytes = encryptedArray.slice(-16);
    const cipherBytes = encryptedArray.slice(0, -16);

    const ivHex = bufferToHex(iv);
    const tagHex = bufferToHex(tagBytes);
    const cipherHex = bufferToHex(cipherBytes);

    return `${ivHex}:${tagHex}:${cipherHex}`;
  } catch (err) {
    console.error('Failed to encrypt payload:', err);
    throw err;
  }
}

/**
 * Decrypts a single-line encrypted payload `ivHex:tagHex:cipherHex`
 */
export async function decryptAES(cipherPayload: string): Promise<string> {
  try {
    const parts = cipherPayload.split(':');
    if (parts.length !== 3) {
      throw new Error('Invalid encrypted AES format');
    }
    const [ivHex, tagHex, cipherHex] = parts;
    const iv = hexToBuffer(ivHex);
    const tag = hexToBuffer(tagHex);
    const cipher = hexToBuffer(cipherHex);

    // Combine cipher + tag for Web Crypto decrypt
    const combined = new Uint8Array(cipher.length + tag.length);
    combined.set(cipher, 0);
    combined.set(tag, cipher.length);

    const key = await getAESKey();
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: iv as unknown as BufferSource, tagLength: 128 },
      key,
      combined as unknown as BufferSource
    );

    const dec = new TextDecoder();
    return dec.decode(decryptedBuffer);
  } catch (err) {
    console.error('Failed to decrypt payload:', err);
    throw err;
  }
}
