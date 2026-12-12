import { ManualAuditResult } from '../data/chverseData';
import type { ChvaiWorkerRequest, ChvaiWorkerResponse } from '../workers/chvaiCompute.worker';
import { localRunManualAudit } from './localFallbackApi';
import { generateInAppWallet, GeneratedInAppWallet, importWalletFromPhrase } from './walletCrypto';

let sharedWorker: Worker | null = null;
let seq = 0;

function getOrCreateWorker(): Worker | null {
  if (typeof window === 'undefined' || typeof Worker === 'undefined') return null;
  if (sharedWorker) return sharedWorker;
  try {
    sharedWorker = new Worker(new URL('../workers/chvaiCompute.worker.ts', import.meta.url), {
      type: 'module',
    });
    return sharedWorker;
  } catch {
    return null;
  }
}

function callWorker<T>(request: Omit<ChvaiWorkerRequest, 'id'>): Promise<T> {
  return new Promise((resolve, reject) => {
    const worker = getOrCreateWorker();
    if (!worker) {
      reject(new Error('Worker unavailable'));
      return;
    }

    const id = `job-${Date.now()}-${++seq}`;
    const timer = window.setTimeout(() => {
      worker.removeEventListener('message', onMessage);
      reject(new Error('Worker timeout'));
    }, 8000);

    const onMessage = (event: MessageEvent<ChvaiWorkerResponse>) => {
      if (!event.data || event.data.id !== id) return;
      window.clearTimeout(timer);
      worker.removeEventListener('message', onMessage);
      if (event.data.ok) {
        resolve(event.data.result as T);
      } else {
        reject(new Error('error' in event.data ? event.data.error : 'Worker error'));
      }
    };

    worker.addEventListener('message', onMessage);
    worker.postMessage({ ...request, id } as ChvaiWorkerRequest);
  });
}

/**
 * Offloads Smart Contract ABI/Selector & manual drop risk analysis onto a background Web Worker,
 * keeping the UI thread locked at 60/120Hz with deterministic fallback.
 */
export async function runAuditInWorker(query: string): Promise<ManualAuditResult> {
  try {
    return await callWorker<ManualAuditResult>({
      type: 'AUDIT_CONTRACT_OR_DROP',
      payload: { query },
    });
  } catch {
    return localRunManualAudit(query);
  }
}

/**
 * Offloads Wallet Architect keypair entropy derivation to the background Web Worker.
 */
export async function generateWalletInWorker(): Promise<GeneratedInAppWallet> {
  try {
    const res = await callWorker<{ address: string; mnemonic: string }>({
      type: 'GENERATE_WALLET',
      payload: { count: 1 },
    });
    if (res?.mnemonic) {
      return importWalletFromPhrase(res.mnemonic);
    }
  } catch {
    // Fallback to direct client derivation
  }
  return generateInAppWallet();
}
