import { Card } from '../components/ui/Card';
import { createSettlement } from '../api/apiClient';

const WalletPage = ({ orders, settlements, setSettlements, notify }) => {
  const totalSales = orders.reduce((s,o) => s+Number(o.totalAmount),0);
  const rate       = 0.05;
  const commission = totalSales * rate;
  const settled    = settlements.reduce((s,t) => s+Number(t.amount),0);
  const due        = commission - settled;
  const profit     = totalSales - commission;

  const handleSettle = async () => {
    if (due<=0) return;
    if (!confirm(`Confirm payment of ₹${due.toFixed(2)}?`)) return;
    try {
      const res = await createSettlement(due);
      setSettlements(p => [res.data,...p]);
      notify(`Payment of ₹${due.toFixed(2)} successful`,'success');
    } catch { notify('Settlement failed','error'); }
  };

  return (
    <div className="p-6 space-y-8 fade-in">
      <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Financials</h2>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 text-white shadow-lg relative overflow-hidden">
          <div className="relative z-10">
            <div className="text-emerald-100 text-xs font-bold uppercase tracking-wider mb-2">Total Revenue</div>
            <div className="text-4xl font-bold">₹ {totalSales.toLocaleString()}</div>
          </div>
          <div className="absolute -right-5 -bottom-10 text-9xl text-white opacity-10">₹</div>
        </div>
        <Card className="border-l-4 border-green-500 soft-hover">
          <div className="text-gray-500 text-xs font-bold uppercase mb-2">Your Profit (After Commission)</div>
          <div className="text-3xl font-bold text-green-500">₹ {profit.toLocaleString()}</div>
          <div className="text-xs text-gray-400 mt-2">You keep <span className="font-bold">95%</span> of every sale.</div>
        </Card>
        <div className="p-6 rounded-2xl bg-white dark:bg-slate-900 border border-red-100 dark:border-red-900/30 shadow-lg soft-hover">
          <div className="text-red-500 text-xs font-bold uppercase mb-2">Commission Due</div>
          <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">₹ {due>0?due.toLocaleString():'0'}</div>
          <div className="text-xs text-gray-500 mb-4">Platform fee @ {rate*100}%</div>
          <button onClick={handleSettle} disabled={due<=0}
            className={`w-full py-3 rounded-xl font-bold text-xs transition ${due>0?'bg-[#0ceded] text-black hover:opacity-90':'bg-gray-100 text-gray-400 cursor-not-allowed'}`}>
            {due>0 ? 'Pay Now & Settle' : 'All Dues Cleared ✅'}
          </button>
        </div>
      </div>
      <div>
        <h3 className="font-bold text-lg text-gray-800 dark:text-white mb-4">Settlement History</h3>
        <Card className="overflow-hidden p-0">
          {settlements.length===0
            ? <div className="p-8 text-center text-sm text-gray-500">No transactions recorded yet.</div>
            : <table className="w-full text-sm text-left">
                <thead className="bg-gray-50 dark:bg-slate-900 text-gray-500 uppercase text-xs font-semibold">
                  <tr><th className="px-6 py-4">Date</th><th className="px-6 py-4">Transaction ID</th><th className="px-6 py-4 text-right">Amount</th></tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
                  {settlements.map((s,i) => (
                    <tr key={i} className="hover:bg-gray-50 dark:hover:bg-slate-900/50">
                      <td className="px-6 py-4 font-medium">{s.date}</td>
                      <td className="px-6 py-4 font-mono text-xs text-gray-500">{s.id}</td>
                      <td className="px-6 py-4 text-right text-green-600 font-bold">₹ {Number(s.amount).toFixed(2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>}
        </Card>
      </div>
    </div>
  );
};
export default WalletPage;
