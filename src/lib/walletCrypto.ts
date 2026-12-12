import { getAddress, HDNodeWallet, Wallet } from 'ethers';
import { WalletKeystoreRecord } from '../data/chverseData';
import { openExternalUrl } from './capacitorBridge';

const KEYSTORE_STORAGE_KEY = 'chverse_encrypted_keystore_v2';
const BACKUP_PENDING_STORAGE_KEY = 'chverse_backup_pending_v1';

export interface GeneratedInAppWallet {
  address: string;
  mnemonic: string;
  wallet: HDNodeWallet;
}

function bytesToBase64(bytes: Uint8Array): string {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBytes(b64: string): Uint8Array {
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

function toArrayBuffer(bytes: Uint8Array): ArrayBuffer {
  return bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer;
}

async function deriveAesKeyFromPin(pin: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    enc.encode(pin),
    'PBKDF2',
    false,
    ['deriveKey'],
  );
  return window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: toArrayBuffer(salt),
      iterations: 150_000,
      hash: 'SHA-256',
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt'],
  );
}

/**
 * Generates a brand-new 12-word BIP-39 non-custodial EVM wallet 100% client-side.
 * Neither mnemonic nor private key ever leaves the client runtime.
 */
export function generateInAppWallet(): GeneratedInAppWallet {
  const wallet = Wallet.createRandom();
  const mnemonic = wallet.mnemonic?.phrase;
  if (!mnemonic) {
    throw new Error('Gagal membuat seed phrase 12 kata.');
  }
  return {
    address: getAddress(wallet.address),
    mnemonic,
    wallet,
  };
}

/**
 * Restores an existing 12-word or 24-word BIP-39 wallet strictly client-side.
 * Normalizes whitespace and casing before deriving keypair via ethers.Wallet.fromPhrase.
 */
export function importWalletFromPhrase(rawPhrase: string): GeneratedInAppWallet {
  const normalized = rawPhrase
    .trim()
    .toLowerCase()
    .replace(/\s+/g, ' ');
  const words = normalized ? normalized.split(' ') : [];
  if (words.length !== 12 && words.length !== 24) {
    throw new Error('Recovery phrase harus terdiri dari tepat 12 atau 24 kata BIP-39.');
  }
  try {
    const wallet = Wallet.fromPhrase(normalized);
    return {
      address: getAddress(wallet.address),
      mnemonic: normalized,
      wallet,
    };
  } catch {
    throw new Error('Seed phrase tidak valid. Periksa ejaan atau urutan 12/24 kata BIP-39.');
  }
}

export function markWalletBackupPending(walletAddress: string, pending: boolean): void {
  try {
    const raw = localStorage.getItem(BACKUP_PENDING_STORAGE_KEY);
    const map: Record<string, boolean> = raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    const key = walletAddress.trim().toLowerCase();
    if (pending) {
      map[key] = true;
    } else {
      delete map[key];
    }
    localStorage.setItem(BACKUP_PENDING_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage error
  }
}

export function isWalletBackupPending(walletAddress: string): boolean {
  try {
    const raw = localStorage.getItem(BACKUP_PENDING_STORAGE_KEY);
    if (!raw) return false;
    const map = JSON.parse(raw) as Record<string, boolean>;
    return Boolean(map[walletAddress.trim().toLowerCase()]);
  } catch {
    return false;
  }
}

/**
 * Encrypts the mnemonic payload locally using WebCrypto PBKDF2 + AES-GCM-256 with the user's 6-digit PIN.
 */
export async function encryptAndSaveKeystore(
  walletAddress: string,
  mnemonic: string,
  pin: string,
): Promise<WalletKeystoreRecord> {
  if (!/^\d{6}$/.test(pin)) {
    throw new Error('PIN keamanan wajib 6 digit angka.');
  }
  const salt = window.crypto.getRandomValues(new Uint8Array(16));
  const iv = window.crypto.getRandomValues(new Uint8Array(12));
  const aesKey = await deriveAesKeyFromPin(pin, salt);
  const enc = new TextEncoder();
  const plaintext = enc.encode(JSON.stringify({ mnemonic, walletAddress }));
  const cipherBuffer = await window.crypto.subtle.encrypt(
    { name: 'AES-GCM', iv: toArrayBuffer(iv) },
    aesKey,
    plaintext,
  );

  const record: WalletKeystoreRecord = {
    version: 2,
    walletAddress: getAddress(walletAddress),
    saltBase64: bytesToBase64(salt),
    ivBase64: bytesToBase64(iv),
    ciphertextBase64: bytesToBase64(new Uint8Array(cipherBuffer)),
    createdAtUtc: new Date().toISOString(),
  };

  localStorage.setItem(KEYSTORE_STORAGE_KEY, JSON.stringify(record));
  return record;
}

export function loadSavedKeystore(): WalletKeystoreRecord | null {
  try {
    const raw = localStorage.getItem(KEYSTORE_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<WalletKeystoreRecord>;
    if (
      parsed.version === 2 &&
      typeof parsed.walletAddress === 'string' &&
      typeof parsed.ciphertextBase64 === 'string' &&
      typeof parsed.ivBase64 === 'string' &&
      typeof parsed.saltBase64 === 'string'
    ) {
      return parsed as WalletKeystoreRecord;
    }
    return null;
  } catch {
    return null;
  }
}

export function clearSavedKeystore(): void {
  localStorage.removeItem(KEYSTORE_STORAGE_KEY);
}

/**
 * Decrypts saved non-custodial keystore in memory using the user's 6-digit PIN.
 */
export async function unlockSavedKeystore(
  keystore: WalletKeystoreRecord,
  pin: string,
): Promise<{ address: string; mnemonic: string; signMessage: (msg: string) => Promise<string> }> {
  const salt = base64ToBytes(keystore.saltBase64);
  const iv = base64ToBytes(keystore.ivBase64);
  const ciphertext = base64ToBytes(keystore.ciphertextBase64);

  const aesKey = await deriveAesKeyFromPin(pin, salt);
  let plainBuffer: ArrayBuffer;
  try {
    plainBuffer = await window.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv: toArrayBuffer(iv) },
      aesKey,
      toArrayBuffer(ciphertext),
    );
  } catch {
    throw new Error('PIN salah atau keystore lokal gagal didekripsi.');
  }

  const decoded = JSON.parse(new TextDecoder().decode(plainBuffer)) as {
    mnemonic: string;
    walletAddress: string;
  };
  const wallet = Wallet.fromPhrase(decoded.mnemonic);
  return {
    address: getAddress(wallet.address),
    mnemonic: decoded.mnemonic,
    signMessage: (msg: string) => wallet.signMessage(msg),
  };
}

