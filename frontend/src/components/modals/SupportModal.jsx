import { useState } from 'react';
import ReactDOM from 'react-dom';
import { Icons } from '../ui/Icons';
import { createTicket } from '../../api/apiClient';

export const SupportModal = ({ onClose, notify }) => {
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!message.trim()) return notify('Please enter a message','error');
    setLoading(true);
    try {
      await createTicket({ subject, message });
      notify('Ticket Raised Successfully!','success');
      onClose();
    } catch { notify('Failed to raise ticket','error'); }
    finally { setLoading(false); }
  };

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-md rounded-2xl shadow-2xl overflow-hidden border border-gray-100 dark:border-slate-800 modal-slide-up">
        <div className="bg-[#0ceded] p-4 flex justify-between items-center shadow-md">
          <div className="flex items-center gap-2 text-black">
            <div className="bg-black text-[#0ceded] p-1 rounded-lg"><Icons.Tool /></div>
            <span className="font-black text-sm uppercase tracking-tighter">Support Desk</span>
          </div>
          <button onClick={onClose} className="text-black hover:rotate-90 transition p-1">✕</button>
        </div>
        <div className="p-4 bg-gray-50 dark:bg-slate-800/50 text-[10px] text-gray-500 font-bold uppercase tracking-widest border-b dark:border-slate-700">
          Raise a Ticket to Admin
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Subject</label>
            <input type="text" placeholder="e.g., Payment issue, Dashboard bug"
              value={subject} onChange={e=>setSubject(e.target.value)}
              className="w-full p-3 rounded-xl bg-gray-50 dark:bg-slate-800 border border-transparent focus:border-[#0ceded] outline-none text-sm dark:text-white"/>
          </div>
          <div>
            <label className="text-[10px] font-bold text-gray-400 uppercase mb-1 block">Message</label>
            <textarea rows="4" placeholder="Describe your issue in detail..."
              value={message} onChange={e=>setMessage(e.target.value)}
              className="w-full p-3 rounded-xl bg-gray-50 dark:bg-slate-800 border border-transparent focus:border-[#0ceded] outline-none text-sm dark:text-white resize-none"/>
          </div>
          <button type="submit" disabled={loading}
            className="w-full bg-black dark:bg-white dark:text-black text-white font-bold py-3.5 rounded-xl shadow-lg hover:scale-[1.02] active:scale-95 transition">
            {loading ? 'Sending...' : 'Send to Admin'}
          </button>
        </form>
      </div>
    </div>,
    document.body
  );
};
