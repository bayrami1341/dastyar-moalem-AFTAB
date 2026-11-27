import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  analyzeGameHtml,
  compareFilePair,
  computeLineSimilarity,
  offsetToLine
} from './evidenceExtractor';

const WORD_JUMBLE_PATH = path.resolve(
  process.cwd(),
  'public/assets/aistudio/word-jumble-aftab-master-v2_d75fcea7.html'
);

test('offsetToLine maps byte/char offsets to accurate 1-based line numbers', () => {
  const sample = 'line1\nline2\nline3';
  assert.equal(offsetToLine(sample, 0), 1);
  assert.equal(offsetToLine(sample, 6), 2);
  assert.equal(offsetToLine(sample, 12), 3);
});

test('analyzeGameHtml extracts bounded evidence on real word-jumble standalone HTML', () => {
  const html = fs.readFileSync(WORD_JUMBLE_PATH, 'utf-8');
  const result = analyzeGameHtml('word-jumble-aftab-master-v2_d75fcea7.html', html);

  assert.equal(result.title, 'جورچین واژگان فارسی آفتاب | Word Jumble Pro');
  assert.equal(result.cartridgeSlice.found, true);
  assert.equal(result.cartridgeSlice.scriptId, 'word-jumble-cartridge');
  assert.equal(result.exportedKeys.length, 8);
  assert.deepEqual(result.exportedKeys, [
    'meta',
    'rawBank',
    'renderStage',
    'highlightHint',
    'renderHelper',
    'selectByKeyboard',
    'backspaceByKeyboard',
    'submitByKeyboard'
  ]);
  assert.equal(result.meta.codeId, 'AFTAB-CARTRIDGE-WORD-JUMBLE-V1');
  assert.deepEqual(result.meta.grades, [1, 2, 3, 4, 5, 6]);
  assert.equal(result.meta.itemsPerRound, 5);
  assert.equal(result.generatorHits.length, 0);
  assert.equal(result.rawBankCount, 60);
  assert.deepEqual(result.rawBankGrades, { 1: 10, 2: 10, 3: 10, 4: 10, 5: 10, 6: 10 });
  assert.deepEqual(result.rawBankSources, ['illustrative_unverified']);
  assert.equal(result.timerSignals.sessionMinutes, null);
  assert.equal(result.timerSignals.sessionMinutesStatus, 'unmeasured');
  assert.equal(result.timerSignals.fatigueThresholdSec, 180);
  assert.equal(result.cspPresent, true);
  assert.equal(result.offlineComplete, true);
  assert.equal(result.networkHits.length, 0);
  assert.match(result.kernelVersion, /2\.2\.0-avakhan/);
  assert.ok(result.kernelWarning !== null);
  assert.ok(result.card.evidence.length >= 7);
});

test('Rule 5: rejects duplicate game versions exceeding 80% line similarity', () => {
  const base = Array.from({ length: 100 }, (_, i) => `const line_${i} = ${i};`).join('\n');
  const variant = Array.from({ length: 100 }, (_, i) =>
    i < 88 ? `const line_${i} = ${i};` : `const changed_${i} = ${i * 2};`
  ).join('\n');

  const cmp = compareFilePair(
    { name: 'bazi-kart.html', content: base },
    { name: 'student.html', content: variant }
  );
  assert.ok(cmp.ratio > 0.8);
  assert.equal(cmp.exceedsRejectionThreshold, true);
  assert.match(cmp.verdict, /تصمیم گرفته شود/);
});

test('Rule 5: detects external CDN/network URLs while ignoring SVG XML namespace', () => {
  const html = `<!doctype html><html><head><title>Test</title>
  <script src="https://cdn.tailwindcss.com"></script></head>
  <body><svg xmlns="http://www.w3.org/2000/svg"></svg></body></html>`;
  const result = analyzeGameHtml('test.html', html);
  assert.equal(result.offlineComplete, false);
  assert.equal(result.networkHits.length, 1);
  assert.equal(result.networkHits[0].match, 'https://cdn.tailwindcss.com');
  assert.equal(computeLineSimilarity(html, html), 1);
});

test('Rule 4: distinguishes optional default-off timer (assumed) vs default-on timer (declared)', () => {
  const offHtml = `<!doctype html><html><head><title>T1</title></head><body>
    <input id="chkTimer" type="checkbox"><input id="timerSec" value="300"></body></html>`;
  const onHtml = `<!doctype html><html><head><title>T2</title></head><body>
    <input id="chkTimer" type="checkbox" checked><input id="timerSec" value="300"></body></html>`;

  const offRes = analyzeGameHtml('t1.html', offHtml);
  const onRes = analyzeGameHtml('t2.html', onHtml);

  assert.equal(offRes.timerSignals.sessionMinutes, 5);
  assert.equal(offRes.timerSignals.sessionMinutesStatus, 'assumed');
  assert.equal(onRes.timerSignals.sessionMinutes, 5);
  assert.equal(onRes.timerSignals.sessionMinutesStatus, 'declared');
});
