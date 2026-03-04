import { useState, useEffect } from 'react';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { ToggleSwitch } from '../components/ui/ToggleSwitch';

const SettingsPage = ({ vendor, updateVendor, notify }) => {
  const [form, setForm]     = useState(vendor||{});
  const [isEditing, setEdit]= useState(false);
  const [prefs, setPrefs]   = useState({ email:true, sms:false });

  useEffect(() => { if (!isEditing && vendor) setForm(vendor); }, [vendor, isEditing]);

  const change = (k,v) => setForm(p=>({...p,[k]:v}));
  const handleSave = () => { updateVendor(form); setEdit(false); };

  return (
    <div className="p-6 fade-in">
      <Card className="max-w-2xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white">Settings</h2>
          <button onClick={() => isEditing ? handleSave() : setEdit(true)}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition ${isEditing ? 'bg-green-500 text-white' : 'bg-[#0ceded] text-black hover:opacity-90'}`}>
            {isEditing ? 'Save Changes' : 'Edit Profile'}
          </button>
        </div>
        <div className="space-y-6 mb-8">
          <Input label="Shop Name"  value={form?.shopName||''}  onChange={e=>change('shopName',e.target.value)}  readOnly={!isEditing} />
          <Input label="Owner Name" value={form?.ownerName||''} onChange={e=>change('ownerName',e.target.value)} readOnly={!isEditing} />
          <Input label="GST Number" value={form?.gst||''}       onChange={e=>change('gst',e.target.value)}       readOnly={!isEditing} />
          <div className="grid grid-cols-2 gap-4">
            <Input label="Location" value={form?.location||''} onChange={e=>change('location',e.target.value)} readOnly={!isEditing} />
            <Input label="Area"     value={form?.area||''}     onChange={e=>change('area',e.target.value)}     readOnly={!isEditing} />
          </div>
          <div className="border-t border-gray-100 dark:border-slate-800 pt-6">
            <h3 className="font-bold text-sm text-gray-500 dark:text-gray-400 uppercase mb-4">Bank Information</h3>
            <Input label="Bank Name" value={form?.bankName||''} onChange={e=>change('bankName',e.target.value)} readOnly={!isEditing} />
            <div className="grid grid-cols-2 gap-4 mt-4">
              <Input label="Account No" value={isEditing ? (form?.bankAccount||'') : (form?.bankAccount ? 'XXXX'+String(form.bankAccount).slice(-4) : '')} onChange={e=>change('bankAccount',e.target.value)} readOnly={!isEditing} />
              <Input label="IFSC Code"  value={form?.ifsc||''} onChange={e=>change('ifsc',e.target.value)} readOnly={!isEditing} />
            </div>
          </div>
          <div className="flex items-center justify-between p-4 rounded-xl bg-gray-50 dark:bg-slate-900 border border-gray-100 dark:border-slate-800 mt-6">
            <div>
              <div className="text-xs font-bold text-gray-600 dark:text-gray-300 uppercase">Seller Account Status</div>
              <div className="text-sm text-gray-500 mt-1">Toggle your shop visibility on DECHTA marketplace.</div>
            </div>
            <div className="flex items-center gap-2">
              <span className={`text-xs font-bold ${vendor?.isActive ? 'text-green-500' : 'text-red-500'}`}>{vendor?.isActive ? 'Active' : 'Inactive'}</span>
              <ToggleSwitch checked={!!vendor?.isActive} onChange={v => updateVendor({...vendor, isActive:v})} />
            </div>
          </div>
        </div>
        <h3 className="font-bold text-gray-800 dark:text-gray-200 mb-4 border-b dark:border-slate-700 pb-2">Notifications</h3>
        <div className="space-y-4">
          <div className="flex justify-between items-center bg-gray-50 dark:bg-slate-900 p-4 rounded-xl">
            <span className="text-sm font-bold text-gray-700 dark:text-gray-300">Email Notifications</span>
            <ToggleSwitch checked={prefs.email} onChange={() => { setPrefs(p=>({...p,email:!p.email})); notify('Updated','info'); }} />
          </div>
          <div className="flex justify-between items-center bg-gray-50 dark:bg-slate-900 p-4 rounded-xl">
            <span className="text-sm font-bold text-gray-700 dark:text-gray-300">SMS Alerts</span>
            <ToggleSwitch checked={prefs.sms} onChange={() => { setPrefs(p=>({...p,sms:!p.sms})); notify('Updated','info'); }} />
          </div>
        </div>
        <button onClick={() => notify('Support Ticket Created','info')} className="mt-8 w-full border border-gray-200 dark:border-slate-700 py-3 rounded-xl text-sm font-bold hover:bg-gray-50 dark:hover:bg-slate-800 transition">Contact Support</button>
      </Card>
    </div>
  );
};
export default SettingsPage;
