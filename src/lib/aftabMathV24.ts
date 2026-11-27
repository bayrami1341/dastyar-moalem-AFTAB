export interface Rational {
  n: bigint;
  d: bigint;
}

export type MisconceptionCode =
  | 'E_ADD_CONFUSION'
  | 'E_ZERO_PROPERTY'
  | 'E_IDENTITY_CONFUSION'
  | 'E_PLACE_SHIFT'
  | 'E_FRAC_ADD_ACROSS'
  | 'E_FRAC_INVERTED'
  | 'E_SIGN_FLIP'
  | 'E_OFF_BY_ONE'
  | 'E_GENERAL_CALC';

export interface MisconceptionDiagnosis {
  code: MisconceptionCode;
  labelFa: string;
  explanationFa: string;
  cpaRemedyFa: string;
}

export interface ScaffoldResponse {
  tier: 1 | 2 | 3;
  title: string;
  message: string;
  diagnosis: MisconceptionDiagnosis | null;
}

export interface AnalyticsSessionRecord {
  itemId: string;
  question: string;
  skillLabel: string;
  attempts: number;
  solved: boolean;
  detectedCodes: MisconceptionCode[];
}

export interface AftabAnalyticsReportV1 {
  schema: 'aftab.analytics/v1';
  generatedAt: string;
  cartridgeId: string;
  cartridgeTitle: string;
  grade: number;
  summary: {
    totalItems: number;
    solvedFirstTry: number;
    solvedEventually: number;
    accuracy: number;
    mastered: string[];
    needsWork: string[];
  };
  cognitive_diagnosis: {
    detected_misconceptions: MisconceptionCode[];
    recommended_cpa_remedy: string[];
  };
}

const FA_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
const AR_DIGITS = '٠١٢٣٤٥٦٧٨٩';

export function toEn(input: unknown): string {
  return String(input ?? '')
    .replace(/[۰-۹]/g, ch => String(FA_DIGITS.indexOf(ch)))
    .replace(/[٠-٩]/g, ch => String(AR_DIGITS.indexOf(ch)))
    .replace(/[٫،]/g, '.')
    .replace(/٬/g, '')
    .replace(/٪/g, '%')
    .replace(/[×·]/g, '*')
    .replace(/[÷:]/g, '÷')
    .replace(/[−–—]/g, '-');
}

export function toFa(input: unknown): string {
  return String(input ?? '').replace(/\d/g, d => FA_DIGITS[Number(d)]);
}

function gcdBig(a: bigint, b: bigint): bigint {
  let x = a < 0n ? -a : a;
  let y = b < 0n ? -b : b;
  while (y !== 0n) {
    const t = x % y;
    x = y;
    y = t;
  }
  return x === 0n ? 1n : x;
}

export function normRat(n: bigint, d: bigint): Rational | null {
  if (d === 0n) return null;
  let nn = n;
  let dd = d;
  if (dd < 0n) {
    nn = -nn;
    dd = -dd;
  }
  const g = gcdBig(nn, dd);
  return { n: nn / g, d: dd / g };
}

export function opRat(
  a: Rational | null,
  b: Rational | null,
  op: '+' | '-' | '*' | '÷'
): Rational | null {
  if (!a || !b) return null;
  if (op === '+') return normRat(a.n * b.d + b.n * a.d, a.d * b.d);
  if (op === '-') return normRat(a.n * b.d - b.n * a.d, a.d * b.d);
  if (op === '*') return normRat(a.n * b.n, a.d * b.d);
  if (op === '÷') {
    if (b.n === 0n) return null;
    return normRat(a.n * b.d, a.d * b.n);
  }
  return null;
}

function parsePlainNumber(raw: string): Rational | null {
  let s = raw.trim();
  if (!/^[+-]?\d+(?:\.\d+)?$/.test(s)) return null;
  const neg = s.startsWith('-') ? -1n : 1n;
  s = s.replace(/^[+-]/, '');
  const [ip, fp = ''] = s.split('.');
  const den = 10n ** BigInt(fp.length);
  const intPart = BigInt(ip || '0');
  const fracPart = fp ? BigInt(fp) : 0n;
  return normRat(neg * (intPart * den + fracPart), den);
}

