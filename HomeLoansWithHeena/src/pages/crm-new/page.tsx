import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../../lib/supabase';
import AppShell, { ShellNotification } from '../../components/feature/AppShell';
import ClientDrawer, { ClientRecord } from '../../components/feature/ClientDrawer';
import { stageMeta, brokerClasses, initials, TERMINAL_STATES } from '../../lib/stages';

interface ClientStateOption { state_name: string; display_order?: number }

// --- helpers ---------------------------------------------------------------
const parseMoney = (v?: string | null): number => {
  if (!v) return 0;
  const n = parseFloat(String(v).replace(/[^0-9.]/g, ''));
  return isNaN(n) ? 0 : n;
};
const fmtMoney = (n: number): string => {
  if (n >= 1_000_000) return `$${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `$${Math.round(n / 1_000)}K`;
  return `$${n.toLocaleString()}`;
};
const fmtFull = (v?: string | null): string => {
  const n = parseMoney(v);
  return n ? `$${n.toLocaleString()}` : '—';
};
const isOverdue = (d?: string | null): boolean => {
  if (!d) return false;
  const t = new Date(d).getTime();
  return !isNaN(t) && t < Date.now();
};
const fmtDate = (d?: string | null): string => {
  if (!d) return '—';
  const dt = new Date(d);
  return isNaN(dt.getTime()) ? '—' : dt.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
};

export default function CRMNew() {
  const navigate = useNavigate();
  const [userId, setUserId] = useState<string>('');
  const [clients, setClients] = useState<ClientRecord[]>([]);
  const [states, setStates] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<ClientRecord | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    (async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) { navigate('/login'); return; }
      setUserId(session.user.id);

      const [{ data: clientData }, { data: stateData }] = await Promise.all([
        supabase
          .from('clients')
          .select('*')
          .eq('user_id', session.user.id)
          .neq('client_state', 'Closed')
          .neq('client_state', 'Not Interested; Dead Deal')
          .neq('client_state', 'On Hold; Will Contact at Later Date')
          .order('date_created', { ascending: false }),
        supabase.from('client_states').select('state_name, display_order').order('display_order', { ascending: true }),
      ]);

      setClients((clientData ?? []) as ClientRecord[]);
      setStates(((stateData ?? []) as ClientStateOption[]).map((s) => s.state_name));
      setLoading(false);
    })();
  }, [navigate]);

  // --- metrics -------------------------------------------------------------
  const metrics = useMemo(() => {
    const pipeline = clients.reduce((s, c) => s + parseMoney(c.purchase_price), 0);
    const volume = clients.reduce((s, c) => s + parseMoney(c.loan_amount), 0);
    const overdue = clients.filter((c) => isOverdue(c.follow_up_date));
    return { pipeline, volume, overdue };
  }, [clients]);

  const notifications: ShellNotification[] = metrics.overdue.slice(0, 6).map((c) => ({
    title: <><b>{c.name}</b> follow-up is overdue</>,
    meta: `Due ${fmtDate(c.follow_up_date)}`,
    tone: 'danger',
  }));

  // --- persistence ---------------------------------------------------------
  const handleStageChange = async (id: string, newState: string) => {
    const client = clients.find((c) => c.id === id);
    if (!client || client.client_state === newState) return;
    const timestamp = new Date().toISOString();

    // log history, then update the row
    await supabase.from('client_state_history').insert({
      client_id: id,
      client_name: client.name,
      previous_state: client.client_state,
      new_state: newState,
      user_id: userId,
    });
    const { error } = await supabase
      .from('clients')
      .update({ client_state: newState, client_state_updated: timestamp })
      .eq('id', id);
    if (error) { console.error('stage update failed', error); return; }

    if (TERMINAL_STATES.includes(newState)) {
      // leaves the active pipeline
      setClients((cs) => cs.filter((c) => c.id !== id));
      setDrawerOpen(false);
    } else {
      setClients((cs) => cs.map((c) => (c.id === id ? { ...c, client_state: newState, client_state_updated: timestamp } : c)));
      setSelected((s) => (s && s.id === id ? { ...s, client_state: newState } : s));
    }
  };

  const handleSave = async (id: string, patch: Partial<ClientRecord>) => {
    // discovery lives in a separate table; stage 1 persists only client fields
    const { discovery, ...clientPatch } = patch;
    void discovery;
    const { error } = await supabase.from('clients').update(clientPatch).eq('id', id);
    if (error) { console.error('client save failed', error); return; }
    setClients((cs) => cs.map((c) => (c.id === id ? { ...c, ...clientPatch } : c)));
  };

  const openClient = (c: ClientRecord) => { setSelected(c); setDrawerOpen(true); };

  return (
    <AppShell currentPage="crm" nmls="2528625" activeCount={clients.length} notifications={notifications}>
      {/* Header */}
      <div className="flex flex-wrap gap-4 items-center justify-between mb-5">
        <div>
          <h1 className="font-display text-[26px] font-bold tracking-tight">Active Clients</h1>
          <p className="text-zinc-500 text-[13.5px] mt-0.5">Click a client to open details and update their stage</p>
        </div>
        <div className="flex gap-2.5 flex-wrap">
          <button className="bg-white text-zinc-700 border border-zinc-200 rounded-[10px] px-3.5 py-2.5 text-[13px] font-semibold hover:bg-zinc-50">Export</button>
          <button className="flex items-center gap-1.5 bg-keystone hover:bg-keystone-dark text-white rounded-[10px] px-4 py-2.5 text-[13px] font-semibold">
            <i className="ri-add-line text-base"></i> Add Client
          </button>
        </div>
      </div>

      {/* KPI bar */}
      <div className="bg-white border border-zinc-200 rounded-2xl px-6 py-5 mb-5">
        <div className="flex gap-8 flex-wrap">
          <div>
            <div className="text-zinc-500 text-xs font-medium">Pipeline Value</div>
            <div className="font-display text-[28px] font-bold tracking-tight mt-0.5">{fmtMoney(metrics.pipeline)}</div>
          </div>
          <div>
            <div className="text-zinc-500 text-xs font-medium">Loan Volume</div>
            <div className="font-display text-[28px] font-bold tracking-tight mt-0.5">{fmtMoney(metrics.volume)}</div>
          </div>
          <div>
            <div className="text-zinc-500 text-xs font-medium">Need Follow-Up</div>
            <div className="font-display text-[28px] font-bold tracking-tight mt-0.5 text-amber-600">{metrics.overdue.length}</div>
          </div>
          <div>
            <div className="text-zinc-500 text-xs font-medium">Active Clients</div>
            <div className="font-display text-[28px] font-bold tracking-tight mt-0.5">{clients.length}</div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white border border-zinc-200 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse min-w-[760px]">
            <thead>
              <tr className="text-left border-b border-zinc-100">
                {['Client', 'Stage', 'Broker', 'Purchase / Loan', 'Follow-Up'].map((h) => (
                  <th key={h} className="px-5 py-3.5 text-[11px] font-semibold text-zinc-400 tracking-wide uppercase">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {loading && (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-zinc-400 text-sm">Loading clients…</td></tr>
              )}
              {!loading && clients.length === 0 && (
                <tr><td colSpan={5} className="px-5 py-10 text-center text-zinc-400 text-sm">No active clients yet.</td></tr>
              )}
              {clients.map((c) => {
                const meta = stageMeta(c.client_state);
                const brk = brokerClasses(c.broker);
                const overdue = isOverdue(c.follow_up_date);
                return (
                  <tr key={c.id} onClick={() => openClient(c)} className="border-t border-zinc-100 hover:bg-zinc-50 cursor-pointer">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className={`w-[34px] h-[34px] rounded-[10px] flex items-center justify-center text-xs font-bold ${meta.bg} ${meta.text}`}>{initials(c.name)}</span>
                        <div>
                          <div className="font-semibold text-[13.5px]">{c.name}</div>
                          <div className="text-zinc-400 text-[11.5px]">{[c.state, c.lead_source].filter(Boolean).join(' · ')}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className={`inline-flex items-center gap-1.5 text-[11.5px] font-semibold px-2.5 py-1 rounded-full ${meta.bg} ${meta.text}`}>
                        <span className={`w-1.5 h-1.5 rounded-full ${meta.dot}`}></span>{meta.short}
                      </span>
                    </td>
                    <td className="px-3 py-3.5">
                      <span className={`w-6 h-6 rounded-[7px] inline-flex items-center justify-center text-[10px] font-bold ${brk.bg} ${brk.text}`}>{c.broker || '—'}</span>
                    </td>
                    <td className="px-3 py-3.5">
                      <div className="font-semibold text-[13px]">{fmtFull(c.purchase_price)}</div>
                      <div className="text-zinc-400 text-[11.5px]">{fmtFull(c.loan_amount)} loan</div>
                    </td>
                    <td className={`px-3 py-3.5 text-[13px] ${overdue ? 'text-red-600 font-semibold' : 'text-zinc-600'}`}>
                      {overdue ? 'Overdue' : fmtDate(c.follow_up_date)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <ClientDrawer
        client={selected}
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        onStageChange={handleStageChange}
        onSave={handleSave}
        stageOptions={states.length ? states : undefined}
      />
    </AppShell>
  );
}
