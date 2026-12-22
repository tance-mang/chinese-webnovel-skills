const encoder = new TextEncoder();
const decoder = new TextDecoder("utf-8", { fatal: true });
const rounds = 600000;
export const encode = (value) => {
  const bytes = new Uint8Array(value);
  let text = "";
  for (let i = 0; i < bytes.length; i += 8192)
    text += String.fromCharCode(...bytes.subarray(i, i + 8192));
  return btoa(text);
};
export const decode = (value) =>
  Uint8Array.from(atob(value), (c) => c.charCodeAt(0));
const random = (n) => crypto.getRandomValues(new Uint8Array(n));
async function passwordKey(password, salt) {
  const material = await crypto.subtle.importKey(
    "raw",
    encoder.encode(password),
    "PBKDF2",
    false,
    ["deriveKey"],
  );
  return crypto.subtle.deriveKey(
    { name: "PBKDF2", salt, iterations: rounds, hash: "SHA-256" },
    material,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
}
async function seal(key, value, scope) {
  const iv = random(12);
  const ciphertext = await crypto.subtle.encrypt(
    { name: "AES-GCM", iv, additionalData: encoder.encode(scope) },
    key,
    encoder.encode(JSON.stringify(value)),
  );
  return { iv: encode(iv), ciphertext: encode(ciphertext) };
}
async function open(key, record, scope) {
  const bytes = await crypto.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: decode(record.iv),
      additionalData: encoder.encode(scope),
    },
    key,
    decode(record.ciphertext),
  );
  return JSON.parse(decoder.decode(bytes));
}
export function validateEnvelope(v) {
  if (
    !v ||
    v.version !== 1 ||
    v.rounds !== rounds ||
    typeof v.id !== "string" ||
    v.id.length > 100 ||
    decode(v.salt).length !== 16 ||
    !v.wrapped ||
    !v.recovery ||
    !v.data
  )
    throw Error("Invalid backup");
  for (const part of [v.wrapped, v.recovery, v.data])
    if (decode(part.iv).length !== 12 || decode(part.ciphertext).length < 16)
      throw Error("Invalid backup");
  return v;
}
export async function createVault(password, state) {
  if (password.length < 12) throw Error("Use at least 12 characters");
  const id = crypto.randomUUID(),
    salt = random(16),
    raw = random(32),
    recovery = random(32);
  const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
  const recoveryKey = await crypto.subtle.importKey(
    "raw",
    recovery,
    "AES-GCM",
    false,
    ["encrypt", "decrypt"],
  );
  const envelope = {
    version: 1,
    id,
    rounds,
    salt: encode(salt),
    wrapped: await seal(
      await passwordKey(password, salt),
      encode(raw),
      `${id}:key`,
    ),
    recovery: await seal(recoveryKey, encode(raw), `${id}:key`),
    data: await seal(key, state, `${id}:data`),
  };
  return { envelope, key, recoveryCode: encode(recovery) };
}
export async function unlockVault(envelope, password, recovery = false) {
  validateEnvelope(envelope);
  const wrapping = recovery
    ? await crypto.subtle.importKey("raw", decode(password), "AES-GCM", false, [
        "encrypt",
        "decrypt",
      ])
    : await passwordKey(password, decode(envelope.salt));
  const raw = decode(
    await open(
      wrapping,
      recovery ? envelope.recovery : envelope.wrapped,
      `${envelope.id}:key`,
    ),
  );
  const key = await crypto.subtle.importKey("raw", raw, "AES-GCM", false, [
    "encrypt",
    "decrypt",
  ]);
  return { key, state: await open(key, envelope.data, `${envelope.id}:data`) };
}
export async function encryptState(envelope, key, state) {
  return { ...envelope, data: await seal(key, state, `${envelope.id}:data`) };
}
// Passwordless local storage: the browser stores an unexportable device key.
// This protects the stored ciphertext, not access by someone using this profile.
export async function createDeviceVault(state) {
  const id = crypto.randomUUID();
  const key = await crypto.subtle.generateKey(
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"],
  );
  const envelope = {
    version: 2,
    id,
    deviceKey: key,
    data: await seal(key, state, `${id}:data`),
  };
  return { envelope, key };
}
export async function openDeviceVault(envelope) {
  const key = envelope?.deviceKey;
  if (
    envelope?.version !== 2 ||
    typeof envelope.id !== "string" ||
    !key ||
    key.type !== "secret" ||
    key.extractable ||
    key.algorithm?.name !== "AES-GCM" ||
    key.algorithm.length !== 256
  )
    throw Error("Invalid local workspace");
  return { key, state: await open(key, envelope.data, `${envelope.id}:data`) };
}
export function database() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("webnovel-private-vault", 1);
    request.onupgradeneeded = () => request.result.createObjectStore("vault");
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}
export async function storage(mode, value, recordKey = "main") {
  const db = await database();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(
      "vault",
      mode === "get" ? "readonly" : "readwrite",
    );
    const req =
      mode === "get"
        ? tx.objectStore("vault").get(recordKey)
        : tx.objectStore("vault").put(value, recordKey);
    tx.oncomplete = () => {
      db.close();
      resolve(req.result);
    };
    tx.onerror = () => {
      db.close();
      reject(tx.error);
    };
    tx.onabort = () => {
      db.close();
      reject(tx.error || Error("Storage transaction aborted"));
    };
  });
}
