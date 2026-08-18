import React, { useState } from 'react';
import { Cloud, CloudOff, LoaderCircle, LogIn, LogOut, RefreshCw } from 'lucide-react';
import { useWarehouse } from '../context/WarehouseContext';

export const CloudAccountPanel: React.FC<{ compact?: boolean }> = ({ compact = false }) => {
  const { cloudSync, signInCloud, signOutCloud, retryCloud } = useWarehouse();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const connected = cloudSync.status === 'Synced' || cloudSync.status === 'Syncing';
  const busy = cloudSync.status === 'Connecting' || cloudSync.status === 'Syncing';
  const signedIn = cloudSync.identity && !cloudSync.identity.anonymous;

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setSubmitting(true);
    const success = await signInCloud(email, password);
    if (!success) setSubmitting(false);
  };

  return <section className={`cloud-account-panel border p-4 ${compact ? '' : 'sm:p-5'}`} aria-live="polite">
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-start gap-3">
        <span className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${connected ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
          {busy ? <LoaderCircle className="h-5 w-5 animate-spin" /> : connected ? <Cloud className="h-5 w-5" /> : <CloudOff className="h-5 w-5" />}
        </span>
        <div>
          <h3 className="font-extrabold">Appwrite Cloud</h3>
          <p className={`mt-1 text-sm font-semibold ${connected ? 'text-emerald-700' : 'text-amber-700'}`}>
            {cloudSync.status}{signedIn ? ` as ${cloudSync.identity?.name || cloudSync.identity?.email}` : cloudSync.identity?.anonymous ? ' with a guest session' : ''}
          </p>
          {!compact && <p className="mt-1 text-xs text-slate-500 break-all">{cloudSync.endpoint} • bucket {cloudSync.bucketId}</p>}
        </div>
      </div>
      {(cloudSync.status === 'Error' || cloudSync.status === 'Offline') && <button type="button" onClick={retryCloud} className="secondary-button flex items-center gap-2 px-3 py-2 text-xs"><RefreshCw className="h-4 w-4" /> Retry</button>}
    </div>

    {cloudSync.error && <p role="alert" className="mt-3 border-l-4 border-amber-500 pl-3 text-sm text-amber-800">{cloudSync.error}</p>}
    {cloudSync.lastSyncedAt && <p className="mt-3 text-xs text-slate-500">Last cloud save {new Date(cloudSync.lastSyncedAt).toLocaleString()}</p>}

    {signedIn ? <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
      <p className="text-sm text-slate-600">Use this same account on the phone and desktop for shared records and live pairing.</p>
      <button type="button" onClick={() => void signOutCloud()} className="secondary-button flex items-center gap-2 px-4 py-2 text-sm"><LogOut className="h-4 w-4" /> Sign out</button>
    </div> : <form onSubmit={submit} className="mt-4 space-y-3 border-t border-slate-100 pt-4">
      <p className="text-sm text-slate-600">Guest data is cloud-backed for this browser. Sign in with the same warehouse account on both devices to share the canonical inventory and pairing sessions.</p>
      <div className={compact ? 'space-y-3' : 'grid sm:grid-cols-2 gap-3'}>
        <label className="text-sm font-bold">Appwrite email<input type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1 block w-full border border-slate-300 p-3" /></label>
        <label className="text-sm font-bold">Password<input type="password" autoComplete="current-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1 block w-full border border-slate-300 p-3" /></label>
      </div>
      <button disabled={submitting || busy} className="primary-button flex min-h-12 w-full items-center justify-center gap-2 px-4 font-bold disabled:opacity-60"><LogIn className="h-5 w-5" /> {submitting ? 'Signing in…' : 'Sign in to shared warehouse'}</button>
    </form>}
  </section>;
};