function atomRat(raw: string): Rational | null {
  let s = raw.trim();
  if (!s) return null;
  let pct = false;
  if (s.endsWith('%')) {
    pct = true;
    s = s.slice(0, -1).trim();
  }
  // Support slash fraction including 1/2% -> (1/2) * (1/100) = 1/200
  if (s.includes('/')) {
    const parts = s.split('/');
    if (parts.length !== 2) return null;
    const num = parsePlainNumber(parts[0]);
    const den = parsePlainNumber(parts[1]);
    const frac = opRat(num, den, '÷');
    return pct ? opRat(frac, { n: 1n, d: 100n }, '*') : frac;
  }
  const base = parsePlainNumber(s);
  return pct ? opRat(base, { n: 1n, d: 100n }, '*') : base;
}

/**
 * AftabMath v2.4 BigInt exact rational evaluator.
 * - Zero IEEE-754 floating-point drift (0.1 + 0.2 === 0.3)
 * - Zero integer overflow on large multi-digit values
 * - Handles mixed fractions ("2 + 1/3"), slash fractions ("3/4"), percentages ("1/2%", "25%")
 * - Handles Persian/Arabic numerals, ×/÷/− operators, and nested parentheses
 */
export function evaluateExact(expr: unknown): Rational | null {
  if (expr === null || expr === undefined) return null;
  const s = toEn(expr)
    .replace(/[=؟?]/g, '')
    .replace(/,/g, '')
    .trim();
  if (!s) return null;

  const direct = atomRat(s);
  if (direct) return direct;

  type Token = { t: 'n'; v: Rational } | { t: '+' | '-' | '*' | '÷' | '(' | ')' };
  const toks: Token[] = [];
  let i = 0;

  while (i < s.length) {
    if (/\s/.test(s[i])) {
      i++;
      continue;
    }
    // Check mixed/fraction/number token: digits(.digits)?(/digits(.digits)?)?%?
    const m = /^\d+(?:\.\d+)?(?:\/\d+(?:\.\d+)?)?%?/.exec(s.slice(i));
    if (m) {
      const val = atomRat(m[0]);
      if (!val) return null;
      toks.push({ t: 'n', v: val });
      i += m[0].length;
      continue;
    }
    const ch = s[i];
    if (ch === '+' || ch === '-' || ch === '*' || ch === '÷' || ch === '(' || ch === ')') {
      toks.push({ t: ch });
      i++;
      continue;
    }
    if (ch === '/') {
      toks.push({ t: '÷' });
      i++;
      continue;
    }
    return null;
  }

  let p = 0;
  function prim(): Rational | null {
    const tok = toks[p];
    if (!tok) return null;
    if (tok.t === '+') {
      p++;
      return prim();
    }
    if (tok.t === '-') {
      p++;
      const x = prim();
      return x ? { n: -x.n, d: x.d } : null;
    }
    if (tok.t === 'n') {
      p++;
      return tok.v;
    }
    if (tok.t === '(') {
      p++;
      const x = addSub();
      if (!x || !toks[p] || toks[p].t !== ')') return null;
      p++;
      return x;
    }
    return null;
  }

  function mulDiv(): Rational | null {
    let a = prim();
    while (a && toks[p] && (toks[p].t === '*' || toks[p].t === '÷')) {
      const op = toks[p].t as '*' | '÷';
      p++;
      const b = prim();
      a = opRat(a, b, op);
    }
    return a;
  }

  function addSub(): Rational | null {
    let a = mulDiv();
    while (a && toks[p] && (toks[p].t === '+' || toks[p].t === '-')) {
      const op = toks[p].t as '+' | '-';
      p++;
      const b = mulDiv();
      a = opRat(a, b, op);
    }
    return a;
  }

  const out = addSub();
  return out && p === toks.length ? out : null;
}

