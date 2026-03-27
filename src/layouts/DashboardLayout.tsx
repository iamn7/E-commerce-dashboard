import { Outlet } from 'react-router-dom';
import { Sidebar } from '../components/Sidebar';
import { Header } from '../components/Header';
import { Toaster } from 'react-hot-toast';

export function DashboardLayout() {
  return (
    <div className="flex h-screen overflow-hidden bg-light-bg font-sans">
      <Sidebar />
      <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="mx-auto max-w-[1600px] h-full">
            <Outlet />
          </div>
        </main>
      </div>
      <Toaster position="bottom-right" />
    </div>
  );
}
