export interface EvidenceEntry {
  claim: string;
  file: string;
  locator: string;
  raw: string;
}

export interface AnchorHit {
  offset: number;
  line: number;
  match: string;
}

export interface NetworkHit {
  offset: number;
  line: number;
  match: string;
  lineText: string;
}

export interface ExtractedGameAnalysis {
  fileName: string;
  bytes: number;
  lines: number;
  title: string | null;
  titleLocator: string | null;
  anchors: AnchorHit[];
  cartridgeSlice: {
    found: boolean;
    scriptId: string | null;
    startOffset: number;
    endOffset: number;
    startLine: number;
    endLine: number;
  };
  exportedKeys: string[];
  meta: {
    id: string | null;
    codeId: string | null;
    title: string | null;
    grades: number[] | null;
    itemsPerRound: number | null;
    skill: string | null;
  };
  generatorHits: AnchorHit[];
  rawBankCount: number | null;
  rawBankGrades: Record<number, number>;
  rawBankSources: string[];
  rawBankSkills: string[];
  gradeSignals: {
    dataGradeHits: number;
    gradeBtnHits: number;
    gradeSelectOptions: number[];
    derivedFrom: 'meta.grades' | 'grade-btn' | 'grade-select' | 'unknown';
    grades: number[] | null;
  };
  timerSignals: {
    chkTimerHits: number;
    chkTimerDefaultChecked: boolean | null;
    timerSecValue: number | null;
    setIntervalHits: AnchorHit[];
    fatigueThresholdSec: number | null;
    sessionMinutes: number | null;
    sessionMinutesStatus: 'declared' | 'assumed' | 'unmeasured';
    sessionMinutesBasis: string;
  };
  shellVersion: string;
  kernelVersion: string;
  kernelWarning: string | null;
  cspPresent: boolean;
  cspRaw: string | null;
  networkHits: NetworkHit[];
  offlineComplete: boolean;
  card: ProductCardJson;
}

export interface IntentionalTestRef {
  id: string;
  oracle: 'O2';
  curriculumRow: string;
  status: 'declared' | 'verified-vm';
}

export interface IntentionalBehavior {
  behavior: string;
  why: string;
  test: IntentionalTestRef;
}

export interface ProductCardJson {
  id: string;
  codeId: string | null;
  title: string | null;
  titleSource: 'title-tag' | 'meta.title' | 'unknown';
  teaches: string | null;
  teachesDerived: 'meta.skill' | 'generator-domain' | 'bank-review' | 'unknown';
  grades: number[] | null;
  gradesDerived: 'meta.grades' | 'grade-btn' | 'grade-select' | 'generator-domain' | 'owner' | 'unknown';
  sessionMinutes: number | null;
  sessionMinutesBasis: string;
  sessionMinutesStatus: 'unmeasured' | 'declared' | 'assumed';
  itemsPerRound: number | null;
  doesNot: string[];
  prereq: string[];
  intentional: IntentionalBehavior[];
  testedModes: {
    headless: string;
    evidence: string;
  };
  shell: string;
  kernel: string;
  evidence: EvidenceEntry[];
  unknowns: string[];
  attestation: string;
}

export interface SimilarityComparison {
  fileA: string;
  fileB: string;
  ratio: number;
  exceedsRejectionThreshold: boolean;
  verdict: string;
}

export function offsetToLine(content: string, offset: number): number {
  let line = 1;
  const limit = Math.min(offset, content.length);
  for (let i = 0; i < limit; i++) {
    if (content.charCodeAt(i) === 10) line++;
  }
  return line;
}

function getLineText(lines: string[], lineNo: number): string {
  return (lines[lineNo - 1] ?? '').trim();
}