export interface Eip1193Provider {
  request: (args: { method: string; params?: unknown[] }) => Promise<unknown>;
  isMetaMask?: boolean;
  isOkxWallet?: boolean;
  isPhantom?: boolean;
  isTrust?: boolean;
}

export interface DetectedProviderInfo {
  id: string;
  name: string;
  provider: Eip1193Provider;
}

export function detectInjectedWalletProviders(): DetectedProviderInfo[] {
  const win = window as unknown as {
    ethereum?: Eip1193Provider & { providers?: Eip1193Provider[] };
    okxwallet?: Eip1193Provider;
    phantom?: { ethereum?: Eip1193Provider };
  };

  const results: DetectedProviderInfo[] = [];
  const pushUnique = (id: string, name: string, provider?: Eip1193Provider) => {
    if (!provider || typeof provider.request !== 'function') return;
    if (results.some((r) => r.provider === provider)) return;
    results.push({ id, name, provider });
  };

  if (win.ethereum?.providers && Array.isArray(win.ethereum.providers)) {
    for (const p of win.ethereum.providers) {
      if (p.isOkxWallet) pushUnique('okx', 'OKX Wallet', p);
      else if (p.isPhantom) pushUnique('phantom', 'Phantom EVM', p);
      else if (p.isTrust) pushUnique('trust', 'Trust Wallet', p);
      else if (p.isMetaMask) pushUnique('metamask', 'MetaMask', p);
      else pushUnique(`eth-${results.length}`, 'Browser Web3 Wallet', p);
    }
  } else if (win.ethereum) {
    if (win.ethereum.isOkxWallet) pushUnique('okx', 'OKX Wallet', win.ethereum);
    else if (win.ethereum.isPhantom) pushUnique('phantom', 'Phantom EVM', win.ethereum);
    else if (win.ethereum.isTrust) pushUnique('trust', 'Trust Wallet', win.ethereum);
    else if (win.ethereum.isMetaMask) pushUnique('metamask', 'MetaMask', win.ethereum);
    else pushUnique('injected', 'Injected Web3 Wallet', win.ethereum);
  }

  if (win.okxwallet) pushUnique('okx-ext', 'OKX Wallet', win.okxwallet);
  if (win.phantom?.ethereum) pushUnique('phantom-ext', 'Phantom EVM', win.phantom.ethereum);

  return results;
}

export async function connectAndSignExternalWallet(
  provider: Eip1193Provider,
  requestNonce: (address: string) => Promise<{ message: string }>,
): Promise<{ walletAddress: string; signature: string }> {
  const accounts = (await provider.request({ method: 'eth_requestAccounts' })) as string[];
  const rawAddr = Array.isArray(accounts) && accounts[0] ? accounts[0] : '';
  if (!rawAddr) {
    throw new Error('Tidak ada alamat wallet yang dipilih.');
  }
  const walletAddress = getAddress(rawAddr);
  const { message } = await requestNonce(walletAddress);
  const signature = (await provider.request({
    method: 'personal_sign',
    params: [message, walletAddress],
  })) as string;
  if (!signature) {
    throw new Error('Permintaan tanda tangan SIWE dibatalkan.');
  }
  return { walletAddress, signature };
}

export const MOBILE_WALLET_DEEPLINKS: Array<{
  id: string;
  name: string;
  subtitle: string;
  url: string;
}> = [
  {
    id: 'metamask',
    name: 'MetaMask',
    subtitle: 'Buka via Browser Wallet Mobile',
    url: 'https://metamask.app.link/dapp/chverse.app',
  },
  {
    id: 'okx',
    name: 'OKX Wallet',
    subtitle: 'Web3 Multi-Chain Deep Link',
    url: 'https://www.okx.com/download',
  },
  {
    id: 'phantom',
    name: 'Phantom',
    subtitle: 'Multi-Chain EVM & Solana',
    url: 'https://phantom.app/ul/browse/https%3A%2F%2Fchverse.app',
  },
  {
    id: 'walletconnect',
    name: 'WalletConnect',
    subtitle: 'Trust, Rabby & Mobile DApp',
    url: 'https://link.trustwallet.com/open_url?coin_id=60&url=https://chverse.app',
  },
];

export async function launchWalletDeepLink(url: string): Promise<void> {
  await openExternalUrl(url);
}
