import { useRef, useState } from 'react';
import { Download, FileCode2, Play, Trash2, Upload } from 'lucide-react';
import {
  analyzeGameHtml,
  compareFilePair,
  type ExtractedGameAnalysis,
  type SimilarityComparison
} from '../lib/evidenceExtractor';

interface LoadedFile {
  name: string;
  content: string;
  analysis: ExtractedGameAnalysis;
}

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

export function LiveExtractorView() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [loadedFiles, setLoadedFiles] = useState<LoadedFile[]>([]);
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [loadingSample, setLoadingSample] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const addFiles = async (fileList: FileList | null) => {
    if (!fileList || fileList.length === 0) return;
    setErrorMsg(null);
    const next: LoadedFile[] = [];
    for (const f of Array.from(fileList)) {
      if (!/\.html?$/i.test(f.name)) {
        setErrorMsg(`فایل «${f.name}» پسوند HTML ندارد و رد شد.`);
        continue;
      }
      const content = await f.text();
      next.push({ name: f.name, content, analysis: analyzeGameHtml(f.name, content) });
    }
    if (next.length > 0) {
      setLoadedFiles(prev => {
        const merged = [...prev.filter(p => !next.some(n => n.name === p.name)), ...next];
        return merged;
      });
      setSelectedName(next[0].name);
    }
  };

  const handleLoadBundledSample = async () => {
    setLoadingSample(true);
    setErrorMsg(null);
    try {
      const res = await fetch('/assets/aistudio/word-jumble-aftab-master-v2_d75fcea7.html');
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const content = await res.text();
      const name = 'word-jumble-aftab-master-v2_d75fcea7.html';
      const entry: LoadedFile = { name, content, analysis: analyzeGameHtml(name, content) };
      setLoadedFiles(prev => [...prev.filter(p => p.name !== name), entry]);
      setSelectedName(name);
    } catch (err) {
      setErrorMsg(`خطا در خواندن فایل نمونه: ${err instanceof Error ? err.message : 'نامشخص'}`);
    } finally {
      setLoadingSample(false);
    }
  };

  const removeFile = (name: string) => {
    setLoadedFiles(prev => {
      const remaining = prev.filter(f => f.name !== name);
      if (selectedName === name) {
        setSelectedName(remaining[0]?.name ?? null);
      }
      return remaining;
    });
  };

  const comparisons: SimilarityComparison[] = [];
  for (let i = 0; i < loadedFiles.length; i++) {
    for (let j = i + 1; j < loadedFiles.length; j++) {
      comparisons.push(compareFilePair(loadedFiles[i], loadedFiles[j]));
    }
  }

  const activeFile = loadedFiles.find(f => f.name === selectedName) ?? loadedFiles[0] ?? null;

  return (
    <div className="space-y-8">
      <section className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between pb-6 border-b border-slate-200">
        <div className="space-y-1.5 max-w-3xl">
          <div className="text-xs font-medium text-slate-500">
            اجرای ۵ اندازه‌گیری اجباری + بازهٔ محدود کارتریج + سنجش شباهت بند ۵
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight text-balance">
            استخراج‌گر زندهٔ شاهد از فایل‌های HTML بازی
          </h1>
          <p className="text-sm text-slate-600 leading-7">
            یک یا چند فایل HTML بازی‌های آفتاب را بارگذاری کنید تا ۵ اندازه‌گیری پروتکل{' '}
            <span className="font-mono">AFTAB-PROTOCOL v1.1</span>، شمارش دقیق بانک، بررسی آفلاین بودن (CSP) و مقایسهٔ شباهت بالای ۸۰٪ به صورت کاملاً محلی در مرورگر اجرا شود.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleLoadBundledSample}
            disabled={loadingSample}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0 disabled:opacity-50"
          >
            <Play className="w-4 h-4" />
            {loadingSample ? 'در حال خواندن...' : 'تحلیل فایل جورچین واژگان (نمونه واقعی)'}
          </button>
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Upload className="w-4 h-4" />
            انتخاب فایل‌های HTML
          </button>
          <input
            ref={inputRef}
            type="file"
            accept=".html,.htm"
            multiple
            className="hidden"
            onChange={e => {
              void addFiles(e.target.files);
              e.target.value = '';
            }}
          />
        </div>
      </section>

      {errorMsg && (
        <div role="alert" className="p-4 text-sm text-red-800 bg-red-50 border border-red-200 rounded-lg">
          {errorMsg}
        </div>
      )}

      {loadedFiles.length === 0 ? (
        <section className="bg-white border border-dashed border-slate-300 rounded-lg p-12 text-center space-y-4">
          <div className="mx-auto w-11 h-11 rounded-lg bg-slate-100 text-slate-600 grid place-items-center">
            <FileCode2 className="w-5 h-5" />
          </div>
          <div className="space-y-1 max-w-md mx-auto">
            <h2 className="text-base font-semibold text-slate-900">هنوز فایلی برای تحلیل بارگذاری نشده است</h2>
            <p className="text-sm text-slate-600 leading-6">
              فایل‌های HTML بازی‌های جدید (یا شش‌گانهٔ فعلی) را انتخاب کنید تا کارت محصول و جدول مقایسهٔ شباهت با شاهد خام ساخته شود.
            </p>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => inputRef.current?.click()}
              className="px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors"
            >
              انتخاب فایل HTML از سیستم
            </button>
            <button
              type="button"
              onClick={handleLoadBundledSample}
              className="px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
            >
              اجرا روی نمونهٔ word-jumble-aftab-master-v2
            </button>
          </div>
        </section>
      ) : (
        <div className="space-y-6">
          {/* File selector bar */}
          <div className="flex flex-wrap items-center gap-2">
            {loadedFiles.map(file => {
              const isSelected = activeFile?.name === file.name;
              return (
                <div
                  key={file.name}
                  className={`inline-flex items-center gap-1 rounded-lg border text-sm ${
                    isSelected
                      ? 'bg-teal-50 border-teal-600 text-teal-900 font-medium'
                      : 'bg-white border-slate-200 text-slate-700'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedName(file.name)}
                    className="px-3 py-1.5 font-mono text-xs whitespace-nowrap"
                    dir="ltr"
                  >
                    {file.name}
                  </button>
                  <button
                    type="button"
                    onClick={() => removeFile(file.name)}
                    aria-label={`حذف ${file.name}`}
                    className="p-1.5 text-slate-400 hover:text-red-700 transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          {/* Pairwise similarity matrix (Rule 5) */}
          {comparisons.length > 0 && (
            <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
              <div className="p-4 border-b border-slate-200">
                <h2 className="text-sm font-semibold text-slate-900">
                  ماتریس سنجش شباهت نسخه‌ها (قانون رد بالای ۸۰٪ — بند ۵)
                </h2>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-right border-collapse text-sm">
                  <thead>
                    <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-600">
                      <th className="py-2.5 px-4 font-semibold">فایل اول</th>
                      <th className="py-2.5 px-4 font-semibold">فایل دوم</th>
                      <th className="py-2.5 px-4 font-semibold">درصد شباهت</th>
                      <th className="py-2.5 px-4 font-semibold">حکم بند ۵</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {comparisons.map((c, i) => (
                      <tr key={i}>
                        <td className="py-2.5 px-4 font-mono text-xs" dir="ltr">{c.fileA}</td>
                        <td className="py-2.5 px-4 font-mono text-xs" dir="ltr">{c.fileB}</td>
                        <td className="py-2.5 px-4 font-mono text-xs tabular-nums" dir="ltr">
                          {(c.ratio * 100).toFixed(2)}%
                        </td>
                        <td
                          className={`py-2.5 px-4 text-xs font-medium ${
                            c.exceedsRejectionThreshold ? 'text-red-700' : 'text-emerald-700'
                          }`}
                        >
                          {c.verdict}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* Active file analysis */}
          {activeFile && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="text-xs text-slate-500">کارتریج و کلیدها</div>
                  <div className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                    {activeFile.analysis.cartridgeSlice.found
                      ? `${activeFile.analysis.exportedKeys.length} کلید`
                      : 'کارتریج یافت نشد'}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 font-mono" dir="ltr">
                    {activeFile.analysis.cartridgeSlice.found
                      ? `L${activeFile.analysis.cartridgeSlice.startLine}..L${activeFile.analysis.cartridgeSlice.endLine}`
                      : 'no-slice'}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="text-xs text-slate-500">مولد / بانک ثابت</div>
                  <div className="mt-1 text-lg font-semibold text-slate-900 tabular-nums">
                    {activeFile.analysis.generatorHits.length} مولد ·{' '}
                    {activeFile.analysis.rawBankCount ?? '—'} آیتم بانک
                  </div>
                  <div className="mt-1 text-xs text-slate-500">
                    شمارش محدود به بازهٔ کارتریج
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="text-xs text-slate-500">آفلاین و CSP</div>
                  <div
                    className={`mt-1 text-lg font-semibold ${
                      activeFile.analysis.offlineComplete && activeFile.analysis.cspPresent
                        ? 'text-emerald-700'
                        : 'text-red-700'
                    }`}
                  >
                    {activeFile.analysis.offlineComplete ? 'آفلاین کامل' : 'دارای لینک شبکه'}
                  </div>
                  <div className="mt-1 text-xs text-slate-500 tabular-nums">
                    CSP: {activeFile.analysis.cspPresent ? 'دارد' : 'ندارد'} · لینک خارجی:{' '}
                    {activeFile.analysis.networkHits.length}
                  </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="text-xs text-slate-500">هسته (Kernel)</div>
                  <div className="mt-1 text-sm font-semibold text-slate-900 font-mono break-all" dir="ltr">
                    {activeFile.analysis.kernelVersion}
                  </div>
                  <div className="mt-1 text-xs text-amber-700">
                    {activeFile.analysis.kernelWarning ? 'دارای هشدار بند ۵' : 'بدون هشدار'}
                  </div>
                </div>
              </div>

              {/* Starter JSON output */}
              <section className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                <div className="p-4 border-b border-slate-200 flex items-center justify-between gap-4">
                  <div>
                    <h2 className="text-sm font-semibold text-slate-900">
                      خروجی کارت محصول JSON (استخراج خودکار بدون حدس)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                      فیلدهای ناموجود به صورت <span className="font-mono">null</span> و در <span className="font-mono">unknowns</span> ثبت شده‌اند.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      downloadJson(`${activeFile.analysis.card.id}.card.json`, activeFile.analysis.card)
                    }
                    className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
                  >
                    <Download className="w-3.5 h-3.5" />
                    دانلود JSON
                  </button>
                </div>
                <pre
                  className="p-4 text-xs font-mono text-slate-800 bg-slate-50 overflow-x-auto max-h-96 leading-6"
                  dir="ltr"
                >
                  {JSON.stringify(activeFile.analysis.card, null, 2)}
                </pre>
              </section>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
