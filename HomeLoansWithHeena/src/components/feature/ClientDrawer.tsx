import { useState, useEffect } from 'react';
import type { Client } from '../../lib/supabase';
import { STAGE_ORDER, stageMeta, initials } from '../../lib/stages';

/** The CRM stores a few fields beyond the base Client type; accept them optionally. */
export interface ClientRecord extends Client {
  loan_amount?: string;
  loan_type?: string;
  lead_source?: string;
  lender_name?: string;
  follow_up_date?: string;
  notes?: string;
  discovery?: {
    credit_score_range?: string;
    budget_down_payment?: string;
    purchase_timeline?: string;
  };
}

interface ClientDrawerProps {
  client: ClientRecord | null;
  open: boolean;
  onClose: () => void;
  /** Called when the stage dropdown changes (the quick action). */
  onStageChange?: (clientId: string, stage: string) => void;
  /** Called with the edited fields when Save Changes is pressed. */
  onSave?: (clientId: string, patch: Partial<ClientRecord>) => void;
  stageOptions?: string[];
}

const LABEL = 'block text-xs font-medium text-zinc-600 mb-1.5';
const INPUT =
  'w-full box-border px-2.5 py-2 border border-zinc-200 rounded-[9px] bg-[#FAFAFB] text-[13px] text-zinc-900 focus:outline-none focus:ring-2 focus:ring-keystone/30';

