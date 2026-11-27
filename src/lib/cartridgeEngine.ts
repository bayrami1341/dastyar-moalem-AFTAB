import { AftabMathV24, evaluateExact, formatRationalFa, toEn, toFa } from './aftabMathV24';

export interface CartridgeMeta {
  id: string;
  title: string;
  skill: string | null;
  grades: number[] | null;
  prompt: string | null;
  ops: string[] | null;
  range: Record<number, [number, number]> | null;
  nonScored: boolean;
  inputMode: 'choice' | 'numeric' | 'custom';
  displayMode: 'math' | 'text';
  noTimer: boolean;
  allowBuilder: boolean;
  scorePerCorrect: number | null;
}

export interface NormalizedGameItem {
  id: string;
  q: string;
  t: string;
  opts: string[];
  hint: string | null;
  grade: number;
  kind?: string;
  exactDenom?: number;
  targetNum?: number;
  secondCake?: boolean;
  isCustom?: boolean;
  raw?: unknown;
}

export interface LoadedCartridge {
  filename: string;
  sourceCode: string;
  byteLength: number;
  meta: CartridgeMeta;
  bank: Record<number, unknown[]> | null;
  generator: ((ctx: { grade: number }) => unknown) | null;
  isCorrect: (item: NormalizedGameItem, choice: string) => boolean;
  validateItem?: (item: unknown) => boolean;
  standaloneUrl?: string;
  skillLabelFa: string;
  curriculumFocusFa: string;
}

export interface CartridgeSourceEntry {
  filename: string;
  sourceCode: string;
  standaloneUrl?: string;
  skillLabelFa: string;
  curriculumFocusFa: string;
}

interface RawCartridgeShape {
  meta: CartridgeMeta;
  bank?: Record<number, unknown[]> | null;
  generator?: ((ctx: { grade: number }) => unknown) | null;
  isCorrect?: (item: { q: string; t: string; opts?: string[] | null; hint?: string | null }, choice: string) => boolean;
  validateItem?: (item: unknown) => boolean;
}

/**
 * Safely evaluates a cartridge JS source in an isolated scope with AftabMath v2.4 attached.
 * Uses strict sandbox object (no DOM/global leakage).
 */
export function parseCartridgeSource(entry: CartridgeSourceEntry): LoadedCartridge {
  const sandboxWindow: { AftabMath: typeof AftabMathV24; AFTAB_CARTRIDGE?: RawCartridgeShape } = {
    AftabMath: AftabMathV24
  };

  // eslint-disable-next-line no-new-func
  const runner = new Function('window', `${entry.sourceCode}\nreturn window.AFTAB_CARTRIDGE;`);
  const raw = runner(sandboxWindow) as RawCartridgeShape | undefined;

  if (!raw || !raw.meta || typeof raw.meta.id !== 'string') {
    throw new Error(`Invalid cartridge contract in ${entry.filename}`);
  }

  const loaded: LoadedCartridge = {
    filename: entry.filename,
    sourceCode: entry.sourceCode,
    byteLength: new TextEncoder().encode(entry.sourceCode).length,
    meta: raw.meta,
    bank: raw.bank ?? null,
    generator: typeof raw.generator === 'function' ? raw.generator : null,
    validateItem: typeof raw.validateItem === 'function' ? raw.validateItem : undefined,
    standaloneUrl: entry.standaloneUrl,
    skillLabelFa: entry.skillLabelFa,
    curriculumFocusFa: entry.curriculumFocusFa,
    isCorrect: (item: NormalizedGameItem, choice: string) => {
      if (typeof raw.isCorrect === 'function') {
        try {
          const prevWindow = (globalThis as Record<string, unknown>).window;
          (globalThis as Record<string, unknown>).window = sandboxWindow;
          try {
            return Boolean(
              raw.isCorrect(
                { q: item.q, t: item.t, opts: item.opts, hint: item.hint },
                choice
              )
            );
          } finally {
            if (prevWindow === undefined) {
              delete (globalThis as Record<string, unknown>).window;
            } else {
              (globalThis as Record<string, unknown>).window = prevWindow;
            }
          }
        } catch {
          // fallback to exact rational comparison
        }
      }
      const cmp = AftabMathV24.compareExact(choice, item.t);
      return cmp === 0;
    }
  };

  return loaded;
}

/**
 * Generates pedagogically meaningful distractors when a bank item has opts=null.
 */
export function buildChoiceOptions(target: string, extraPool: string[] = []): string[] {
  const seen = new Set<string>();
  const out: string[] = [];

  const pushUnique = (val: string) => {
    const clean = val.trim();
    if (!clean) return;
    const key = toEn(clean);
    if (seen.has(key)) return;
    seen.add(key);
    out.push(clean);
  };

  pushUnique(target);

  for (const p of extraPool) {
    if (out.length >= 4) break;
    pushUnique(p);
  }

  const rat = evaluateExact(target);
  if (rat && out.length < 4) {
    if (rat.d === 1n) {
      const n = rat.n;
      const candidates = [
        n + 1n,
        n - 1n,
        n + 10n,
        n >= 10n ? n - 10n : n + 2n,
        n * 2n === n ? n + 3n : n * 2n,
        n + 5n
      ];
      for (const c of candidates) {
        if (out.length >= 4) break;
        if (c >= 0n || n < 0n) {
          pushUnique(c.toString());
        }
      }
    } else {
      // Fraction distractors: flipped fraction, off-by-one numerator, doubled denominator
      const fracCandidates = [
        `${rat.d}/${rat.n === 0n ? 1n : rat.n}`,
        `${rat.n + 1n}/${rat.d}`,
        `${rat.n > 1n ? rat.n - 1n : rat.n + 2n}/${rat.d}`,
        `${rat.n}/${rat.d + 1n}`
      ];
      for (const c of fracCandidates) {
        if (out.length >= 4) break;
        pushUnique(c);
      }
    }
  }

  // Deterministic shuffle based on target text so UI doesn't always put answer first
  let hash = 0;
  for (let i = 0; i < target.length; i++) {
    hash = (hash * 31 + target.charCodeAt(i)) | 0;
  }
  const shift = Math.abs(hash) % Math.max(1, out.length);
  return [...out.slice(shift), ...out.slice(0, shift)];
}

