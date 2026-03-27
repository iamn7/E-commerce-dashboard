import { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Package, FileText, Users, Calendar, Banknote, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

const navItems = [
  { name: 'Dashboard', path: '/', icon: LayoutDashboard },
  { name: 'Inventory', path: '/inventory', icon: Package },
  { name: 'Billing', path: '/billing', icon: FileText },
  { name: 'Customers', path: '/customers', icon: Users },
  { name: 'Events', path: '/events', icon: Calendar },
  { name: 'Rates', path: '/rates', icon: Banknote },
  { name: 'Settings', path: '/settings', icon: Settings },
];

export function Sidebar() {
  const [isCollapsed, setIsCollapsed] = useState(false);

  return (
    <motion.div 
      initial={false}
      animate={{ width: isCollapsed ? 80 : 256 }}
      className="h-screen bg-dark-bg text-dark-text flex flex-col border-r border-dark-border relative z-20 drop-shadow-xl shrink-0"
    >
      <div className="flex items-center justify-between p-4 h-20 border-b border-dark-border overflow-hidden">
        {!isCollapsed && <motion.span initial={{opacity: 0}} animate={{opacity: 1}} className="text-xl font-bold tracking-wider text-primary-400 whitespace-nowrap">AURUM ADMIN</motion.span>}
        {isCollapsed && <span className="text-xl font-bold text-primary-400 mx-auto">AA</span>}
        
        <button 
          onClick={() => setIsCollapsed(!isCollapsed)}
          className={cn("absolute -right-3 top-6 bg-primary-600 rounded-full p-1 text-white hover:bg-primary-500 z-50", isCollapsed && "-right-3")}
        >
          {isCollapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
        </button>
      </div>

      <nav className="flex-1 py-6 flex flex-col gap-2 px-3 overflow-y-auto overflow-x-hidden custom-scrollbar">
        {navItems.map((item) => (
          <NavLink
            key={item.name}
            to={item.path}
            className={({ isActive }) => cn(
              "flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative",
              isActive ? "bg-primary-600/20 text-primary-400" : "text-dark-muted hover:bg-dark-card hover:text-white"
            )}
            title={isCollapsed ? item.name : undefined}
          >
            {({ isActive }) => (
              <>
                <item.icon size={22} className={cn("shrink-0", isActive && "text-primary-400")} />
                {!isCollapsed && (
                  <span className="font-medium whitespace-nowrap">{item.name}</span>
                )}
                {isActive && (
                  <motion.div 
                    layoutId="active-indicator"
                    className="absolute left-0 top-0 bottom-0 w-1 bg-primary-500 rounded-r-md"
                  />
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>
      
      <div className="p-4 border-t border-dark-border overflow-hidden">
        <div className={cn("flex items-center gap-3", isCollapsed && "justify-center")}>
          <div className="w-10 h-10 rounded-full bg-primary-500/20 border border-primary-500/50 flex items-center justify-center shrink-0">
            <span className="font-bold text-primary-400">AM</span>
          </div>
          {!isCollapsed && (
            <div className="overflow-hidden">
              <p className="text-sm font-semibold truncate">Admin User</p>
              <p className="text-xs text-dark-muted truncate">admin@aurum.com</p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
