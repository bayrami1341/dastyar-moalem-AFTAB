import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const HTML_PATH = path.resolve(
  process.cwd(),
  'public/assets/aistudio/word-jumble-aftab-master-v2_d75fcea7.html'
);

const html = fs.readFileSync(HTML_PATH, 'utf-8');

function extractScriptById(id: string): string {
  const re = new RegExp(`<script[^>]*id=["']${id}["'][^>]*>([\\s\\S]*?)<\\/script>`, 'i');
  const m = html.match(re);
  assert.ok(m, `Script #${id} must exist in standalone HTML`);
  return m[1];
}

function loadKernelAndCartridge() {
  const sandbox: Record<string, unknown> = {
    console,
    Math,
    Date,
    Object,
    Array,
    String,
    Number,
    RegExp,
    JSON
  };
  sandbox.window = sandbox;
  sandbox.self = sandbox;
  sandbox.globalThis = sandbox;

  const ctx = vm.createContext(sandbox);
  vm.runInContext(extractScriptById('aftab-math-kit'), ctx);
  vm.runInContext(extractScriptById('word-jumble-cartridge'), ctx);

  return {
    AftabMath: sandbox.AftabMath as {
      version: string;
      toFa: (n: number | string) => string;
      toEn: (s: string) => string;
      numToWord: (n: number | string) => string;
      AvakhanNorm: {
        normalizePersian: (s: string) => string;
        tokenize: (w: string) => string[];
        equals: (a: string, b: string) => boolean;
      };
      diagnoseWordError: (
        target: string,
        submitted: string,
        history: Array<{ correct: boolean; code: string | null }>
      ) => { topCode: string | null; confidence: number; candidates: Array<{ code: string; confidence: number }> };
      buildAnalyticsSchemaV1: (input: Record<string, unknown>) => {
        student: null;
        summary: { mastery_assessed: boolean; attempts: number; correct: number; wrong: number };
      };
    },
    AFTAB_CARTRIDGE: sandbox.AFTAB_CARTRIDGE as {
      meta: { id: string; codeId: string; grades: number[]; itemsPerRound: number };
      rawBank: Array<{
        id: string;
        grade: number;
        word: string;
        clue: string;
        syllables: string[];
        skill: string;
        source: string;
      }>;
      renderStage: (...args: unknown[]) => void;
      highlightHint: (...args: unknown[]) => void;
      renderHelper: (...args: unknown[]) => void;
    }
  };
}

test('O2 [wj-o2-persian-arabic-normalization]: normalizes Arabic/Persian chars & proves doesNot edge cases', () => {
  const { AftabMath } = loadKernelAndCartridge();
  const { AvakhanNorm } = AftabMath;

  // Intended normalization: Arabic kaf/yeh and diacritics
  assert.equal(AvakhanNorm.equals('کتاب', 'كتاب'), true);
  assert.equal(AvakhanNorm.equals('پاییز', 'پاييز'), true);
  assert.equal(AvakhanNorm.equals('مداد', 'مِداد'), true);

  // Documented doesNot[1] proof: hamzeh-yeh, alef-maddah, and ZWNJ/space are collapsed
  assert.equal(AvakhanNorm.equals('مسئولیت', 'مسیولیت'), true);
  assert.equal(AvakhanNorm.equals('آسمان', 'اسمان'), true);
  assert.deepEqual(AvakhanNorm.tokenize('کتاب‌خانه'), ['ک', 'ت', 'ا', 'ب', 'خ', 'ا', 'ن', 'ه']);
});

