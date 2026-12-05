# slo-validators

Offline validation of Slovenian identifiers for forms, checkouts and invoices. Zero dependencies, works in the browser and in Node 18+, with TypeScript types.

| Identifier | Slovenian name | Function |
|---|---|---|
| Tax number | davčna številka | `validateTaxNumber` |
| VAT ID | ID za DDV | `validateVatId` |
| Personal number | EMŠO | `validateEmso`, `parseEmso` |
| Company registration number | matična številka | `validateRegistrationNumber` |
| Bank account | IBAN (SI) | `validateIban`, `formatIban` |

## Install

```bash
npm install slo-validators
```

## Usage

```js
import { validateTaxNumber, isValidVatId, parseEmso, formatIban } from 'slo-validators';

validateTaxNumber('SI 8264 6716');
// { valid: true, value: '82646716', error: null }

validateTaxNumber('82646717');
// { valid: false, value: '82646717', error: 'checksum' }

isValidVatId('SI82646716');            // true
parseEmso('2902932505526');            // { birthDate: '1932-02-29', sex: 'F', region: '50' }
formatIban('SI56191000000123438');     // 'SI56 1910 0000 0123 438'
```

Every `validate*` function returns `{ valid, value, error }` and never throws. `value` is the normalised number with spaces, dots and dashes removed. `error` is one of:

| Error | Meaning |
|---|---|
| `empty` | No input |
| `format` | Wrong characters, or a leading zero where none is allowed |
| `length` | Wrong number of digits |
| `checksum` | Check digit does not match |
| `date` | EMŠO contains an impossible birth date |
| `country` | Missing or wrong `SI` prefix (VAT ID, IBAN) |

Each validator also has an `isValid*` shortcut that returns a boolean.

### In a form

```js
const input = document.querySelector('#davcna');
input.addEventListener('blur', () => {
  const r = validateTaxNumber(input.value);
  input.setCustomValidity(r.valid ? '' : 'Davčna številka ni veljavna.');
  if (r.valid) input.value = r.value;
});
```

## What "valid" means

These checks confirm that a number is well-formed and its check digit is correct. They do not confirm that the number was ever issued or is still active. For that, use the official sources:

- VAT IDs: the EU [VIES](https://ec.europa.eu/taxation_customs/vies/) service
- Companies: [AJPES](https://www.ajpes.si/)

Always validate again on the server. Client-side checks are for user experience only.

EMŠO is personal data. Only collect it when you have a legal reason to, and do not log it.

## Algorithms

- **Davčna številka:** 8 digits, first digit not 0. Weights 8 to 2 over the first 7 digits; check digit is `11 - sum mod 11`, where 10 becomes 0 and 11 is invalid.
- **ID za DDV:** `SI` + davčna številka.
- **EMŠO:** `DDMMYYYRRBBBK`. Weights 7–2, 7–2 over the first 12 digits; check digit is `(11 - sum mod 11) mod 11 mod 10`. Years below 800 are 2000+, others 1000+. Serial 000–499 is male, 500–999 female.
- **Matična številka:** weights 7–2 over the first 6 digits; a remainder of 0 is invalid. An optional 3-character unit code follows (`000` for the main unit).
- **IBAN:** ISO 13616 mod-97, Slovenian length of 19 characters.

The implementation was cross-checked against [python-stdnum](https://arthurdejong.org/python-stdnum/) on 16,500 generated numbers with no differences.

## Contributing

Issues and pull requests are welcome. Run `npm test` before opening a pull request. Ideas: Slovenian postal codes, SI12 payment references (sklic), bank code lookup.

## License

[MIT](LICENSE) © 2026 Luka Zonik ([LZ Studio](https://lz-studio.si))
