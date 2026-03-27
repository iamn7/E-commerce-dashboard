import { useSettingsStore } from '../store/useSettingsStore';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { SettingsSchema, type Settings } from '../types';
import toast from 'react-hot-toast';

export function SettingsPage() {
  const { settings, updateSettings } = useSettingsStore();
  const { register, handleSubmit, formState: { errors } } = useForm<Settings>({
    resolver: zodResolver(SettingsSchema),
    defaultValues: settings
  });

  const onSubmit = (data: Settings) => {
    updateSettings(data);
    toast.success('Settings updated successfully');
  };

  return (
    <div className="max-w-3xl space-y-6 animate-in fade-in duration-500">
      <div className="bg-white p-8 rounded-2xl border border-light-border shadow-sm">
        <h2 className="text-xl font-bold text-light-text mb-8 tracking-tight">Business Profile</h2>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-sm font-semibold text-light-text mb-2">Shop Name</label>
              <input {...register('shopName')} className="w-full px-4 py-3 bg-light-bg border border-light-border rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all outline-none" />
              {errors.shopName && <p className="text-red-500 text-xs mt-1.5">{errors.shopName.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-light-text mb-2">GST Number</label>
              <input {...register('gstNumber')} className="w-full px-4 py-3 bg-light-bg border border-light-border rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all outline-none" />
              {errors.gstNumber && <p className="text-red-500 text-xs mt-1.5">{errors.gstNumber.message}</p>}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-light-text mb-2">Business Address</label>
            <textarea {...register('address')} rows={3} className="w-full px-4 py-3 bg-light-bg border border-light-border rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all outline-none resize-none" />
            {errors.address && <p className="text-red-500 text-xs mt-1.5">{errors.address.message}</p>}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div>
              <label className="block text-sm font-semibold text-light-text mb-2">Default GST Rate (%)</label>
              <input type="number" {...register('defaultGstRate', { valueAsNumber: true })} className="w-full px-4 py-3 bg-light-bg border border-light-border rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all outline-none" />
              {errors.defaultGstRate && <p className="text-red-500 text-xs mt-1.5">{errors.defaultGstRate.message}</p>}
            </div>
            <div>
              <label className="block text-sm font-semibold text-light-text mb-2">Theme Preference</label>
              <select {...register('theme')} className="w-full px-4 py-3 bg-light-bg border border-light-border rounded-xl focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all outline-none">
                <option value="light">Light Mode</option>
                <option value="dark">Dark Mode</option>
              </select>
            </div>
          </div>

          <div className="pt-6 mt-4 border-t border-light-border flex justify-end">
            <button type="submit" className="px-8 py-3 text-sm font-bold text-white bg-primary-600 hover:bg-primary-700 rounded-xl transition-colors shadow-sm focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 outline-none">
              Save Configuration
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
