import { useState, useEffect } from 'react';
import { SplashScreen } from './components/splash/SplashScreen';
import { Sidebar }      from './components/layout/Sidebar';
import { Header }       from './components/layout/Header';
import { MobileNav }    from './components/layout/MobileNav';
import { Toast }        from './components/ui/Toast';
import { Icons }        from './components/ui/Icons';
import { SupportModal } from './components/modals/SupportModal';

import LoginPage         from './pages/LoginPage';
import Dashboard         from './pages/Dashboard';
import ProductList       from './pages/ProductList';
import  ProductForm   from './pages/ProductForm';
import OrdersPage        from './pages/OrdersPage';
import  WalletPage     from './pages/WalletPage';
import  SalesSummary  from './pages/SalesSummary';
import BillingPage       from './pages/BillingPage';
import  SettingsPage   from './pages/SettingsPage';

import {
  getProfile, updateProfile,
  getProducts, createProduct, updateProduct, toggleActive, boostProduct,
  getOrders, createOrder, updateOrderStatus,
  getInvoices, createInvoice,
  getSettlements,
} from './api/apiClient';

const NAV = [
  { id: 'home',     label: 'Dashboard', icon: <Icons.Home /> },
  { id: 'products', label: 'Catalog',   icon: <Icons.Grid /> },
  { id: 'orders',   label: 'Orders',    icon: <Icons.Truck /> },
  { id: 'wallet',   label: 'Wallet',    icon: <Icons.Wallet /> },
  { id: 'sales',    label: 'Analytics', icon: <Icons.BarChart /> },
  { id: 'billing',  label: 'Billing',   icon: <Icons.Receipt /> },
  { id: 'settings', label: 'Settings',  icon: <Icons.Settings /> },
];