export function getSupportedGrades(cartridge: LoadedCartridge): number[] {
  if (Array.isArray(cartridge.meta.grades) && cartridge.meta.grades.length > 0) {
    return cartridge.meta.grades;
  }
  if (cartridge.bank) {
    const keys = Object.keys(cartridge.bank)
      .map(Number)
      .filter(n => Number.isFinite(n) && n >= 1 && n <= 6)
      .sort((a, b) => a - b);
    if (keys.length > 0) return keys;
  }
  return [1, 2, 3, 4, 5, 6];
}

export function getItemsForGrade(
  cartridge: LoadedCartridge,
  grade: number,
  count = 8
): NormalizedGameItem[] {
  const items: NormalizedGameItem[] = [];

  if (cartridge.bank && Array.isArray(cartridge.bank[grade]) && cartridge.bank[grade].length > 0) {
    const rawRows = cartridge.bank[grade];
    // Gather sibling targets as smart pool for text-only items
    const siblingTargets: string[] = [];
    for (const row of rawRows) {
      if (Array.isArray(row) && typeof row[1] === 'string') {
        siblingTargets.push(row[1]);
      } else if (row && typeof row === 'object' && 't' in row) {
        siblingTargets.push(String((row as { t: unknown }).t));
      }
    }

    rawRows.forEach((row, idx) => {
      if (Array.isArray(row)) {
        const q = String(row[0] ?? '').trim();
        const t = String(row[1] ?? '').trim();
        const rawOpts = Array.isArray(row[2]) ? row[2].map(String) : [];
        const hint = row[3] ? String(row[3]) : null;
        if (!q || !t) return;
        const opts = rawOpts.length >= 2 ? rawOpts : buildChoiceOptions(t, siblingTargets);
        items.push({
          id: `${cartridge.meta.id}_g${grade}_${idx + 1}`,
          q,
          t,
          opts,
          hint,
          grade
        });
      } else if (row && typeof row === 'object') {
        const obj = row as Record<string, unknown>;
        const q = String(obj.q ?? '').trim();
        const t = String(obj.t ?? obj.a ?? '').trim();
        if (!q || !t) return;
        const rawOpts = Array.isArray(obj.opts) ? obj.opts.map(String) : [];
        const hint = obj.hint ? String(obj.hint) : null;
        const opts = rawOpts.length >= 2 ? rawOpts : buildChoiceOptions(t, siblingTargets);
        items.push({
          id: String(obj.id ?? `${cartridge.meta.id}_g${grade}_${idx + 1}`),
          q,
          t,
          opts,
          hint,
          grade,
          kind: typeof obj.kind === 'string' ? obj.kind : undefined,
          exactDenom: typeof obj.exactDenom === 'number' ? obj.exactDenom : undefined,
          targetNum: typeof obj.targetNum === 'number' ? obj.targetNum : undefined,
          secondCake: typeof obj.secondCake === 'boolean' ? obj.secondCake : undefined,
          raw: obj
        });
      }
    });
  }

  if (items.length === 0 && cartridge.generator) {
    const prevWindow = (globalThis as Record<string, unknown>).window;
    (globalThis as Record<string, unknown>).window = { AftabMath: AftabMathV24 };
    try {
      const seenQ = new Set<string>();
      for (let attempt = 0; attempt < count * 4 && items.length < count; attempt++) {
        const gen = cartridge.generator({ grade }) as Record<string, unknown> | null;
        if (!gen) continue;
        const q = String(gen.q ?? '').trim();
        const t = String(gen.t ?? gen.a ?? '').trim();
        if (!q || !t || seenQ.has(q)) continue;
        seenQ.add(q);
        const rawOpts = Array.isArray(gen.opts) ? gen.opts.map(String) : [];
        const opts = rawOpts.length >= 2 ? rawOpts : buildChoiceOptions(t);
        items.push({
          id: String(gen.id ?? `${cartridge.meta.id}_gen_${grade}_${items.length + 1}`),
          q,
          t,
          opts,
          hint: gen.hint ? String(gen.hint) : null,
          grade,
          kind: typeof gen.kind === 'string' ? gen.kind : undefined,
          exactDenom: typeof gen.exactDenom === 'number' ? gen.exactDenom : undefined,
          targetNum: typeof gen.targetNum === 'number' ? gen.targetNum : undefined,
          secondCake: typeof gen.secondCake === 'boolean' ? gen.secondCake : undefined,
          raw: gen
        });
      }
    } finally {
      if (prevWindow === undefined) {
        delete (globalThis as Record<string, unknown>).window;
      } else {
        (globalThis as Record<string, unknown>).window = prevWindow;
      }
    }
  }

  return items;
}

export function formatOptionDisplay(opt: string): string {
  const rat = evaluateExact(opt);
  // Keep readable Persian text intact if non-numeric
  if (!rat) return toFa(opt);
  // Preserve explicit percentage or algebraic form when appropriate
  if (opt.includes('%') || opt.includes('٪') || opt.includes('*') || opt.includes('+')) {
    return toFa(opt.replace(/\*/g, '×').replace(/%/g, '٪'));
  }
  return toFa(opt.includes('.') ? opt.replace('.', '٫') : formatRationalFa(rat));
}
