import { Download } from 'lucide-react';
import { BAZI_KART_REJECTION } from '../data/verifiedReports';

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

export function RejectionReportView() {
  const pct = (BAZI_KART_REJECTION.similarity.exactRatio * 100).toFixed(2);
  const quickPct = (BAZI_KART_REJECTION.similarity.quickRatio * 100).toFixed(2);

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between pb-6 border-b border-slate-200">
        <div className="space-y-1.5 max-w-3xl">
          <div className="text-xs font-medium text-slate-500 flex flex-wrap items-center gap-2">
            <span>{BAZI_KART_REJECTION.protocol}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{BAZI_KART_REJECTION.repository}</span>
            <span aria-hidden="true">·</span>
            <span className="text-red-700 font-semibold">رد شده طبق بند ۵</span>
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
            گزارش رد استخراج کارت: بازی کارت (bazi-kart.html در برابر student.html)
          </h1>
          <p className="text-sm text-slate-700 leading-7">
            {BAZI_KART_REJECTION.decisionRequired}
          </p>
        </div>

        <button
          type="button"
          onClick={() => downloadJson('bazi-kart-vs-student.rejection.json', BAZI_KART_REJECTION)}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-slate-900 rounded-lg hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          دانلود گزارش رد JSON
        </button>
      </section>

      {/* Similarity KPI strip */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">شباهت دقیق خط‌به‌خط (exactRatio)</div>
          <div className="mt-1 text-2xl font-bold text-red-700 font-mono tabular-nums" dir="ltr">
            {pct}%
          </div>
          <div className="mt-1 text-xs text-slate-500">
            آستانهٔ رد بند ۵: بالای ۸۰٪ (quickRatio: {quickPct}%)
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">معماری کارتریج (AFTAB_CARTRIDGE)</div>
          <div className="mt-1 text-2xl font-bold text-amber-700 tabular-nums">۰ لنگر</div>
          <div className="mt-1 text-xs text-slate-500">
            هر دو فایل فاقد پوستهٔ کارخانه و فاقد هدر CSP هستند
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-lg p-4">
          <div className="text-xs text-slate-500">وابستگی شبکه خارجی</div>
          <div className="mt-1 text-2xl font-bold text-red-700 tabular-nums">
            آفلاین کامل نیست
          </div>
          <div className="mt-1 text-xs text-slate-500">
            فونت آنلاین در هر دو فایل + Tailwind CDN در student.html
          </div>
        </div>
      </section>

      {/* File comparison table */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">مقایسهٔ فنی دو فایل موجود در مخزن گیت‌هاب</h2>
          <p className="text-xs text-slate-500 mt-0.5">
            الگوریتم سنجش: <span className="font-mono">{BAZI_KART_REJECTION.similarity.algorithm}</span>
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <th className="py-3 px-4 font-semibold">مسیر فایل</th>
                <th className="py-3 px-4 font-semibold">عنوان تگ title</th>
                <th className="py-3 px-4 font-semibold">حجم (بایت)</th>
                <th className="py-3 px-4 font-semibold">تعداد خطوط</th>
                <th className="py-3 px-4 font-semibold">SHA-256</th>
                <th className="py-3 px-4 font-semibold">CSP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {BAZI_KART_REJECTION.files.map(file => (
                <tr key={file.path} className="hover:bg-slate-50/70">
                  <td className="py-3 px-4 font-mono text-xs text-slate-900 whitespace-nowrap" dir="ltr">
                    {file.path}
                  </td>
                  <td className="py-3 px-4 text-slate-700">{file.title}</td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700 tabular-nums" dir="ltr">
                    {file.bytes.toLocaleString('en-US')}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-700 tabular-nums" dir="ltr">
                    {file.lines.toLocaleString('en-US')}
                  </td>
                  <td className="py-3 px-4 font-mono text-xs text-slate-500" dir="ltr">
                    {file.sha256Prefix}
                  </td>
                  <td className="py-3 px-4 text-xs font-medium text-red-700">
                    {file.cspHeaderPresent ? 'دارد' : 'ندارد'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* External network evidence */}
      <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <div className="p-5 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-900">
            شواهد خام اتصال به اینترنت (ناقصی آفلاین بودن — بند ۵)
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse text-sm">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                <th className="py-3 px-4 font-semibold">فایل</th>
                <th className="py-3 px-4 font-semibold">موقعیت (offset | line)</th>
                <th className="py-3 px-4 font-semibold">نشانی خارجی</th>
                <th className="py-3 px-4 font-semibold">خط خام در کد</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {BAZI_KART_REJECTION.files.flatMap(file =>
                file.externalNetworkHits.map((hit, idx) => (
                  <tr key={`${file.path}-${idx}`} className="hover:bg-slate-50/70 align-top">
                    <td className="py-3 px-4 font-mono text-xs text-slate-900 whitespace-nowrap" dir="ltr">
                      {file.path}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-600 whitespace-nowrap tabular-nums" dir="ltr">
                      {hit.locator}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-red-700 break-all" dir="ltr">
                      {hit.url}
                    </td>
                    <td className="py-3 px-4 font-mono text-xs text-slate-700 break-all" dir="ltr">
                      {hit.raw}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </section>

      <div className="text-sm font-medium text-slate-700">
        «{BAZI_KART_REJECTION.attestation}»
      </div>
    </div>
  );
}
