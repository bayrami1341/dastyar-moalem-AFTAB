import { useState } from 'react';
import { AlertTriangle, FileCheck2, FileSearch, MonitorPlay } from 'lucide-react';
import { ProductCardView } from './components/ProductCardView';
import { RejectionReportView } from './components/RejectionReportView';
import { LiveExtractorView } from './components/LiveExtractorView';
import { StandalonePreviewView } from './components/StandalonePreviewView';

type TabKey = 'cards' | 'rejections' | 'extractor' | 'preview';

const NAV_ITEMS: Array<{
  key: TabKey;
  label: string;
  breadcrumb: string;
  countText: string;
  icon: typeof FileCheck2;
}> = [
  {
    key: 'cards',
    label: 'کارت محصول و شواهد',
    breadcrumb: 'کارت‌های محصول / جورچین واژگان (v2)',
    countText: '۱ کارت · ۱۴ شاهد',
    icon: FileCheck2
  },
  {
    key: 'rejections',
    label: 'ردشدگان بند ۵',
    breadcrumb: 'گزارش رد بند ۵ / بازی کارت (۸۵.۷۳٪)',
    countText: '۱ مورد ردشده',
    icon: AlertTriangle
  },
  {
    key: 'extractor',
    label: 'استخراج‌گر فایل HTML',
    breadcrumb: 'ابزار استخراج / ۵ اندازه‌گیری اجباری',
    countText: 'تحلیل محلی',
    icon: FileSearch
  },
  {
    key: 'preview',
    label: 'پیش‌نمایش ایزوله بازی',
    breadcrumb: 'فایل مستقل SSOT / جورچین واژگان',
    countText: 'HTML مستقل',
    icon: MonitorPlay
  }
];

export default function App() {
  const [activeTab, setActiveTab] = useState<TabKey>('cards');
  const currentNav = NAV_ITEMS.find(n => n.key === activeTab) ?? NAV_ITEMS[0];

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-slate-50 text-slate-900 flex flex-col lg:flex-row">
      {/* Sidebar navigation */}
      <aside className="w-full min-w-0 lg:w-64 lg:shrink-0 lg:sticky lg:top-0 lg:h-screen bg-white border-b lg:border-b-0 lg:border-l border-slate-200 flex flex-col">
        <div className="h-14 lg:h-16 px-4 lg:px-5 flex items-center justify-between border-b border-slate-200">
          <span className="text-base font-bold text-slate-900 whitespace-nowrap shrink-0">
            میز کار آفتاب
          </span>
          <span className="text-xs text-slate-500 font-mono lg:hidden">v1.1</span>
        </div>

        <nav aria-label="بخش‌های میز کار" className="p-2.5 lg:p-3 flex lg:flex-col gap-1 overflow-x-auto max-w-full">
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const active = activeTab === item.key;
            return (
              <button
                key={item.key}
                type="button"
                aria-current={active ? 'page' : undefined}
                onClick={() => setActiveTab(item.key)}
                className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-sm transition-colors whitespace-nowrap shrink-0 lg:w-full text-right ${
                  active
                    ? 'bg-teal-50 text-teal-900 font-semibold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 font-medium'
                }`}
              >
                <span className="flex items-center gap-2">
                  <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-teal-700' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </span>
              </button>
            );
          })}
        </nav>

        <div className="hidden lg:block mt-auto p-4 border-t border-slate-200 text-xs text-slate-500 space-y-1.5 leading-6">
          <div className="font-semibold text-slate-700">قواعد حاکم نشست</div>
          <div>پروتکل: AFTAB-PROTOCOL v1.1</div>
          <div>حکم مرجع: AFTAB-VERDICT-010</div>
          <div>معماری: فایل مستقل (بدون دو SSOT)</div>
        </div>
      </aside>

      {/* Main viewport */}
      <div className="flex-1 min-w-0 w-full flex flex-col">
        <header className="h-14 lg:h-16 bg-white border-b border-slate-200 px-4 lg:px-6 flex items-center justify-between gap-3">
          <div className="text-xs sm:text-sm text-slate-600 truncate min-w-0" aria-label="مسیر فعلی">
            <span className="text-slate-400">آفتاب</span>
            <span className="mx-1.5 text-slate-300" aria-hidden="true">/</span>
            <span className="font-medium text-slate-900">{currentNav.breadcrumb}</span>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('extractor')}
            className="px-3 sm:px-4 py-2 text-xs font-medium text-white bg-teal-700 rounded-lg hover:bg-teal-800 transition-colors whitespace-nowrap shrink-0"
          >
            استخراج از فایل HTML
          </button>
        </header>

        <main className="flex-1 min-w-0 w-full p-4 sm:p-6 lg:p-8 max-w-6xl mx-auto">
          {activeTab === 'cards' && <ProductCardView />}
          {activeTab === 'rejections' && <RejectionReportView />}
          {activeTab === 'extractor' && <LiveExtractorView />}
          {activeTab === 'preview' && <StandalonePreviewView />}
        </main>
      </div>
    </div>
  );
}
