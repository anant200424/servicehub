import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { validateEnv, env } from '../src/config/env.js';

describe('ServiceHub P0 Environment & Secret Hardening Security Suite', () => {
  it('1. should allow test environment to run without strict production secret requirements', () => {
    const result = validateEnv({
      failOnError: false,
      customEnv: {
        ...env,
        NODE_ENV: 'test',
      },
    });

    assert.equal(result.isValid, true);
    assert.equal(result.errors.length, 0);
  });

  it('2. should permit development environment with advisory warnings for default secrets', () => {
    const result = validateEnv({
      failOnError: false,
      customEnv: {
        ...env,
        NODE_ENV: 'development',
        ACCESS_TOKEN_SECRET: 'dev_super_secret_access_jwt_key_servicehub_2026_x918',
        REFRESH_TOKEN_SECRET: 'dev_super_secret_refresh_jwt_key_servicehub_2026_m829',
      },
    });

    assert.equal(result.isValid, true);
    assert.equal(result.errors.length, 0);
    assert.ok(result.warnings.length > 0, 'Should provide advisory warnings in development for default keys');
  });

  it('3. should fail fast in production if ACCESS_TOKEN_SECRET is missing or using default development fallback', () => {
    // Missing access token secret
    const missingResult = validateEnv({
      failOnError: false,
      customEnv: {
        ...env,
        NODE_ENV: 'production',
        ACCESS_TOKEN_SECRET: '',
      },
    });
    assert.equal(missingResult.isValid, false);
    assert.ok(missingResult.errors.some((e) => e.includes('ACCESS_TOKEN_SECRET')));

    // Using known development fallback in production
    const defaultResult = validateEnv({
      failOnError: false,
      customEnv: {
        ...env,
        NODE_ENV: 'production',
        ACCESS_TOKEN_SECRET: 'dev_super_secret_access_jwt_key_servicehub_2026_x918',
      },
    });
    assert.equal(defaultResult.isValid, false);
    assert.ok(defaultResult.errors.some((e) => e.includes('insecure development or sample fallback')));
  });

  it('4. should fail fast in production if ACCESS_TOKEN_SECRET has insufficient entropy (< 32 chars)', () => {
    const shortSecretResult = validateEnv({
      failOnError: false,
      customEnv: {
        ...env,
        NODE_ENV: 'production',
        ACCESS_TOKEN_SECRET: 'short-weak-secret-1234',
        REFRESH_TOKEN_SECRET: 'a_very_long_valid_refresh_token_secret_string_for_testing_purposes_2026',
      },
    });
    assert.equal(shortSecretResult.isValid, false);
    assert.ok(shortSecretResult.errors.some((e) => e.includes('at least 32 characters')));
  });

  it('5. should fail fast in production if REFRESH_TOKEN_SECRET is identical to ACCESS_TOKEN_SECRET', () => {
    const identicalSecret = 'identical_super_long_secret_key_used_for_both_access_and_refresh_tokens_2026';
    const result = validateEnv({
      failOnError: false,
      customEnv: {
        ...env,
        NODE_ENV: 'production',
        ACCESS_TOKEN_SECRET: identicalSecret,
        REFRESH_TOKEN_SECRET: identicalSecret,
      },
    });
    assert.equal(result.isValid, false);
    assert.ok(result.errors.some((e) => e.includes('distinct keys')));
  });

  it('6. should fail fast in production if MONGODB_URI points to localhost or 127.0.0.1', () => {
    // Localhost test
    const localUriResult = validateEnv({
      failOnError: false,
      customEnv: {
        ...env,
        NODE_ENV: 'production',
        MONGODB_URI: 'mongodb://localhost:27017/servicehub',
        ACCESS_TOKEN_SECRET: 'valid_production_access_token_secret_key_with_high_entropy_2026',
        REFRESH_TOKEN_SECRET: 'valid_production_refresh_token_secret_key_with_high_entropy_2026',
      },
    });
    assert.equal(localUriResult.isValid, false);
    assert.ok(localUriResult.errors.some((e) => e.includes('localhost or 127.0.0.1')));
  });

  it('7. should fail fast in production if Razorpay is enabled but keys are default or missing', () => {
    const paymentResult = validateEnv({
      failOnError: false,
      customEnv: {
        ...env,
        NODE_ENV: 'production',
        MONGODB_URI: 'mongodb+srv://user:pass@cluster.mongodb.net/servicehub',
        ACCESS_TOKEN_SECRET: 'valid_production_access_token_secret_key_with_high_entropy_2026',
        REFRESH_TOKEN_SECRET: 'valid_production_refresh_token_secret_key_with_high_entropy_2026',
        PAYMENT_GATEWAY: 'RAZORPAY',
        PAYMENT_KEY_ID: 'rzp_test_servicehub2026',
        PAYMENT_KEY_SECRET: 'rzp_secret_servicehub2026',
      },
    });
    assert.equal(paymentResult.isValid, false);
    assert.ok(paymentResult.errors.some((e) => e.includes('Razorpay API Key')));
    assert.ok(paymentResult.errors.some((e) => e.includes('Razorpay Secret')));
  });

  it('8. should pass validation in production when all required secrets are properly provided', () => {
    // Mock environment for production validation test
    const origEnv = { ...process.env };
    process.env.MONGODB_URI = 'mongodb+srv://prod_user:StrongPass123!@cluster0.lgjfqg4.mongodb.net/servicehub?retryWrites=true&w=majority';
    process.env.ACCESS_TOKEN_SECRET = 'prod_super_secure_access_token_secret_key_servicehub_2026_x918_entropy';
    process.env.REFRESH_TOKEN_SECRET = 'prod_super_secure_refresh_token_secret_key_servicehub_2026_m829_entropy';
    process.env.PAYMENT_KEY_ID = 'rzp_live_PROD_KEY_ID_123456789';
    process.env.PAYMENT_KEY_SECRET = 'PROD_KEY_SECRET_1234567890abcdef';
    process.env.PAYMENT_WEBHOOK_SECRET = 'whsec_prod_secret_1234567890abcdef';

    try {
      const prodResult = validateEnv({
        failOnError: false,
        customEnv: {
          ...env,
          NODE_ENV: 'production',
          MONGODB_URI: process.env.MONGODB_URI,
          ACCESS_TOKEN_SECRET: process.env.ACCESS_TOKEN_SECRET,
          REFRESH_TOKEN_SECRET: process.env.REFRESH_TOKEN_SECRET,
          PAYMENT_GATEWAY: 'RAZORPAY',
          PAYMENT_KEY_ID: process.env.PAYMENT_KEY_ID,
          PAYMENT_KEY_SECRET: process.env.PAYMENT_KEY_SECRET,
          PAYMENT_WEBHOOK_SECRET: process.env.PAYMENT_WEBHOOK_SECRET,
          SMTP_HOST: '',
          SMTP_USER: '',
        },
      });

      assert.equal(prodResult.isValid, true);
      assert.equal(prodResult.errors.length, 0);
    } finally {
      process.env = origEnv;
    }
  });

  it('9. should throw an explicit Error when failOnError: true in production', () => {
    assert.throws(
      () => {
        validateEnv({
          failOnError: true,
          customEnv: {
            ...env,
            NODE_ENV: 'production',
            ACCESS_TOKEN_SECRET: '',
          },
        });
      },
      /Production environment configuration validation failed/
    );
  });
});