export function compareExact(a: unknown, b: unknown): number | null {
  const x = evaluateExact(a);
  const y = evaluateExact(b);
  if (x && y) {
    const diff = x.n * y.d - y.n * x.d;
    return diff < 0n ? -1 : diff > 0n ? 1 : 0;
  }
  const sa = toEn(a).trim();
  const sb = toEn(b).trim();
  if (!sa || !sb) return null;
  return sa === sb ? 0 : null;
}

export function formatRationalFa(r: Rational): string {
  if (r.d === 1n) return toFa(r.n.toString());
  return `${toFa(r.n.toString())}/${toFa(r.d.toString())}`;
}

export const MISCONCEPTION_CATALOG: Record<MisconceptionCode, MisconceptionDiagnosis> = {
  E_ADD_CONFUSION: {
    code: 'E_ADD_CONFUSION',
    labelFa: 'جمع به‌جای ضرب',
    explanationFa: 'به‌جای ساختن دسته‌های مساوی، دو عدد را با هم جمع کرده‌ای.',
    cpaRemedyFa: 'چیدن آرایهٔ نقطه‌ای یا دسته‌های مهرهٔ مساوی روی میز پیش از نوشتن حاصل'
  },
  E_ZERO_PROPERTY: {
    code: 'E_ZERO_PROPERTY',
    labelFa: 'خطای ضرب در صفر',
    explanationFa: 'در ضرب در صفر، تعداد دسته‌ها یا اعضای هر دسته هیچ‌تا است، پس حاصل همیشه صفر است.',
    cpaRemedyFa: 'نمایش چند بشقاب خالی روی میز تا کودک خودش عدد صفر را ببیند'
  },
  E_IDENTITY_CONFUSION: {
    code: 'E_IDENTITY_CONFUSION',
    labelFa: 'خطای ضرب در یک',
    explanationFa: 'ضرب در یک یعنی دقیقاً یک دسته از همان عدد؛ عدد عوض نمی‌شود.',
    cpaRemedyFa: 'ساخت یک بستهٔ واحد با چینه و شمارش اعضای همان یک بسته'
  },
  E_PLACE_SHIFT: {
    code: 'E_PLACE_SHIFT',
    labelFa: 'لغزش صفر (ارزش مکانی)',
    explanationFa: 'حاصل تو ۱۰ برابر یا یک‌دهم مقدار درست است؛ به جایگاه دهگان و صدگان دقت کن.',
    cpaRemedyFa: 'استفاده از بسته‌های ده‌تایی و جدول ارزش مکانی دو رنگ (دهگان و یکان)'
  },
  E_FRAC_ADD_ACROSS: {
    code: 'E_FRAC_ADD_ACROSS',
    labelFa: 'جمع کردن صورت و مخرج با هم',
    explanationFa: 'در جمع کسرهای هم‌مخرج، اندازهٔ تکه‌ها (مخرج) ثابت می‌ماند و فقط صورت‌ها جمع می‌شوند.',
    cpaRemedyFa: 'رنگ‌آمیزی دو بخش از یک دایره یا نوار کسری هم‌اندازه بدون تغییر تعداد برش‌ها'
  },
  E_FRAC_INVERTED: {
    code: 'E_FRAC_INVERTED',
    labelFa: 'جابه‌جایی صورت و مخرج',
    explanationFa: 'جای تعداد تکه‌های برداشته‌شده (صورت) و تعداد کل تکه‌های مساوی (مخرج) برعکس شده است.',
    cpaRemedyFa: 'برش واقعی کیک/کاغذ به تعداد کل (مخرج) و شمردن قاچ‌های برداشته‌شده (صورت)'
  },
  E_SIGN_FLIP: {
    code: 'E_SIGN_FLIP',
    labelFa: 'خطای علامت مثبت و منفی',
    explanationFa: 'به‌جای عدد درست، قرینهٔ آن انتخاب شده است؛ جهت حرکت روی محور اعداد را بررسی کن.',
    cpaRemedyFa: 'حرکت انگشت روی محور اعداد از صفر به راست (مثبت) و چپ (منفی)'
  },
  E_OFF_BY_ONE: {
    code: 'E_OFF_BY_ONE',
    labelFa: 'خطای یک‌گام کم یا زیاد در شمارش',
    explanationFa: 'خیلی نزدیک بودی! فقط یک واحد یا یک گام کمتر/بیشتر رفته‌ای.',
    cpaRemedyFa: 'شمارش جهشی آهسته روی خط اعداد با مشخص کردن هر پرش با انگشت'
  },
  E_GENERAL_CALC: {
    code: 'E_GENERAL_CALC',
    labelFa: 'نیاز به بازبینی مرحله‌به‌مرحله',
    explanationFa: 'مسئله را به دو مرحلهٔ کوچک‌تر بشکن و یک‌بار دیگر بررسی کن.',
    cpaRemedyFa: 'مدل‌سازی مجسم مسئله با چینه یا رسم شکل ساده پیش از محاسبهٔ نهایی'
  }
};

