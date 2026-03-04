const pool = require('../db/pool');

const getProfile = async (req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM vendors WHERE id=$1', [req.vendor.id]);
    if (!rows.length) return res.status(404).json({ error: 'Vendor not found' });
    res.json(mapVendor(rows[0]));
  } catch (err) { next(err); }
};

const updateProfile = async (req, res, next) => {
  try {
    const { shopName, ownerName, gst, location, area,
            bankAccount, ifsc, bankName, isActive } = req.body;
    const { rows } = await pool.query(
      `UPDATE vendors SET shop_name=$1,owner_name=$2,gst_number=$3,location=$4,area=$5,
         bank_account_no=$6,ifsc_code=$7,bank_name=$8,is_active=$9,updated_at=NOW()
       WHERE id=$10 RETURNING *`,
      [shopName, ownerName, gst, location, area,
       bankAccount, ifsc, bankName, isActive??true, req.vendor.id]
    );
    res.json(mapVendor(rows[0]));
  } catch (err) { next(err); }
};

const mapVendor = (v) => ({
  id: v.id, shopName: v.shop_name, ownerName: v.owner_name,
  email: v.email, phone: v.phone, gst: v.gst_number,
  location: v.location, area: v.area,
  bankAccount: v.bank_account_no, ifsc: v.ifsc_code,
  bankName: v.bank_name, isActive: v.is_active,
});

module.exports = { getProfile, updateProfile };
