const fs = require('fs');
const path = require('path');

console.log('--- VERIFYING CUSTOMER ACCOUNT, PROFILE & SECURITY SYSTEM ---');

const filesToCheck = [
  'web/src/components/customer/tabs/CustomerSettingsTab.tsx',
  'web/src/components/customer/tabs/CustomerProfileTab.tsx',
  'web/src/components/customer/tabs/CustomerSecurityTab.tsx',
  'web/src/components/customer/profile/CustomerProfileInfoCard.tsx',
  'web/src/components/customer/profile/CustomerSavedAddressesCard.tsx',
  'web/src/components/customer/settings/CustomerDoorstepPrivacySettings.tsx',
  'web/src/components/customer/settings/CustomerBillingInvoicingSettings.tsx',
  'web/src/components/customer/settings/CustomerRegionalPreferences.tsx',
  'web/src/components/customer/settings/CustomerNotificationMatrix.tsx',
  'web/src/components/customer/settings/CustomerMembershipTierCard.tsx',
  'web/src/components/customer/settings/CustomerDedicatedConciergeCard.tsx',
  'web/src/components/customer/settings/CustomerSettingsQuickActionsCard.tsx',
  'web/src/components/customer/security/CustomerSecurityHealthCard.tsx',
  'web/src/components/customer/security/CustomerPasswordChangeCard.tsx',
  'web/src/pages/customer/CustomerDashboardPage.tsx',
];

let allPassed = true;

filesToCheck.forEach((relPath) => {
  const fullPath = path.resolve(__dirname, '..', relPath);
  if (!fs.existsSync(fullPath)) {
    console.error(`[FAIL] File missing: ${relPath}`);
    allPassed = false;
    return;
  }
  const content = fs.readFileSync(fullPath, 'utf8');
  if (content.length < 100) {
    console.error(`[FAIL] File suspiciously small: ${relPath}`);
    allPassed = false;
    return;
  }
  console.log(`[PASS] ${relPath} (${content.length} bytes, ${content.split('\n').length} lines)`);
});

// Check key features in CustomerSettingsTab.tsx
const settingsContent = fs.readFileSync(path.resolve(__dirname, '../web/src/components/customer/tabs/CustomerSettingsTab.tsx'), 'utf8');
const settingsChecks = [
  'Executive Account Overview Strip',
  'navTabs',
  'settingsFilterTab',
  'CustomerDoorstepPrivacySettings',
  'CustomerBillingInvoicingSettings',
  'CustomerMembershipTierCard',
  'CustomerDedicatedConciergeCard',
  'CustomerSettingsQuickActionsCard',
  'handleExportClientData',
];
settingsChecks.forEach((feat) => {
  if (settingsContent.includes(feat)) {
    console.log(`[PASS] Settings includes: "${feat}"`);
  } else {
    console.error(`[FAIL] Settings missing: "${feat}"`);
    allPassed = false;
  }
});

// Check key features in CustomerProfileTab.tsx
const profileContent = fs.readFileSync(path.resolve(__dirname, '../web/src/components/customer/tabs/CustomerProfileTab.tsx'), 'utf8');
const profileChecks = [
  'CustomerProfileInfoCard',
  'CustomerSavedAddressesCard',
  'initials',
  'GOLD MEMBER',
  'Email Verified',
  'Phone OTP Secured',
  'Escrow Wallet',
  'Security Score',
];
profileChecks.forEach((feat) => {
  if (profileContent.includes(feat)) {
    console.log(`[PASS] Profile includes: "${feat}"`);
  } else {
    console.error(`[FAIL] Profile missing: "${feat}"`);
    allPassed = false;
  }
});

// Check Doorstep privacy quick chips
const doorstepContent = fs.readFileSync(path.resolve(__dirname, '../web/src/components/customer/settings/CustomerDoorstepPrivacySettings.tsx'), 'utf8');
if (doorstepContent.includes('Ring doorbell twice') && doorstepContent.includes('/250 characters')) {
  console.log('[PASS] Doorstep Privacy includes preset chips and character counter');
} else {
  console.error('[FAIL] Doorstep Privacy missing preset chips');
  allPassed = false;
}

if (allPassed) {
  console.log('\n>>> ALL CUSTOMER ACCOUNT, PROFILE & SECURITY ENHANCEMENTS VERIFIED SUCCESSFULLY! <<<');
  process.exit(0);
} else {
  console.error('\n>>> SOME CHECKS FAILED! <<<');
  process.exit(1);
}
