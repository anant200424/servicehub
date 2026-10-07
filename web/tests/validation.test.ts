import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  firstNameRegex,
  lastNameRegex,
  indianPhoneRegex,
  validateEmailFormat,
  validateFirstName,
  validateLastName,
  loginZodSchema,
  customerRegisterZodSchema,
  providerRegisterZodSchema,
} from '../src/utils/validation.ts';
import { translations } from '../src/locales/translations.ts';

describe('ServiceHub Frontend Validation & Sanity Suite', () => {
  describe('Email Format Validation (Section 35 Test Matrix)', () => {
    it('should accept valid enterprise emails', () => {
      assert.equal(validateEmailFormat('user@servicehub.com'), true);
      assert.equal(validateEmailFormat('admin.support@company.co.in'), true);
      assert.equal(validateEmailFormat('john.doe+test@gmail.com'), true);
      // Section 35 PASS cases
      assert.equal(validateEmailFormat('anant@gmail.com'), true);
      assert.equal(validateEmailFormat('anant.kumar@gmail.com'), true);
      assert.equal(validateEmailFormat('anant123@company.co.in'), true);
    });

    it('should reject invalid email formats', () => {
      assert.equal(validateEmailFormat(''), false);
      assert.equal(validateEmailFormat('invalid-email'), false);
      assert.equal(validateEmailFormat('user@domain'), false);
      assert.equal(validateEmailFormat('user @domain.com'), false);
      assert.equal(validateEmailFormat('user..name@domain.com'), false);
      // Section 35 FAIL cases
      assert.equal(validateEmailFormat('anant kumar@gmail.com'), false);
      assert.equal(validateEmailFormat('anant@gmail .com'), false);
      assert.equal(validateEmailFormat('anant@ gmail.com'), false);
      assert.equal(validateEmailFormat('anant..kumar@gmail.com'), false);
      assert.equal(validateEmailFormat('anant@gmail..com'), false);
      assert.equal(validateEmailFormat('.anant@gmail.com'), false);
      assert.equal(validateEmailFormat('anant.@gmail.com'), false);
    });
  });

  describe('First Name Validation (Section 35 Test Matrix)', () => {
    it('should validate first name strictly as letters without spaces', () => {
      // Section 35 PASS cases
      assert.equal(validateFirstName('Anant'), true);
      assert.equal(validateFirstName('Rahul'), true);
      assert.equal(validateFirstName('John'), true);
      assert.equal(validateFirstName('Amit'), true);

      // Section 35 FAIL cases
      assert.equal(validateFirstName('An ant'), false);
      assert.equal(validateFirstName('A n a n t'), false);
      assert.equal(validateFirstName('Anant Kumar'), false);
      assert.equal(validateFirstName('Anant '), false); // trailing whitespace
      assert.equal(validateFirstName(' Anant'), false); // leading whitespace
      assert.equal(validateFirstName('Rahul123'), false);
      assert.equal(validateFirstName(''), false);
      assert.equal(validateFirstName('A'), false); // too short
    });
  });

  describe('Last Name Validation (Section 35 Test Matrix)', () => {
    it('should validate last name with single space between words', () => {
      // Section 35 PASS cases
      assert.equal(validateLastName('Kumar'), true);
      assert.equal(validateLastName('Kumar Singh'), true);
      assert.equal(validateLastName('Sharma Patel'), true);
      assert.equal(validateLastName('De Silva'), true);
      assert.equal(validateLastName('Van Der Sar'), true);

      // Section 35 FAIL cases
      assert.equal(validateLastName('Kumar  Singh'), false); // repeated whitespace
      assert.equal(validateLastName(' Kumar Singh'), false); // leading space
      assert.equal(validateLastName('Kumar Singh '), false); // trailing space
      assert.equal(validateLastName('Kumar   Singh'), false); // multiple spaces
      assert.equal(validateLastName('Kumar\tSingh'), false); // tab
      assert.equal(validateLastName('Sharma123'), false);
      assert.equal(validateLastName(''), false);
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

    it('should validate fully correct customer registration payload', () => {
      const result = customerRegisterZodSchema.safeParse({
        firstName: 'Anant',
        lastName: 'Kumar',
        email: 'anant@gmail.com',
        phone: '9876543210',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        termsAccepted: true,
      });
      assert.equal(result.success, true);
    });

    it('should reject customer registration when first name contains spaces or whitespace', () => {
      const withSpace = customerRegisterZodSchema.safeParse({
        firstName: 'An ant',
        lastName: 'Kumar',
        email: 'anant@gmail.com',
        phone: '9876543210',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        termsAccepted: true,
      });
      assert.equal(withSpace.success, false);

      const withTrailing = customerRegisterZodSchema.safeParse({
        firstName: 'Anant ',
        lastName: 'Kumar',
        email: 'anant@gmail.com',
        phone: '9876543210',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        termsAccepted: true,
      });
      assert.equal(withTrailing.success, false);
    });

    it('should reject customer registration when last name has repeated or trailing whitespace', () => {
      const withDoubleSpace = customerRegisterZodSchema.safeParse({
        firstName: 'Anant',
        lastName: 'Kumar  Singh',
        email: 'anant@gmail.com',
        phone: '9876543210',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        termsAccepted: true,
      });
      assert.equal(withDoubleSpace.success, false);

      const withTrailing = customerRegisterZodSchema.safeParse({
        firstName: 'Anant',
        lastName: 'Kumar Singh ',
        email: 'anant@gmail.com',
        phone: '9876543210',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        termsAccepted: true,
      });
      assert.equal(withTrailing.success, false);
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

    it('should reject registration when terms are not accepted', () => {
      const result = customerRegisterZodSchema.safeParse({
        firstName: 'Amit',
        lastName: 'Patel',
        email: 'amit.patel@servicehub.com',
        phone: '9876543210',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        termsAccepted: false,
      });
      assert.equal(result.success, false);
    });

    it('should validate provider registration with valid businessName and city', () => {
      const result = providerRegisterZodSchema.safeParse({
        firstName: 'Rahul',
        lastName: 'Sharma',
        email: 'rahul.sharma@example.com',
        phone: '9876543210',
        password: 'Password@123',
        confirmPassword: 'Password@123',
        businessName: 'Apex Electrical Solutions',
        city: 'Bengaluru',
        termsAccepted: true,
      });
      assert.equal(result.success, true);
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
