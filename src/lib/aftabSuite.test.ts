import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  buildAnalyticsReport,
  compareExact,
  diagnoseMisconception,
  evaluateExact,
  getScaffoldMessage
} from './aftabMathV24';
import { getItemsForGrade, getSupportedGrades, parseCartridgeSource } from './cartridgeEngine';
import {
  auditSourceFile,
  PARALLEL_BROKEN_STUBS,
  runAftabMathV24Suite,
  STANDALONE_AFTAB_MATH_V24_JS
} from './gateG0Auditor';
import { crc32, MiniZip } from './miniZip';

test('AftabMath v2.4 passes all 24 exact rational test cases including 1/2% and 20-digit BigInt', () => {
  const results = runAftabMathV24Suite();
  assert.equal(results.length, 24);
  for (const r of results) {
    assert.equal(r.passed, true, `Case ${r.id} (${r.labelFa}) failed: ${r.left} vs ${r.right}`);
  }
  const halfPct = evaluateExact('1/2%');
  assert.deepEqual(halfPct, { n: 1n, d: 200n });
  assert.equal(compareExact('0.1 + 0.2', '0.3'), 0);
});

test('Three-tier cognitive scaffolding protects independence on attempts 1-2 and diagnoses on attempt 3', () => {
  const t1 = getScaffoldMessage(1, '3 * 4', '12', '7', 'سه دسته چهارتایی');
  assert.equal(t1.tier, 1);
  assert.equal(t1.diagnosis, null);

  const t2 = getScaffoldMessage(2, '3 * 4', '12', '7', 'سه دسته چهارتایی');
  assert.equal(t2.tier, 2);
  assert.equal(t2.diagnosis, null);

  const t3 = getScaffoldMessage(3, '3 * 4', '12', '7', 'سه دسته چهارتایی');
  assert.equal(t3.tier, 3);
  assert.equal(t3.diagnosis?.code, 'E_ADD_CONFUSION');
  assert.ok(t3.message.includes('سه دسته چهارتایی'));

  assert.equal(diagnoseMisconception('1/5 + 2/5', '3/5', '3/10').code, 'E_FRAC_ADD_ACROSS');
  assert.equal(diagnoseMisconception('6 * 10', '60', '600').code, 'E_PLACE_SHIFT');
  assert.equal(diagnoseMisconception('7 * 0', '0', '7').code, 'E_ZERO_PROPERTY');
});

test('buildAnalyticsReport emits valid aftab.analytics/v1 schema', () => {
  const report = buildAnalyticsReport('tarazoo', 'کارگاه ترازوی تعادل', 3, [
    { itemId: '1', question: '3 * 4', skillLabel: 'ضرب', attempts: 1, solved: true, detectedCodes: [] },
    {
      itemId: '2',
      question: '6 * 10',
      skillLabel: 'ارزش مکانی',
      attempts: 3,
      solved: true,
      detectedCodes: ['E_PLACE_SHIFT']
    }
  ]);
  assert.equal(report.schema, 'aftab.analytics/v1');
  assert.equal(report.summary.accuracy, 50);
  assert.deepEqual(report.summary.mastered, ['ضرب']);
  assert.deepEqual(report.summary.needsWork, ['ارزش مکانی']);
  assert.deepEqual(report.cognitive_diagnosis.detected_misconceptions, ['E_PLACE_SHIFT']);
  assert.equal(report.cognitive_diagnosis.recommended_cpa_remedy.length, 1);
});

test('All 6 real cartridges in /cartridges/ pass Gate G0 v2.0 and load playable items', () => {
  const dir = path.resolve(process.cwd(), 'cartridges');
  const files = fs.readdirSync(dir).filter(f => f.endsWith('.cartridge.js')).sort();
  assert.equal(files.length, 6);

  for (const fn of files) {
    const src = fs.readFileSync(path.join(dir, fn), 'utf-8');
    const report = auditSourceFile(`cartridges/${fn}`, src);
    assert.equal(report.passed, true, `${fn} failed Gate G0: ${JSON.stringify(report.findings)}`);

    const loaded = parseCartridgeSource({
      filename: `cartridges/${fn}`,
      sourceCode: src,
      skillLabelFa: 'آزمون',
      curriculumFocusFa: 'آزمون'
    });
    const grades = getSupportedGrades(loaded);
    assert.ok(grades.length > 0, `${fn} has no supported grades`);

    const items = getItemsForGrade(loaded, grades[0], 6);
    assert.ok(items.length > 0, `${fn} produced zero items for grade ${grades[0]}`);
    assert.equal(loaded.isCorrect(items[0], items[0].t), true, `${fn} failed isCorrect on its own target`);
  }
});

test('Gate G0 v2.0 catches all 6 broken stubs from the parallel package (SYNTAX_VALID + CARTRIDGE_CONTRACT)', () => {
  assert.equal(PARALLEL_BROKEN_STUBS.length, 6);
  for (const stub of PARALLEL_BROKEN_STUBS) {
    const report = auditSourceFile(stub.filename, stub.sourceCode);
    assert.equal(report.passed, false);
    const syn = report.findings.find(f => f.code === 'SYNTAX_VALID');
    const ctr = report.findings.find(f => f.code === 'CARTRIDGE_CONTRACT');
    assert.equal(syn?.status, 'FAIL');
    assert.equal(ctr?.status, 'FAIL');
  }
});

test('Standalone AftabMath v2.4 script passes syntax and offline audit', () => {
  const report = auditSourceFile('tools/aftab-math-v2.4.js', STANDALONE_AFTAB_MATH_V24_JS);
  assert.equal(report.passed, true, JSON.stringify(report.findings));
});

test('MiniZip produces valid PKZip structure with UTF-8 flag and accurate CRC-32', () => {
  assert.equal(crc32(new TextEncoder().encode('123456789')), 0xcbf43926);

  const zip = new MiniZip();
  zip.addFile('cartridges/ghanadi.cartridge.js', 'window.AFTAB_CARTRIDGE = {};');
  zip.addFile('شناسنامه.md', 'متن فارسی');
  const bytes = zip.buildBytes();
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);

  // Local file header signature PK\x03\x04
  assert.equal(view.getUint32(0, true), 0x04034b50);
  // UTF-8 flag bit 11 (0x0800)
  assert.equal(view.getUint16(6, true), 0x0800);
  // End of Central Directory signature PK\x05\x06 at tail - 22
  assert.equal(view.getUint32(bytes.length - 22, true), 0x06054b50);
  assert.equal(view.getUint16(bytes.length - 14, true), 2);
});
