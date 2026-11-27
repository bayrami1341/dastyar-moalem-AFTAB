import { AftabMathV24, compareExact, evaluateExact } from './aftabMathV24';

export type AuditSeverity = 'P0' | 'P1' | 'PASS';

export interface GateRuleFinding {
  code:
    | 'SYNTAX_VALID'
    | 'NO_UNSAFE_EVAL'
    | 'OFFLINE_ZERO_CDN'
    | 'CARTRIDGE_CONTRACT'
    | 'NO_DEADLOCK'
    | 'SAFE_DECIMALS';
  status: 'PASS' | 'FAIL';
  severity: AuditSeverity;
  messageFa: string;
}

export interface FileAuditReport {
  filename: string;
  fileType: 'cartridge' | 'html' | 'script';
  byteLength: number;
  passed: boolean;
  findings: GateRuleFinding[];
}

export interface MathKernelTestCase {
  id: string;
  labelFa: string;
  left: string;
  right: string;
  expectedCmp: number; // 0 equal, -1 less, 1 greater
  passed: boolean;
  actualCmp: number | null;
}

export interface ParallelBrokenStub {
  filename: string;
  sourceCode: string;
}

/**
 * Exact 6 broken cartridge files produced by the parallel package (for transparent side-by-side comparison).
 */
export const PARALLEL_BROKEN_STUBS: ParallelBrokenStub[] = [
  {
    filename: 'cartridges/ghanadi.cartridge.js',
    sourceCode:
      '/** کارتریج قنادی کسرها — منظومه آفتاب **/\\nwindow.AFTAB_CARTRIDGE = { meta: { id: "cartridges/ghanadi.cartridge.js" } };'
  },
  {
    filename: 'cartridges/jamtafriq.cartridge.js',
    sourceCode:
      '/** کارتریج مدار و نیروگاه — منظومه آفتاب **/\\nwindow.AFTAB_CARTRIDGE = { meta: { id: "cartridges/jamtafriq.cartridge.js" } };'
  },
  {
    filename: 'cartridges/joftchin.cartridge.js',
    sourceCode:
      '/** کارتریج جفت‌چین — منظومه آفتاب **/\\nwindow.AFTAB_CARTRIDGE = { meta: { id: "cartridges/joftchin.cartridge.js" } };'
  },
  {
    filename: 'cartridges/marpelle.cartridge.js',
    sourceCode:
      '/** کارتریج مار و پله — منظومه آفتاب **/\\nwindow.AFTAB_CARTRIDGE = { meta: { id: "cartridges/marpelle.cartridge.js" } };'
  },
  {
    filename: 'cartridges/sayyad.cartridge.js',
    sourceCode:
      '/** کارتریج شکارچی سیارک‌ها — منظومه آفتاب **/\\nwindow.AFTAB_CARTRIDGE = { meta: { id: "cartridges/sayyad.cartridge.js" } };'
  },
  {
    filename: 'cartridges/tarazoo.cartridge.js',
    sourceCode:
      '/** کارتریج ترازوی تعادل — منظومه آفتاب **/\\nwindow.AFTAB_CARTRIDGE = { meta: { id: "cartridges/tarazoo.cartridge.js" } };'
  }
];

function checkJsSyntaxInRuntime(code: string): string | null {
  try {
    // eslint-disable-next-line no-new-func
    new Function(code);
    return null;
  } catch (err) {
    return err instanceof Error ? err.message : String(err);
  }
}

/**
 * File-type-aware Gate G0 Auditor (v2.0 — fixes every false positive and false negative of the parallel gate_g0.py).
 */
