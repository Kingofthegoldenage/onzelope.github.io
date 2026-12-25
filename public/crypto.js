// Encrypts and decrypts text in the browser using AES-GCM.

export async function encryptText(text) {
  const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt', 'decrypt']);
  const iv = crypto.getRandomValues(new Uint8Array(12)); // random starting value, not a secret
  const data = new TextEncoder().encode(text);
  const encrypted = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, data);
  const rawKey = await crypto.subtle.exportKey('raw', key);

  return {
    key: toText(rawKey), // goes in the link, never to the server
    iv: toText(iv),
    encrypted: toText(encrypted),
  };
}

export async function decryptText(encrypted, iv, keyText) {
  const key = await crypto.subtle.importKey('raw', toBytes(keyText), 'AES-GCM', false, ['decrypt']);
  const data = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: toBytes(iv) }, key, toBytes(encrypted));
  return new TextDecoder().decode(data);
}

// Turn bytes into hex text and back, so they can go in links and JSON.

function toText(buffer) {
  const bytes = Array.from(new Uint8Array(buffer));
  return bytes.map((byte) => byte.toString(16).padStart(2, '0')).join('');
}

function toBytes(hex) {
  const pairs = hex.match(/../g);
  return new Uint8Array(pairs.map((pair) => parseInt(pair, 16)));
}
