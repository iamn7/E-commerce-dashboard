import { Bell, Search } from 'lucide-react';
import { useLocation } from 'react-router-dom';

const routeNames: Record<string, string> = {
  '/': 'Dashboard Overview',
  '/inventory': 'Inventory Management',
  '/billing': 'Billing & Invoicing',
  '/customers': 'Customer Directory',
  '/events': 'Events & Schedule',
  '/rates': 'Rate Configuration',
  '/settings': 'System Settings',
};

export function Header() {
  const location = useLocation();
  const title = routeNames[location.pathname] || 'AURUM ADMIN';

  return (
    <header className="h-20 bg-light-card border-b border-light-border px-8 flex items-center justify-between sticky top-0 z-10">
      <div>
        <h1 className="text-2xl font-bold text-light-text tracking-tight">{title}</h1>
      </div>
      
      <div className="flex items-center gap-6">
        <div className="relative group">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-light-muted w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search anything..." 
            className="pl-10 pr-4 py-2 bg-light-bg rounded-lg border border-transparent focus:border-primary-300 focus:bg-white focus:outline-none focus:ring-2 focus:ring-primary-100 transition-all text-sm w-64"
          />
        </div>
        
        <button className="relative p-2 rounded-full hover:bg-light-bg transition-colors text-light-muted hover:text-primary-600">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 bg-red-500 rounded-full border-2 border-white"></span>
        </button>
      </div>
    </header>
  );
}