export function computeLineSimilarity(textA: string, textB: string): number {
  const linesA = textA.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  const linesB = textB.split(/\r?\n/).map(l => l.trim()).filter(Boolean);
  if (linesA.length === 0 && linesB.length === 0) return 1;
  if (linesA.length === 0 || linesB.length === 0) return 0;

  const freqA = new Map<string, number>();
  for (const line of linesA) freqA.set(line, (freqA.get(line) ?? 0) + 1);

  let overlap = 0;
  for (const line of linesB) {
    const count = freqA.get(line) ?? 0;
    if (count > 0) {
      overlap++;
      freqA.set(line, count - 1);
    }
  }
  return Number(((2 * overlap) / (linesA.length + linesB.length)).toFixed(4));
}

export function compareFilePair(
  fileA: { name: string; content: string },
  fileB: { name: string; content: string }
): SimilarityComparison {
  const ratio = computeLineSimilarity(fileA.content, fileB.content);
  const exceedsRejectionThreshold = ratio > 0.8;
  return {
    fileA: fileA.name,
    fileB: fileB.name,
    ratio,
    exceedsRejectionThreshold,
    verdict: exceedsRejectionThreshold
      ? 'ابتدا باید تصمیم گرفته شود کدام نسخه محصول است (شباهت بالای ۸۰٪ — بند ۵)'
      : 'دو نسخه متمایز هستند (شباهت کمتر یا مساوی ۸۰٪)'
  };
}

function extractCartridgeSlice(content: string): {
  found: boolean;
  scriptId: string | null;
  text: string;
  startOffset: number;
  endOffset: number;
  startLine: number;
  endLine: number;
} {
  const scriptRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>/gi;
  let match: RegExpExecArray | null;
  while ((match = scriptRegex.exec(content)) !== null) {
    const attrs = match[1] ?? '';
    const body = match[2] ?? '';
    const idMatch = attrs.match(/id\s*=\s*["']([^"']+)["']/i);
    const id = idMatch ? idMatch[1] : null;
    if (
      (id && /cartridge/i.test(id)) ||
      /(?:window|root)\.AFTAB_CARTRIDGE\s*=/.test(body)
    ) {
      const bodyStart = match.index + match[0].indexOf('>') + 1;
      const bodyEnd = bodyStart + body.length;
      return {
        found: true,
        scriptId: id,
        text: body,
        startOffset: bodyStart,
        endOffset: bodyEnd,
        startLine: offsetToLine(content, bodyStart),
        endLine: offsetToLine(content, bodyEnd)
      };
    }
  }
  return {
    found: false,
    scriptId: null,
    text: '',
    startOffset: 0,
    endOffset: 0,
    startLine: 0,
    endLine: 0
  };
}

function extractBalancedArray(source: string, startBracketIndex: number): string | null {
  let depth = 0;
  let inSingle = false;
  let inDouble = false;
  let inTemplate = false;
  let escaped = false;

  for (let i = startBracketIndex; i < source.length; i++) {
    const ch = source[i];
    if (escaped) {
      escaped = false;
      continue;
    }
    if (ch === '\\') {
      escaped = true;
      continue;
    }
    if (!inDouble && !inTemplate && ch === "'") {
      inSingle = !inSingle;
      continue;
    }
    if (!inSingle && !inTemplate && ch === '"') {
      inDouble = !inDouble;
      continue;
    }
    if (!inSingle && !inDouble && ch === '`') {
      inTemplate = !inTemplate;
      continue;
    }
    if (inSingle || inDouble || inTemplate) continue;

    if (ch === '[') depth++;
    else if (ch === ']') {
      depth--;
      if (depth === 0) return source.slice(startBracketIndex, i + 1);
    }
  }
  return null;
}

