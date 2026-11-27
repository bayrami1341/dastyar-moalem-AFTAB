import wordJumbleCardRaw from '../../products/word-jumble-aftab-master-v2.card.json';
import baziKartRejectionRaw from '../../products/bazi-kart-vs-student.rejection.json';
import type { ProductCardJson } from '../lib/evidenceExtractor';

export const WORD_JUMBLE_CARD = wordJumbleCardRaw as ProductCardJson;

export interface RejectionFileRecord {
  path: string;
  bytes: number;
  lines: number;
  sha256Prefix: string;
  title: string;
  cartridgeAnchors: number;
  cspHeaderPresent: boolean;
  externalNetworkHits: Array<{
    locator: string;
    url: string;
    raw: string;
  }>;
}

export interface RejectionReport {
  protocol: string;
  ruleTriggered: string;
  verdict: string;
  decisionRequired: string;
  repository: string;
  files: RejectionFileRecord[];
  similarity: {
    algorithm: string;
    quickRatio: number;
    exactRatio: number;
    threshold: number;
    exceedsThreshold: boolean;
  };
  attestation: string;
}

export const BAZI_KART_REJECTION = baziKartRejectionRaw as RejectionReport;

export interface O2ContractRecord {
  id: string;
  oracle: 'O2';
  curriculumRow: string;
  scope: string;
  verificationMode: 'vm-unit-verified' | 'blocked-run-dom';
  summary: string;
}

export const WORD_JUMBLE_O2_CONTRACTS: O2ContractRecord[] = [
  {
    id: 'wj-o2-persian-arabic-normalization',
    oracle: 'O2',
    curriculumRow: 'G1-G6/persian-orthography-input',
    scope: 'AftabMath.AvakhanNorm (L77..L103)',
    verificationMode: 'vm-unit-verified',
    summary: 'نرمال‌سازی ي/ک/اعراب تأیید و هم‌ارزی ناخواستهٔ «مسئولیت/مسیولیت» و «آسمان/اسمان» اثبات شد.'
  },
  {
    id: 'wj-o2-safe-error-no-penalty',
    oracle: 'O2',
    curriculumRow: 'G1-G6/persian-orthography-feedback',
    scope: 'diagnoseWordError + handleWordSubmit (L122..L180, L1313..L1325)',
    verificationMode: 'vm-unit-verified',
    summary: 'تشخیص هر ۵ کد خطای املایی، وزن‌دهی بیزی تاریخچه‌آگاه و نبود کسر امتیاز (state.score -=) تأیید شد.'
  },
  {
    id: 'wj-o2-clock-pause-fatigue-180s',
    oracle: 'O2',
    curriculumRow: 'G1-G6/session-ergonomics',
    scope: 'shouldClockRun + syncClock (L1209..L1231, L1656)',
    verificationMode: 'vm-unit-verified',
    summary: 'توقف ساعت در مودال/پنل معلم/تب پنهان و فعال‌سازی یادآور استراحت چشم در ۱۸۰ ثانیه تأیید شد.'
  },
  {
    id: 'wj-o2-two-tier-hint-scaffold',
    oracle: 'O2',
    curriculumRow: 'G1-G6/phonemic-syllable-scaffold',
    scope: 'AFTAB_CARTRIDGE.rawBank + highlightHint (L768..L840, L1018..L1052)',
    verificationMode: 'vm-unit-verified',
    summary: 'انجماد کارتریج، دقیقاً ۶۰ واژه (۱۰×۶)، برچسب illustrative_unverified و ساختار راهنمای دو سطحی تأیید شد.'
  },
  {
    id: 'wj-o2-student-export-isolation',
    oracle: 'O2',
    curriculumRow: 'G1-G6/student-export-security',
    scope: 'word-jumble-teacher (L1671..L1803)',
    verificationMode: 'vm-unit-verified',
    summary: 'کلون cleanTemplate، حذف [data-teacher-only] و رمزگذاری ۵ کاراکتر خطرناک JSON تأیید شد.'
  },
  {
    id: 'wj-headless-run-dom',
    oracle: 'O2',
    curriculumRow: 'G1-G6/runtime-dom',
    scope: 'run_dom.js',
    verificationMode: 'blocked-run-dom',
    summary: 'فایل رسمی run_dom.js در فضای کاری موجود نیست؛ طبق AFTAB-VERDICT-010 جایگزینی با Playwright مجاز نیست.'
  }
];
