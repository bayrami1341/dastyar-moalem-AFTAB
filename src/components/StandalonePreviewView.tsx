import { useState } from 'react';
import { Download, RefreshCw } from 'lucide-react';

const STANDALONE_PATH = '/assets/aistudio/word-jumble-aftab-master-v2_d75fcea7.html';

export function StandalonePreviewView() {
  const [frameKey, setFrameKey] = useState(0);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between pb-5 border-b border-slate-200">
        <div className="space-y-1">
          <div className="text-xs font-medium text-slate-500">
            اجرای ایزولهٔ فایل مستقل بدون ادغام در React (تک‌منبع حقیقت — SSOT)
          </div>
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            پیش‌نمایش فایل مستقل: جورچین واژگان فارسی آفتاب
          </h1>
          <p className="text-sm text-slate-600">
            فایل <span className="font-mono text-xs">word-jumble-aftab-master-v2_d75fcea7.html</span> بدون هیچ تغییر یا تکرار کد، مستقیماً در قاب ایزوله اجرا می‌شود.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setFrameKey(k => k + 1)}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
            بارگذاری مجدد
          </button>
          <a
            href={STANDALONE_PATH}
            download="word-jumble-aftab-master-v2.html"
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
          >
            <Download className="w-4 h-4" />
            دانلود فایل HTML
          </a>
        </div>
      </section>

      <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
        <iframe
          key={frameKey}
          src={STANDALONE_PATH}
          title="پیش‌نمایش مستقل بازی جورچین واژگان فارسی آفتاب"
          className="w-full h-[760px] border-0 bg-slate-950"
        />
      </div>
    </div>
  );
}
