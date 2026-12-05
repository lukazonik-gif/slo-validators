export type ValidationError = 'empty' | 'format' | 'length' | 'checksum' | 'date' | 'country';

export interface ValidationResult {
  /** True when the input is well-formed and the check digit matches. */
  valid: boolean;
  /** Normalised value (separators removed, upper case), or null for empty input. */
  value: string | null;
  /** Reason for failure, or null when valid. */
  error: ValidationError | null;
}

export interface EmsoData {
  /** ISO date, YYYY-MM-DD. */
  birthDate: string;
  sex: 'M' | 'F';
  /** Two-digit register region, "50" for Slovenia. */
  region: string;
}

/** Davčna številka: 8 digits with a mod-11 check digit. Accepts an optional "SI" prefix. */
export function validateTaxNumber(input: unknown): ValidationResult;
export function isValidTaxNumber(input: unknown): boolean;

/** ID za DDV: "SI" followed by a valid davčna številka. */
export function validateVatId(input: unknown): ValidationResult;
export function isValidVatId(input: unknown): boolean;

/** EMŠO: 13 digits with birth date, region, serial number and check digit. */
export function validateEmso(input: unknown): ValidationResult;
export function isValidEmso(input: unknown): boolean;
export function parseEmso(input: unknown): EmsoData | null;

/** Matična številka: 7 digits, or 10 characters with a unit code. */
export function validateRegistrationNumber(input: unknown): ValidationResult;
export function isValidRegistrationNumber(input: unknown): boolean;

/** Slovenian IBAN: SI + 17 digits, ISO 13616 mod-97 check. */
export function validateIban(input: unknown): ValidationResult;
export function isValidIban(input: unknown): boolean;
export function formatIban(input: unknown): string | null;