export function analyzeGameHtml(fileName: string, content: string): ExtractedGameAnalysis {
  const lines = content.split(/\r?\n/);
  const evidence: EvidenceEntry[] = [];
  const unknowns: string[] = [];

  // Measurement 1: Anchors & Title
  const anchors: AnchorHit[] = [];
  const anchorRe = /(?:window|root)\.(?:AFTAB_CARTRIDGE|AftabMath)/g;
  let m: RegExpExecArray | null;
  while ((m = anchorRe.exec(content)) !== null) {
    anchors.push({
      offset: m.index,
      line: offsetToLine(content, m.index),
      match: m[0]
    });
  }

  const titleMatch = content.match(/<title[^>]*>([^<]*)<\/title>/i);
  const titleOffset = titleMatch ? content.indexOf(titleMatch[0]) : -1;
  const title = titleMatch ? titleMatch[1].trim() : null;
  const titleLocator = titleMatch ? `offset:${titleOffset}|line:${offsetToLine(content, titleOffset)}` : null;
  if (titleMatch && titleLocator) {
    evidence.push({
      claim: 'title & titleSource',
      file: fileName,
      locator: titleLocator,
      raw: titleMatch[0]
    });
  } else {
    unknowns.push('تگ <title> در فایل یافت نشد.');
  }

  // Measurement 2: Bounded cartridge slice & real keys
  const slice = extractCartridgeSlice(content);
  const exportedKeys: string[] = [];
  const meta = {
    id: null as string | null,
    codeId: null as string | null,
    title: null as string | null,
    grades: null as number[] | null,
    itemsPerRound: null as number | null,
    skill: null as string | null
  };

  if (slice.found) {
    const expMatch = slice.text.match(
      /(?:window|root)\.AFTAB_CARTRIDGE\s*=\s*(?:Object\.freeze\s*\(\s*)?\{([\s\S]*?)\}/
    );
    if (expMatch) {
      const expOff = slice.startOffset + (expMatch.index ?? 0);
      const rawBody = expMatch[1];
      const keyTokens = rawBody
        .split(',')
        .map(part => part.trim())
        .filter(Boolean)
        .map(part => part.split(':')[0].trim())
        .filter(k => /^[A-Za-z_$][A-Za-z0-9_$]*$/.test(k));
      exportedKeys.push(...keyTokens);
      evidence.push({
        claim: 'cartridge boundary & exported keys',
        file: fileName,
        locator: `offset:${expOff}|line:${offsetToLine(content, expOff)}`,
        raw: `keys(${exportedKeys.length}): ${exportedKeys.join(', ')}`
      });
    }

    const metaMatch = slice.text.match(/(?:const|let|var)\s+meta\s*=\s*\{([\s\S]*?)\};/);
    if (metaMatch) {
      const metaOff = slice.startOffset + (metaMatch.index ?? 0);
      const metaBody = metaMatch[1];
      meta.id = metaBody.match(/\bid\s*:\s*['"]([^'"]+)['"]/)?.[1] ?? null;
      meta.codeId = metaBody.match(/\bcodeId\s*:\s*['"]([^'"]+)['"]/)?.[1] ?? null;
      meta.title = metaBody.match(/\btitle\s*:\s*['"]([^'"]+)['"]/)?.[1] ?? null;
      meta.skill = metaBody.match(/\bskill\s*:\s*['"]([^'"]+)['"]/)?.[1] ?? null;
      const ipr = metaBody.match(/\bitemsPerRound\s*:\s*(\d+)/)?.[1];
      meta.itemsPerRound = ipr ? Number(ipr) : null;
      const gArr = metaBody.match(/\bgrades\s*:\s*\[([^\]]+)\]/)?.[1];
      if (gArr) {
        const nums = gArr
          .split(',')
          .map(x => Number(x.trim()))
          .filter(n => !Number.isNaN(n));
        if (nums.length > 0) meta.grades = nums;
      }
      evidence.push({
        claim: 'meta (id, codeId, grades, itemsPerRound)',
        file: fileName,
        locator: `offset:${metaOff}|line:${offsetToLine(content, metaOff)}`,
        raw: metaMatch[0].replace(/\s+/g, ' ').slice(0, 220)
      });
    }
  } else {
    unknowns.push('بلوک کارتریج استاندارد (window.AFTAB_CARTRIDGE) در فایل یافت نشد.');
  }

  // Measurement 3: Generator check strictly inside cartridge slice + strict rawBank item count
  const generatorHits: AnchorHit[] = [];
  if (slice.found) {
    const genRe = /\b(?:generator\s*[:(]|generateProcedural|generateQuestion|makeQuestion|buildDeck)\b/g;
    let gm: RegExpExecArray | null;
    while ((gm = genRe.exec(slice.text)) !== null) {
      const absOff = slice.startOffset + gm.index;
      generatorHits.push({
        offset: absOff,
        line: offsetToLine(content, absOff),
        match: gm[0]
      });
    }
    evidence.push({
      claim: 'generator check (bounded to cartridge slice)',
      file: fileName,
      locator: `offset:${slice.startOffset}-${slice.endOffset}|line:${slice.startLine}-${slice.endLine}`,
      raw:
        generatorHits.length === 0
          ? '0 hits for generator/generateProcedural/generateQuestion/makeQuestion/buildDeck inside cartridge slice'
          : generatorHits.map(h => `${h.match}@L${h.line}`).join(', ')
    });
  }

  let rawBankCount: number | null = null;
  const rawBankGrades: Record<number, number> = {};
  const rawBankSourcesSet = new Set<string>();
  const rawBankSkillsSet = new Set<string>();

  if (slice.found) {
    const bankDecl = slice.text.match(/(?:const|let|var)\s+(?:rawBank|BANK|QUESTION_BANK)\s*=\s*\[/);
    if (bankDecl && bankDecl.index !== undefined) {
      const bracketIdx = bankDecl.index + bankDecl[0].length - 1;
      const bankArr = extractBalancedArray(slice.text, bracketIdx);
      if (bankArr) {
        const bankAbsOff = slice.startOffset + bankDecl.index;
        // Count top-level object literals strictly inside rawBank array
        let depth = 0;
        let inSingle = false;
        let inDouble = false;
        let escaped = false;
        let objStart = -1;
        const objects: string[] = [];

        for (let i = 1; i < bankArr.length - 1; i++) {
          const ch = bankArr[i];
          if (escaped) {
            escaped = false;
            continue;
          }
          if (ch === '\\') {
            escaped = true;
            continue;
          }
          if (!inDouble && ch === "'") {
            inSingle = !inSingle;
            continue;
          }
          if (!inSingle && ch === '"') {
            inDouble = !inDouble;
            continue;
          }
          if (inSingle || inDouble) continue;

          if (ch === '{') {
            if (depth === 0) objStart = i;
            depth++;
          } else if (ch === '}') {
            depth--;
            if (depth === 0 && objStart !== -1) {
              objects.push(bankArr.slice(objStart, i + 1));
              objStart = -1;
            }
          }
        }

        rawBankCount = objects.length;
        for (const obj of objects) {
          const gr = obj.match(/\bgrade\s*:\s*(\d+)/)?.[1];
          if (gr) {
            const gNum = Number(gr);
            rawBankGrades[gNum] = (rawBankGrades[gNum] ?? 0) + 1;
          }
          const src = obj.match(/\bsource\s*:\s*['"]([^'"]+)['"]/)?.[1];
          if (src) rawBankSourcesSet.add(src);
          const sk = obj.match(/\bskill\s*:\s*['"]([^'"]+)['"]/)?.[1];
          if (sk) rawBankSkillsSet.add(sk);
        }

        evidence.push({
          claim: 'rawBank exact item count (bounded slice)',
          file: fileName,
          locator: `offset:${bankAbsOff}|line:${offsetToLine(content, bankAbsOff)}`,
          raw: `items=${rawBankCount}; byGrade=${JSON.stringify(rawBankGrades)}; sources=${JSON.stringify([...rawBankSourcesSet])}; uniqueSkills=${rawBankSkillsSet.size}`
        });
      }
    }
  }

  // Measurement 4: Grades
  const dataGradeHits = (content.match(/data-grade/g) ?? []).length;
  const gradeBtnHits = (content.match(/grade-btn/g) ?? []).length;
  const gradeSelectMatch = content.match(/<select[^>]*id=["']gradeSelect["'][^>]*>([\s\S]*?)<\/select>/i);
  const gradeSelectOptions: number[] = [];
  if (gradeSelectMatch) {
    const optRe = /<option[^>]*value=["'](\d+)["'][^>]*>/gi;
    let om: RegExpExecArray | null;
    while ((om = optRe.exec(gradeSelectMatch[1])) !== null) {
      gradeSelectOptions.push(Number(om[1]));
    }
  }

  let derivedFrom: 'meta.grades' | 'grade-btn' | 'grade-select' | 'unknown' = 'unknown';
  let resolvedGrades: number[] | null = null;
  if (meta.grades && meta.grades.length > 0) {
    derivedFrom = 'meta.grades';
    resolvedGrades = meta.grades;
  } else if (gradeSelectOptions.length > 0) {
    derivedFrom = 'grade-select';
    resolvedGrades = gradeSelectOptions;
  } else if (gradeBtnHits > 0) {
    derivedFrom = 'grade-btn';
    resolvedGrades = null;
  }

  evidence.push({
    claim: 'grades & grade controls',
    file: fileName,
    locator: gradeSelectMatch
      ? `offset:${content.indexOf(gradeSelectMatch[0])}|line:${offsetToLine(content, content.indexOf(gradeSelectMatch[0]))}`
      : 'whole-file',
    raw: `meta.grades=${JSON.stringify(meta.grades)}; data-grade=${dataGradeHits}; grade-btn=${gradeBtnHits}; gradeSelectOptions=${JSON.stringify(gradeSelectOptions)}`
  });

  // Measurement 5: Timers
  const chkTimerMatch = content.match(/<input[^>]*id=["']chkTimer["'][^>]*>/i);
  const chkTimerHits = (content.match(/chkTimer/g) ?? []).length;
  const chkTimerDefaultChecked = chkTimerMatch ? /\bchecked\b/i.test(chkTimerMatch[0]) : null;
  const timerSecMatch = content.match(/<input[^>]*id=["']timerSec["'][^>]*value=["'](\d+)["'][^>]*>/i);
  const timerSecValue = timerSecMatch ? Number(timerSecMatch[1]) : null;

  const setIntervalHits: AnchorHit[] = [];
  const siRe = /setInterval\([^)]*\)/g;
  let sim: RegExpExecArray | null;
  while ((sim = siRe.exec(content)) !== null) {
    setIntervalHits.push({
      offset: sim.index,
      line: offsetToLine(content, sim.index),
      match: sim[0]
    });
  }

  const fatigueMatch = content.match(/sec\s*>=\s*(\d+)/);
  const fatigueThresholdSec = fatigueMatch ? Number(fatigueMatch[1]) : null;

  let sessionMinutes: number | null = null;
  let sessionMinutesStatus: 'declared' | 'assumed' | 'unmeasured' = 'unmeasured';
  let sessionMinutesBasis = `${meta.itemsPerRound ?? 'نامعلوم'} آیتم در دور × بدون تایمر شمارش معکوس (chkTimer=${chkTimerHits})؛ مدت واقعی جلسه اندازه‌گیری نشده است.`;

  if (timerSecValue !== null) {
    sessionMinutes = Number((timerSecValue / 60).toFixed(2));
    if (chkTimerDefaultChecked) {
      sessionMinutesStatus = 'declared';
      sessionMinutesBasis = `تایمر اعلام‌شده و پیش‌فرض روشن (${timerSecValue} ثانیه)`;
    } else {
      sessionMinutesStatus = 'assumed';
      sessionMinutesBasis = `تایمر اختیاری (${timerSecValue} ثانیه)، پیش‌فرض خاموش`;
    }
  } else {
    unknowns.push('sessionMinutes: تایمر شمارش معکوس ندارد و زمان واقعی جلسه اندازه‌گیری نشده است (unmeasured).');
  }

  evidence.push({
    claim: 'timer & sessionMinutesStatus',
    file: fileName,
    locator: setIntervalHits[0]
      ? `offset:${setIntervalHits[0].offset}|line:${setIntervalHits[0].line}`
      : 'whole-file',
    raw: `chkTimer=${chkTimerHits}; timerSec=${timerSecValue ?? 'none'}; setInterval=${JSON.stringify(setIntervalHits.map(h => `${h.match}@L${h.line}`))}; fatigueSec=${fatigueThresholdSec ?? 'none'}`
  });

  // Rule 5: CSP & Network check (excluding inert XML SVG namespace http://www.w3.org/2000/svg)
  const cspMatch = content.match(/<meta[^>]+Content-Security-Policy[^>]+>/i);
  const cspPresent = Boolean(cspMatch);
  const cspRaw = cspMatch ? cspMatch[0] : null;
  const networkHits: NetworkHit[] = [];
  const netRe = /https?:\/\/[^\s"'<>)]+|fetch\(|XMLHttpRequest|WebSocket/g;
  let nm: RegExpExecArray | null;
  while ((nm = netRe.exec(content)) !== null) {
    if (nm[0] === 'http://www.w3.org/2000/svg' || nm[0] === 'http://www.w3.org/1999/xlink') {
      continue;
    }
    const ln = offsetToLine(content, nm.index);
    networkHits.push({
      offset: nm.index,
      line: ln,
      match: nm[0],
      lineText: getLineText(lines, ln).slice(0, 140)
    });
  }
  const offlineComplete = networkHits.length === 0;
  if (!offlineComplete) {
    unknowns.push(`هشدار بند ۵ (آفلاین نبودن کامل): ${networkHits.length} مورد کد/لینک شبکه خارجی یافت شد.`);
  }
  evidence.push({
    claim: 'offline & CSP compliance (Rule 5)',
    file: fileName,
    locator: cspMatch ? `offset:${content.indexOf(cspMatch[0])}|line:${offsetToLine(content, content.indexOf(cspMatch[0]))}` : 'missing-csp',
    raw: `cspPresent=${cspPresent}; externalNetworkHits=${networkHits.length}${networkHits[0] ? ` (first: ${networkHits[0].match}@L${networkHits[0].line})` : ''}`
  });

  // Shell & Kernel extraction
  const shellMatch = content.match(/Aftab Universal Shell[^\n*]*/i);
  const shellVersion = shellMatch ? shellMatch[0].trim() : 'none';
  const kernelVerMatch = content.match(/version\s*:\s*['"]([^'"]+)['"]/);
  const kernelVersion = kernelVerMatch ? `aftab-math-kit ${kernelVerMatch[1]}` : 'none';
  const hasBigInt = /\bBigInt\b/.test(content);
  let kernelWarning: string | null = null;
  if (kernelVerMatch && (!hasBigInt || /2\.2/.test(kernelVerMatch[1]))) {
    kernelWarning = `هشدار بند ۵: هستهٔ ${kernelVersion} فاقد اثبات درستی برای اعداد بزرگ است (${hasBigInt ? 'نسخه ۲.۲' : 'بدون BigInt'}).`;
  }

  evidence.push({
    claim: 'shell & kernel versions',
    file: fileName,
    locator: kernelVerMatch
      ? `offset:${content.indexOf(kernelVerMatch[0])}|line:${offsetToLine(content, content.indexOf(kernelVerMatch[0]))}`
      : 'not-found',
    raw: `shell="${shellVersion}"; kernel="${kernelVersion}"; hasBigInt=${hasBigInt}`
  });

  const doesNot: string[] = [];
  if (slice.found && generatorHits.length === 0 && rawBankCount !== null) {
    doesNot.push(
      `مولد رویه‌ای سؤال ندارد؛ فقط بانک ثابت با ${rawBankCount} آیتم در بازهٔ کارتریج (L${slice.startLine}..L${slice.endLine}) موجود است.`
    );
  }
  if (chkTimerHits === 0 && timerSecValue === null) {
    doesNot.push(
      `تایمر شمارش معکوس (chkTimer/timerSec) ندارد؛ زمان‌سنج فقط رو به جلو یا فاقد محدودیت زمانی است.`
    );
  }
  if (!hasBigInt && kernelVerMatch) {
    doesNot.push(
      `محاسبهٔ گویای دقیق با BigInt در هستهٔ این فایل (${kernelVersion}) وجود ندارد.`
    );
  }
  if (doesNot.length < 2) {
    unknowns.push('برای تکمیل حداقل ۲ مورد doesNot مبتنی بر کد، بررسی دستی دامنهٔ مولد یا بانک لازم است.');
  }

  unknowns.push(
    'testedModes.headless: اجرای run_dom.js رسمی در مرورگر کلاینت ممکن نیست و باید در محیط خط فرمان پروژه اجرا شود.'
  );

  const safeId = fileName
    .replace(/\.html?$/i, '')
    .replace(/_[a-f0-9]{8}$/i, '')
    .replace(/[^a-zA-Z0-9_-]+/g, '-');

  const card: ProductCardJson = {
    id: safeId,
    codeId: meta.codeId,
    title: title ?? meta.title,
    titleSource: title ? 'title-tag' : meta.title ? 'meta.title' : 'unknown',
    teaches: meta.skill
      ? meta.skill
      : rawBankSkillsSet.size > 0
      ? `استخراج‌شده از ${rawBankSkillsSet.size} برچسب skill در ${rawBankCount} آیتم بانک: ${[...rawBankSkillsSet].slice(0, 8).join('، ')}`
      : null,
    teachesDerived: meta.skill ? 'meta.skill' : rawBankSkillsSet.size > 0 ? 'bank-review' : 'unknown',
    grades: resolvedGrades,
    gradesDerived: derivedFrom,
    sessionMinutes,
    sessionMinutesBasis,
    sessionMinutesStatus,
    itemsPerRound: meta.itemsPerRound,
    doesNot,
    prereq: resolvedGrades
      ? [`استنتاج‌شده از پایه‌های ${resolvedGrades.join(' تا ')} — نیازمند تأیید دقیق کتاب درسی`]
      : [],
    intentional: [],
    testedModes: {
      headless: 'blocked:run_dom.js-not-present-in-browser',
      evidence: 'استخراج‌گر سمت مرورگر تنها تحلیل ایستا و شاهد کد را انجام می‌دهد؛ تست هدلس باید با run_dom.js رسمی اجرا شود.'
    },
    shell: shellVersion,
    kernel: kernelWarning ? `${kernelVersion} (${kernelWarning})` : kernelVersion,
    evidence,
    unknowns,
    attestation:
      'هر خانهٔ این کارت به یک شاهد خام در بخش evidence وصل است. هیچ خانه‌ای از حافظه یا تصور پر نشده.'
  };

  return {
    fileName,
    bytes: new TextEncoder().encode(content).length,
    lines: lines.length,
    title,
    titleLocator,
    anchors,
    cartridgeSlice: {
      found: slice.found,
      scriptId: slice.scriptId,
      startOffset: slice.startOffset,
      endOffset: slice.endOffset,
      startLine: slice.startLine,
      endLine: slice.endLine
    },
    exportedKeys,
    meta,
    generatorHits,
    rawBankCount,
    rawBankGrades,
    rawBankSources: [...rawBankSourcesSet],
    rawBankSkills: [...rawBankSkillsSet],
    gradeSignals: {
      dataGradeHits,
      gradeBtnHits,
      gradeSelectOptions,
      derivedFrom,
      grades: resolvedGrades
    },
    timerSignals: {
      chkTimerHits,
      chkTimerDefaultChecked,
      timerSecValue,
      setIntervalHits,
      fatigueThresholdSec,
      sessionMinutes,
      sessionMinutesStatus,
      sessionMinutesBasis
    },
    shellVersion,
    kernelVersion,
    kernelWarning,
    cspPresent,
    cspRaw,
    networkHits,
    offlineComplete,
    card
  };
}
