const { chromium } = require('../web/node_modules/@playwright/test');
const fs = require('fs');
const path = require('path');

(async () => {
  console.log('--- STARTING ENTERPRISE LANDING PAGE ENHANCEMENT VALIDATION ---');
  const browser = await chromium.launch({
    headless: true,
    args: ['--ignore-certificate-errors', '--no-sandbox'],
  });

  const screenshotsDir = path.resolve(__dirname, '../screenshots_verification');
  if (!fs.existsSync(screenshotsDir)) {
    fs.mkdirSync(screenshotsDir, { recursive: true });
  }

  const results = {
    checks: [],
    errors: [],
  };

  function check(name, pass, details = '') {
    results.checks.push({ name, pass, details });
    console.log(`${pass ? '✅ [PASS]' : '❌ [FAIL]'} ${name} ${details ? '(' + details + ')' : ''}`);
    if (!pass) results.errors.push(`${name}: ${details}`);
  }

  const page = await browser.newPage({
    ignoreHTTPSErrors: true,
    viewport: { width: 1440, height: 900 },
  });

  const consoleErrors = [];
  page.on('console', (msg) => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });

  page.on('pageerror', (err) => {
    consoleErrors.push(err.message);
  });

  // 1. Load Landing Page
  console.log('1. Navigating to https://localhost:5173/#landing ...');
  await page.goto('https://localhost:5173/#landing', { waitUntil: 'networkidle' });
  await page.waitForTimeout(1000);

  const title = await page.title();
  check('Page Title Loaded', title.includes('ServiceHub'), title);

  // 2. Verify Hero & Search
  const heroSearchInput = await page.locator('input[placeholder*="service do you need"]').count();
  check('Hero Service Search Input Present', heroSearchInput > 0);

  // 3. Verify Popular Services
  const popularServicesCount = await page.locator('.sh-popular-card-rich, [class*="sh-popular"]').count();
  check('Popular Services Rendered', popularServicesCount >= 5, `Count: ${popularServicesCount}`);

  // 4. Verify How It Works
  const howItWorksSection = await page.locator('#how-it-works-section').count();
  check('How It Works Section Present', howItWorksSection > 0);

  // 5. Verify Why Choose ServiceHub
  const whyUsSection = await page.locator('#about-why-us-section').count();
  check('Why Choose ServiceHub Present', whyUsSection > 0);

  // 6. Verify Enterprise Help / Video Section
  const videoSection = await page.locator('#help-video-section');
  check('Help / Video Section Present', (await videoSection.count()) > 0);

  const videoHeading = await videoSection.locator('h2').textContent();
  check('Video Section Heading Correct', videoHeading.includes('Need Help? Watch How ServiceHub Works'), videoHeading);

  const playBtn = videoSection.locator('.sh-video-play-btn');
  check('Large Play Button Present', (await playBtn.count()) > 0);

  const videoBadge = await videoSection.locator('text=ServiceHub Help').count();
  check('ServiceHub Help Badge Present', videoBadge > 0);

  const videoDuration = await videoSection.locator('text=2:35').count();
  check('Main Video Duration 2:35 Present', videoDuration > 0);

  // 7. Verify Quick Help Playlist
  const quickHelpRows = await videoSection.locator('.sh-quick-help-row').count();
  check('Quick Help Playlist Rendered', quickHelpRows === 6, `Found: ${quickHelpRows} items`);

  const viewAllHelpBtn = await page.locator('#view-all-help-videos-btn').count();
  check('View All Help Videos Link Present', viewAllHelpBtn > 0);

  // 8. Capture Video Section Screenshot
  await videoSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(screenshotsDir, 'section_video_help.png') });
  console.log('Saved screenshot: screenshots_verification/section_video_help.png');

  // 9. Test Video Modal Open & YouTube Embed
  console.log('Testing video modal open...');
  await page.locator('.sh-video-hero-trigger').click();
  await page.waitForTimeout(500);

  const videoModal = page.locator('[role="dialog"][aria-labelledby="sh-help-video-title"]');
  check('Video Modal Opened', (await videoModal.count()) > 0);

  const youtubeIframe = videoModal.locator('iframe[src*="youtube"]');
  check('YouTube Iframe Loaded in Modal', (await youtubeIframe.count()) > 0);

  await page.screenshot({ path: path.join(screenshotsDir, 'modal_youtube_player.png') });
  console.log('Saved screenshot: screenshots_verification/modal_youtube_player.png');

  // 10. Test ESC Key to Close Video Modal
  console.log('Testing ESC key close on modal...');
  await page.keyboard.press('Escape');
  await page.waitForTimeout(400);
  const modalAfterEsc = await page.locator('[role="dialog"][aria-labelledby="sh-help-video-title"]').count();
  check('Modal Closed via ESC Key', modalAfterEsc === 0);

  // 11. Test Quick Help Item Click Opens Modal
  console.log('Testing quick help item modal open...');
  await videoSection.locator('.sh-quick-help-row').first().click();
  await page.waitForTimeout(400);
  const modalFromQuickHelp = await page.locator('[role="dialog"][aria-labelledby="sh-help-video-title"]').count();
  check('Quick Help Click Opens Video Modal', modalFromQuickHelp > 0);

  // Close via X button
  await page.locator('button[aria-label="Close video player"]').click();
  await page.waitForTimeout(300);
  check('Modal Closed via Close Button', (await page.locator('[role="dialog"][aria-labelledby="sh-help-video-title"]').count()) === 0);

  // 12. Verify Testimonials Section
  const testimonials = await page.locator('text=Trusted by Thousands').count();
  check('Customer Testimonials Section Intact', testimonials > 0);

  // 13. Verify Enterprise FAQ Section
  const faqSection = page.locator('#faq-section');
  check('FAQ Section Present', (await faqSection.count()) > 0);

  const faqHeading = await faqSection.locator('h2').textContent();
  check('FAQ Section Heading Correct', faqHeading.includes('Frequently Asked Questions'), faqHeading);

  const faqButtons = faqSection.locator('button[id^="faq-btn-"]');
  const faqCount = await faqButtons.count();
  check('All 8 FAQ Items Rendered', faqCount === 8, `Count: ${faqCount}`);

  // First FAQ should be expanded by default
  const firstFaqExpanded = await faqButtons.first().getAttribute('aria-expanded');
  check('First FAQ Item Expanded by Default', firstFaqExpanded === 'true');

  const firstAnswerVisible = await page.locator('#faq-answer-0').isVisible();
  check('First FAQ Answer Panel Visible', firstAnswerVisible);

  // Test toggling second FAQ item
  console.log('Testing FAQ accordion toggle...');
  await faqButtons.nth(1).click();
  await page.waitForTimeout(300);
  const secondFaqExpanded = await faqButtons.nth(1).getAttribute('aria-expanded');
  check('Second FAQ Expanded on Click', secondFaqExpanded === 'true');

  const firstFaqClosed = await faqButtons.first().getAttribute('aria-expanded');
  check('Previous FAQ Closed on New Accordion Click', firstFaqClosed === 'false');

  // Capture FAQ Section Screenshot
  await faqSection.scrollIntoViewIfNeeded();
  await page.waitForTimeout(300);
  await page.screenshot({ path: path.join(screenshotsDir, 'section_faq_accordion.png') });
  console.log('Saved screenshot: screenshots_verification/section_faq_accordion.png');

  // 14. Verify Bottom CTA Banner
  const bottomCta = await page.locator('.sh-bottom-cta-banner-exact').count();
  check('Bottom CTA Banner Preserved', bottomCta > 0);

  // 15. Verify Footer & Social Icons
  const footer = page.locator('footer');
  check('Footer Present', (await footer.count()) > 0);

  const followLabel = await footer.locator('text=Follow ServiceHub').count();
  check('"Follow ServiceHub" Label in Brand Area', followLabel > 0);

  const facebookIcon = await footer.locator('a[aria-label="Follow ServiceHub on Facebook"]').count();
  check('Facebook Social Icon Present', facebookIcon > 0);

  const instagramIcon = await footer.locator('a[aria-label="Follow ServiceHub on Instagram"]').count();
  check('Instagram Social Icon Present', instagramIcon > 0);

  const googleIcon = await footer.locator('a[aria-label="Visit ServiceHub on Google Business Profile"]').count();
  check('Google Business Profile Icon Present', googleIcon > 0);

  const helpCenterLink = await footer.locator('button[aria-label="Open ServiceHub Help Center"]').count();
  check('Footer Quick "Visit Help Center" Link Present', helpCenterLink > 0);

  // Capture Footer Screenshot
  await footer.scrollIntoViewIfNeeded();
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(screenshotsDir, 'footer_with_social_icons.png') });
  console.log('Saved screenshot: screenshots_verification/footer_with_social_icons.png');

  // Full page desktop screenshot
  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(400);
  await page.screenshot({ path: path.join(screenshotsDir, 'full_enhanced_landing_page.png'), fullPage: true });
  console.log('Saved screenshot: screenshots_verification/full_enhanced_landing_page.png');

  // 16. Test Responsive Layouts
  console.log('Testing Mobile Viewport (375x812)...');
  await page.setViewportSize({ width: 375, height: 812 });
  await page.waitForTimeout(500);

  const mobileOverflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > window.innerWidth;
  });
  check('Mobile Viewport: Zero Horizontal Overflow', !mobileOverflow);

  await page.screenshot({ path: path.join(screenshotsDir, 'mobile_landing_page.png'), fullPage: true });
  console.log('Saved screenshot: screenshots_verification/mobile_landing_page.png');

  console.log('Testing Tablet Viewport (768x1024)...');
  await page.setViewportSize({ width: 768, height: 1024 });
  await page.waitForTimeout(500);

  const tabletOverflow = await page.evaluate(() => {
    return document.documentElement.scrollWidth > window.innerWidth;
  });
  check('Tablet Viewport: Zero Horizontal Overflow', !tabletOverflow);

  // 17. Verify Console Errors
  const relevantErrors = consoleErrors.filter(
    (e) => !e.includes('net::ERR_') && !e.includes('404') && !e.includes('favicon')
  );
  check('Zero Critical Console Errors', relevantErrors.length === 0, relevantErrors.join(', '));

  await browser.close();

  console.log('\n--- VERIFICATION SUMMARY ---');
  console.log(`Total Checks: ${results.checks.length}`);
  console.log(`Passed: ${results.checks.filter((c) => c.pass).length}`);
  console.log(`Failed: ${results.errors.length}`);
  if (results.errors.length > 0) {
    console.error('Failed checks:', results.errors);
    process.exit(1);
  } else {
    console.log('ALL ENTERPRISE VERIFICATION CHECKS PASSED PERFECLTY! 🎉');
  }
})();
