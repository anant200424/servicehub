const fs = require('fs');
const path = require('path');

const filePath = path.resolve(__dirname, '../web/src/data/customerServicesData.ts');
let content = fs.readFileSync(filePath, 'utf8');

const idMap = {
  'ac-gas-leak-repair': '6ac32f7674b9a3438ccd6838',
  'split-ac-installation': '6ac32f7674b9a3438ccd683a',
  'inverter-pcb-board-diagnostic-repair': '6ac32f7674b9a3438ccd683b',
  'washing-machine-drum-descaling-repair': '6ac32f7674b9a3438ccd683d',
  'refrigerator-gas-charging-thermostat-repair': '6ac32f7674b9a3438ccd683e',
  'kitchen-chimney-degreasing': '6ac32f7674b9a3438ccd683f',
  'bathroom-hard-water-scrub': '6ac32f7674b9a3438ccd6840',
  'sofa-upholstery-shampooing': '6ac32f7674b9a3438ccd6841',
  'balcony-pressure-wash-glass-buffing': '6ac32f7674b9a3438ccd6842',
  'hardwood-marble-floor-polishing': '6ac32f7674b9a3438ccd6843',
  'electrical-safety-audit': '6ac32f7674b9a3438ccd6844',
  'inverter-battery-setup': '6ac32f7774b9a3438ccd6845',
  'ceiling-fan-chandelier-mounting': '6ac32f7774b9a3438ccd6846',
  'smart-home-wifi-automation-setup': '6ac32f7774b9a3438ccd6847',
  'drain-unclogging-jet-clearing': '6ac32f7774b9a3438ccd6848',
  'bathroom-cp-fitting-mixer-install': '6ac32f7774b9a3438ccd6849',
  'overhead-water-tank-cleaning': '6ac32f7774b9a3438ccd684a',
  'ro-water-purifier-filter-membrane-replacement': '6ac32f7774b9a3438ccd684b',
  'detan-head-massage-facial': '6ac32f7774b9a3438ccd684c',
  'deep-tissue-stress-relief-body-massage': '6ac32f7774b9a3438ccd684d',
  'keratin-hair-spa-smoothing-therapy': '6ac32f7774b9a3438ccd684e',
  'cockroach-ant-pest-treatment': '6ac32f7774b9a3438ccd684f',
  'bed-bug-thermal-vapor-treatment': '6ac32f7774b9a3438ccd6850',
  'termite-drill-chemical-barrier-treatment': '6ac32f7774b9a3438ccd6851',
  'door-lock-handle-hinge-repair': '6ac32f7774b9a3438ccd6852',
  'wardrobe-sliding-channel-alignment': '6ac32f7774b9a3438ccd6853'
};

let replacedCount = 0;
for (const [slug, realId] of Object.entries(idMap)) {
  const blockRegex = new RegExp(`id:\\s*['"]srv-[^'"]+['"],\\s*_id:\\s*['"]srv-[^'"]+['"],([\\s\\S]*?slug:\\s*['"]${slug}['"])`, 'g');
  if (blockRegex.test(content)) {
    content = content.replace(blockRegex, `id: '${realId}',\n    _id: '${realId}',$1`);
    replacedCount++;
  }
}

fs.writeFileSync(filePath, content, 'utf8');
console.log(`Successfully replaced ${replacedCount} service IDs with real MongoDB ObjectIds!`);
