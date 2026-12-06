// Keystone pipeline-stage design tokens.
// Maps a client's `client_state` value (from the configurable `client_states`
// table) to a short label and Tailwind color classes, so stage pills look
// consistent across the CRM, drawer and status pages.
//
// Stage values are user-configurable, so `stageMeta` always falls back
// gracefully for a value not listed here.

export interface StageMeta {
  short: string;   // compact label for pills
  bg: string;      // Tailwind bg class for pill / tinted avatar
  text: string;    // Tailwind text class
  dot: string;     // Tailwind bg class for the status dot
}

const ZINC: Omit<StageMeta, 'short'> = { bg: 'bg-zinc-100', text: 'text-zinc-600', dot: 'bg-zinc-400' };
const BLUE: Omit<StageMeta, 'short'> = { bg: 'bg-blue-50', text: 'text-blue-700', dot: 'bg-blue-500' };
const VIOLET: Omit<StageMeta, 'short'> = { bg: 'bg-violet-50', text: 'text-violet-700', dot: 'bg-violet-500' };
const AMBER: Omit<StageMeta, 'short'> = { bg: 'bg-amber-50', text: 'text-amber-700', dot: 'bg-amber-500' };
const EMERALD: Omit<StageMeta, 'short'> = { bg: 'bg-emerald-50', text: 'text-emerald-700', dot: 'bg-emerald-500' };

export const STAGES: Record<string, StageMeta> = {
  'Lead Received; Not Yet Contacted': { short: 'New Lead', ...ZINC },
  'Lead Received; Contacted; No Response': { short: 'Contacted', ...BLUE },
  'Application Sent, Awaiting Completion': { short: 'App Sent', ...BLUE },
  'Application Completed; Pre-Approval/VAL in Process': { short: 'PA in Process', ...VIOLET },
  'App Completed; PA/VAL in Process': { short: 'PA in Process', ...VIOLET },
  'Pre-Approved/VAL Complete; House Shopping': { short: 'Pre-Approved', ...VIOLET },
  'Offer Accepted; Loan In Process': { short: 'In Process', ...AMBER },
  'Submitted to Underwriting': { short: 'Underwriting', ...AMBER },
  'Resubmitted to Underwriting': { short: 'Underwriting', ...AMBER },
  'Closed': { short: 'Closed', ...EMERALD },
  'On Hold; Will Contact at Later Date': { short: 'On Hold', ...AMBER },
  'Not Interested; Dead Deal': { short: 'Dead', ...ZINC },
};

/** The ordered list of known stages, for dropdown fallback when the DB has none. */
export const STAGE_ORDER: string[] = Object.keys(STAGES);

/** The `client_state` values that keep a client OUT of the active-pipeline view. */
export const TERMINAL_STATES = [
  'Closed',
  'Not Interested; Dead Deal',
  'On Hold; Will Contact at Later Date',
];

const FALLBACK: StageMeta = STAGES['Lead Received; Not Yet Contacted'];

/** Returns color/label metadata for a stage, falling back for unknown values. */
export function stageMeta(stage: string | null | undefined): StageMeta {
  if (!stage) return FALLBACK;
  if (STAGES[stage]) return STAGES[stage];
  // Unknown stage: derive a short label from the first clause, keep neutral colors.
  const short = stage.split(/[;,]/)[0].trim().slice(0, 18);
  return { short, ...ZINC };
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
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
}
