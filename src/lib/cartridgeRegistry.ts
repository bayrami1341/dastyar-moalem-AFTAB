import ghanadiRaw from '../../cartridges/ghanadi.cartridge.js?raw';
import joftchinRaw from '../../cartridges/joftchin.cartridge.js?raw';
import marpelleRaw from '../../cartridges/marpelle.cartridge.js?raw';
import nirogahRaw from '../../cartridges/nirogah.cartridge.js?raw';
import sayyadRaw from '../../cartridges/sayyad.cartridge.js?raw';
import tarazooRaw from '../../cartridges/tarazoo.cartridge.js?raw';
import gateG0PyRaw from '../../tools/gate_g0.py?raw';
import {
  type CartridgeSourceEntry,
  type LoadedCartridge,
  parseCartridgeSource
} from './cartridgeEngine';

export interface StandaloneModuleEntry {
  id: string;
  bundlePath: string;
  publicUrl: string;
  titleFa: string;
  gradesFa: string;
  summaryFa: string;
}

export const REAL_CARTRIDGE_SOURCES: CartridgeSourceEntry[] = [
  {
    filename: 'cartridges/ghanadi.cartridge.js',
    sourceCode: ghanadiRaw,
    standaloneUrl: '/assets/aistudio/_____________cae8812c.html',
    skillLabelFa: 'کسر متعارفی و عدد مخلوط',
    curriculumFocusFa: 'مدل مساحتی دایره‌ای کسر، تفکیک صورت و مخرج و کسر بزرگ‌تر از واحد (پایه ۲ تا ۶)'
  },
  {
    filename: 'cartridges/tarazoo.cartridge.js',
    sourceCode: tarazooRaw,
    standaloneUrl: '/assets/aistudio/_____________fb3d6829.html',
    skillLabelFa: 'تساوی، تعادل و محاسبات دقیق',
    curriculumFocusFa: 'درک مفهوم تساوی دو کفه، معادلهٔ ساده و محاسبات کسری/اعشاری دقیق (پایه ۱ تا ۶)'
  },
  {
    filename: 'cartridges/joftchin.cartridge.js',
    sourceCode: joftchinRaw,
    standaloneUrl: '/assets/aistudio/________2a00da73.html',
    skillLabelFa: 'جفت‌یابی مفاهیم و گلوگاه‌های ۶ پایه',
    curriculumFocusFa: 'ارزش مکانی، شمارش پرشی، کسر، درصد، مختصات و اعداد صحیح (پایه ۱ تا ۶)'
  },
  {
    filename: 'cartridges/nirogah.cartridge.js',
    sourceCode: nirogahRaw,
    standaloneUrl: '/assets/aistudio/_____________1642d016.html',
    skillLabelFa: 'کارگاه مدار (جمع، تفریق و عملیات)',
    curriculumFocusFa: 'تقویت دقت محاسباتی، انتقال دهگان و اولویت عملیات در قالب تعمیر مدار (پایه ۱ تا ۶)'
  },
  {
    filename: 'cartridges/sayyad.cartridge.js',
    sourceCode: sayyadRaw,
    standaloneUrl: '/assets/aistudio/________________71d2e00e.html',
    skillLabelFa: 'شکارچی سیارک‌ها (روانی محاسبات)',
    curriculumFocusFa: 'بازیابی سریع جدول ضرب، بخش‌پذیری و حساب ذهنی بدون اضطراب (پایه ۱ تا ۶)'
  },
  {
    filename: 'cartridges/marpelle.cartridge.js',
    sourceCode: marpelleRaw,
    standaloneUrl: '/assets/aistudio/________259bc53b.html',
    skillLabelFa: 'مار و پلهٔ جامع ریاضی',
    curriculumFocusFa: 'تمرین ترکیبی و مرور اسپیرالی مفاهیم کلیدی کتاب درسی در بازی تخته‌ای (پایه ۱ تا ۶)'
  }
];

export const STANDALONE_HTML_MODULES: StandaloneModuleEntry[] = [
  {
    id: 'ghanadi_html',
    bundlePath: 'modules/ghanadi-kasrha.html',
    publicUrl: '/assets/aistudio/_____________cae8812c.html',
    titleFa: 'قنادی کسرها (تک‌فایلی)',
    gradesFa: 'پایه ۲ تا ۶',
    summaryFa: 'کارگاه تعاملی برش کیک و کسرهای مساوی'
  },
  {
    id: 'tarazoo_html',
    bundlePath: 'modules/tarazoo-taadol.html',
    publicUrl: '/assets/aistudio/_____________fb3d6829.html',
    titleFa: 'کارگاه ترازوی تعادل (تک‌فایلی)',
    gradesFa: 'پایه ۱ تا ۶',
    summaryFa: 'ترازوی گویای دوکفه‌ای با هسته دقیق'
  },
  {
    id: 'joftchin_html',
    bundlePath: 'modules/joftchin-mafahim.html',
    publicUrl: '/assets/aistudio/________2a00da73.html',
    titleFa: 'جفت‌چین مفاهیم (تک‌فایلی)',
    gradesFa: 'پایه ۱ تا ۶',
    summaryFa: 'تطبیق کارت‌های مفهومی و گلوگاه‌های درسی'
  },
  {
    id: 'nirogah_html',
    bundlePath: 'modules/tamir-nirogah.html',
    publicUrl: '/assets/aistudio/_____________1642d016.html',
    titleFa: 'کارگاه مدار و تعمیر نیروگاه',
    gradesFa: 'پایه ۱ تا ۶',
    summaryFa: 'تکمیل مدار عددی و عیب‌یابی محاسباتی'
  },
  {
    id: 'sayyad_html',
    bundlePath: 'modules/shekarchi-sayarak.html',
    publicUrl: '/assets/aistudio/________________71d2e00e.html',
    titleFa: 'شکارچی سیارک‌های ریاضی',
    gradesFa: 'پایه ۱ تا ۶',
    summaryFa: 'تمرین روانی عملیات با هسته حساب گویا'
  },
  {
    id: 'marpelle_html',
    bundlePath: 'modules/mar-o-pelle.html',
    publicUrl: '/assets/aistudio/________259bc53b.html',
    titleFa: 'مار و پلهٔ ریاضی آفتاب',
    gradesFa: 'پایه ۱ تا ۶',
    summaryFa: 'بازی تخته‌ای مرور فصول ریاضی'
  },
  {
    id: 'shell_html',
    bundlePath: 'tools/aftab-standard-shell.html',
    publicUrl: '/assets/aistudio/___________________________5c227c85.html',
    titleFa: 'قالب استاندارد پوستهٔ بازی‌ها',
    gradesFa: 'پوسته مشترک',
    summaryFa: 'سکوی تک‌فایلی اجرای کاتریج‌های آفتاب'
  },
  {
    id: 'word_jumble_html',
    bundlePath: 'modules/word-jumble-v2.html',
    publicUrl: '/assets/aistudio/word-jumble-aftab-master-v2_d75fcea7.html',
    titleFa: 'جورچین واژگان فارسی (v2)',
    gradesFa: 'فارسی ابتدایی',
    summaryFa: 'فایل مستقل SSOT دارای ۱۴ شاهد ممیزی‌شده'
  }
];

export const FIXED_GATE_G0_PY_SOURCE = gateG0PyRaw;

export function loadAllRealCartridges(): LoadedCartridge[] {
  return REAL_CARTRIDGE_SOURCES.map(entry => parseCartridgeSource(entry));
}
