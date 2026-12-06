// Keystone pipeline-stage design tokens.
// Maps a client's `client_state` value to its short label and Tailwind color classes
// so stage pills look consistent across the CRM, board, drawer and status pages.
//
// NOTE: stage values come from the user's data (and are configurable in Admin),
// so `stageMeta` always falls back gracefully for an unknown value.

export interface StageMeta {
  /** Compact label for pills and columns */
  short: string;
  /** Tailwind bg class for the pill / tinted avatar */
  bg: string;
  /** Tailwind text class */
  text: string;
  /** Tailwind bg class for the status dot */
  dot: string;
}

export const STAGES: Record<string, StageMeta> = {
  'Lead Received; Not Yet Contacted': { short: 'New Lead', bg: 'bg-zinc-100', text: 'text-zinc-600', dot: 'bg-zinc-400' },
  'Contacted; Awaiting Response': { short: 'Contacted', bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' },
  'Pre-Approved': { short: 'Pre-Approved', bg: 'bg-violet-50', text: 'text-violet-700', dot: 'bg-violet-500' },
  'Submitted to Underwriting': { short: 'Underwriting', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  'Clear to Close': { short: 'Clear to Close', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  'Closed': { short: 'Closed', bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' },
  'On Hold': { short: 'On Hold', bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' },
  'Dead': { short: 'Dead', bg: 'bg-zinc-100', text: 'text-zinc-500', dot: 'bg-zinc-400' },
};

const FALLBACK: StageMeta = STAGES['Lead Received; Not Yet Contacted'];

/** The ordered list of pipeline stages, for dropdowns and board columns. */
export const STAGE_ORDER: string[] = Object.keys(STAGES);

/** Returns the color/label metadata for a stage, falling back for unknown values. */
export function stageMeta(stage: string | null | undefined): StageMeta {
  if (!stage) return FALLBACK;
  return STAGES[stage] ?? { short: stage, bg: 'bg-zinc-100', text: 'text-zinc-600', dot: 'bg-zinc-400' };
}

/** Broker chip colors (NS primary, TM secondary). */
export function brokerClasses(broker: string | null | undefined): { bg: string; text: string } {
  return broker === 'TM'
    ? { bg: 'bg-violet-50', text: 'text-violet-700' }
    : { bg: 'bg-zinc-100', text: 'text-zinc-600' };
}

/** Initials from a full name, e.g. "Nataly Guerrero" -> "NG". */
export function initials(name: string | null | undefined): string {
  if (!name) return '?';
  const parts = name.trim().split(/\s+/);
  return (parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '');
}
