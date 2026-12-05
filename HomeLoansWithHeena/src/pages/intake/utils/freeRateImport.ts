import { supabase } from '@/lib/supabase';

/**
 * Parses "Label: value" lines from a FreeRateUpdate email body.
 * Keys are normalized to lowercase single-spaced strings.
 */
export const parseLabeledMessage = (text: string): Record<string, string> => {
  const map: Record<string, string> = {};

  text.split(/\r?\n/).forEach((line) => {
    const match = line.match(/^\s*([A-Za-z][A-Za-z0-9 /&'.-]*?)\s*:\s*(.*)$/);
    if (!match) return;

    const key = match[1].trim().toLowerCase().replace(/\s+/g, ' ');
    const value = match[2].trim();

    if (!value || value === '-') return;
    if (!map[key]) map[key] = value;
  });

  return map;
};

export const isLabeledLeadFormat = (text: string): boolean => {
  const fields = parseLabeledMessage(text);
  return Boolean(fields['first name'] || fields['last name'] || fields['email'] || fields['desired loan amount']);
};

export const getField = (fields: Record<string, string>, key: string): string => fields[key] || '';

const PHONE_DIGIT_LENGTH = 10;

export const formatPhone = (raw: string): string => {
  const digits = raw.replace(/\D/g, '');
  if (digits.length === PHONE_DIGIT_LENGTH) {
    return `(${digits.slice(0, 3)})-${digits.slice(3, 6)}-${digits.slice(6)}`;
  }
  if (digits.length === 11 && digits.startsWith('1')) {
    const local = digits.slice(1);
    return `(${local.slice(0, 3)})-${local.slice(3, 6)}-${local.slice(6)}`;
  }
  return raw.trim();
};

export const formatMoney = (raw: string): string => {
  if (!raw) return '';
  const cleaned = raw.replace(/[^0-9.]/g, '');
  if (!cleaned) return '';
  const parsed = Number.parseFloat(cleaned);
  if (Number.isNaN(parsed)) return '';
  return `$${Math.round(parsed).toLocaleString('en-US')}`;
};

const STATE_ABBREVIATIONS: Record<string, string> = {
  alabama: 'AL', alaska: 'AK', arizona: 'AZ', arkansas: 'AR', california: 'CA', colorado: 'CO',
  connecticut: 'CT', delaware: 'DE', florida: 'FL', georgia: 'GA', hawaii: 'HI', idaho: 'ID',
  illinois: 'IL', indiana: 'IN', iowa: 'IA', kansas: 'KS', kentucky: 'KY', louisiana: 'LA',
  maine: 'ME', maryland: 'MD', massachusetts: 'MA', michigan: 'MI', minnesota: 'MN',
  mississippi: 'MS', missouri: 'MO', montana: 'MT', nebraska: 'NE', nevada: 'NV',
  'new hampshire': 'NH', 'new jersey': 'NJ', 'new mexico': 'NM', 'new york': 'NY',
  'north carolina': 'NC', 'north dakota': 'ND', ohio: 'OH', oklahoma: 'OK', oregon: 'OR',
  pennsylvania: 'PA', 'rhode island': 'RI', 'south carolina': 'SC', 'south dakota': 'SD',
  tennessee: 'TN', texas: 'TX', utah: 'UT', vermont: 'VT', virginia: 'VA', washington: 'WA',
  'west virginia': 'WV', wisconsin: 'WI', wyoming: 'WY',
};

export const normalizeStateAbbr = (raw: string): string => {
  const value = raw.trim();
  if (!value || value === '-') return '';
  if (/^[A-Za-z]{2}$/.test(value)) return value.toUpperCase();
  return STATE_ABBREVIATIONS[value.toLowerCase()] || '';
};

export const getBrokerByState = (state: string): string => {
  const upper = state.toUpperCase().trim();
  if (['TX', 'CA', 'TEXAS', 'CALIFORNIA'].includes(upper)) return 'TM';
  return 'NS';
};

export interface CreditRatingResult {
  base: string;
  label: string;
}

/**
 * Credit scale supplied by the business:
 *   Excellent 680 or above | Good 620-679 | Fair 550-619 | Poor 549 or below
 * Unknown / Don't Know returns null so the field stays blank.
 */
export const CREDIT_SCALE: Record<string, string> = {
  excellent: 'Excellent (680+)',
  good: 'Good (620-679)',
  fair: 'Fair (550-619)',
  poor: 'Poor (549 or below)',
};

export const mapCreditRating = (raw: string): CreditRatingResult | null => {
  const value = raw.trim().toLowerCase();
  if (!value) return null;

  const unknownSignals = ['don\'t know', 'dont know', 'unknown', 'not sure', 'unsure', 'n/a', 'no idea'];
  if (unknownSignals.some((signal) => value.includes(signal))) return null;

  const base = ['excellent', 'good', 'fair', 'poor'].find((key) => value.includes(key));
  if (!base) return null;

  return { base, label: CREDIT_SCALE[base] };
};

/**
 * Converts "days from buying" into the existing Purchase Timeline options:
 *   <= 90 days -> 0-3 months | 91-180 -> 3-6 months | 181-365 -> 6-12 months | > 365 -> 12+ months
 */
export const mapPurchaseTimeline = (raw: string): string => {
  const value = raw.trim().toLowerCase();
  if (!value) return '';

  if (/(explor|just look|not sure|unsure)/.test(value)) return 'Just exploring';

  const rangeMatch = value.match(/(\d+)\s*(?:-|–|to)\s*(\d+)\s*day/);
  let days = 0;

  if (rangeMatch) {
    days = Number(rangeMatch[2]);
  } else if (/(\d+)\s*day/.test(value)) {
    days = Number(value.match(/(\d+)\s*day/)?.[1] || 0);
  } else if (/(\d+)\s*week/.test(value)) {
    days = Number(value.match(/(\d+)\s*week/)?.[1] || 0) * 7;
  } else if (/(\d+)\s*month/.test(value)) {
    days = Number(value.match(/(\d+)\s*month/)?.[1] || 0) * 30;
  } else if (/(\d+)\s*year/.test(value)) {
    days = Number(value.match(/(\d+)\s*year/)?.[1] || 0) * 365;
  }

  if (!days) return '';
  if (days <= 90) return '0-3 months';
  if (days <= 180) return '3-6 months';
  if (days <= 365) return '6-12 months';
  return '12+ months';
};

const normalizeOption = (value: string): string => value.toLowerCase().replace(/[^a-z0-9]/g, '');

/**
 * Reuses an existing dropdown option when it matches, otherwise keeps our label.
 */
export const matchDropdownOption = (desired: string, options: string[], baseWord?: string): string => {
  if (!desired || !options || options.length === 0) return desired;

  const normalizedDesired = normalizeOption(desired);
  const exact = options.find((option) => normalizeOption(option) === normalizedDesired);
  if (exact) return exact;

  if (baseWord) {
    const normalizedBase = normalizeOption(baseWord);
    const containsBase = options.find((option) => normalizeOption(option).includes(normalizedBase));
    if (containsBase) return containsBase;
  }

  return desired;
};

const NOTE_FIELDS: [string, string][] = [
  ['property type', 'Property Type'],
  ['property use', 'Property Use'],
  ['property zip', 'Property Zip'],
  ['property city', 'Property City'],
  ['veteran military', 'Veteran Military Status'],
  ['first time buyer', 'First Time Buyer'],
  ['signed agreement', 'Signed Agreement'],
  ['found home', 'Found Home'],
];

/**
 * Labels that have no dedicated CRM/database column are kept as readable notes
 * so no information is lost.
 */
export const buildUnmappedNotes = (fields: Record<string, string>): string => {
  const lines: string[] = [];
  NOTE_FIELDS.forEach(([key, label]) => {
    const value = fields[key];
    if (value && value.trim() && value.trim() !== '-') {
      lines.push(`${label}: ${value.trim()}`);
    }
  });
  return lines.join('\n');
};

export const loadDiscoveryFieldOptions = async (): Promise<Record<string, string[]>> => {
  const fallback: Record<string, string[]> = {
    credit_score_range: ['Excellent (740+)', 'Good (670-739)', 'Fair (580-669)', 'Poor (<580)', 'Unknown'],
    purchase_timeline: ['0-3 months', '3-6 months', '6-12 months', '12+ months', 'Just exploring'],
  };

  try {
    const { data, error } = await supabase
      .from('discovery_call_fields')
      .select('field_name, dropdown_options');

    if (error || !data) return fallback;

    const options: Record<string, string[]> = { ...fallback };
    data.forEach((row: { field_name: string; dropdown_options: string[] | null }) => {
      if (row.dropdown_options && row.dropdown_options.length > 0) {
        options[row.field_name] = row.dropdown_options;
      }
    });
    return options;
  } catch (error) {
    console.error('Failed to load discovery call field options:', error);
    return fallback;
  }
};

/**
 * Imports one labeled FreeRateUpdate lead: creates the client, then attaches a
 * discovery call record with credit rating, down payment and purchase timeline.
 */
export const importLabeledLead = async (text: string): Promise<void> => {
  const fields = parseLabeledMessage(text);

  const firstName = getField(fields, 'first name');
  const lastName = getField(fields, 'last name');
  const email = getField(fields, 'email');
  const name = `${firstName} ${lastName}`.trim();

  if (!name || !email) {
    throw new Error('Could not extract required fields (name and email)');
  }

  const { data: { session } } = await supabase.auth.getSession();
  if (!session) throw new Error('Not authenticated');

  const state = normalizeStateAbbr(getField(fields, 'property state'));
  const timestamp = new Date().toISOString();
  const notes = buildUnmappedNotes(fields);

  const clientData = {
    name,
    first_name: firstName,
    last_name: lastName,
    email,
    phone: formatPhone(getField(fields, 'phone')) || '-',
    state: state || '-',
    purchase_price: formatMoney(getField(fields, 'home value')) || '-',
    loan_amount: formatMoney(getField(fields, 'desired loan amount')) || '-',
    broker: state ? getBrokerByState(state) : 'NS',
    last_contact: 'None',
    client_state: 'Lead Received; Not Yet Contacted',
    date_created: timestamp,
    user_id: session.user.id,
    loan_type: '-',
    lead_source: 'FreeRateUpdate',
    client_state_updated: timestamp,
    notes: notes || null,
  };

  const { data: insertedClient, error: clientError } = await supabase
    .from('clients')
    .insert([clientData])
    .select('id')
    .single();

  if (clientError) throw clientError;

  const credit = mapCreditRating(getField(fields, 'credit rating'));
  const rawTimeline = mapPurchaseTimeline(getField(fields, 'days from buying'));
  const downPayment = getField(fields, 'down payment').trim();

  if (!credit && !rawTimeline && !downPayment) return;

  const options = await loadDiscoveryFieldOptions();

  const creditValue = credit
    ? matchDropdownOption(credit.label, options.credit_score_range || [], credit.base)
    : '';
  const timelineValue = rawTimeline
    ? matchDropdownOption(rawTimeline, options.purchase_timeline || [])
    : '';

  const { error: discoveryError } = await supabase
    .from('discovery_calls')
    .insert([{
      client_id: insertedClient?.id,
      current_housing: null,
      purchase_timeline: timelineValue || null,
      preapproval_status: null,
      budget_down_payment: downPayment || null,
      credit_score_range: creditValue || null,
      employment_status: null,
      additional_notes: null,
      call_date: new Date().toISOString().split('T')[0],
      shopping_reason: null,
      assets: null,
      liabilities: null,
      mortgagees: [],
      user_id: session.user.id,
    }]);

  if (discoveryError) {
    console.error('Failed to save discovery call:', discoveryError);
  }
};