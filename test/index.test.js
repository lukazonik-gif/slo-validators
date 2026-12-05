import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  validateTaxNumber, isValidTaxNumber,
  validateVatId, isValidVatId,
  validateEmso, isValidEmso, parseEmso,
  validateRegistrationNumber, isValidRegistrationNumber,
  validateIban, isValidIban, formatIban,
} from '../src/index.js';

test('tax number', () => {
  for (const n of ['82646716', '50223054', 'SI 5022 3054', '826-467-16']) assert.ok(isValidTaxNumber(n), n);
  assert.deepEqual(validateTaxNumber('82646717'), { valid: false, value: '82646717', error: 'checksum' });
  assert.equal(validateTaxNumber('02646716').error, 'format');
  assert.equal(validateTaxNumber('8264671').error, 'length');
  assert.equal(validateTaxNumber('8264671a').error, 'format');
  assert.equal(validateTaxNumber('').error, 'empty');
  assert.equal(validateTaxNumber(null).error, 'empty');
  assert.equal(validateTaxNumber(82646716).value, '82646716');
});

test('VAT ID', () => {
  assert.ok(isValidVatId('SI82646716'));
  assert.ok(isValidVatId('si 8264 6716'));
  assert.equal(validateVatId('SI82646716').value, 'SI82646716');
  assert.equal(validateVatId('82646716').error, 'country');
  assert.equal(validateVatId('SI82646717').error, 'checksum');
});

test('EMŠO', () => {
  assert.ok(isValidEmso('2902932505526'));
  assert.ok(isValidEmso('0101006500006'));
  assert.equal(validateEmso('2902932505527').error, 'checksum');
  assert.equal(validateEmso('3002932505526').error, 'date');
  assert.equal(validateEmso('290293250552').error, 'length');
  assert.deepEqual(parseEmso('2902932505526'), { birthDate: '1932-02-29', sex: 'F', region: '50' });
  assert.deepEqual(parseEmso('0101006500006'), { birthDate: '2006-01-01', sex: 'M', region: '50' });
  assert.equal(parseEmso('123'), null);
});

test('registration number', () => {
  for (const n of ['5043611', '5043611000', '5043611.000']) assert.ok(isValidRegistrationNumber(n), n);
  assert.equal(validateRegistrationNumber('5043612').error, 'checksum');
  assert.equal(validateRegistrationNumber('504361').error, 'length');
  assert.equal(validateRegistrationNumber('5043611ab1').error, 'format');
});

test('IBAN', () => {
  assert.ok(isValidIban('SI56 1910 0000 0123 438'));
  assert.ok(isValidIban('SI56263300012039086'));
  assert.equal(validateIban('SI56191000000123439').error, 'checksum');
  assert.equal(validateIban('DE89370400440532013000').error, 'country');
  assert.equal(validateIban('SI5619100000012343').error, 'length');
  assert.equal(formatIban('SI56191000000123438'), 'SI56 1910 0000 0123 438');
  assert.equal(formatIban('SI56191000000123439'), null);
});

test('never throws on odd input', () => {
  for (const fn of [validateTaxNumber, validateVatId, validateEmso, validateRegistrationNumber, validateIban]) {
    for (const x of [undefined, null, {}, [], NaN, '   ', '<script>']) {
      assert.equal(fn(x).valid, false);
    }
  }
});