test('O2 [wj-o2-safe-error-no-penalty]: diagnoses all 5 orthographic error classes & never decrements score', () => {
  const { AftabMath } = loadKernelAndCartridge();

  assert.equal(AftabMath.diagnoseWordError('صداقت', 'صداق', []).topCode, 'incomplete_word_length');
  assert.equal(AftabMath.diagnoseWordError('قلم', 'قلمم', []).topCode, 'extra_letter_added');
  assert.equal(AftabMath.diagnoseWordError('صداقت', 'سداقت', []).topCode, 'homophone_letter_confusion');
  assert.equal(AftabMath.diagnoseWordError('کتاب', 'کتبا', []).topCode, 'letter_transposition');
  assert.equal(AftabMath.diagnoseWordError('کتاب', 'کباب', []).topCode, 'orthographic_substitution');

  // Bayesian history weight increases confidence on repeated misconception
  const first = AftabMath.diagnoseWordError('صداقت', 'سداقت', []);
  const repeated = AftabMath.diagnoseWordError('صداقت', 'سداقت', [
    { correct: false, code: 'homophone_letter_confusion' }
  ]);
  assert.ok(repeated.confidence > first.confidence);

  // Shell contract check: handleWordSubmit never subtracts score
  const shellCode = extractScriptById('aftab-universal-shell');
  assert.equal(/state\.score\s*-=/.test(shellCode), false);

  // Analytics privacy & mastery contract
  const report = AftabMath.buildAnalyticsSchemaV1({
    grade: 3,
    events: [
      { correct: false, code: 'homophone_letter_confusion', skill: 'homophone_sad' },
      { correct: true, code: null, skill: 'homophone_sad' }
    ]
  });
  assert.equal(report.student, null);
  assert.equal(report.summary.mastery_assessed, false);
  assert.equal(report.summary.attempts, 2);
});

test('O2 [wj-o2-clock-pause-fatigue-180s]: verifies clock pause conditions & 180s fatigue threshold', () => {
  const shellCode = extractScriptById('aftab-universal-shell');
  assert.match(shellCode, /function shouldClockRun\(\)/);
  assert.match(shellCode, /!document\.hidden && !anyModalOpen && !teacherOpen && !fatigueOpen/);
  assert.match(shellCode, /if \(sec >= 180 && !state\.fatigueShown\)/);
  assert.match(shellCode, /setInterval\(syncClock, 500\)/);
});

test('O2 [wj-o2-two-tier-hint-scaffold]: verifies frozen cartridge bank integrity & two-tier hint structure', () => {
  const { AFTAB_CARTRIDGE, AftabMath } = loadKernelAndCartridge();

  assert.equal(Object.isFrozen(AFTAB_CARTRIDGE), true);
  assert.equal(AFTAB_CARTRIDGE.meta.itemsPerRound, 5);
  assert.equal(AFTAB_CARTRIDGE.rawBank.length, 60);

  // Exactly 10 words per grade 1..6, single-word, no digits, all marked illustrative_unverified
  for (let g = 1; g <= 6; g++) {
    const items = AFTAB_CARTRIDGE.rawBank.filter(x => x.grade === g);
    assert.equal(items.length, 10, `Grade ${g} must have exactly 10 items`);
    for (const item of items) {
      assert.equal(item.source, 'illustrative_unverified');
      assert.equal(/[\s\u200c0-9۰-۹]/.test(item.word), false);
      assert.ok(AftabMath.AvakhanNorm.tokenize(item.word).length >= 3);
      assert.ok(item.syllables.length >= 2);
    }
  }

  // Verify highlightHint tier 1 vs tier 2 behavior without mutating target word into solved state
  const cartridgeCode = extractScriptById('word-jumble-cartridge');
  assert.match(cartridgeCode, /if \(level === 1\)/);
  assert.match(cartridgeCode, /applyFirstLetterGlow\(stageEl, item\)/);
  assert.match(cartridgeCode, /candidateBtn\.classList\.add\('hint-glow'\)/);
});

test('O2 [wj-o2-student-export-isolation]: verifies teacher-only stripping & XSS escaping in student exporter', () => {
  const teacherCode = extractScriptById('word-jumble-teacher');
  assert.match(teacherCode, /const cleanTemplate = document\.documentElement\.cloneNode\(true\)/);
  assert.match(teacherCode, /clone\.querySelectorAll\('\[data-teacher-only\]'\)\.forEach\(el => el\.remove\(\)\)/);
  assert.match(teacherCode, /replace\(\/<\/g, '\\\\u003c'\)/);
  assert.match(teacherCode, /replace\(\/>\/g, '\\\\u003e'\)/);
  assert.match(teacherCode, /replace\(\/&\/g, '\\\\u0026'\)/);
  assert.match(teacherCode, /replace\(\/\\u2028\/g, '\\\\u2028'\)/);
  assert.match(teacherCode, /replace\(\/\\u2029\/g, '\\\\u2029'\)/);
});
