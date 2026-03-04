const pool = require('../db/pool');

const mapOrder = (o) => ({
  id: o.id, vendorId: o.vendor_id,
  productName: o.product_name, quantity: o.quantity,
  totalAmount: Number(o.total_amount),
  customerName: o.customer_name, customerPhone: o.customer_phone,
  date: o.order_date, status: o.status,
  type: o.order_type, isBulk: o.is_bulk,
  createdAt: o.created_at,
});

const getOrders = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM orders WHERE vendor_id=$1 ORDER BY created_at DESC',
      [req.vendor.id]
    );
    res.json(rows.map(mapOrder));
  } catch (err) { next(err); }
};

const createOrder = async (req, res, next) => {
  try {
    const o = req.body;
    const { rows } = await pool.query(
      `INSERT INTO orders
         (vendor_id,product_name,quantity,total_amount,customer_name,
          customer_phone,order_date,status,order_type,is_bulk)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10) RETURNING *`,
      [req.vendor.id, o.productName, o.quantity||1, o.totalAmount,
       o.customerName||'Walk-in Customer', o.customerPhone||null,
       o.date||new Date().toISOString().slice(0,10),
       o.status||'Completed', o.type||'Offline', !!o.isBulk]
    );
    res.status(201).json(mapOrder(rows[0]));
  } catch (err) { next(err); }
};

const updateOrderStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const allowed = ['Pending','Live','Completed'];
    if (!allowed.includes(status)) return res.status(400).json({ error: 'Invalid status' });
    const { rows } = await pool.query(
      `UPDATE orders SET status=$1,updated_at=NOW()
       WHERE id=$2 AND vendor_id=$3 RETURNING *`,
      [status, req.params.id, req.vendor.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Order not found' });
    res.json(mapOrder(rows[0]));
  } catch (err) { next(err); }
};

module.exports = { getOrders, createOrder, updateOrderStatus };
