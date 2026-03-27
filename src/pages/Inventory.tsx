import { useState } from 'react';
import { useInventoryStore } from '../store/useInventoryStore';
import { Search, Plus, Edit, Trash2 } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ProductSchema, type Product } from '../types';
import toast from 'react-hot-toast';

export function Inventory() {
  const { products, addProduct, updateProduct, removeProduct } = useInventoryStore();
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<Product>({
    resolver: zodResolver(ProductSchema)
  });

  const filteredProducts = products.filter(p => 
    p.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    p.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const onSubmit = (data: Product) => {
    if (editingId) {
      updateProduct(editingId, data);
      toast.success('Product updated successfully');
    } else {
      addProduct({ ...data, id: `prod-${Date.now()}` });
      toast.success('Product added successfully');
    }
    closeModal();
  };

  const openModal = (product?: Product) => {
    if (product) {
      setEditingId(product.id);
      reset(product);
    } else {
      setEditingId(null);
      reset({ id: '', name: '', category: '', price: 0, stock: 0, barcode: '' });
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
            placeholder="Search inventory..." 
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 bg-light-bg rounded-lg border border-transparent focus:border-primary-300 focus:bg-white focus:outline-none transition-all text-sm"
          />
        </div>
        <button 
          onClick={() => openModal()}
          className="flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg hover:bg-primary-700 transition-colors shadow-sm"
        >
          <Plus className="w-4 h-4" /> <span className="text-sm font-medium">Add Product</span>
        </button>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-light-border overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-bg border-b border-light-border text-xs uppercase text-light-muted tracking-wider">
                <th className="px-6 py-4 font-semibold">Product Name</th>
                <th className="px-6 py-4 font-semibold">Category</th>
                <th className="px-6 py-4 font-semibold">Price</th>
                <th className="px-6 py-4 font-semibold">Stock</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-border">
              {filteredProducts.map(product => (
                <tr key={product.id} className="hover:bg-light-bg/50 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="font-medium text-light-text">{product.name}</div>
                    {product.barcode && <div className="text-xs text-light-muted tracking-wide mt-1">{product.barcode}</div>}
                  </td>
                  <td className="px-6 py-4">
                    <span className="px-3 py-1 bg-light-border rounded-full text-xs font-medium text-light-muted">{product.category}</span>
                  </td>
                  <td className="px-6 py-4 font-medium text-light-text">₹{product.price.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    <span className={`px-2 py-1 flex items-center justify-center w-12 rounded-md text-xs font-bold ${product.stock > 10 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700 border-red-200'}`}>
                      {product.stock}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                      <button onClick={() => openModal(product)} className="text-blue-500 hover:text-blue-600 p-2 rounded-md hover:bg-blue-50 transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button 
                        onClick={() => {
                          if (window.confirm('Are you sure you want to delete this product?')) {
                            removeProduct(product.id);
                            toast.success('Product deleted');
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
              {filteredProducts.length === 0 && (
                <tr>
                  <td colSpan={5} className="px-6 py-12 text-center text-light-muted">No products found. Add a new product to get started.</td>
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
              <h2 className="text-lg font-bold text-light-text">{editingId ? 'Edit Product' : 'Add New Product'}</h2>
              <button type="button" onClick={closeModal} className="text-light-muted hover:text-light-text transition-colors text-2xl leading-none">&times;</button>
            </div>
            <form onSubmit={handleSubmit(onSubmit)} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-light-text mb-1.5">Name</label>
                <input {...register('name')} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none" />
                {errors.name && <p className="text-red-500 text-xs mt-1.5">{errors.name.message}</p>}
              </div>
              <div>
                <label className="block text-sm font-medium text-light-text mb-1.5">Category</label>
                <input {...register('category')} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none" />
                {errors.category && <p className="text-red-500 text-xs mt-1.5">{errors.category.message}</p>}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-light-text mb-1.5">Price (₹)</label>
                  <input type="number" step="0.01" {...register('price', { valueAsNumber: true })} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none" />
                  {errors.price && <p className="text-red-500 text-xs mt-1.5">{errors.price.message}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-light-text mb-1.5">Stock Quantity</label>
                  <input type="number" {...register('stock', { valueAsNumber: true })} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none" />
                  {errors.stock && <p className="text-red-500 text-xs mt-1.5">{errors.stock.message}</p>}
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-light-text mb-1.5">Barcode (Optional)</label>
                <input {...register('barcode')} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all outline-none" />
              </div>
              <div className="pt-6 flex justify-end gap-3">
                <button type="button" onClick={closeModal} className="px-5 py-2.5 text-sm font-medium text-light-muted hover:bg-light-bg rounded-lg transition-colors border border-transparent">Cancel</button>
                <button type="submit" className="px-5 py-2.5 text-sm font-medium text-white bg-primary-600 hover:bg-primary-700 rounded-lg transition-colors shadow-sm focus:ring-2 focus:ring-offset-2 focus:ring-primary-500 outline-none">
                  {editingId ? 'Save Changes' : 'Add Product'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
