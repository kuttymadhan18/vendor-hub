const pool = require('../db/pool');
const { v4: uuidv4 } = require('uuid');

const mapInvoice = (r) => ({
  id: r.id, invoiceNumber: r.invoice_number, invoiceDate: r.invoice_date,
  orderId: r.order_id, customerName: r.customer_name, customerPhone: r.customer_phone,
  customerGst: r.customer_gst, customerAddress: r.customer_address,
  items: typeof r.items==='string' ? JSON.parse(r.items) : r.items,
  subtotal: Number(r.subtotal), taxAmount: Number(r.tax_amount),
  totalAmount: Number(r.total_amount), taxRate: Number(r.tax_rate),
  status: r.status, createdAt: r.created_at,
  shopName: r.shop_name, gstNumber: r.gst_number,
  location: r.location, area: r.area, ownerName: r.owner_name,
});

const getInvoices = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT i.*,v.shop_name,v.gst_number,v.location,v.area,v.owner_name
       FROM invoices i JOIN vendors v ON v.id=i.vendor_id
       WHERE i.vendor_id=$1 ORDER BY i.created_at DESC`,
      [req.vendor.id]
    );
    res.json(rows.map(mapInvoice));
  } catch (err) { next(err); }
};

const getInvoiceById = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT i.*,v.shop_name,v.gst_number,v.location,v.area,v.owner_name
       FROM invoices i JOIN vendors v ON v.id=i.vendor_id
       WHERE i.id=$1 AND i.vendor_id=$2`,
      [req.params.id, req.vendor.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Invoice not found' });
    res.json(mapInvoice(rows[0]));
  } catch (err) { next(err); }
};

const createInvoice = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { orderId, customerName, customerPhone, customerGst,
            customerAddress, items, taxRate } = req.body;
    if (!items||!items.length) return res.status(400).json({ error: 'Items are required' });

    const effectiveTax = Number(taxRate)||18;
    const totalAmount  = items.reduce((s,i) => s+Number(i.total), 0);
    const subtotal     = totalAmount / (1 + effectiveTax/100);
    const taxAmount    = totalAmount - subtotal;

    const { rows: countRows } = await pool.query(
      'SELECT COUNT(*) FROM invoices WHERE vendor_id=$1', [req.vendor.id]
    );
    const seq    = String(Number(countRows[0].count)+1).padStart(4,'0');
    const prefix = process.env.INVOICE_PREFIX||'QC';
    const invNum = `${prefix}-${Date.now().toString().slice(-6)}-${seq}`;

    await client.query('BEGIN');
    const { rows } = await client.query(
      `INSERT INTO invoices
         (id,vendor_id,order_id,invoice_number,invoice_date,
          customer_name,customer_phone,customer_gst,customer_address,
          items,subtotal,tax_amount,total_amount,tax_rate,status)
       VALUES ($1,$2,$3,$4,CURRENT_DATE,$5,$6,$7,$8,$9,$10,$11,$12,$13,'Generated')
       RETURNING *`,
      [uuidv4(), req.vendor.id, orderId||null, invNum,
       customerName||'Walk-in Customer', customerPhone||null,
       customerGst||null, customerAddress||null,
       JSON.stringify(items),
       subtotal.toFixed(2), taxAmount.toFixed(2), totalAmount.toFixed(2), effectiveTax]
    );

    if (orderId) {
      await client.query(
        `UPDATE orders SET status='Completed',updated_at=NOW() WHERE id=$1 AND vendor_id=$2`,
        [orderId, req.vendor.id]
      );
    } else {
      for (const item of items) {
        await client.query(
          `INSERT INTO orders
             (vendor_id,product_name,quantity,total_amount,customer_name,
              customer_phone,order_date,status,order_type)
           VALUES ($1,$2,$3,$4,$5,$6,CURRENT_DATE,'Completed','Offline')`,
          [req.vendor.id, item.productName, item.quantity,
           Number(item.total), customerName||'Walk-in Customer', customerPhone||null]
        );
      }
    }
    await client.query('COMMIT');

    const { rows: full } = await pool.query(
      `SELECT i.*,v.shop_name,v.gst_number,v.location,v.area,v.owner_name
       FROM invoices i JOIN vendors v ON v.id=i.vendor_id WHERE i.id=$1`,
      [rows[0].id]
    );
    res.status(201).json(mapInvoice(full[0]));
  } catch (err) {
    await client.query('ROLLBACK');
    next(err);
  } finally { client.release(); }
};

const deleteInvoice = async (req, res, next) => {
  try {
    const { rowCount } = await pool.query(
      'DELETE FROM invoices WHERE id=$1 AND vendor_id=$2',
      [req.params.id, req.vendor.id]
    );
    if (!rowCount) return res.status(404).json({ error: 'Invoice not found' });
    res.json({ message: 'Invoice deleted' });
  } catch (err) { next(err); }
};

const getSettlements = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM settlements WHERE vendor_id=$1 ORDER BY created_at DESC',
      [req.vendor.id]
    );
    res.json(rows.map(s => ({ id: s.txn_id, amount: Number(s.amount), date: s.settle_date })));
  } catch (err) { next(err); }
};

const createSettlement = async (req, res, next) => {
  try {
    const { amount } = req.body;
    if (!amount||Number(amount)<=0) return res.status(400).json({ error: 'Valid amount required' });
    const txnId = 'TXN'+Date.now().toString().slice(-8);
    const { rows } = await pool.query(
      `INSERT INTO settlements (vendor_id,amount,txn_id) VALUES ($1,$2,$3) RETURNING *`,
      [req.vendor.id, amount, txnId]
    );
    res.status(201).json({ id: rows[0].txn_id, amount: Number(rows[0].amount), date: rows[0].settle_date });
  } catch (err) { next(err); }
};

const createTicket = async (req, res, next) => {
  try {
    const { subject, message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message required' });
    const { rows: vRows } = await pool.query('SELECT shop_name FROM vendors WHERE id=$1', [req.vendor.id]);
    await pool.query(
      `INSERT INTO tickets (vendor_id,shop_name,subject,message) VALUES ($1,$2,$3,$4)`,
      [req.vendor.id, vRows[0]?.shop_name||'', subject||'General Support', message]
    );
    res.status(201).json({ message: 'Ticket raised successfully' });
  } catch (err) { next(err); }
};

module.exports = { getInvoices, getInvoiceById, createInvoice, deleteInvoice,
                   getSettlements, createSettlement, createTicket };
