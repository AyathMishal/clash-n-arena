import { useEffect, useState } from 'react';
import { Check, CheckCircle2, Copy, FlaskConical, ShieldAlert, ShieldCheck, XCircle } from 'lucide-react';
import { computeHmacSha256Hex } from '../game/crypto';
import type { RoundCommitment } from '../types/game';

interface HmacVerifierProps {
  commitment: RoundCommitment;
}

export function HmacVerifier({ commitment }: HmacVerifierProps) {
  const [testMove, setTestMove] = useState(commitment.computerMove.name);
  const [testKey, setTestKey] = useState(commitment.secretKeyHex);
  const [computed, setComputed] = useState<string>('');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'interactive' | 'cli'>('interactive');

  useEffect(() => {
    setTestMove(commitment.computerMove.name);
    setTestKey(commitment.secretKeyHex);
  }, [commitment]);

  useEffect(() => {
    let cancelled = false;
    void computeHmacSha256Hex(testKey, testMove).then((hex) => {
      if (!cancelled) setComputed(hex);
    });
    return () => {
      cancelled = true;
    };
  }, [testKey, testMove]);

  const isMatch = computed !== '' && computed.toUpperCase() === commitment.hmacHex.toUpperCase();
  const isTampered =
    testMove !== commitment.computerMove.name || testKey !== commitment.secretKeyHex;

  const copyText = async (label: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(label);
      setTimeout(() => setCopiedField(null), 1600);
    } catch {
      // Ignore clipboard failure silently
    }
  };

  const opensslCmd = `printf '%s' "${commitment.computerMove.name}" | openssl dgst -sha256 -hmac "${commitment.secretKeyHex}"`;
  const nodeCmd = `node -e "const c=require('crypto');console.log(c.createHmac('sha256','${commitment.secretKeyHex}').update('${commitment.computerMove.name}').digest('hex').toUpperCase())"`;
  const pythonCmd = `python3 -c "import hmac,hashlib;print(hmac.new(b'${commitment.secretKeyHex}',b'${commitment.computerMove.name}',hashlib.sha256).hexdigest().upper())"`;

  return (
    <div className="glass-panel mt-4 overflow-hidden rounded-2xl border border-cyan-500/20">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800/80 bg-slate-900/60 px-4 py-3">
        <div className="flex items-center gap-2">
          {isMatch ? (
            <ShieldCheck className="h-5 w-5 text-emerald-400" />
          ) : (
            <ShieldAlert className="h-5 w-5 text-rose-400" />
          )}
          <h3 className="text-sm font-bold tracking-wide text-slate-100">
            Provable Fairness Verifier (HMAC-SHA256)
          </h3>
        </div>

        <div className="flex rounded-lg bg-slate-950/70 p-0.5 text-xs">
          <button
            type="button"
            onClick={() => setActiveTab('interactive')}
            className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold transition ${
              activeTab === 'interactive'
                ? 'bg-cyan-500/20 text-cyan-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Live Check
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('cli')}
            className={`cursor-pointer rounded-md px-2.5 py-1 font-semibold transition ${
              activeTab === 'cli'
                ? 'bg-cyan-500/20 text-cyan-200'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            CLI Proof
          </button>
        </div>
      </div>

      {activeTab === 'interactive' ? (
        <div className="space-y-3 p-4 text-xs">
          {/* Status Banner */}
          <div
            className={`flex flex-wrap items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 ${
              isMatch
                ? 'border-emerald-500/35 bg-emerald-500/10 text-emerald-200'
                : 'border-rose-500/40 bg-rose-500/10 text-rose-200'
            }`}
          >
            <div className="flex items-center gap-2 font-semibold">
              {isMatch ? (
                <>
                  <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                  <span>VERIFIED MATCH — The computer locked this move before you clicked.</span>
                </>
              ) : (
                <>
                  <XCircle className="h-4 w-4 shrink-0 text-rose-400" />
                  <span>MISMATCH — Altered move or key does not match the pre-round HMAC!</span>
                </>
              )}
            </div>
            {isTampered && (
              <button
                type="button"
                onClick={() => {
                  setTestMove(commitment.computerMove.name);
                  setTestKey(commitment.secretKeyHex);
                }}
                className="cursor-pointer rounded-md bg-slate-900/80 px-2.5 py-1 text-[11px] font-semibold text-cyan-300 transition hover:bg-slate-800"
              >
                Reset Original
              </button>
            )}
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            {/* Editable move message */}
            <label className="block space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="font-semibold uppercase tracking-wider text-[10px]">
                  Revealed Move (Message)
                </span>
                <button
                  type="button"
                  onClick={() => copyText('move', testMove)}
                  className="flex cursor-pointer items-center gap-1 text-[10px] text-cyan-300 hover:text-cyan-200"
                >
                  {copiedField === 'move' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedField === 'move' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <input
                type="text"
                value={testMove}
                onChange={(e) => setTestMove(e.target.value)}
                className="w-full rounded-lg border border-slate-700/80 bg-slate-950/70 px-3 py-2 font-mono text-xs text-slate-100 outline-none focus:border-cyan-400"
              />
            </label>

            {/* Editable secret key */}
            <label className="block space-y-1">
              <div className="flex items-center justify-between text-slate-400">
                <span className="font-semibold uppercase tracking-wider text-[10px]">
                  Secret Key (UTF-8 Hex String)
                </span>
                <button
                  type="button"
                  onClick={() => copyText('key', testKey)}
                  className="flex cursor-pointer items-center gap-1 text-[10px] text-cyan-300 hover:text-cyan-200"
                >
                  {copiedField === 'key' ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedField === 'key' ? 'Copied' : 'Copy'}
                </button>
              </div>
              <input
                type="text"
                value={testKey}
                onChange={(e) => setTestKey(e.target.value)}
                className="w-full rounded-lg border border-slate-700/80 bg-slate-950/70 px-3 py-2 font-mono text-[11px] text-slate-100 outline-none focus:border-cyan-400"
              />
            </label>
          </div>

          {/* Hash comparison */}
          <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/65 p-3 font-mono text-[11px]">
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-slate-400">Pre-Round HMAC:</span>
              <span className="break-all text-cyan-300">{commitment.hmacHex}</span>
            </div>
            <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
              <span className="text-slate-400">Recomputed HMAC:</span>
              <span className={`break-all font-semibold ${isMatch ? 'text-emerald-300' : 'text-rose-300'}`}>
                {computed || '...'}
              </span>
            </div>
          </div>

          <p className="flex items-center gap-1.5 text-[11px] text-slate-400">
            <FlaskConical className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
            <span>
              Try editing the move or a single character of the key above to see the HMAC immediately mismatch.
            </span>
          </p>
        </div>
      ) : (
        <div className="space-y-3 p-4 text-xs">
          <p className="text-slate-400">
            Verify externally using any standard HMAC-SHA256 tool (UTF-8 key string + exact move title):
          </p>
          {[
            { label: 'OpenSSL', cmd: opensslCmd },
            { label: 'Node.js', cmd: nodeCmd },
            { label: 'Python', cmd: pythonCmd },
          ].map(({ label, cmd }) => (
            <div key={label} className="space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-300">{label}</span>
                <button
                  type="button"
                  onClick={() => copyText(label, cmd)}
                  className="flex cursor-pointer items-center gap-1 text-[11px] text-cyan-300 hover:text-cyan-200"
                >
                  {copiedField === label ? <Check className="h-3 w-3" /> : <Copy className="h-3 w-3" />}
                  {copiedField === label ? 'Copied' : 'Copy'}
                </button>
              </div>
              <pre className="overflow-x-auto rounded-lg border border-slate-800 bg-slate-950/90 p-2.5 font-mono text-[10.5px] leading-relaxed text-cyan-200">
                {cmd}
              </pre>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
