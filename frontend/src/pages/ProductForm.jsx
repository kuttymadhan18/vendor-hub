import { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';
import { Icons } from '../components/ui/Icons';
import { HARDWARE_DB } from '../data/hardwareDB';
import { UNIT_OPTIONS } from '../data/unitOptions';
import { calculateVehicle } from '../utils/vehicleCalculator';

const VehicleAnim = ({ suggestion }) => {
  if (!suggestion) return null;
  let animClass, color, icon;
  if (suggestion.includes('Two Wheeler')) {
    animClass='vehicle-anim-bike'; color='text-orange-500';
    icon=<svg viewBox="0 0 100 60" className="w-24 h-24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="20" cy="45" r="12" /><circle cx="80" cy="45" r="12" /><circle cx="20" cy="45" r="4" fill="currentColor"/><circle cx="80" cy="45" r="4" fill="currentColor"/><path d="M20 45 L45 45 L60 25 L80 45"/><path d="M45 45 L40 25 L25 25 L35 15"/><path d="M60 25 L75 15"/><path d="M45 25 L65 25" strokeWidth="3"/></svg>;
  } else if (suggestion.includes('3-Wheeler')) {
    animClass='vehicle-anim-auto'; color='text-yellow-500';
    icon=<svg viewBox="0 0 100 60" className="w-24 h-24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M60 50 L60 20 L75 20 L88 35 L88 50 Z"/><rect x="12" y="25" width="48" height="25" rx="1"/><circle cx="25" cy="50" r="7" strokeWidth="2.5"/><circle cx="75" cy="50" r="7" strokeWidth="2.5"/></svg>;
  } else {
    animClass='vehicle-anim-truck'; color='text-blue-500';
    icon=<svg viewBox="0 0 100 60" className="w-32 h-24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="25" cy="52" r="7"/><circle cx="40" cy="52" r="7"/><circle cx="80" cy="52" r="7"/><rect x="5" y="15" width="50" height="30" rx="2"/><path d="M55 45 L90 45 L90 25 L75 15 L55 15"/><path d="M75 15 L75 45"/></svg>;
  }
  return (
    <div className={`mt-4 flex flex-col justify-center items-center h-40 overflow-hidden bg-white dark:bg-slate-950 rounded-2xl border-2 border-dashed border-gray-200 dark:border-slate-800 ${color} relative shadow-inner`}>
      <div className={`scale-150 transform origin-center ${animClass}`}>{icon}</div>
      <div className="mt-4 text-xs font-bold uppercase tracking-widest opacity-60">{suggestion}</div>
    </div>
  );
};

const ProductForm = ({ onSave, editingProduct, onCancel, notify }) => {
  const blank = { brand:'',name:'',description:'',measurements:'',category:'',mrp:'',price:'',stock:'',length:'',width:'',height:'',weight:'',hsn:'',gstPercent:'',unit:'pcs',isBulk:false,bulkDiscount:'',selfDelivery:false,active:true,images:[] };
  const [form, setForm]         = useState(editingProduct||blank);
  const [vehicle, setVehicle]   = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [preview, setPreview]   = useState(null);

  useEffect(() => {
    setVehicle(calculateVehicle(form.length||0, form.width||0, form.height||0, form.weight||0));
  },[form.length, form.width, form.height, form.weight]);

  const update = (k,v) => {
    setForm(f=>({...f,[k]:v}));
    if (k==='name') {
      const val = v.toLowerCase();
      setSuggestions(val ? HARDWARE_DB.filter(i=>i.name.toLowerCase().startsWith(val)).slice(0,20) : []);
    }
  };

  const selectSugg = (item) => {
    setForm(f=>({...f, name:item.name, hsn:item.hsn, category:item.category, gstPercent:item.gst}));
    setSuggestions([]);
  };

  const handleImages = (e) => {
    const files = Array.from(e.target.files);
    if ((form.images?.length||0)+files.length>3) return notify('Max 3 images','error');
    files.forEach(f => {
      const r = new FileReader();
      r.onloadend = () => setForm(p=>({...p, images:[...(p.images||[]),r.result]}));
      r.readAsDataURL(f);
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (Number(form.price)>Number(form.mrp)) return notify('Selling Price cannot exceed MRP','error');
    onSave({ ...form, vehicleType:vehicle });
  };

  return (
    <div className="p-6 max-w-4xl mx-auto fade-in">
      {preview && (
        <div className="fixed inset-0 z-[100] bg-black/90 flex items-center justify-center p-4 cursor-zoom-out fade-in" onClick={() => setPreview(null)}>
          <img src={preview} alt="Preview" className="max-w-full max-h-[90vh] rounded-lg shadow-2xl" />
          <button className="absolute top-4 right-4 bg-white/10 text-white rounded-full p-2" onClick={() => setPreview(null)}>✕</button>
        </div>
      )}
      <Card>
        <div className="flex justify-between items-center mb-8 border-b border-gray-100 dark:border-slate-800 pb-4">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">{editingProduct ? 'Edit Product' : 'Add New Inventory'}</h2>
          <button onClick={onCancel} className="text-xs text-gray-500 hover:text-red-500">Cancel</button>
        </div>
        <form onSubmit={handleSubmit} className="grid md:grid-cols-2 gap-8 relative">
          <div className="space-y-5">
            <Input label="Product Brand" value={form.brand} onChange={e=>update('brand',e.target.value)} placeholder="e.g. UltraTech, Bosch..." />
            <div className="relative">
              <Input label="Product Name" value={form.name} onChange={e=>update('name',e.target.value)} placeholder="Start typing: Sand, Cement..." />
              {suggestions.length>0 && (
                <div className="absolute z-50 w-full bg-white dark:bg-slate-800 border dark:border-slate-700 rounded-xl shadow-xl mt-1 max-h-56 overflow-y-auto">
                  {suggestions.map((item,i) => (
                    <div key={i} onClick={() => selectSugg(item)} className="px-4 py-3 hover:bg-gray-50 dark:hover:bg-slate-700 cursor-pointer text-sm border-b border-gray-50 dark:border-slate-700 last:border-0">
                      <span className="font-bold dark:text-white">{item.name}</span>
                      <span className="text-xs text-gray-500 ml-2">({item.category})</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="space-y-2">
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Product Images (Max 3)</label>
              <div className="grid grid-cols-4 gap-3 w-full">
                <label className="aspect-square cursor-pointer flex flex-col items-center justify-center rounded-xl bg-gray-50 dark:bg-slate-900 border-2 border-dashed border-gray-300 dark:border-slate-700 hover:border-[#0ceded] hover:text-[#0ceded] text-gray-400 transition">
                  <Icons.Plus /><span className="text-[8px] font-bold mt-1">Add Img</span>
                  <input type="file" accept="image/*" multiple onChange={handleImages} className="hidden" />
                </label>
                {form.images?.map((img,i) => (
                  <div key={i} className="aspect-square rounded-xl overflow-hidden border border-gray-200 dark:border-slate-700 shadow-sm relative group cursor-zoom-in" onClick={() => setPreview(img)}>
                    <img src={img} alt="" className="w-full h-full object-cover group-hover:scale-110 transition" />
                    <div className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-5 h-5 flex items-center justify-center text-[10px] opacity-0 group-hover:opacity-100 cursor-pointer transition"
                      onClick={e => { e.stopPropagation(); setForm(p=>({...p,images:p.images.filter((_,j)=>j!==i)})); }}>✕</div>
                  </div>
                ))}
              </div>
              <div className="text-[10px] text-gray-400">{form.images?.length||0} / 3 uploaded</div>
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Description</label>
              <textarea value={form.description} onChange={e=>update('description',e.target.value)} rows="3" placeholder="Key features, material details..."
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-[#0ceded] focus:ring-2 focus:ring-[#0ceded]/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white resize-none" />
            </div>
            <Input label="Measurements" value={form.measurements} onChange={e=>update('measurements',e.target.value)} placeholder="e.g. 10ft x 5ft, 20mm..." />
            <div className="grid grid-cols-2 gap-4">
              <Input label="Category" value={form.category} onChange={e=>update('category',e.target.value)} />
              <Input label="HSN Code"  value={form.hsn}      onChange={e=>update('hsn',e.target.value)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5 relative">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Stock Quantity</label>
                <div className="quantity-input-wrapper">
                  <div id="quantitySelector" className="quantity-selector">
                    <div className="text-xs font-bold text-gray-600 dark:text-gray-300 mb-2">Quick Select</div>
                    <div className="flex flex-wrap justify-center">
                      {[5,10,20,50,100,200,500,1000].map(n => (
                        <button key={n} type="button" className="quantity-btn"
                          onMouseDown={e => { e.preventDefault(); update('stock',String(n)); document.getElementById('quantitySelector').classList.remove('active'); }}>
                          {n}
                        </button>
                      ))}
                    </div>
                  </div>
                  <input type="number" value={form.stock} onChange={e=>update('stock',e.target.value)}
                    onFocus={() => document.getElementById('quantitySelector')?.classList.add('active')}
                    onBlur={() => setTimeout(()=>document.getElementById('quantitySelector')?.classList.remove('active'),200)}
                    className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-[#0ceded] focus:ring-2 focus:ring-[#0ceded]/20 dark:border-slate-800 dark:bg-slate-900 dark:text-white" />
                </div>
              </div>
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide">Unit Type</label>
                <select value={form.unit} onChange={e=>update('unit',e.target.value)}
                  className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-sm outline-none focus:border-[#0ceded] dark:border-slate-800 dark:bg-slate-900 dark:text-white">
                  {UNIT_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </div>
            </div>
            <Input label="GST Percentage (%)" type="number" placeholder="e.g. 18" value={form.gstPercent||''} onChange={e=>update('gstPercent',e.target.value)} />
            <div className="flex items-center justify-between"><span className="text-xs font-bold text-gray-600 dark:text-gray-300">Enable Bulk Order</span><ToggleSwitch checked={form.isBulk} onChange={v=>update('isBulk',v)} /></div>
            {form.isBulk && <div className="fade-in"><Input label="Bulk Discount (%)" type="number" value={form.bulkDiscount} onChange={e=>update('bulkDiscount',e.target.value)} /></div>}
            <div className="grid grid-cols-2 gap-4">
              <Input label="MRP (₹)"          type="number" value={form.mrp}   onChange={e=>update('mrp',e.target.value)} />
              <Input label="Selling Price (₹)" type="number" value={form.price} onChange={e=>update('price',e.target.value)} />
            </div>
          </div>
          <div className="space-y-5 border-l border-gray-100 dark:border-slate-800 pl-0 md:pl-8">
            <h3 className="text-xs font-bold text-[#0ceded] uppercase tracking-wider">Logistics</h3>
            <div className="grid grid-cols-3 gap-3">
              <Input label="L (cm)" type="number" value={form.length} onChange={e=>update('length',e.target.value)} />
              <Input label="W (cm)" type="number" value={form.width}  onChange={e=>update('width',e.target.value)} />
              <Input label="H (cm)" type="number" value={form.height} onChange={e=>update('height',e.target.value)} />
            </div>
            <Input label="Weight (kg)" type="number" value={form.weight} onChange={e=>update('weight',e.target.value)} />
            <div className="flex items-center justify-between p-4 rounded-xl bg-blue-500/5 border border-blue-500/20">
              <div><span className="text-xs font-bold text-gray-700 dark:text-gray-200 uppercase block">Self Delivery</span><span className="text-[10px] text-gray-500">I handle shipping</span></div>
              <ToggleSwitch checked={form.selfDelivery} onChange={v=>update('selfDelivery',v)} />
            </div>
            <div className="mt-4">
              <h4 className="text-[10px] text-gray-500 uppercase font-bold text-center mb-2">Predicted Vehicle Type</h4>
              <VehicleAnim suggestion={vehicle} />
            </div>
          </div>
          <div className="md:col-span-2 pt-4">
            <button type="submit" className="w-40 bg-[#0ceded] hover:opacity-90 text-black font-bold py-2.5 rounded-xl shadow-lg transition active:scale-95 text-sm">
              {editingProduct ? 'Update Product' : 'Save Product'}
            </button>
          </div>
        </form>
      </Card>
    </div>
  );
};
export default ProductForm;
