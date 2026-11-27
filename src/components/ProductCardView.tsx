import { useMemo, useState } from 'react';
import { Check, Copy, Download, Search } from 'lucide-react';
import { WORD_JUMBLE_CARD, WORD_JUMBLE_O2_CONTRACTS } from '../data/verifiedReports';

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ProductCardView() {
  const [query, setQuery] = useState('');
  const [copied, setCopied] = useState(false);

  const filteredEvidence = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return WORD_JUMBLE_CARD.evidence;
    return WORD_JUMBLE_CARD.evidence.filter(
      e =>
        e.claim.toLowerCase().includes(q) ||
        e.locator.toLowerCase().includes(q) ||
        e.raw.toLowerCase().includes(q)
    );
  }, [query]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(WORD_JUMBLE_CARD, null, 2));
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-8 min-w-0 w-full">
      {/* Header summary */}
      <section className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between pb-6 border-b border-slate-200 min-w-0">
        <div className="space-y-1.5 max-w-3xl min-w-0">
          <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-x-2 gap-y-1 break-all">
            <span className="font-mono">{WORD_JUMBLE_CARD.id}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{WORD_JUMBLE_CARD.codeId}</span>
            <span aria-hidden="true">·</span>
            <span>منبع عنوان: {WORD_JUMBLE_CARD.titleSource}</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-slate-900 tracking-tight text-balance">
            {WORD_JUMBLE_CARD.title}
          </h1>
          <p className="text-sm text-slate-600 leading-7 break-words">{WORD_JUMBLE_CARD.teaches}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-700" /> : <Copy className="w-4 h-4" />}
            {copied ? 'کپی شد' : 'کپی JSON'}
          </button>
          <button
            type="button"
            onClick={() => downloadJson('word-jumble-aftab-master-v2.card.json', WORD_JUMBLE_CARD)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            دانلود کارت JSON
          </button>
        </div>
      </section>

      {/* 4-column KPI strip */}
      <section aria-label="خلاصه سنجش‌های کارت محصول" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">پایه‌های تحت پوشش</div>
          <div className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">
            پایهٔ ۱ تا ۶
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono">
            derived: {WORD_JUMBLE_CARD.gradesDerived}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">آیتم در هر دور / کل بانک</div>
          <div className="mt-1 text-xl font-semibold text-slate-900 tabular-nums">
            ۵ از ۶۰ واژه
          </div>
          <div className="mt-1 text-xs text-slate-500">
            ۱۰ واژه در هر پایه · source: illustrative_unverified
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">زمان جلسه (sessionMinutes)</div>
          <div className="mt-1 text-xl font-semibold text-amber-700 tabular-nums">
            null (اندازه‌گیری‌نشده)
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono">
            status: {WORD_JUMBLE_CARD.sessionMinutesStatus}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">وضعیت تست هدلس (run_dom.js)</div>
          <div className="mt-1 text-xl font-semibold text-amber-700">
            مسدود (نقص محیط)
          </div>
          <div className="mt-1 text-xs text-slate-500 font-mono truncate" title={WORD_JUMBLE_CARD.testedModes.headless}>
            {WORD_JUMBLE_CARD.testedModes.headless}
          </div>
        </div>
      </section>

      {/* Shell, Kernel & Rule 5 warning */}
      <section className="bg-white border border-slate-200 rounded-lg divide-y divide-slate-200">
        <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">پوسته (Shell)</h2>
            <p className="mt-1 text-sm text-slate-700 font-mono">{WORD_JUMBLE_CARD.shell}</p>
            <p className="mt-1.5 text-xs text-emerald-700 font-medium">
              آفلاین کامل تأیید شد · Strict CSP فعال (۰ لینک شبکه خارجی)
            </p>
          </div>
          <div>
            <h2 className="text-sm font-semibold text-slate-900">هسته (Kernel) و هشدار بند ۵</h2>
            <p className="mt-1 text-sm text-slate-700">{WORD_JUMBLE_CARD.kernel}</p>
          </div>
        </div>
        <div className="p-5 bg-slate-50/60">
          <h2 className="text-sm font-semibold text-slate-900">مبنای زمان جلسه و پیش‌نیاز</h2>
          <p className="mt-1 text-sm text-slate-700 leading-7">{WORD_JUMBLE_CARD.sessionMinutesBasis}</p>
          <p className="mt-2 text-xs text-slate-600">
            پیش‌نیاز استنتاج‌شده: {WORD_JUMBLE_CARD.prereq.join(' ')}
          </p>
        </div>
      </section>

      {/* doesNot section */}
      <section className="bg-white border border-slate-200 rounded-lg p-6">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            موارد خارج از دامنه (doesNot — استخراج‌شده از کد)
          </h2>
          <span className="text-xs text-slate-500 tabular-nums">
            {WORD_JUMBLE_CARD.doesNot.length} مورد مستند
          </span>
        </div>
        <ol className="mt-4 space-y-3 list-decimal list-inside text-sm text-slate-700 leading-7">
          {WORD_JUMBLE_CARD.doesNot.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ol>
      </section>

      {/* Intentional behaviors & Phase-2 O2 contract verification */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              رفتارهای عمدی و قراردادهای آزمون O2 (فاز ۲)
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              اجراشده با <span className="font-mono">node:test</span> روی فایل مستقل بدون تغییر (تست‌های <span className="font-mono">tests/word-jumble-o2.test.ts</span>)
            </p>
          </div>
          <span className="text-xs text-slate-600 tabular-nums">
            ۵ قرارداد VM تأییدشده · ۱ مورد مسدود (نبود run_dom.js)
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <th className="py-3 px-4 font-semibold">شناسه آزمون O2</th>
                <th className="py-3 px-4 font-semibold">ردیف برنامه درسی</th>
                <th className="py-3 px-4 font-semibold">محدوده در کد</th>
                <th className="py-3 px-4 font-semibold">وضعیت</th>
                <th className="py-3 px-4 font-semibold">نتیجه مستند</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {WORD_JUMBLE_O2_CONTRACTS.map(row => (
                <tr key={row.id} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-900 whitespace-nowrap" dir="ltr">
                    {row.id}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap" dir="ltr">
                    {row.curriculumRow}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap" dir="ltr">
                    {row.scope}
                  </td>
                  <td className="py-3 px-4 text-xs font-medium whitespace-nowrap">
                    {row.verificationMode === 'vm-unit-verified' ? (
                      <span className="text-emerald-700">تأییدشده (VM)</span>
                    ) : (
                      <span className="text-amber-700">مسدود (نقص ابزار)</span>
                    )}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-700 leading-6">{row.summary}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* Evidence Table with live search */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-5 border-b border-slate-200 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-base font-semibold text-slate-900">جدول شواهد خام (evidence)</h2>
            <p className="text-xs text-slate-500 mt-0.5">
              نمایش {filteredEvidence.length} از {WORD_JUMBLE_CARD.evidence.length} شاهد ثبت‌شده با آفست و شماره خط
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <label htmlFor="evidenceSearch" className="sr-only">
              جستجو در شواهد خام
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="evidenceSearch"
              type="search"
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder="فیلتر بر اساس فیلد، خط یا متن خام..."
              className="w-full pr-9 pl-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-600 focus:bg-white"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <th className="py-3 px-4 font-semibold">ادعا / خانهٔ کارت</th>
                <th className="py-3 px-4 font-semibold">موقعیت (offset | line)</th>
                <th className="py-3 px-4 font-semibold">خروجی خام</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {filteredEvidence.length === 0 ? (
                <tr>
                  <td colSpan={3} className="py-8 px-4 text-center text-sm text-slate-500">
                    هیچ شاهدی مطابق با «{query}» پیدا نشد.
                  </td>
                </tr>
              ) : (
                filteredEvidence.map((ev, idx) => (
                  <tr key={idx} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3 px-4 font-medium text-slate-900 whitespace-nowrap">
                      {ev.claim}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums" dir="ltr">
                      {ev.locator}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 leading-6 break-all" dir="ltr">
                      {ev.raw}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Unknowns & mandatory attestation */}
      <section className="bg-white border border-slate-200 rounded-lg p-6 space-y-4">
        <h2 className="text-base font-semibold text-slate-900">
          موارد نامعلوم (unknowns) — بدون حدس
        </h2>
        <ul className="space-y-2 list-disc list-inside text-sm text-slate-700 leading-7">
          {WORD_JUMBLE_CARD.unknowns.map((item, idx) => (
            <li key={idx}>{item}</li>
          ))}
        </ul>
        <div className="pt-4 border-t border-slate-200 text-sm font-medium text-slate-900">
          «{WORD_JUMBLE_CARD.attestation}»
        </div>
      </section>
    </div>
  );
}
