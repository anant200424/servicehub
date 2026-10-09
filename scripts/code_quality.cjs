/**
 * ServiceHub Enterprise GitLab Code Quality Audit Tool
 * Audits TypeScript compilation and static syntax across backend and frontend,
 * and generates standard GitLab CodeClimate artifact `gl-code-quality-report.json`.
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('============================================================');
console.log('  ServiceHub Enterprise Code Quality & Compliance Scanner');
console.log('============================================================\n');

const reportFile = path.resolve(process.cwd(), 'gl-code-quality-report.json');
const issues = [];

function auditSubproject(name, dir, buildCommand) {
  process.stdout.write(`[CodeQuality] Scanning ${name} (${dir})... `);
  try {
    execSync(buildCommand, {
      cwd: path.resolve(process.cwd(), dir),
      stdio: 'pipe',
      encoding: 'utf-8',
    });
    console.log('PASS (0 errors)');
  } catch (error) {
    console.log('ISSUES DETECTED');
    const output = (error.stdout || '') + '\n' + (error.stderr || '');
    const lines = output.split('\n');
    lines.forEach((line, idx) => {
      const match = line.match(/(.+?)\((\d+),(\d+)\):\s+error\s+(TS\d+):\s+(.+)/);
      if (match) {
        const [, filePath, lineNo, , code, message] = match;
        const relativePath = path.relative(process.cwd(), path.resolve(dir, filePath)).replace(/\\/g, '/');
        issues.push({
          description: `[${code}] ${message.trim()}`,
          check_name: code,
          fingerprint: Buffer.from(`${relativePath}:${lineNo}:${code}`).toString('hex'),
          severity: 'major',
          location: {
            path: relativePath,
            lines: {
              begin: parseInt(lineNo, 10) || 1,
            },
          },
        });
      }
    });
    if (issues.length === 0 && error.message) {
      issues.push({
        description: error.message.slice(0, 200),
        check_name: 'BUILD_FAILURE',
        fingerprint: Buffer.from(`${name}:failure`).toString('hex'),
        severity: 'critical',
        location: {
          path: `${dir}/package.json`,
          lines: { begin: 1 },
        },
      });
    }
  }
}

// 1. Audit backend TypeScript
auditSubproject('Backend API', 'backend', 'npm run build');

// 2. Audit web React TypeScript & Bundle
auditSubproject('Frontend Web', 'web', 'npm run build');

// 3. Audit Mobile App React Native TypeScript
auditSubproject('Mobile App', 'mobile', 'npm run build');

// 4. Write GitLab Code Quality Report artifact
fs.writeFileSync(reportFile, JSON.stringify(issues, null, 2), 'utf-8');
console.log(`\n[CodeQuality] Artifact generated: ${reportFile}`);
console.log(`[CodeQuality] Total issues found: ${issues.length}`);

if (issues.length > 0) {
  console.error(`[CodeQuality] Audit failed with ${issues.length} issue(s).`);
  process.exit(1);
} else {
  console.log('[CodeQuality] Status: 100% PRODUCTION COMPLIANT. Code Quality job passed.\n');
  process.exit(0);
}