export default function ClientDrawer({
  client,
  open,
  onClose,
  onStageChange,
  onSave,
  stageOptions = STAGE_ORDER,
}: ClientDrawerProps) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<ClientRecord | null>(client);

  // Reset local state whenever a different client is opened.
  useEffect(() => {
    setForm(client);
    setEditing(false);
  }, [client]);

  if (!open || !client || !form) return null;

  const meta = stageMeta(form.client_state);
  const set = (k: keyof ClientRecord, v: string) => setForm({ ...form, [k]: v });
  const setDisc = (k: string, v: string) =>
    setForm({ ...form, discovery: { ...(form.discovery ?? {}), [k]: v } });

  const Row = ({ k, v }: { k: string; v?: string }) => (
    <div className="flex justify-between gap-3 py-2 border-b border-zinc-50 last:border-0 text-[12.5px]">
      <span className="text-zinc-500">{k}</span>
      <span className="font-semibold text-right">{v || '—'}</span>
    </div>
  );

  const SectionTitle = ({ children }: { children: string }) => (
    <div className="text-[11px] font-bold tracking-wider text-zinc-400 mb-1.5">{children}</div>
  );

  return (
    <div className="fixed inset-0 z-50">
      <div className="absolute inset-0 bg-zinc-900/40" onClick={onClose} />
      <div className="absolute top-0 right-0 h-full w-[440px] max-w-[94%] bg-white shadow-2xl flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-zinc-100">
          <div className="flex items-center gap-3">
            <span className={`w-10 h-10 rounded-[11px] flex items-center justify-center font-bold text-sm ${meta.bg} ${meta.text}`}>
              {initials(form.name)}
            </span>
            <div>
              <div className="font-display text-[17px] font-bold">{form.name}</div>
              <div className="text-xs text-zinc-400 mt-0.5">
                {[form.state, form.lead_source].filter(Boolean).join(' · ')}
              </div>
            </div>
          </div>
          <button onClick={onClose} aria-label="Close"
            className="w-8 h-8 rounded-lg text-zinc-500 hover:bg-zinc-100 flex items-center justify-center">
            <i className="ri-close-line text-lg"></i>
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 flex flex-col gap-5">
          {/* Stage (always editable) */}
          <div className="bg-[#FAFAFB] border border-zinc-100 rounded-xl px-4 py-3.5">
            <label htmlFor="ks-stage" className="block text-[11px] font-bold tracking-wider text-zinc-400 mb-2">
              PIPELINE STAGE
            </label>
            <select
              id="ks-stage"
              value={form.client_state}
              onChange={(e) => {
                set('client_state', e.target.value);
                onStageChange?.(form.id, e.target.value);
              }}
              className="w-full box-border px-3 py-2.5 border border-zinc-200 rounded-[9px] bg-white text-[13px] font-semibold text-zinc-900 cursor-pointer focus:outline-none focus:ring-2 focus:ring-keystone/30"
            >
              {stageOptions.map((s) => (
                <option key={s} value={s}>{stageMeta(s).short}</option>
              ))}
            </select>
            <div className="mt-2.5 text-[11.5px] text-zinc-500">
              Currently{' '}
              <span className={`inline-flex items-center gap-1.5 text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${meta.bg} ${meta.text}`}>
                {meta.short}
              </span>
            </div>
          </div>

          {!editing ? (
            <>
              <div>
                <SectionTitle>CONTACT</SectionTitle>
                <Row k="Email" v={form.email} />
                <Row k="Phone" v={form.phone} />
                <Row k="State" v={form.state} />
              </div>
              <div>
                <SectionTitle>LOAN</SectionTitle>
                <Row k="Purchase Price" v={form.purchase_price} />
                <Row k="Loan Amount" v={form.loan_amount} />
                <Row k="Lender" v={form.lender_name} />
                <Row k="Loan Type" v={form.loan_type} />
                <Row k="Broker" v={form.broker} />
                <Row k="Lead Source" v={form.lead_source} />
              </div>
              <div>
                <SectionTitle>DISCOVERY CALL</SectionTitle>
                <Row k="Credit Range" v={form.discovery?.credit_score_range} />
                <Row k="Down Payment" v={form.discovery?.budget_down_payment} />
                <Row k="Timeline" v={form.discovery?.purchase_timeline} />
              </div>
              {form.notes && (
                <div>
                  <SectionTitle>NOTES</SectionTitle>
                  <div className="bg-[#FAFAFB] border border-zinc-100 rounded-[10px] p-3 text-[12.5px] text-zinc-600 leading-relaxed whitespace-pre-line">
                    {form.notes}
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="flex flex-col gap-3">
              <div><label className={LABEL}>Email</label><input className={INPUT} value={form.email ?? ''} onChange={(e) => set('email', e.target.value)} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={LABEL}>Phone</label><input className={INPUT} value={form.phone ?? ''} onChange={(e) => set('phone', e.target.value)} /></div>
                <div><label className={LABEL}>State</label><input className={INPUT} value={form.state ?? ''} onChange={(e) => set('state', e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={LABEL}>Purchase Price</label><input className={INPUT} value={form.purchase_price ?? ''} onChange={(e) => set('purchase_price', e.target.value)} /></div>
                <div><label className={LABEL}>Loan Amount</label><input className={INPUT} value={form.loan_amount ?? ''} onChange={(e) => set('loan_amount', e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={LABEL}>Lender</label><input className={INPUT} value={form.lender_name ?? ''} onChange={(e) => set('lender_name', e.target.value)} /></div>
                <div><label className={LABEL}>Loan Type</label><input className={INPUT} value={form.loan_type ?? ''} onChange={(e) => set('loan_type', e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={LABEL}>Broker</label><input className={INPUT} value={form.broker ?? ''} onChange={(e) => set('broker', e.target.value)} /></div>
                <div><label className={LABEL}>Lead Source</label><input className={INPUT} value={form.lead_source ?? ''} onChange={(e) => set('lead_source', e.target.value)} /></div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div><label className={LABEL}>Credit Range</label><input className={INPUT} value={form.discovery?.credit_score_range ?? ''} onChange={(e) => setDisc('credit_score_range', e.target.value)} /></div>
                <div><label className={LABEL}>Down Payment</label><input className={INPUT} value={form.discovery?.budget_down_payment ?? ''} onChange={(e) => setDisc('budget_down_payment', e.target.value)} /></div>
              </div>
              <div><label className={LABEL}>Timeline</label><input className={INPUT} value={form.discovery?.purchase_timeline ?? ''} onChange={(e) => setDisc('purchase_timeline', e.target.value)} /></div>
              <div><label className={LABEL}>Notes</label><textarea className={`${INPUT} h-20 resize-y`} value={form.notes ?? ''} onChange={(e) => set('notes', e.target.value)} /></div>
            </div>
          )}
        </div>

        {/* Footer */}
        {!editing ? (
          <div className="flex gap-2.5 px-6 py-4 border-t border-zinc-100">
            <button className="flex-1 flex items-center justify-center gap-1.5 bg-white border border-zinc-200 text-zinc-700 rounded-[9px] py-2.5 text-[13px] font-semibold hover:bg-zinc-50">
              <i className="ri-mail-line"></i> Email
            </button>
            <button className="flex-1 bg-white border border-zinc-200 text-zinc-700 rounded-[9px] py-2.5 text-[13px] font-semibold hover:bg-zinc-50">
              Pre-Approval PDF
            </button>
            <button onClick={() => setEditing(true)}
              className="flex-1 bg-keystone hover:bg-keystone-dark text-white rounded-[9px] py-2.5 text-[13px] font-semibold">
              Edit
            </button>
          </div>
        ) : (
          <div className="flex gap-2.5 justify-end px-6 py-4 border-t border-zinc-100">
            <button onClick={() => { setForm(client); setEditing(false); }}
              className="bg-white border border-zinc-200 text-zinc-700 rounded-[9px] px-4 py-2.5 text-[13px] font-semibold hover:bg-zinc-50">
              Cancel
            </button>
            <button onClick={() => { onSave?.(form.id, form); setEditing(false); }}
              className="bg-keystone hover:bg-keystone-dark text-white rounded-[9px] px-5 py-2.5 text-[13px] font-semibold">
              Save Changes
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
