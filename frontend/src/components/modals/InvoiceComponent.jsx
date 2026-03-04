import ReactDOM from 'react-dom';
import { numberToWords } from '../../utils/helpers';

const InvoiceComponent = ({ order, vendor, products, onClose }) => {
  const product  = products.find(p => p.name===order.productName)||{};
  const hsn      = product.hsn||'8205';
  const taxRate  = 18;
  const total    = Number(order.totalAmount);
  const taxable  = total / (1+taxRate/100);
  const totalTax = total - taxable;
  const unitCost = taxable / (order.quantity||1);
  const rawPan   = vendor.gst ? vendor.gst.substring(2,12) : 'XXXXXXXXXX';
  const masked   = rawPan.substring(0,5)+'****'+rawPan.substring(9,10);

  return ReactDOM.createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-[800px] rounded-lg shadow-2xl flex flex-col relative my-auto">
        <div className="sticky top-0 bg-slate-800 text-white p-3 flex justify-between items-center z-50 rounded-t-lg no-print">
          <span className="font-bold text-sm">Invoice Preview</span>
          <div className="flex gap-2">
            <button onClick={() => window.print()} className="bg-[#0ceded] text-black px-4 py-1.5 rounded font-bold hover:opacity-90 text-xs">Print Invoice</button>
            <button onClick={onClose} className="bg-slate-600 px-4 py-1.5 rounded font-bold hover:bg-slate-500 text-xs text-white">Close</button>
          </div>
        </div>
        <div id="invoice-print-area" className="p-10 bg-white text-black font-sans text-[11px] leading-snug">
          <div className="flex justify-between items-start mb-8 border-b-2 border-black pb-4">
            <div className="flex items-center gap-1">
              <span className="text-2xl font-black italic">DECHTA</span>
              <span className="text-2xl text-[#0ceded] font-black italic">HUB</span>
            </div>
            <div className="text-right">
              <h1 className="font-bold text-base uppercase">Tax Invoice</h1>
              <p className="text-[10px] text-gray-600">Original for Recipient</p>
            </div>
          </div>
          <div className="flex justify-between mb-8 gap-10">
            <div className="flex-1">
              <div className="font-bold text-gray-500 uppercase text-[10px] mb-1">Sold By</div>
              <div className="uppercase font-bold text-sm mb-1">{vendor.shopName}</div>
              <div className="text-gray-700">{vendor.location}, {vendor.area}<br/>India</div>
              <div className="mt-3 space-y-0.5">
                <div className="font-bold">PAN No: <span className="font-mono font-normal uppercase">{masked}</span></div>
                <div className="font-bold">GSTIN: <span className="font-mono font-normal uppercase">{vendor.gst||'NA'}</span></div>
              </div>
            </div>
            <div className="flex-1 text-right">
              <div className="font-bold text-gray-500 uppercase text-[10px] mb-1">Billing Address</div>
              <div className="font-bold text-sm mb-1">{order.customerName||'Walk-in Customer'}</div>
              <div className="text-gray-700">{order.customerPhone ? `Ph: ${order.customerPhone}` : ''}<br/>{vendor.location}, India</div>
            </div>
          </div>
          <div className="grid grid-cols-2 bg-gray-50 p-3 rounded mb-6 border border-gray-200">
            <div>
              <div className="font-bold">Order ID: <span className="font-mono font-normal">#{String(order.id).slice(-8)}</span></div>
              <div className="font-bold">Order Date: <span className="font-normal">{order.date}</span></div>
            </div>
            <div className="text-right">
              <div className="font-bold">Invoice No: <span className="font-mono font-normal text-blue-600">QC-{String(order.id).slice(-6)}</span></div>
              <div className="font-bold">Invoice Date: <span className="font-normal">{new Date().toLocaleDateString()}</span></div>
            </div>
          </div>
          <table className="w-full mb-6 text-left border border-gray-300">
            <thead>
              <tr className="bg-slate-100 text-gray-700 border-b border-gray-300">
                <th className="p-2 border-r border-gray-300 w-10 text-center">#</th>
                <th className="p-2 border-r border-gray-300">Item Description</th>
                <th className="p-2 border-r border-gray-300 text-right">Unit Price</th>
                <th className="p-2 border-r border-gray-300 text-center">Qty</th>
                <th className="p-2 text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              <tr className="h-20">
                <td className="p-2 border-r border-gray-300 text-center align-top">1</td>
                <td className="p-2 border-r border-gray-300 align-top">
                  <div className="font-bold text-sm mb-1">{order.productName}</div>
                  <div className="text-[10px] text-gray-500">HSN: {hsn} | GST {taxRate}% Included</div>
                </td>
                <td className="p-2 border-r border-gray-300 text-right align-top">₹{unitCost.toFixed(2)}</td>
                <td className="p-2 border-r border-gray-300 text-center align-top">{order.quantity}</td>
                <td className="p-2 text-right align-top font-bold">₹{taxable.toFixed(2)}</td>
              </tr>
            </tbody>
            <tfoot>
              <tr className="border-t-2 border-black font-bold bg-gray-50">
                <td colSpan="4" className="p-2 text-right border-r border-gray-300 uppercase text-[10px]">Net Amount</td>
                <td className="p-2 text-right">₹{taxable.toFixed(2)}</td>
              </tr>
              <tr className="font-bold bg-gray-50">
                <td colSpan="4" className="p-2 text-right border-r border-gray-300 uppercase text-[10px]">Total Tax (GST 18%)</td>
                <td className="p-2 text-right">₹{totalTax.toFixed(2)}</td>
              </tr>
              <tr className="border-t-2 border-black bg-slate-900 text-white font-bold text-sm">
                <td colSpan="4" className="p-3 text-right border-r border-slate-700 uppercase">Grand Total</td>
                <td className="p-3 text-right text-[#0ceded]">₹{total.toFixed(2)}</td>
              </tr>
            </tfoot>
          </table>
          <div className="mb-10">
            <div className="text-[10px] font-bold text-gray-500 mb-1">Amount in Words:</div>
            <div className="font-bold text-xs uppercase">{numberToWords(Math.floor(total))}</div>
          </div>
          <div className="flex justify-between items-end">
            <div className="text-[9px] text-gray-400 w-2/3">* Computer generated invoice. Goods once sold subject to terms of service.</div>
            <div className="text-right">
              <div className="text-[10px] font-bold mb-10">Authorized Signatory for {vendor.shopName}</div>
              <div className="border-t border-black w-40 pt-1" />
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
};
export default InvoiceComponent;
