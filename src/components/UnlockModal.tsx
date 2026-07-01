import React, { useState } from 'react';
import { Lock, X, KeyRound } from 'lucide-react';

interface UnlockModalProps {
  onClose: () => void;
  /** Returns true if the passphrase was accepted. */
  onUnlock: (secret: string) => Promise<boolean>;
}

export function UnlockModal({ onClose, onUnlock }: UnlockModalProps) {
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!value || busy) return;
    setBusy(true);
    setError(false);
    const ok = await onUnlock(value);
    setBusy(false);
    if (ok) onClose();
    else setError(true);
  };

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <form
        onSubmit={submit}
        className="bg-[#0c0c0c] border border-white/10 rounded-sm w-full max-w-sm flex flex-col shadow-[0_0_50px_rgba(56,189,248,0.1)] overflow-hidden font-sans"
      >
        <div className="flex items-center justify-between p-4 border-b border-white/5 bg-black/40">
          <h2 className="text-sm font-bold tracking-tight uppercase text-sky-400 flex items-center gap-2">
            <Lock className="w-4 h-4 text-sky-500" />
            Curator Access
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-colors border border-white/5"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-3">
          <p className="text-[11px] text-white/40 uppercase tracking-widest leading-relaxed">
            Enter passphrase to modify the archive. Viewing is open to all.
          </p>
          <div className="relative">
            <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sky-500/50" />
            <input
              type="password"
              autoFocus
              placeholder="Passphrase..."
              value={value}
              onChange={(e) => {
                setValue(e.target.value);
                setError(false);
              }}
              className="w-full bg-[#050505] border border-white/10 text-white rounded-sm py-2.5 pl-10 pr-4 focus:outline-none focus:border-sky-500/50 focus:ring-1 focus:ring-sky-500/50 transition-all text-sm font-mono placeholder:text-white/20"
            />
          </div>
          {error && (
            <p className="text-[11px] text-red-400 font-mono uppercase tracking-wider">
              Access denied — incorrect passphrase.
            </p>
          )}
          <button
            type="submit"
            disabled={busy || !value}
            className="w-full h-9 bg-sky-900/50 border border-sky-500/30 rounded text-[11px] font-bold text-sky-400 hover:bg-sky-500 hover:text-black transition-all uppercase disabled:opacity-40 disabled:hover:bg-sky-900/50 disabled:hover:text-sky-400"
          >
            {busy ? 'Verifying...' : 'Unlock'}
          </button>
        </div>
      </form>
    </div>
  );
}
