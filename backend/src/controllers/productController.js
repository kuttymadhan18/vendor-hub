const pool = require('../db/pool');

const toNum = (v) => (v===''||v===null||v===undefined ? null : Number(v));

const mapProduct = (p) => ({
  id: p.id, vendorId: p.vendor_id,
  brand: p.brand, name: p.name, description: p.description,
  measurements: p.measurements, category: p.category,
  mrp: p.mrp, price: p.selling_price, stock: p.stock_quantity,
  unit: p.unit, images: p.images||[],
  hsn: p.hsn_code, gstPercent: p.gst_percent,
  isBulk: p.is_bulk, bulkDiscount: p.bulk_discount_percent,
  length: p.length_cm, width: p.width_cm, height: p.height_cm, weight: p.weight_kg,
  vehicleType: p.predicted_vehicle_type,
  active: p.is_active, isBoosted: p.is_boosted,
  status: p.status, rejectionReason: p.reject_reason,
  selfDelivery: p.self_delivery, rating: p.rating||5,
  createdAt: p.created_at,
});

const getProducts = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      'SELECT * FROM products WHERE vendor_id=$1 ORDER BY created_at DESC',
      [req.vendor.id]
    );
    res.json(rows.map(mapProduct));
  } catch (err) { next(err); }
};

const createProduct = async (req, res, next) => {
  try {
    const p = req.body;
    const { rows } = await pool.query(
      `INSERT INTO products
         (vendor_id,brand,name,description,measurements,category,
          mrp,selling_price,stock_quantity,unit,images,hsn_code,gst_percent,
          is_bulk,bulk_discount_percent,length_cm,width_cm,height_cm,weight_kg,
          predicted_vehicle_type,self_delivery)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,$14,$15,$16,$17,$18,$19,$20,$21)
       RETURNING *`,
      [req.vendor.id, p.brand||null, p.name, p.description||null,
       p.measurements||null, p.category||null,
       toNum(p.mrp), toNum(p.price), toNum(p.stock)||0,
       p.unit||'pcs', p.images||[],
       p.hsn||null, toNum(p.gstPercent)||18,
       !!p.isBulk, toNum(p.bulkDiscount)||0,
       toNum(p.length), toNum(p.width), toNum(p.height), toNum(p.weight),
       p.vehicleType||null, !!p.selfDelivery]
    );
    res.status(201).json(mapProduct(rows[0]));
  } catch (err) { next(err); }
};

const updateProduct = async (req, res, next) => {
  try {
    const p = req.body;
    const { rows } = await pool.query(
      `UPDATE products SET
         brand=$1,name=$2,description=$3,measurements=$4,category=$5,
         mrp=$6,selling_price=$7,stock_quantity=$8,unit=$9,images=$10,
         hsn_code=$11,gst_percent=$12,is_bulk=$13,bulk_discount_percent=$14,
         length_cm=$15,width_cm=$16,height_cm=$17,weight_kg=$18,
         predicted_vehicle_type=$19,self_delivery=$20,updated_at=NOW()
       WHERE id=$21 AND vendor_id=$22 RETURNING *`,
      [p.brand||null, p.name, p.description||null, p.measurements||null,
       p.category||null, toNum(p.mrp), toNum(p.price), toNum(p.stock)||0,
       p.unit||'pcs', p.images||[],
       p.hsn||null, toNum(p.gstPercent)||18,
       !!p.isBulk, toNum(p.bulkDiscount)||0,
       toNum(p.length), toNum(p.width), toNum(p.height), toNum(p.weight),
       p.vehicleType||null, !!p.selfDelivery,
       req.params.id, req.vendor.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Product not found' });
    res.json(mapProduct(rows[0]));
  } catch (err) { next(err); }
};

const toggleActive = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `UPDATE products SET is_active=NOT is_active,updated_at=NOW()
       WHERE id=$1 AND vendor_id=$2 RETURNING id,is_active`,
      [req.params.id, req.vendor.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Product not found' });
    res.json({ id: rows[0].id, active: rows[0].is_active });
  } catch (err) { next(err); }
};

const boostProduct = async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `UPDATE products SET is_boosted=TRUE,updated_at=NOW()
       WHERE id=$1 AND vendor_id=$2 RETURNING id,is_boosted`,
      [req.params.id, req.vendor.id]
    );
    if (!rows.length) return res.status(404).json({ error: 'Product not found' });
    res.json({ id: rows[0].id, isBoosted: rows[0].is_boosted });
  } catch (err) { next(err); }
};

module.exports = { getProducts, createProduct, updateProduct, toggleActive, boostProduct };
