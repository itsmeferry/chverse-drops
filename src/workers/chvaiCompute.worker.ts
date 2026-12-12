import { Wallet, getAddress } from 'ethers';
import { ManualAuditResult } from '../data/chverseData';
import { localRunManualAudit } from '../lib/localFallbackApi';

export type ChvaiWorkerRequest =
  | { id: string; type: 'AUDIT_CONTRACT_OR_DROP'; payload: { query: string } }
  | { id: string; type: 'GENERATE_WALLET'; payload: { count?: number } };

export type ChvaiWorkerResponse =
  | { id: string; ok: true; result: unknown }
  | { id: string; ok: false; error: string };

const RISKY_SELECTORS: Array<{ selector: string; signature: string; riskNote: string }> = [
  {
    selector: '0x095ea7b3',
    signature: 'approve(address,uint256)',
    riskNote: 'Terdeteksi pola ERC-20 unlimited token approval — pastikan spender terverifikasi.',
  },
  {
    selector: '0xa22cb465',
    signature: 'setApprovalForAll(address,bool)',
    riskNote: 'Terdeteksi izin transfer seluruh koleksi NFT (setApprovalForAll) — cek kontrak target.',
  },
  {
    selector: '0xd505accf',
    signature: 'permit(address,address,uint256,uint256,uint8,bytes32,bytes32)',
    riskNote: 'Signature Permit off-chain terdeteksi — waspadai phishing drain signature.',
  },
  {
    selector: '0x42842e0e',
    signature: 'safeTransferFrom(address,address,uint256)',
    riskNote: 'Panggilan transfer aset langsung (safeTransferFrom).',
  },
];

function runEnhancedAuditOffThread(query: string): ManualAuditResult {
  const base = localRunManualAudit(query);
  const lower = query.toLowerCase();

  const matchedSelectors = RISKY_SELECTORS.filter(
    (s) => lower.includes(s.selector) || lower.includes(s.signature.split('(')[0].toLowerCase()),
  );

  if (matchedSelectors.length === 0) {
    return base;
  }

  const extraFlags = matchedSelectors.map((m) => `${m.signature} (${m.selector}): ${m.riskNote}`);
  const boostedRisk = Math.min(98, base.riskScore + matchedSelectors.length * 14);
  const adjustedOpp = Math.max(12, base.opportunityScore - matchedSelectors.length * 10);

  return {
    ...base,
    riskScore: boostedRisk,
    opportunityScore: adjustedOpp,
    redFlags: [...extraFlags, ...base.redFlags],
    agentTraces: [
      {
        agentName: 'CHV-Shield (Worker ABI)',
        role: 'Off-Thread Selector Scanner',
        status: boostedRisk >= 55 ? 'ALERT' : 'GUARDED',
        finding: `Pemindaian Web Worker mendeteksi ${matchedSelectors.length} selector kritis: ${matchedSelectors.map((s) => s.selector).join(', ')}.`,
      },
      ...base.agentTraces,
    ],
  };
}

self.onmessage = (event: MessageEvent<ChvaiWorkerRequest>) => {
  const msg = event.data;
  if (!msg || !msg.id) return;
  const msgId = msg.id;

  try {
    if (msg.type === 'AUDIT_CONTRACT_OR_DROP') {
      const result = runEnhancedAuditOffThread(msg.payload.query);
      self.postMessage({ id: msgId, ok: true, result } satisfies ChvaiWorkerResponse);
      return;
    }

    if (msg.type === 'GENERATE_WALLET') {
      const wallet = Wallet.createRandom();
      const mnemonic = wallet.mnemonic?.phrase ?? '';
      if (!mnemonic) {
        throw new Error('Gagal menghasilkan entropy BIP-39 di worker.');
      }
      self.postMessage({
        id: msgId,
        ok: true,
        result: {
          address: getAddress(wallet.address),
          mnemonic,
        },
      } satisfies ChvaiWorkerResponse);
      return;
    }

    self.postMessage({
      id: msgId,
      ok: false,
      error: 'Unknown worker operation',
    } satisfies ChvaiWorkerResponse);
  } catch (err) {
    self.postMessage({
      id: msgId,
      ok: false,
      error: err instanceof Error ? err.message : 'Worker computation failed',
    } satisfies ChvaiWorkerResponse);
  }
};
