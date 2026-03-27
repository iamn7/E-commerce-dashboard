import { useState, useRef } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { CustomerSchema, type Customer, type Invoice } from '../types';
import { useCustomerStore } from '../store/useCustomerStore';
import { useInventoryStore } from '../store/useInventoryStore';
import { useBillingStore } from '../store/useBillingStore';
import { useSettingsStore } from '../store/useSettingsStore';
import { Trash2, Printer, Download, Save, ScanBarcode, UserPlus, Plus } from 'lucide-react';
import toast from 'react-hot-toast';
// @ts-ignore
import html2pdf from 'html2pdf.js';

export function Billing() {
  const { customers, addCustomer } = useCustomerStore();
  const { products } = useInventoryStore();
  const { settings } = useSettingsStore();
  const { currentItems, addItem, removeItem, updateItem, clearCurrentInvoice, saveInvoice } = useBillingStore();
  
  const [barcodeInput, setBarcodeInput] = useState('');
  const invoiceRef = useRef<HTMLDivElement>(null);
  const [discount, setDiscount] = useState(0);

  const { register, handleSubmit, watch, reset, formState: { errors } } = useForm<Customer>({
    resolver: zodResolver(CustomerSchema),
    defaultValues: {
      id: '', fullName: '', mobileNumber: '', email: '', address: '', city: '', state: '', country: '', pincode: '', dob: '', anniversaryDate: ''
    }
  });

  const customerData = watch();

  const handleBarcodeScan = (e: React.FormEvent) => {
    e.preventDefault();
    if (!barcodeInput) return;
    const product = products.find(p => p.barcode === barcodeInput || p.id === barcodeInput || p.name.toLowerCase() === barcodeInput.toLowerCase());
    
    if (product) {
      if (product.stock <= 0) {
        toast.error('Product out of stock!');
        return;
      }
      const existingItem = currentItems.find(i => i.productId === product.id);
      if (existingItem) {
        updateItem(existingItem.id, existingItem.quantity + 1);
      } else {
        addItem({
          id: `item-${Date.now()}`,
          productId: product.id,
          name: product.name,
          quantity: 1,
          price: product.price,
          total: product.price
        });
      }
      toast.success(`Added ${product.name}`);
    } else {
      toast.error('Product not found in inventory');
    }
    setBarcodeInput('');
  };

  const handleManualAdd = () => {
    addItem({
      id: `item-${Date.now()}`,
      name: 'Custom Item',
      quantity: 1,
      price: 0,
      total: 0
    });
  };

  // Calculations
  const subtotal = currentItems.reduce((acc, item) => acc + item.total, 0);
  const gstAmount = (subtotal - discount) * (settings.defaultGstRate / 100);
  const grandTotal = subtotal - discount + gstAmount;

  const onGenerateInvoice = (data: Customer) => {
    if (currentItems.length === 0) {
      toast.error('Please add at least one item');
      return;
    }

    if (!customers.find(c => c.mobileNumber === data.mobileNumber)) {
      addCustomer({ ...data, id: `cust-${Date.now()}` });
    }

    const newInvoice: Invoice = {
      id: `inv-${Date.now()}`,
      invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
      date: new Date().toISOString(),
      customer: data,
      items: currentItems,
      subtotal,
      discount,
      gstRate: settings.defaultGstRate,
      gstAmount,
      grandTotal,
      status: 'PAID'
    };

    saveInvoice(newInvoice);
    toast.success('Invoice generated & saved successfully!');
    clearCurrentInvoice();
    reset();
    setDiscount(0);
  };

  const downloadPDF = () => {
    if (!invoiceRef.current) return;
    const element = invoiceRef.current;
    
    // Scale up for better quality before printing
    const opt = {
      margin: 0,
      filename: `Invoice_${customerData.fullName || 'Preview'}.pdf`,
      image: { type: 'jpeg' as const, quality: 1 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' as const }
    };
    
    const promise = html2pdf().set(opt).from(element).save();
    toast.promise(promise, {
      loading: 'Generating PDF...',
      success: 'PDF Downloaded successfully!',
      error: 'Failed to generate PDF'
    });
  };

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 h-[calc(100vh-120px)] animate-in fade-in duration-500">
      {/* Left Panel - Forms */}
      <div className="bg-white rounded-2xl shadow-sm border border-light-border flex flex-col h-full overflow-hidden">
        <div className="p-4 border-b border-light-border bg-light-bg/50 shrink-0">
          <h2 className="text-lg font-bold text-light-text flex items-center gap-2">
            <UserPlus size={20} className="text-primary-600" /> Customer Details
          </h2>
        </div>
        
        <div className="overflow-y-auto flex-1 custom-scrollbar p-6 space-y-8">
          <form id="customer-form" onSubmit={handleSubmit(onGenerateInvoice)} className="space-y-5">
            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-light-text mb-1.5 uppercase tracking-wide">Full Name *</label>
                <input {...register('fullName')} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all" placeholder="John Doe" />
                {errors.fullName && <p className="text-red-500 text-[10px] mt-1 font-medium">{errors.fullName.message}</p>}
              </div>
              <div>
                <label className="block text-xs font-semibold text-light-text mb-1.5 uppercase tracking-wide">Mobile Number *</label>
                <input {...register('mobileNumber')} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all" placeholder="10 digits" />
                {errors.mobileNumber && <p className="text-red-500 text-[10px] mt-1 font-medium">{errors.mobileNumber.message}</p>}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-5">
              <div>
                <label className="block text-xs font-semibold text-light-text mb-1.5 uppercase tracking-wide">Email</label>
                <input {...register('email')} type="email" className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-light-text mb-1.5 uppercase tracking-wide">DOB</label>
                <input {...register('dob')} type="date" className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all" />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-light-text mb-1.5 uppercase tracking-wide">Address</label>
              <textarea {...register('address')} rows={2} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none resize-none transition-all" />
            </div>

            <div className="grid grid-cols-3 gap-5">
              <div>
                <label className="block text-xs font-semibold text-light-text mb-1.5 uppercase tracking-wide">City</label>
                <input {...register('city')} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-light-text mb-1.5 uppercase tracking-wide">State</label>
                <input {...register('state')} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all" />
              </div>
              <div>
                <label className="block text-xs font-semibold text-light-text mb-1.5 uppercase tracking-wide">Pincode</label>
                <input {...register('pincode')} className="w-full px-3 py-2 border border-light-border rounded-lg focus:ring-2 focus:ring-primary-500 outline-none transition-all" />
              </div>
            </div>
          </form>

          <div>
            <div className="flex items-center justify-between mb-4 border-b border-light-border pb-3">
              <h2 className="text-lg font-bold text-light-text flex items-center gap-2">Invoice Items</h2>
              <button type="button" onClick={handleManualAdd} className="text-xs font-medium flex items-center gap-1.5 bg-light-bg px-3 py-1.5 rounded-lg border border-light-border hover:bg-light-border transition shadow-sm">
                <Plus size={14} className="text-primary-600" /> Custom Item
              </button>
            </div>

            <form onSubmit={handleBarcodeScan} className="flex gap-3 mb-5">
              <div className="relative flex-1">
                <ScanBarcode className="absolute left-3 top-1/2 -translate-y-1/2 text-light-muted w-5 h-5" />
                <input 
                  value={barcodeInput} 
                  onChange={e => setBarcodeInput(e.target.value)} 
                  placeholder="Scan barcode, or search Product ID / Name..." 
                  className="w-full pl-10 pr-4 py-2.5 border border-light-border rounded-xl focus:ring-2 focus:ring-primary-500 outline-none shadow-sm transition-all text-sm"
                />
              </div>
              <button type="submit" className="bg-primary-600 text-white px-5 py-2.5 rounded-xl text-sm font-bold tracking-wide hover:bg-primary-700 transition-colors shadow-sm">Add Item</button>
            </form>

            <div className="space-y-3">
              {currentItems.map((item, idx) => (
                <div key={item.id} className="flex items-center gap-4 bg-light-bg/50 p-4 rounded-xl border border-light-border group hover:border-primary-200 transition-colors">
                  <span className="text-xs font-bold text-light-muted bg-white w-6 h-6 flex items-center justify-center rounded-full shadow-sm">{idx + 1}</span>
                  <div className="flex-1">
                    <input 
                      value={item.name} 
                      onChange={(e) => {
                        const newName = e.target.value;
                        const items = useBillingStore.getState().currentItems;
                        useBillingStore.setState({ currentItems: items.map(i => i.id === item.id ? { ...i, name: newName } : i) });
                      }}
                      className="w-full bg-transparent text-sm font-bold text-light-text mb-2 outline-none border-b border-transparent focus:border-primary-300"
                    />
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase text-light-muted tracking-wider">Qty</span>
                        <input 
                          type="number" min="1" value={item.quantity}
                          onChange={(e) => updateItem(item.id, Number(e.target.value))}
                          className="w-16 px-2 py-1 text-xs border border-light-border bg-white rounded-md font-medium outline-none focus:ring-1 focus:ring-primary-500"
                        />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold uppercase text-light-muted tracking-wider">Price (₹)</span>
                        <input 
                          type="number" min="0" value={item.price}
                          onChange={(e) => {
                            const newPrice = Number(e.target.value);
                            const items = useBillingStore.getState().currentItems;
                            useBillingStore.setState({ currentItems: items.map(i => i.id === item.id ? { ...i, price: newPrice, total: newPrice * i.quantity } : i) });
                          }}
                          className="w-24 px-2 py-1 text-xs border border-light-border bg-white rounded-md font-medium outline-none focus:ring-1 focus:ring-primary-500"
                        />
                      </div>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-2">
                    <div className="text-base font-black text-primary-700 font-mono">₹{item.total.toFixed(2)}</div>
                    <button onClick={() => removeItem(item.id)} className="text-red-400 hover:text-white hover:bg-red-500 p-1.5 rounded-lg transition-colors">
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
              {currentItems.length === 0 && (
                <div className="text-center py-12 text-light-muted border-2 border-dashed border-light-border rounded-xl">
                  <div className="w-12 h-12 bg-light-bg rounded-full flex items-center justify-center mx-auto mb-3">
                    <ScanBarcode className="w-6 h-6 text-light-muted" />
                  </div>
                  <p className="font-medium">No items added yet.</p>
                  <p className="text-sm mt-1">Scan a barcode or use the custom button.</p>
                </div>
              )}
            </div>
            
            <div className="mt-6 pt-5 border-t border-light-border">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-bold text-light-text">Global Discount (₹)</span>
                <input 
                  type="number" min="0" value={discount} onChange={e => setDiscount(Number(e.target.value))}
                  className="w-32 px-3 py-2 text-sm border border-light-border rounded-lg text-right outline-none focus:ring-2 focus:ring-primary-500 font-mono font-bold"
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Panel - Invoice Preview */}
      <div className="bg-light-bg rounded-2xl border border-light-border flex flex-col h-full overflow-hidden relative shadow-inner">
        <div className="p-4 border-b border-light-border bg-white flex justify-between items-center z-10 shrink-0 shadow-sm">
          <h2 className="text-lg font-bold text-light-text flex items-center gap-2">Live Preview</h2>
          <div className="flex gap-2">
            <button className="p-2 border border-light-border bg-white rounded-lg text-light-muted hover:text-primary-600 hover:bg-primary-50 transition shadow-sm" title="Print"><Printer size={18} /></button>
            <button onClick={downloadPDF} className="p-2 border border-light-border bg-white rounded-lg text-light-muted hover:text-primary-600 hover:bg-primary-50 transition shadow-sm" title="Download PDF"><Download size={18} /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-4 md:p-8 custom-scrollbar relative flex justify-center bg-gray-100">
          {/* A4 Paper Canvas wrapper */}
          <div className="origin-top my-4 shadow-xl" style={{ width: '210mm', minHeight: '297mm', transform: 'scale(0.85)' }}>
            <div ref={invoiceRef} className="bg-white" style={{ width: '210mm', minHeight: '297mm', padding: '20mm' }}>
              {/* Header */}
              <div className="border-b-[3px] border-slate-900 pb-8 mb-8 flex justify-between items-start">
                <div>
                  <h1 className="text-4xl font-black text-slate-900 tracking-tighter uppercase">{settings.shopName}</h1>
                  <p className="text-slate-600 mt-3 text-sm whitespace-pre-line leading-relaxed">{settings.address}</p>
                  <p className="text-slate-600 text-sm font-mono mt-1 font-semibold">GSTIN: <span className="text-slate-800">{settings.gstNumber}</span></p>
                </div>
                <div className="text-right">
                  <div className="text-4xl font-black tracking-widest text-slate-200 uppercase">Invoice</div>
                  <div className="mt-5 text-sm">
                    <span className="text-slate-500 font-medium">Date:</span> <span className="font-bold text-slate-800">{new Date().toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}</span>
                  </div>
                  <div className="mt-1 text-sm">
                    <span className="text-slate-500 font-medium">Invoice #:</span> <span className="font-bold text-slate-800 tracking-wide">INV-PREVIEW</span>
                  </div>
                </div>
              </div>

              {/* Bill To */}
              <div className="mb-10 bg-slate-50 p-6 rounded-lg border border-slate-100">
                <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-3">Billed To</h3>
                <div className="font-bold text-xl text-slate-800">{customerData.fullName || 'Customer Name'}</div>
                <div className="text-sm text-slate-600 mt-1 font-medium">{customerData.mobileNumber || '+91 - XXXXXXXXXX'}</div>
                {(customerData.address || customerData.city) && (
                  <div className="text-sm text-slate-600 mt-1 leading-relaxed max-w-sm">
                    {customerData.address} {customerData.city && `, ${customerData.city}`} {customerData.state} {customerData.pincode}
                  </div>
                )}
              </div>

              {/* Table */}
              <table className="w-full text-left border-collapse mb-10">
                <thead>
                  <tr className="border-b-[3px] border-slate-200 text-xs font-black text-slate-500 uppercase tracking-wider">
                    <th className="py-4">Description</th>
                    <th className="py-4 text-center">Qty</th>
                    <th className="py-4 text-right">Unit Price</th>
                    <th className="py-4 text-right">Total</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {currentItems.map((item) => (
                    <tr key={item.id} className="text-sm text-slate-800">
                      <td className="py-5 font-bold">{item.name}</td>
                      <td className="py-5 text-center font-medium">{item.quantity}</td>
                      <td className="py-5 text-right font-medium">₹{item.price.toFixed(2)}</td>
                      <td className="py-5 text-right font-black">₹{item.total.toFixed(2)}</td>
                    </tr>
                  ))}
                  {currentItems.length === 0 && (
                    <tr>
                      <td colSpan={4} className="py-12 text-center text-slate-400 italic font-medium">No items in the invoice</td>
                    </tr>
                  )}
                </tbody>
              </table>

              {/* Totals */}
              <div className="flex justify-end">
                <div className="w-80 space-y-4 text-sm bg-slate-50 p-6 rounded-xl border border-slate-100">
                  <div className="flex justify-between text-slate-600 font-medium">
                    <span>Subtotal</span>
                    <span className="font-bold text-slate-800">₹{subtotal.toFixed(2)}</span>
                  </div>
                  {discount > 0 && (
                    <div className="flex justify-between text-red-500 font-medium">
                      <span>Discount</span>
                      <span className="font-bold">- ₹{discount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-slate-600 font-medium">
                    <span>GST ({settings.defaultGstRate}%)</span>
                    <span className="font-bold text-slate-800">₹{gstAmount.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-2xl font-black text-slate-900 border-t-2 border-slate-200 pt-4 mt-2">
                    <span>Total</span>
                    <span>₹{grandTotal.toFixed(2)}</span>
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="mt-24 pt-8 border-t-[3px] border-slate-100 text-center text-sm text-slate-500 font-medium">
                <p className="text-slate-800 font-bold mb-1">Thank you for your business!</p>
                <p>For any inquiries regarding this invoice, please contact us at our registered address.</p>
              </div>
            </div>
          </div>
        </div>

        {/* Action Bar */}
        <div className="p-4 border-t border-light-border bg-white flex justify-end gap-3 z-10 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
          <button onClick={() => { clearCurrentInvoice(); reset(); setDiscount(0); }} className="px-6 py-2.5 rounded-xl font-bold text-light-muted border border-light-border hover:bg-light-bg hover:text-light-text transition">Clear All</button>
          <button 
            type="submit" form="customer-form"
            className="flex items-center gap-2 bg-emerald-600 text-white px-8 py-2.5 rounded-xl font-bold hover:bg-emerald-700 transition shadow-lg shadow-emerald-600/20 active:scale-95 duration-200"
          >
            <Save size={18} /> Generate & Save Invoice
          </button>
        </div>
      </div>
    </div>
  );
}