export function diagnoseMisconception(
  question: string,
  expected: string,
  choice: string
): MisconceptionDiagnosis {
  const qEn = toEn(question);
  const expRat = evaluateExact(expected);
  const chRat = evaluateExact(choice);

  if (expRat && chRat) {
    // 1. Check multiplication patterns in question (a * b)
    const mulMatch = qEn.match(/(\d+(?:\.\d+)?)\s*\*\s*(\d+(?:\.\d+)?)/);
    if (mulMatch) {
      const a = evaluateExact(mulMatch[1]);
      const b = evaluateExact(mulMatch[2]);
      if (a && b) {
        if (a.n === 0n || b.n === 0n) {
          return MISCONCEPTION_CATALOG.E_ZERO_PROPERTY;
        }
        if ((a.n === 1n && a.d === 1n) || (b.n === 1n && b.d === 1n)) {
          if (chRat.n === 1n && chRat.d === 1n) {
            return MISCONCEPTION_CATALOG.E_IDENTITY_CONFUSION;
          }
        }
        const sumAB = opRat(a, b, '+');
        if (sumAB && sumAB.n * chRat.d === chRat.n * sumAB.d) {
          return MISCONCEPTION_CATALOG.E_ADD_CONFUSION;
        }
      }
    }

    // 2. Check fraction inverted (choice === 1 / expected)
    if (expRat.d !== 1n && expRat.n !== 0n && chRat.n === expRat.d && chRat.d === expRat.n) {
      return MISCONCEPTION_CATALOG.E_FRAC_INVERTED;
    }

    // 3. Check fraction add across (a/d + b/d answered as (a+b)/(2d))
    const fracAddMatch = qEn.match(/(\d+)\s*\/\s*(\d+)\s*\+\s*(\d+)\s*\/\s*(\d+)/);
    if (fracAddMatch) {
      const n1 = BigInt(fracAddMatch[1]);
      const d1 = BigInt(fracAddMatch[2]);
      const n2 = BigInt(fracAddMatch[3]);
      const d2 = BigInt(fracAddMatch[4]);
      const wrongAcross = normRat(n1 + n2, d1 + d2);
      if (wrongAcross && wrongAcross.n * chRat.d === chRat.n * wrongAcross.d) {
        return MISCONCEPTION_CATALOG.E_FRAC_ADD_ACROSS;
      }
    }

    // 4. Check 10x / 0.1x place shift
    if (expRat.n !== 0n && chRat.n !== 0n) {
      const tenX = opRat(expRat, { n: 10n, d: 1n }, '*');
      const tenthX = opRat(expRat, { n: 10n, d: 1n }, '÷');
      if (
        (tenX && tenX.n * chRat.d === chRat.n * tenX.d) ||
        (tenthX && tenthX.n * chRat.d === chRat.n * tenthX.d)
      ) {
        return MISCONCEPTION_CATALOG.E_PLACE_SHIFT;
      }
    }

    // 5. Sign flip
    if (expRat.n !== 0n && expRat.n === -chRat.n && expRat.d === chRat.d) {
      return MISCONCEPTION_CATALOG.E_SIGN_FLIP;
    }

    // 6. Off by 1
    const diff = opRat(chRat, expRat, '-');
    if (diff && diff.d === 1n && (diff.n === 1n || diff.n === -1n)) {
      return MISCONCEPTION_CATALOG.E_OFF_BY_ONE;
    }
  }

  return MISCONCEPTION_CATALOG.E_GENERAL_CALC;
}

