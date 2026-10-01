import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  firstNameRegex,
  lastNameRegex,
  indianPhoneRegex,
  validateEmailFormat,
  loginZodSchema,
  customerRegisterZodSchema,
} from '../src/utils/validation.ts';
import { translations } from '../src/locales/translations.ts';

describe('ServiceHub Frontend Validation & Sanity Suite', () => {
  describe('Email Format Validation', () => {
    it('should accept valid enterprise emails', () => {
      assert.equal(validateEmailFormat('user@servicehub.com'), true);
      assert.equal(validateEmailFormat('admin.support@company.co.in'), true);
      assert.equal(validateEmailFormat('john.doe+test@gmail.com'), true);
    });

    it('should reject invalid email formats', () => {
      assert.equal(validateEmailFormat(''), false);
      assert.equal(validateEmailFormat('invalid-email'), false);
      assert.equal(validateEmailFormat('user@domain'), false);
      assert.equal(validateEmailFormat('user @domain.com'), false);
      assert.equal(validateEmailFormat('user..name@domain.com'), false);
    });
  });

  describe('Name Format Regex', () => {
    it('should validate first name strictly as letters without spaces', () => {
      assert.equal(firstNameRegex.test('Rahul'), true);
      assert.equal(firstNameRegex.test('John'), true);
      assert.equal(firstNameRegex.test('Rahul '), false);
      assert.equal(firstNameRegex.test('Rahul123'), false);
      assert.equal(firstNameRegex.test('John Doe'), false);
    });

    it('should validate last name with single space between words', () => {
      assert.equal(lastNameRegex.test('Sharma'), true);
      assert.equal(lastNameRegex.test('Van Der Sar'), true);
      assert.equal(lastNameRegex.test('Sharma  Kumar'), false);
      assert.equal(lastNameRegex.test('Sharma123'), false);
    });
  });

  describe('Indian Phone Number Regex', () => {
    it('should accept valid 10-digit Indian phone numbers', () => {
      assert.equal(indianPhoneRegex.test('9876543210'), true);
      assert.equal(indianPhoneRegex.test('8123456789'), true);
      assert.equal(indianPhoneRegex.test('7000000000'), true);
      assert.equal(indianPhoneRegex.test('6999999999'), true);
    });

    it('should reject invalid phone numbers', () => {
      assert.equal(indianPhoneRegex.test('5876543210'), false); // starts with 5
      assert.equal(indianPhoneRegex.test('987654321'), false);  // 9 digits
      assert.equal(indianPhoneRegex.test('98765432100'), false); // 11 digits
      assert.equal(indianPhoneRegex.test('98765abcde'), false); // letters
    });
  });

  describe('Zod Schema Validation', () => {
    it('should validate correct login payload', () => {
      const result = loginZodSchema.safeParse({
        email: 'client@servicehub.com',
        password: 'Password@123',
      });
      assert.equal(result.success, true);
    });

    it('should reject login payload with short password', () => {
      const result = loginZodSchema.safeParse({
        email: 'client@servicehub.com',
        password: '123',
      });
      assert.equal(result.success, false);
    });

    it('should reject registration when passwords do not match', () => {
      const result = customerRegisterZodSchema.safeParse({
        firstName: 'Amit',
        lastName: 'Patel',
        email: 'amit.patel@servicehub.com',
        phone: '9876543210',
        password: 'Password@123',
        confirmPassword: 'Password@456',
        termsAccepted: true,
      });
      assert.equal(result.success, false);
      if (!result.success) {
        assert.ok(result.error.message.includes('match') || JSON.stringify(result.error).includes('match'));
      }
    });
  });

  describe('Bilingual Translations Dictionary Integrity', () => {
    it('should have English and Hindi translations defined', () => {
      assert.ok(translations.en);
      assert.ok(translations.hi);
    });

    it('should have parity between key translation sections', () => {
      const enKeys = Object.keys(translations.en).sort();
      const hiKeys = Object.keys(translations.hi).sort();
      assert.deepEqual(enKeys, hiKeys);
    });
  });
});
