import { Banknote } from 'lucide-react';

export function Rates() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div className="bg-white p-12 rounded-3xl border border-light-border shadow-sm text-center">
        <div className="w-20 h-20 bg-emerald-50 text-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6 ring-8 ring-emerald-50/50">
          <Banknote size={40} />
        </div>
        <h2 className="text-3xl font-bold text-light-text mb-4 tracking-tight">Live Rates Configuration</h2>
        <p className="text-light-muted max-w-md mx-auto mb-8 text-lg">
          Set base rates for commodities (Gold, Silver, etc.) to automate precise price calculations on the fly.
        </p>
        <button className="bg-primary-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary-700 transition-colors shadow-sm focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 outline-none">
          Manage Rates
        </button>
      </div>
    </div>
  );
}
