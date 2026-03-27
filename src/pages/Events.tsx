import { Calendar } from 'lucide-react';

export function Events() {
  return (
    <div className="space-y-6 animate-in fade-in duration-500 max-w-4xl mx-auto">
      <div className="bg-white p-12 rounded-3xl border border-light-border shadow-sm text-center">
        <div className="w-20 h-20 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-6 ring-8 ring-blue-50/50">
          <Calendar size={40} />
        </div>
        <h2 className="text-3xl font-bold text-light-text mb-4 tracking-tight">Events & Calendar</h2>
        <p className="text-light-muted max-w-md mx-auto mb-8 text-lg">
          Schedule appointments, set reminders, and manage your daily bookings here.
        </p>
        <button className="bg-primary-600 text-white px-8 py-3 rounded-xl font-semibold hover:bg-primary-700 transition-colors shadow-sm focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 outline-none">
          Launch Calendar Module
        </button>
      </div>
    </div>
  );
}