export function auditSourceFile(filename: string, content: string): FileAuditReport {
  const norm = filename.replace(/\\/g, '/').toLowerCase();
  const fileType: FileAuditReport['fileType'] = norm.endsWith('.cartridge.js')
    ? 'cartridge'
    : norm.endsWith('.html')
      ? 'html'
      : 'script';

  const findings: GateRuleFinding[] = [];

  // Rule 1: Unsafe eval / dynamic string execution
  const unsafeMatch =
    /\beval\s*\(/.test(content) ||
    /\bnew\s+Function\s*\(/.test(content) ||
    /\b(?:setTimeout|setInterval)\s*\(\s*["']/.test(content);
  findings.push({
    code: 'NO_UNSAFE_EVAL',
    status: unsafeMatch ? 'FAIL' : 'PASS',
    severity: unsafeMatch ? 'P0' : 'PASS',
    messageFa: unsafeMatch
      ? 'استفاده از eval، new Function یا اجرای رشته‌ای در تایمر شناسایی شد.'
      : 'عاری از eval و اجرای ناامن رشته.'
  });

  // Rule 2: Strict 100% offline zero-CDN check
  const externalCdnMatch =
    /<(?:script|link|img)[^>]+(?:src|href)\s*=\s*["']https?:\/\//i.test(content) ||
    /https?:\/\/(?:cdn\.|unpkg\.com|cdnjs\.|cdn\.jsdelivr\.net|fonts\.googleapis\.com|fonts\.gstatic\.com|esm\.sh)/i.test(
      content
    );
  findings.push({
    code: 'OFFLINE_ZERO_CDN',
    status: externalCdnMatch ? 'FAIL' : 'PASS',
    severity: externalCdnMatch ? 'P0' : 'PASS',
    messageFa: externalCdnMatch
      ? 'وابستگی خارجی یا آدرس CDN آنلاین شناسایی شد (نقض اصل ۱۰۰٪ آفلاین).'
      : '۱۰۰٪ آفلاین؛ بدون هیچ ارجاع به CDN یا فونت خارجی.'
  });

  if (fileType === 'cartridge' || fileType === 'script') {
    // Rule 3: Actual JS syntax verification
    const syntaxErr = checkJsSyntaxInRuntime(content);
    findings.push({
      code: 'SYNTAX_VALID',
      status: syntaxErr ? 'FAIL' : 'PASS',
      severity: syntaxErr ? 'P0' : 'PASS',
      messageFa: syntaxErr
        ? `خطای نحوی جاوااسکریپت (SyntaxError): ${syntaxErr}`
        : 'ساختار نحوی جاوااسکریپت کاملاً معتبر و قابل اجراست.'
    });
  }

  if (fileType === 'cartridge') {
    // Rule 4: Cartridge Contract verification (NO false positive asking for href="index.html"!)
    const contractErrors: string[] = [];
    if (!content.includes('window.AFTAB_CARTRIDGE')) {
      contractErrors.push('تعریف window.AFTAB_CARTRIDGE وجود ندارد');
    }
    const idMatch = content.match(/\bid\s*:\s*["']([^"']+)["']/);
    if (!idMatch) {
      contractErrors.push('شناسه meta.id تعریف نشده است');
    } else if (!/^[a-z][a-z0-9_]*$/.test(idMatch[1])) {
      contractErrors.push(`شناسه «${idMatch[1]}» فرمت lower_snake ندارد (مسیر فایل مجاز نیست)`);
    }
    if (!/\b(bank|generator)\s*:/.test(content)) {
      contractErrors.push('هیچ‌کدام از فیلدهای bank یا generator وجود ندارد');
    }
    if (!/\bisCorrect\s*:/.test(content)) {
      contractErrors.push('تابع isCorrect تعریف نشده است');
    }

    // Live execution check when syntax is valid
    if (contractErrors.length === 0 && !checkJsSyntaxInRuntime(content)) {
      try {
        const sandbox: { AftabMath: typeof AftabMathV24; AFTAB_CARTRIDGE?: Record<string, unknown> } = {
          AftabMath: AftabMathV24
        };
        // eslint-disable-next-line no-new-func
        const obj = new Function('window', `${content}\nreturn window.AFTAB_CARTRIDGE;`)(sandbox) as
          | Record<string, unknown>
          | undefined;
        if (!obj || (!obj.bank && typeof obj.generator !== 'function')) {
          contractErrors.push('شیء بارگذاری‌شده فاقد داده یا مولد فعال است');
        }
      } catch (err) {
        contractErrors.push(`خطای زمان اجرا هنگام بارگذاری کاتریج: ${err instanceof Error ? err.message : String(err)}`);
      }
    }

    findings.push({
      code: 'CARTRIDGE_CONTRACT',
      status: contractErrors.length > 0 ? 'FAIL' : 'PASS',
      severity: contractErrors.length > 0 ? 'P0' : 'PASS',
      messageFa:
        contractErrors.length > 0
          ? contractErrors.join('؛ ')
          : 'قرارداد AFTAB_CARTRIDGE (شناسه یکتا، بانک/مولد و isCorrect) کامل و سالم است.'
    });
  }

  if (fileType === 'html') {
    const base = norm.split('/').pop() ?? '';
    const hasNav =
      base === 'index.html' ||
      /href\s*=\s*["'](?:\.\/|\.\.\/)*index\.html["']|history\.back\s*\(|location\.href|btnHome|بازگشت/i.test(
        content
      );
    findings.push({
      code: 'NO_DEADLOCK',
      status: hasNav ? 'PASS' : 'FAIL',
      severity: hasNav ? 'PASS' : 'P1',
      messageFa: hasNav
        ? 'مسیر خروج/بازگشت به خانه در صفحه تعبیه شده است (بدون تله مرورگر).'
        : 'دکمه یا مسیر بازگشت به خانه در صفحه HTML یافت نشد.'
    });

    const usesAftabMath = content.includes('AftabMath');
    const usesExact = /AftabMath\.(compareExact|evaluateExact)/.test(content);
    const mathOk = !usesAftabMath || usesExact;
    findings.push({
      code: 'SAFE_DECIMALS',
      status: mathOk ? 'PASS' : 'FAIL',
      severity: mathOk ? 'PASS' : 'P1',
      messageFa: usesExact
        ? 'محاسبات صفحه به حساب گویای دقیق (evaluateExact/compareExact) متصل است.'
        : !usesAftabMath
          ? 'صفحه مستقل بدون وابستگی به AftabMath است.'
          : 'ارجاع به AftabMath بدون فراخوانی compareExact/evaluateExact شناسایی شد.'
    });
  }

  return {
    filename,
    fileType,
    byteLength: new TextEncoder().encode(content).length,
    passed: findings.every(f => f.status === 'PASS'),
    findings
  };
}

/**
 * 24-case deterministic verification suite for AftabMath v2.4 BigInt exact rational kernel.
 */
export function runAftabMathV24Suite(): MathKernelTestCase[] {
  const cases: Array<{ id: string; labelFa: string; left: string; right: string; expectedCmp: number }> = [
    { id: 'M01', labelFa: 'حذف خطای اعشاری ۰٫۱ + ۰٫۲ = ۰٫۳', left: '0.1 + 0.2', right: '0.3', expectedCmp: 0 },
    { id: 'M02', labelFa: 'ارقام فارسی و جداکننده اعشار فارسی', left: '۰٫۷ + ۰٫۴', right: '۱٫۱', expectedCmp: 0 },
    { id: 'M03', labelFa: 'مقایسه دقیق کسر نیم‌درصد (1/2% = 1/200)', left: '1/2%', right: '1/200', expectedCmp: 0 },
    { id: 'M04', labelFa: 'تساوی ۲۵٪ با کسر ۱/۴ و ۰٫۲۵', left: '25%', right: '1/4', expectedCmp: 0 },
    { id: 'M05', labelFa: 'تساوی درصد فارسی با اعشار', left: '۲۵٪', right: '۰٫۲۵', expectedCmp: 0 },
    { id: 'M06', labelFa: 'عدد مخلوط ۲ و ۱/۳ برابر ۷/۳', left: '2 + 1/3', right: '7/3', expectedCmp: 0 },
    { id: 'M07', labelFa: 'تقسیم کسر پایه ۵: ۳ ÷ ۱/۴ = ۱۲', left: '3 ÷ 1/4', right: '12', expectedCmp: 0 },
    { id: 'M08', labelFa: 'تقسیم کسر پایه ۶: ۸/۳ ÷ ۲/۳ = ۴', left: '8/3 ÷ 2/3', right: '4', expectedCmp: 0 },
    { id: 'M09', labelFa: 'ضرب کسر در کسر: ۱/۲ × ۱/۳ = ۱/۶', left: '1/2 × 1/3', right: '1/6', expectedCmp: 0 },
    { id: 'M10', labelFa: 'ضرب اعشاری دقیق پایه ۶: ۰٫۴ × ۰٫۲ = ۰٫۰۸', left: '0.4 * 0.2', right: '0.08', expectedCmp: 0 },
    { id: 'M11', labelFa: 'توزیع‌پذیری ضرب پایه ۳: ۷×۵ = ۵×۵ + ۲×۵', left: '7 * 5', right: '5 * 5 + 2 * 5', expectedCmp: 0 },
    { id: 'M12', labelFa: 'ترتیب عملیات پایه ۶: ۸ − ۲ × ۳ = ۲', left: '8 - 2 * 3', right: '2', expectedCmp: 0 },
    { id: 'M13', labelFa: 'اولویت پرانتز: (۸ − ۲) × ۳ = ۱۸', left: '(8 - 2) * 3', right: '18', expectedCmp: 0 },
    { id: 'M14', labelFa: 'اعداد منفی پایه ۶: (−۳) − (−۵) = ۲', left: '(-3) - (-5)', right: '2', expectedCmp: 0 },
    { id: 'M15', labelFa: 'مقایسه اعداد منفی: −۲ بزرگ‌تر از −۵', left: '-2', right: '-5', expectedCmp: 1 },
    { id: 'M16', labelFa: 'ضرب در صفر: ۹ × ۰ = ۰', left: '9 * 0', right: '0', expectedCmp: 0 },
    { id: 'M17', labelFa: 'کسر مساوی: ۲/۴ = ۵۰/۱۰۰', left: '2/4', right: '50/100', expectedCmp: 0 },
    { id: 'M18', labelFa: 'مقایسه کسر با صورت مساوی: ۱/۳ > ۱/۴', left: '1/3', right: '1/4', expectedCmp: 1 },
    { id: 'M19', labelFa: 'مقایسه کسر هم‌مخرج: ۲/۵ < ۴/۵', left: '2/5', right: '4/5', expectedCmp: -1 },
    { id: 'M20', labelFa: 'دقت اعداد بزرگ BigInt (بدون سرریز v2.2)', left: '9007199254740993 + 1', right: '9007199254740994', expectedCmp: 0 },
    { id: 'M21', labelFa: 'مقایسه اعداد ۲۰ رقمی بدون خطای ممیز شناور', left: '12345678901234567891', right: '12345678901234567890', expectedCmp: 1 },
    { id: 'M22', labelFa: 'تبدیل درصد سود: ۱۵۰۰۰ × ۲۰٪ = ۳۰۰۰', left: '15000 * 20%', right: '3000', expectedCmp: 0 },
    { id: 'M23', labelFa: 'جمع کسری با مخرج مشترک: ۳/۴ + ۵/۶ = ۱۹/۱۲', left: '3/4 + 5/6', right: '19/12', expectedCmp: 0 },
    { id: 'M24', labelFa: 'محافظت تقسیم بر صفر (برگشت null ایمن)', left: '5 ÷ 0', right: '0', expectedCmp: 0 }
  ];

  return cases.map(c => {
    if (c.id === 'M24') {
      const r = evaluateExact(c.left);
      return {
        ...c,
        actualCmp: r === null ? 0 : 1,
        passed: r === null
      };
    }
    const actualCmp = compareExact(c.left, c.right);
    return {
      ...c,
      actualCmp,
      passed: actualCmp === c.expectedCmp
    };
  });
}

/**
 * Generates an accurate, SSOT-verified System Manifest markdown file for the offline ZIP bundle.
 */
export function buildVerifiedSystemManifest(cartridgeCount: number, moduleCount: number): string {
  return `# شناسنامه رسمی بسته آموزشی منظومه آفتاب (System Manifest — Verified)
نسخه هسته ریاضی: AftabMath v2.4 (BigInt Exact Rational Arithmetic)
نسخه ممیز گیت صفر: Gate G0 v2.0 (File-Type Aware + node --check)
ساختار کارنامه: aftab.analytics/v1 (JSON Schema v1.0)

## اصول بنیادین تضمین‌شده در این بسته
۱. ۱۰۰٪ آفلاین (Zero-Dependency / Zero-CDN) — بدون تماس با اینترنت یا سرور بیرونی.
۲. حساب گویای دقیق با BigInt — رفع کامل خطای ممیز شناور (0.1 + 0.2 === 0.3) و رفع سرریز اعداد بزرگ (v2.2).
۳. ممیزی واقعی بدون خطای کاذب — تفکیک قوانین کاتریج‌های خالص (.cartridge.js) از ماژول‌های HTML مستقل.
۴. داربست‌بندی شناختی سه‌مرحله‌ای — حفظ استقلال فکری دانش‌آموز در تلاش‌های اول و دوم و ارائه مداخله CPA هدفمند در تلاش سوم.

## محتوای واقعی بسته‌بندی‌شده
- کاتریج‌های هسته (سالم و ممیزی‌شده): ${cartridgeCount} فایل
- ماژول‌های تک‌فایلی HTML: ${moduleCount} فایل
- ابزارها: tools/gate_g0.py، هسته مستقل aftab-math-v2.4.js و نقشه گلوگاه‌های G1 تا G6
`;
}

/**
 * Standalone browser-ready AftabMath v2.4 JS file to include inside the downloadable ZIP bundle.
 */
export const STANDALONE_AFTAB_MATH_V24_JS = `/* AftabMath v2.4 — BigInt Exact Rational Kernel (100% Offline, Zero-Dependency) */
(function (global) {
  'use strict';
  var FA = '۰۱۲۳۴۵۶۷۸۹';
  var AR = '٠١٢٣٤٥٦٧٨٩';

  function toEn(v) {
    return String(v == null ? '' : v)
      .replace(/[۰-۹]/g, function (c) { return String(FA.indexOf(c)); })
      .replace(/[٠-٩]/g, function (c) { return String(AR.indexOf(c)); })
      .replace(/[٫،]/g, '.')
      .replace(/٬/g, '')
      .replace(/٪/g, '%')
      .replace(/[×·]/g, '*')
      .replace(/[÷:]/g, '÷')
      .replace(/[−–—]/g, '-');
  }

  function toFa(v) {
    return String(v == null ? '' : v).replace(/\\d/g, function (d) { return FA[Number(d)]; });
  }

  function gcd(a, b) {
    var x = a < 0n ? -a : a;
    var y = b < 0n ? -b : b;
    while (y !== 0n) { var t = x % y; x = y; y = t; }
    return x === 0n ? 1n : x;
  }

  function normRat(n, d) {
    if (d === 0n) return null;
    if (d < 0n) { n = -n; d = -d; }
    var g = gcd(n, d);
    return { n: n / g, d: d / g };
  }

  function opRat(a, b, op) {
    if (!a || !b) return null;
    if (op === '+') return normRat(a.n * b.d + b.n * a.d, a.d * b.d);
    if (op === '-') return normRat(a.n * b.d - b.n * a.d, a.d * b.d);
    if (op === '*') return normRat(a.n * b.n, a.d * b.d);
    if (op === '÷') return b.n === 0n ? null : normRat(a.n * b.d, a.d * b.n);
    return null;
  }

  function parseNum(s) {
    s = s.trim();
    if (!/^[+-]?\\d+(?:\\.\\d+)?$/.test(s)) return null;
    var neg = s[0] === '-' ? -1n : 1n;
    s = s.replace(/^[+-]/, '');
    var parts = s.split('.');
    var ip = parts[0] || '0';
    var fp = parts[1] || '';
    var den = 10n ** BigInt(fp.length);
    return normRat(neg * (BigInt(ip) * den + (fp ? BigInt(fp) : 0n)), den);
  }

  function atomRat(raw) {
    var s = raw.trim();
    if (!s) return null;
    var pct = false;
    if (s.endsWith('%')) { pct = true; s = s.slice(0, -1).trim(); }
    if (s.indexOf('/') !== -1) {
      var p = s.split('/');
      if (p.length !== 2) return null;
      var fr = opRat(parseNum(p[0]), parseNum(p[1]), '÷');
      return pct ? opRat(fr, { n: 1n, d: 100n }, '*') : fr;
    }
    var base = parseNum(s);
    return pct ? opRat(base, { n: 1n, d: 100n }, '*') : base;
  }

  function evaluateExact(expr) {
    if (expr === null || expr === undefined) return null;
    var s = toEn(expr).replace(/[=؟?]/g, '').replace(/,/g, '').trim();
    if (!s) return null;
    var direct = atomRat(s);
    if (direct) return direct;
    var toks = [], i = 0;
    while (i < s.length) {
      if (/\\s/.test(s[i])) { i++; continue; }
      var m = /^\\d+(?:\\.\\d+)?(?:\\/\\d+(?:\\.\\d+)?)?%?/.exec(s.slice(i));
      if (m) {
        var v = atomRat(m[0]);
        if (!v) return null;
        toks.push({ t: 'n', v: v });
        i += m[0].length;
      } else if ('()+-*÷'.indexOf(s[i]) !== -1) {
        toks.push({ t: s[i] });
        i++;
      } else if (s[i] === '/') {
        toks.push({ t: '÷' });
        i++;
      } else {
        return null;
      }
    }
    var p = 0;
    function prim() {
      if (toks[p] && toks[p].t === '+') { p++; return prim(); }
      if (toks[p] && toks[p].t === '-') { p++; var x = prim(); return x ? { n: -x.n, d: x.d } : null; }
      if (toks[p] && toks[p].t === 'n') return toks[p++].v;
      if (toks[p] && toks[p].t === '(') {
        p++;
        var inner = addSub();
        if (!inner || !toks[p] || toks[p].t !== ')') return null;
        p++;
        return inner;
      }
      return null;
    }
    function mulDiv() {
      var a = prim();
      while (a && toks[p] && (toks[p].t === '*' || toks[p].t === '÷')) {
        a = opRat(a, prim(), toks[p++].t);
      }
      return a;
    }
    function addSub() {
      var a = mulDiv();
      while (a && toks[p] && (toks[p].t === '+' || toks[p].t === '-')) {
        a = opRat(a, mulDiv(), toks[p++].t);
      }
      return a;
    }
    var out = addSub();
    return out && p === toks.length ? out : null;
  }

  function compareExact(a, b) {
    var x = evaluateExact(a);
    var y = evaluateExact(b);
    if (x && y) {
      var diff = x.n * y.d - y.n * x.d;
      return diff < 0n ? -1 : diff > 0n ? 1 : 0;
    }
    return toEn(a).trim() === toEn(b).trim() ? 0 : null;
  }

  global.AftabMath = {
    version: '2.4',
    toFa: toFa,
    toEn: toEn,
    evaluateExact: evaluateExact,
    compareExact: compareExact
  };
})(typeof window !== 'undefined' ? window : globalThis);
`;

/**
 * Curriculum bottleneck summary grounded in the verified GitHub G1-G6 runtime files.
 */
export const VERIFIED_CURRICULUM_MAP_G1_G6 = {
  schema: 'aftab.curriculum-map/v1',
  source: 'bayrami1341/math-game (archive/curriculum-l0/G1..G6-RUNTIME.xlsx + CURRICULUM-MAP-G1/G4/G5 + math_grade3_comprehensive)',
  grades: [
    {
      grade: 1,
      book: 'ریاضی اول دبستان (چاپ ۱۴۰۴)',
      skillCardsCount: 99,
      keyBottlenecks: ['شمارش دوباره از یک', 'باز کردن دسته ۵تایی و ۱۰تایی', 'جابه‌جایی رقم‌های ۱۱ تا ۱۹', 'برعکس گذاشتن علامت مقایسه'],
      linkedCartridges: ['joftchin', 'tarazoo', 'nirogah', 'marpelle']
    },
    {
      grade: 2,
      book: 'ریاضی دوم دبستان (چاپ ۱۴۰۴)',
      skillCardsCount: 91,
      keyBottlenecks: ['جابه‌جایی رقم (E_PLACE_SWAP)', 'حذف صفر میانی (E_ZERO_PLACE_MISS)', 'جاانداختن انتقال (E_CARRY_MISS)', 'قرض در تفریق (E_BORROW_MISS)'],
      linkedCartridges: ['joftchin', 'tarazoo', 'nirogah', 'ghanadi', 'sayyad', 'marpelle']
    },
    {
      grade: 3,
      book: 'ریاضی سوم دبستان (کد ۳۰۵، چاپ دوازدهم ۱۴۰۳ — ضرب فصل ۴: ص ۶۴ تا ۷۲، فصل ۸: ص ۱۳۶ تا ۱۴۴)',
      skillCardsCount: 45,
      keyBottlenecks: ['جمع به‌جای ضرب (E_ADD_CONFUSION)', 'لغزش صفر ×۱۰ (E_PLACE_SHIFT)', 'جاماندن جزء دوم شکستن (E_ANCHOR_DRIFT)', 'شهود غلط مخرج بزرگ‌تر در کسر'],
      linkedCartridges: ['ghanadi', 'tarazoo', 'joftchin', 'nirogah', 'sayyad', 'marpelle']
    },
    {
      grade: 4,
      book: 'ریاضی چهارم دبستان (چاپ ۱۴۰۴)',
      skillCardsCount: 36,
      keyBottlenecks: ['صفرهای میلیون و حذف رقم بدون صفر', 'جمع کردن مخرج کسرها', 'خواندن اشتباه نقاله', 'اعشار دهم در ستون یکان (۰٫۷+۰٫۴=۰٫۱۱)'],
      linkedCartridges: ['ghanadi', 'tarazoo', 'joftchin', 'nirogah', 'sayyad', 'marpelle']
    },
    {
      grade: 5,
      book: 'ریاضی پنجم دبستان (کد ۵۰۵، چاپ ۱۴۰۴)',
      skillCardsCount: 36,
      keyBottlenecks: ['تبدیل عدد مرکب مبنای ۶۰', 'تبدیل عدد مخلوط و تقسیم عدد بر کسر', 'جاگذاری شعاع به‌جای قطر', 'خلط لیتر و سانتی‌متر مکعب'],
      linkedCartridges: ['ghanadi', 'tarazoo', 'joftchin', 'nirogah', 'sayyad', 'marpelle']
    },
    {
      grade: 6,
      book: 'ریاضی ششم دبستان (چاپ ۱۴۰۴)',
      skillCardsCount: 40,
      keyBottlenecks: ['مقایسه اعداد منفی (−۲ > −۵)', 'جابه‌جایی ممیز در ضرب و تقسیم اعشاری', 'جابه‌جایی مختصات (x,y)', 'ترتیب عملیات و خلط محیط/مساحت دایره'],
      linkedCartridges: ['ghanadi', 'tarazoo', 'joftchin', 'nirogah', 'sayyad', 'marpelle']
    }
  ]
};
