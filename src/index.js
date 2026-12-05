// slo-validators: offline validation of Slovenian identifiers.
// Every validate* function returns { valid, value, error }:
//   valid  - boolean
//   value  - the normalised number (spaces, dots and dashes removed), or null
//   error  - null, or one of: 'empty', 'format', 'length', 'checksum', 'date', 'country'
// A valid checksum means the number is well-formed. It does not mean the
// number has been issued. Use the official registers (FURS, AJPES, VIES) for that.

/** @param {unknown} input */
function clean(input, extra = '') {
  if (typeof input !== 'string' && typeof input !== 'number') return '';
  const re = new RegExp(`[\\s\\-${extra}]`, 'g');
  return String(input).replace(re, '').toUpperCase();
}

const ok = (value) => ({ valid: true, value, error: null });
const fail = (error, value = null) => ({ valid: false, value, error });
const digits = (s) => /^\d+$/.test(s);

// ---------- Davčna številka (tax number) ----------
// 8 digits, first digit not 0, last digit is a weighted mod-11 check digit.
function taxCheckDigit(first7) {
  let sum = 0;
  for (let i = 0; i < 7; i++) sum += (8 - i) * Number(first7[i]);
  const check = 11 - (sum % 11);
  if (check === 11) return null; // no valid check digit exists
  return check === 10 ? 0 : check;
}

/** Validate a Slovenian tax number (davčna številka). Accepts an optional "SI" prefix. */
export function validateTaxNumber(input) {
  let v = clean(input, '.');
  if (!v) return fail('empty');
  if (v.startsWith('SI')) v = v.slice(2);
  if (!digits(v)) return fail('format', v);
  if (v.length !== 8) return fail('length', v);
  if (v[0] === '0') return fail('format', v);
  if (taxCheckDigit(v.slice(0, 7)) !== Number(v[7])) return fail('checksum', v);
  return ok(v);
}

/** @returns {boolean} */
export const isValidTaxNumber = (input) => validateTaxNumber(input).valid;

// ---------- ID za DDV (VAT ID) ----------
/** Validate a Slovenian VAT ID: "SI" followed by a valid tax number. */
export function validateVatId(input) {
  const v = clean(input, '.');
  if (!v) return fail('empty');
  if (!v.startsWith('SI')) return fail('country', v);
  const r = validateTaxNumber(v.slice(2));
  return r.valid ? ok('SI' + r.value) : fail(r.error, v);
}

export const isValidVatId = (input) => validateVatId(input).valid;

// ---------- EMŠO (personal number) ----------
// DDMMYYYRRBBBK: birth date, region, serial number (sex), check digit.
const EMSO_WEIGHTS = [7, 6, 5, 4, 3, 2, 7, 6, 5, 4, 3, 2];

function emsoDate(v) {
  const day = Number(v.slice(0, 2));
  const month = Number(v.slice(2, 4));
  const yyy = Number(v.slice(4, 7));
  const year = yyy < 800 ? 2000 + yyy : 1000 + yyy;
  const d = new Date(Date.UTC(year, month - 1, day));
  if (d.getUTCFullYear() !== year || d.getUTCMonth() !== month - 1 || d.getUTCDate() !== day) return null;
  return d;
}

/** Validate an EMŠO (unique master citizen number, 13 digits). */
export function validateEmso(input) {
  const v = clean(input);
  if (!v) return fail('empty');
  if (!digits(v)) return fail('format', v);
  if (v.length !== 13) return fail('length', v);
  if (!emsoDate(v)) return fail('date', v);
  let sum = 0;
  for (let i = 0; i < 12; i++) sum += Number(v[i]) * EMSO_WEIGHTS[i];
  const check = ((11 - (sum % 11)) % 11) % 10;
  if (check !== Number(v[12])) return fail('checksum', v);
  return ok(v);
}

export const isValidEmso = (input) => validateEmso(input).valid;

/**
 * Read the data encoded in a valid EMŠO.
 * @returns {{ birthDate: string, sex: 'M'|'F', region: string } | null}
 * birthDate is an ISO date (YYYY-MM-DD). Returns null for an invalid EMŠO.
 */
export function parseEmso(input) {
  const r = validateEmso(input);
  if (!r.valid) return null;
  const v = r.value;
  return {
    birthDate: emsoDate(v).toISOString().slice(0, 10),
    sex: Number(v.slice(9, 12)) < 500 ? 'M' : 'F',
    region: v.slice(7, 9),
  };
}

// ---------- Matična številka (company registration number) ----------
// 7 digits (the 7th is a check digit), optionally followed by a 3-character
// unit code ("000" for the main unit).
function registrationCheckDigit(first6) {
  const weights = [7, 6, 5, 4, 3, 2];
  let sum = 0;
  for (let i = 0; i < 6; i++) sum += Number(first6[i]) * weights[i];
  const r = (11 - (sum % 11)) % 11;
  return r === 0 ? null : r % 10;
}

/** Validate a company registration number (matična številka), 7 or 10 characters. */
export function validateRegistrationNumber(input) {
  const v = clean(input, '.');
  if (!v) return fail('empty');
  if (v.length !== 7 && v.length !== 10) return fail('length', v);
  if (!digits(v.slice(0, 7))) return fail('format', v);
  if (v.length === 10 && !/^[A-Z0-9]\d{2}$/.test(v.slice(7))) return fail('format', v);
  if (registrationCheckDigit(v.slice(0, 6)) !== Number(v[6])) return fail('checksum', v);
  return ok(v);
}

export const isValidRegistrationNumber = (input) => validateRegistrationNumber(input).valid;

// ---------- IBAN (Slovenian) ----------
// SI + 2 check digits + 15 digits (19 characters), ISO 13616 mod-97 check.
function mod97(numeric) {
  let rem = 0;
  for (const ch of numeric) rem = (rem * 10 + Number(ch)) % 97;
  return rem;
}

/** Validate a Slovenian IBAN (SI56 1910 0000 0123 438). */
export function validateIban(input) {
  const v = clean(input);
  if (!v) return fail('empty');
  if (!v.startsWith('SI')) return fail('country', v);
  if (!digits(v.slice(2))) return fail('format', v);
  if (v.length !== 19) return fail('length', v);
  const rearranged = v.slice(4) + v.slice(0, 4);
  const numeric = rearranged.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  if (mod97(numeric) !== 1) return fail('checksum', v);
  return ok(v);
}

export const isValidIban = (input) => validateIban(input).valid;

/** Format a valid Slovenian IBAN in groups of four, or return null. */
export function formatIban(input) {
  const r = validateIban(input);
  return r.valid ? r.value.replace(/(.{4})(?=.)/g, '$1 ') : null;
}