const App = () => {
  const [isAuth,       setIsAuth]       = useState(false);
  const [view,         setView]         = useState('home');
  const [isDark,       setIsDark]       = useState(true);
  const [toasts,       setToasts]       = useState([]);
  const [showSupport,  setShowSupport]  = useState(false);

  const [vendor,       setVendor]       = useState({});
  const [products,     setProducts]     = useState([]);
  const [orders,       setOrders]       = useState([]);
  const [settlements,  setSettlements]  = useState([]);
  const [editProduct,  setEditProduct]  = useState(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDark);
  }, [isDark]);

  useEffect(() => {
    const token = localStorage.getItem('dechta_token');
    if (token) { setIsAuth(true); fetchAll(); }
  }, []);

  const notify = (msg, type = 'info') => {
    const id = Date.now() + Math.random();
    setToasts(p => [...p, { id, msg, type }]);
    setTimeout(() => setToasts(p => p.filter(t => t.id !== id)), 3000);
  };

  const fetchAll = async () => {
    try {
      const [vRes, pRes, oRes, sRes] = await Promise.all([
        getProfile(), getProducts(), getOrders(), getSettlements(),
      ]);
      setVendor(vRes.data);
      setProducts(pRes.data);
      setOrders(oRes.data);
      setSettlements(sRes.data);
    } catch (err) {
      console.error('Fetch error:', err);
      if (err.response?.status === 401) {
        localStorage.removeItem('dechta_token');
        setIsAuth(false);
      }
    }
  };

  const handleLoginSuccess = (vendorData) => {
    setVendor(vendorData);
    setIsAuth(true);
    fetchAll();
  };

  const handleLogout = () => {
    localStorage.removeItem('dechta_token');
    setIsAuth(false);
    setVendor({}); setProducts([]); setOrders([]);
  };

  // ── Product handlers ──────────────────────────────────────
  const handleSaveProduct = async (prod) => {
    try {
      if (prod.id) {
        const res = await updateProduct(prod.id, prod);
        setProducts(p => p.map(x => x.id === prod.id ? res.data : x));
      } else {
        const res = await createProduct(prod);
        setProducts(p => [res.data, ...p]);
      }
      notify(prod.id ? 'Product Updated!' : 'Product Saved!', 'success');
      setEditProduct(null);
      setView('products');
    } catch (err) { notify(err.response?.data?.error || 'Save failed', 'error'); }
  };

  const handleToggleActive = async (id) => {
    try {
      const res = await toggleActive(id);
      setProducts(p => p.map(x => x.id === id ? { ...x, active: res.data.active } : x));
    } catch { notify('Failed to update status', 'error'); }
  };

  const handleBoost = async (id) => {
    try {
      await boostProduct(id);
      setProducts(p => p.map(x => x.id === id ? { ...x, isBoosted: true } : x));
      notify('Product Boosted! 🚀', 'success');
    } catch { notify('Boost failed', 'error'); }
  };

  // ── Order handlers ────────────────────────────────────────
  const handleUpdateStatus = async (id, status) => {
    try {
      const res = await updateOrderStatus(id, status);
      setOrders(p => p.map(o => o.id === id ? res.data : o));
    } catch { notify('Status update failed', 'error'); }
  };

  // ── Offline bill handler ──────────────────────────────────
  const handleOfflineBill = async ({ customerName, customerPhone, customerGst, address, items, totalAmount }) => {
    try {
      await createInvoice({
        customerName, customerPhone, customerGst,
        customerAddress: address, items, taxRate: 18,
      });
      notify('Offline Bill Generated! 🧾', 'success');
      fetchAll();
    } catch (err) { notify(err.response?.data?.error || 'Bill failed', 'error'); }
  };

  // ── Vendor update handler ─────────────────────────────────
  const handleUpdateVendor = async (data) => {
    try {
      const res = await updateProfile(data);
      setVendor(res.data);
      notify('Settings saved ✅', 'success');
    } catch { notify('Save failed', 'error'); }
  };

  const lowStockCount = products.filter(p => p.stock < 5).length;

  // ── Pre-auth view ─────────────────────────────────────────
  if (!isAuth) return (
    <>
      <SplashScreen />
      <LoginPage
        onLoginSuccess={handleLoginSuccess}
        isDark={isDark}
        toggleTheme={() => setIsDark(!isDark)}
        notify={notify}
      />
      {toasts.map(t => (
        <Toast key={t.id} message={t.msg} type={t.type}
          onClose={() => setToasts(p => p.filter(x => x.id !== t.id))} />
      ))}
    </>
  );

  // ── Authenticated layout ──────────────────────────────────
  return (
    <div className="flex h-screen bg-gray-50 dark:bg-slate-950 overflow-hidden font-sans text-gray-900 dark:text-white">
      <Sidebar
        view={view} setView={setView}
        vendor={vendor} onLogout={handleLogout}
        navItems={NAV}
      />

      <main className="flex-1 flex flex-col h-full overflow-hidden relative">
        <Header
          view={view}
          isDark={isDark}
          toggleTheme={() => setIsDark(!isDark)}
          lowStockCount={lowStockCount}
          onSupport={() => setShowSupport(true)}
        />

        <div className="flex-1 overflow-y-auto no-scrollbar bg-gray-50 dark:bg-slate-950 pb-20 md:pb-0">
          {view === 'home'        && <Dashboard    products={products} orders={orders} setView={setView} />}
          {view === 'products'    && <ProductList  products={products} setView={setView} toggleActive={handleToggleActive} onBoost={handleBoost} onEdit={p => { setEditProduct(p); setView('add-product'); }} />}
          {view === 'add-product' && <ProductForm  onSave={handleSaveProduct} editingProduct={editProduct} onCancel={() => { setEditProduct(null); setView('products'); }} notify={notify} />}
          {view === 'orders'      && <OrdersPage   orders={orders} onUpdateStatus={handleUpdateStatus} notify={notify} products={products} vendor={vendor} />}
          {view === 'wallet'      && <WalletPage   orders={orders} settlements={settlements} setSettlements={setSettlements} notify={notify} />}
          {view === 'sales'       && <SalesSummary orders={orders} products={products} notify={notify} />}
          {view === 'billing'     && <BillingPage  orders={orders} products={products} vendor={vendor} onGenerateOfflineBill={handleOfflineBill} />}
          {view === 'settings'    && <SettingsPage vendor={vendor} updateVendor={handleUpdateVendor} notify={notify} />}
        </div>

        <MobileNav view={view} setView={setView} navItems={NAV} />
      </main>

      {toasts.map(t => (
        <Toast key={t.id} message={t.msg} type={t.type}
          onClose={() => setToasts(p => p.filter(x => x.id !== t.id))} />
      ))}

      {showSupport && <SupportModal onClose={() => setShowSupport(false)} notify={notify} />}
    </div>
  );
};

export default App;