/**
 * Three-Tier Cognitive Scaffolding Engine:
 * - Attempt 1: Warm encouragement without revealing hints or answer
 * - Attempt 2: Gentle reflection nudge encouraging independent check
 * - Attempt 3+: Specific cognitive misconception diagnosis + CPA remedy + item hint
 */
export function getScaffoldMessage(
  attemptCount: number,
  question: string,
  expected: string,
  choice: string,
  itemHint?: string | null
): ScaffoldResponse {
  if (attemptCount <= 1) {
    return {
      tier: 1,
      title: 'تلاش اول — دوباره نگاه کن',
      message: 'خیلی خوب تلاش کردی! یک بار دیگر با آرامش صورت مسئله را بخوان و دوباره امتحان کن.',
      diagnosis: null
    };
  }
  if (attemptCount === 2) {
    return {
      tier: 2,
      title: 'تلاش دوم — نزدیک شدی',
      message: 'خودت می‌توانی پیدایش کنی؛ عددها و علامت مسئله را یک‌بار آهسته با صدای بلند بخوان.',
      diagnosis: null
    };
  }
  const diagnosis = diagnoseMisconception(question, expected, choice);
  const hintPart = itemHint ? ` راهنمای مسئله: ${itemHint}` : '';
  return {
    tier: 3,
    title: `راهنمای هدفمند — ${diagnosis.labelFa}`,
    message: `${diagnosis.explanationFa}${hintPart}`,
    diagnosis
  };
}

export function buildAnalyticsReport(
  cartridgeId: string,
  cartridgeTitle: string,
  grade: number,
  records: AnalyticsSessionRecord[]
): AftabAnalyticsReportV1 {
  const totalItems = records.length;
  const solvedFirstTry = records.filter(r => r.solved && r.attempts === 1).length;
  const solvedEventually = records.filter(r => r.solved).length;
  const accuracy = totalItems > 0 ? Math.round((solvedFirstTry / totalItems) * 100) : 0;

  const masteredSet = new Set<string>();
  const needsWorkSet = new Set<string>();
  const codeSet = new Set<MisconceptionCode>();
  const remedySet = new Set<string>();

  for (const r of records) {
    if (r.solved && r.attempts <= 1) {
      masteredSet.add(r.skillLabel);
    } else {
      needsWorkSet.add(r.skillLabel);
    }
    for (const c of r.detectedCodes) {
      codeSet.add(c);
      remedySet.add(MISCONCEPTION_CATALOG[c].cpaRemedyFa);
    }
  }

  return {
    schema: 'aftab.analytics/v1',
    generatedAt: new Date().toISOString(),
    cartridgeId,
    cartridgeTitle,
    grade,
    summary: {
      totalItems,
      solvedFirstTry,
      solvedEventually,
      accuracy,
      mastered: Array.from(masteredSet),
      needsWork: Array.from(needsWorkSet)
    },
    cognitive_diagnosis: {
      detected_misconceptions: Array.from(codeSet),
      recommended_cpa_remedy: Array.from(remedySet)
    }
  };
}

export const AftabMathV24 = {
  version: '2.4',
  toFa,
  toEn,
  normRat,
  opRat,
  evaluateExact,
  compareExact,
  formatRationalFa,
  diagnoseMisconception,
  getScaffoldMessage,
  buildAnalyticsReport
};
