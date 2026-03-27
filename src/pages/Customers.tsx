import { useState } from 'react';
import { useCustomerStore } from '../store/useCustomerStore';
import { Search, Plus, Edit, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CustomerSchema, type Customer } from '../types';
import toast from 'react-hot-toast';

export function Customers() {
  const { customers, addCustomer, updateCustomer, removeCustomer } = useCustomerStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Customer>({
    resolver: zodResolver(CustomerSchema)
  });

  const filteredCustomers = customers.filter(c => 
    c.fullName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    c.mobileNumber.includes(searchTerm)
  );

  const onSubmit = (data: Customer) => {
    if (editingId) {
      updateCustomer(editingId, data);
      toast.success('Customer updated successfully');
    } else {
      addCustomer({ ...data, id: `cust-${Date.now()}` });
      toast.success('Customer added successfully');
    }
    closeModal();
  };

  const openModal = (customer?: Customer) => {
    if (customer) {
      setEditingId(customer.id);
      reset(customer);
    } else {
      setEditingId(null);
      reset({ id: '', fullName: '', mobileNumber: '', email: '', city: '', state: '', country: '' });
    }
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    reset();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center bg-white p-4 rounded-xl border border-light-border shadow-sm">
        <div className="relative w-72">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-light-muted w-4 h-4" />
          <input 
            type="text" 
            placeholder="Search by name or mobile..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-light-bg rounded-lg border border-transparent focus:border-primary-300 focus:bg-white focus:outline-none transition-all text-sm"
          />
        </div>
        <button 
          onClick={() => openModal()}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> <span className="text-sm font-medium">Add Customer</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-light-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-bg border-b border-light-border text-xs uppercase text-light-muted tracking-wider">
                <th className="px-6 py-4 font-semibold">Customer Details</th>
                <th className="px-6 py-4 font-semibold">Contact</th>
                <th className="px-6 py-4 font-semibold">Location</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {filteredCustomers.map(customer => (
                <tr key={customer.id} className="hover:bg-light-bg/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-medium text-light-text">{customer.fullName}</div>
                    <div className="text-xs text-light-muted mt-1">ID: {customer.id}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-medium">{customer.mobileNumber}</div>
                    {customer.email && <div className="text-xs text-light-muted mt-0.5">{customer.email}</div>}
                  </td>
                  <td className="px-6 py-4">
                    <div className="text-sm">{customer.city || 'N/A'}</div>
                    <div className="text-xs text-light-muted">{customer.state}</div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openModal(customer)} className="text-blue-500 hover:text-blue-600 p-2 rounded-md hover:bg-blue-50 transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          if (window.confirm('Are you sure you want to delete this customer?')) {
                            removeCustomer(customer.id);
                            toast.success('Customer deleted');
                          }
                        }}
                        className="text-red-500 hover:text-red-600 p-2 rounded-md hover:bg-red-50 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredCustomers.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-light-muted">No customers found. Add a new customer to get started.</td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4 animate-in fade-in duration-200" onClick={closeModal}>
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200" onClick={e => e.stopPropagation()}>
            <div className="px-6 py-4 border-b border-light-border flex justify-between items-center bg-light-bg">
              <h2 className="text-lg font-bold text-light-text">{editingId ? 'Edit Customer' : 'Add New Customer'}</h2>
              <button type="button" onClick={closeModal} className="text-light-muted hover:text-light-text transition-colors text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-light-text mb-1.5">Full Name</label>
                <input {...register('fullName')} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none" />
                {errors.fullName && <p className="text-red-500 text-xs mt-1.5">{errors.fullName.message}</p>}
              </div>
              
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-light-text mb-1.5">Mobile Number</label>
                  <input {...register('mobileNumber')} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none" placeholder="10 digits" />
                  {errors.mobileNumber && <p className="text-red-500 text-xs mt-1.5">{errors.mobileNumber.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-light-text mb-1.5">Email (Optional)</label>
                  <input type="email" {...register('email')} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none" />
                  {errors.email && <p className="text-red-500 text-xs mt-1.5">{errors.email.message}</p>}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-light-text mb-1.5">City</label>
                  <input {...register('city')} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none" />
                </div>
                <div>
                  <label className="block text-sm font-medium text-light-text mb-1.5">State</label>
                  <input {...register('state')} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none" />
                </div>
              </div>

              <div className="pt-6 flex justify-end gap-3">
                <button type="button" onClick={closeModal} className="px-5 py-2.5 text-sm font-medium text-light-muted hover:bg-light-bg rounded-lg transition-colors border border-transparent">Cancel</button>
                <button type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors shadow-sm focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 outline-none">
                  {editingId ? 'Save Changes' : 'Add Customer'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
