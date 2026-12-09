import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const mobileRoot = path.resolve(__dirname, '..');

describe('ServiceHub Mobile — Platform Integrity & Contract Suite', () => {
  it('1. should verify Expo app.json configuration integrity', () => {
    const appJsonPath = path.join(mobileRoot, 'app.json');
    assert.ok(fs.existsSync(appJsonPath), 'app.json must exist');
    const appJson = JSON.parse(fs.readFileSync(appJsonPath, 'utf8'));
    assert.equal(appJson.expo.name, 'ServiceHub');
    assert.equal(appJson.expo.slug, 'servicehub-mobile');
    assert.equal(appJson.expo.version, '1.0.0');
    assert.ok(appJson.expo.plugins.includes('expo-secure-store'));
  });

  it('2. should verify TypeScript configuration for React Native Expo', () => {
    const tsconfigPath = path.join(mobileRoot, 'tsconfig.json');
    assert.ok(fs.existsSync(tsconfigPath), 'tsconfig.json must exist');
    const tsconfig = JSON.parse(fs.readFileSync(tsconfigPath, 'utf8'));
    assert.equal(tsconfig.compilerOptions.strict, true);
    assert.equal(tsconfig.compilerOptions.jsx, 'react-native');
  });

  it('3. should verify backend contract alignment in apiClient.ts', () => {
    const apiClientPath = path.join(mobileRoot, 'src/services/apiClient.ts');
    assert.ok(fs.existsSync(apiClientPath), 'apiClient.ts must exist');
    const content = fs.readFileSync(apiClientPath, 'utf8');
    assert.ok(content.includes('/api/v1'), 'Mobile API client must route to backend /api/v1');
    assert.ok(content.includes('/health'), 'Mobile API client must verify backend /health probe');
  });

  it('4. should verify mobile screens and navigation structure', () => {
    const screensDir = path.join(mobileRoot, 'src/screens');
    assert.ok(fs.existsSync(screensDir), 'screens directory must exist');
    const screenFiles = fs.readdirSync(screensDir);
    assert.ok(screenFiles.length > 0, 'Must have mobile screen components');
  });
});
