import { useMemo } from 'react';
import { Card } from '../components/ui/Card';
import { Icons } from '../components/ui/Icons';
import { getGreeting, today } from '../utils/helpers';

const Dashboard = ({ products, orders, setView }) => {
  const pending     = orders.filter(o => o.status==='Pending').length;
  const todayRev    = orders.filter(o => o.date===today()).reduce((s,o) => s+Number(o.totalAmount),0);
  const todayOrders = orders.filter(o => o.date===today()).length;
  const recent      = [...orders].sort((a,b) => String(b.id).localeCompare(String(a.id))).slice(0,5);

  const topProduct = useMemo(() => {
    if (!products.length||!orders.length) return null;
    const counts = orders.reduce((acc,o) => { acc[o.productName]=(acc[o.productName]||0)+1; return acc; },{});
    const best   = Object.keys(counts).reduce((a,b) => counts[a]>counts[b]?a:b);
    return products.find(p => p.name===best)||products[0];
  },[products,orders]);

  return (
    <div className="p-6 space-y-8 fade-in">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{getGreeting()}, Partner! 👋</h1>
          <p className="text-gray-500 text-sm mt-1">Live view of your tools, orders & earnings.</p>
        </div>
        <button onClick={() => setView('add-product')} className="bg-black dark:bg-white dark:text-black text-white px-5 py-2.5 rounded-xl font-bold text-sm hover:shadow-lg transition flex items-center gap-2 soft-hover">
          <Icons.Plus /> Add Product
        </button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div onClick={() => setView('orders')} className="bg-[#0ceded] p-6 rounded-2xl shadow-glow transform hover:-translate-y-1 transition cursor-pointer relative overflow-hidden">
          <div className="text-black/70 text-xs font-bold uppercase tracking-wider">Action Required</div>
          <div className="text-4xl font-black text-black mt-2">{pending}</div>
          <div className="mt-4 text-xs font-bold text-black flex items-center gap-1">Pending Orders <span>→</span></div>
        </div>
        <Card className="soft-hover">
          <div className="text-gray-500 text-xs font-bold uppercase">Total Inventory</div>
          <div className="text-3xl font-bold dark:text-white mt-1">{products.length}</div>
          <div className="text-xs text-green-500 mt-2">items listed</div>
        </Card>
        <Card className="soft-hover">
          <div className="text-gray-500 text-xs font-bold uppercase">Today's Orders</div>
          <div className="text-3xl font-bold dark:text-white mt-1">{todayOrders}</div>
          <div className="text-xs text-gray-400 mt-2">New volume</div>
        </Card>
        <Card className="soft-hover">
          <div className="text-gray-500 text-xs font-bold uppercase">Today's Revenue</div>
          <div className="text-3xl font-bold text-green-600 mt-1">₹ {todayRev.toLocaleString()}</div>
          <div className="text-xs text-gray-400 mt-2">Daily earnings</div>
        </Card>
      </div>
      <div className="grid md:grid-cols-3 gap-6">
        <div className="md:col-span-2">
          <Card className="h-full">
            <h3 className="font-bold text-gray-800 dark:text-white mb-6">Quick Actions</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              {[
                { label:'Add Item',  icon:<Icons.Box />,      cls:'text-[#0ceded]',  iconCls:'quick-box-icon',        view:'add-product' },
                { label:'Orders',    icon:<Icons.Truck />,    cls:'text-blue-500',   iconCls:'quick-truck-icon',      view:'orders' },
                { label:'Wallet',    icon:<Icons.Wallet />,   cls:'text-green-500',  iconCls:'quick-wallet-icon',     view:'wallet' },
                { label:'Analytics', icon:<Icons.BarChart />, cls:'text-purple-500', iconCls:'quick-analytics-icon',  view:'sales' },
              ].map(q => (
                <button key={q.view} onClick={() => setView(q.view)}
                  className="quick-action-card flex flex-col items-center justify-center p-4 bg-gray-50 dark:bg-slate-900 rounded-xl border border-transparent hover:border-[#0ceded] transition text-gray-600 dark:text-gray-300">
                  <span className={`${q.cls} mb-2 ${q.iconCls}`}>{q.icon}</span>
                  <span className="text-xs font-bold">{q.label}</span>
                </button>
              ))}
            </div>
          </Card>
        </div>
        <Card className="bg-gradient-to-br from-slate-800 to-black text-white border-none relative overflow-hidden">
          <div className="absolute top-0 right-0 p-10 bg-[#0ceded]/20 blur-3xl rounded-full" />
          <div className="relative z-10">
            <div className="flex items-center gap-2 text-xs text-[#0ceded] uppercase font-bold mb-2"><span className="animate-pulse"><Icons.Award /></span> Best Performer</div>
            <div className="text-2xl font-bold mb-1">{topProduct?.name||'No products yet'}</div>
            <div className="text-sm text-gray-300 mb-4">{topProduct?.category||'Add items to see performance'}</div>
            {topProduct && <div className="inline-block bg-white/10 backdrop-blur px-3 py-1 rounded-lg text-xs">{topProduct.stock<5 ? 'Low Stock' : `${topProduct.stock} in stock`}</div>}
          </div>
        </Card>
      </div>
      <div>
        <h3 className="font-bold text-gray-800 dark:text-white mb-4">Recent Orders</h3>
        <Card className="p-0 overflow-hidden">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-50 dark:bg-slate-900 text-gray-500 uppercase text-xs font-semibold">
              <tr><th className="px-6 py-3">Order ID</th><th className="px-6 py-3">Product</th><th className="px-6 py-3 text-right">Amount</th><th className="px-6 py-3 text-center">Status</th></tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-slate-800">
              {recent.length===0
                ? <tr><td colSpan="4" className="p-6 text-center text-gray-500">No orders yet.</td></tr>
                : recent.map(o => (
                  <tr key={o.id} className="hover:bg-gray-50 dark:hover:bg-slate-900/50">
                    <td className="px-6 py-3 font-mono text-xs">#{String(o.id).slice(-8)}</td>
                    <td className="px-6 py-3">{o.productName}</td>
                    <td className="px-6 py-3 text-right font-bold">₹ {Number(o.totalAmount).toLocaleString()}</td>
                    <td className="px-6 py-3 text-center">
                      <span className={`px-2 py-1 rounded text-[10px] font-bold uppercase ${o.status==='Completed'?'bg-green-100 text-green-700':o.status==='Live'?'bg-blue-100 text-blue-700':'bg-yellow-100 text-yellow-700'}`}>{o.status}</span>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </Card>
      </div>
    </div>
  );
};
export default Dashboard;
