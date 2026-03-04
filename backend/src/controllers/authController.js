const pool   = require('../db/pool');
const jwt    = require('jsonwebtoken');
const { v4: uuidv4 } = require('uuid');

const signToken = (vendor) =>
  jwt.sign(
    { id: vendor.id, phone: vendor.phone, shopName: vendor.shop_name },
    process.env.JWT_SECRET,
    { expiresIn: '30d' }
  );

// POST /api/auth/send-otp
const sendOTP = async (req, res, next) => {
  try {
    const { phone } = req.body;
    if (!phone) return res.status(400).json({ error: 'Phone required' });
    const otp     = '1234';
    const expires = new Date(Date.now() + 10 * 60 * 1000);
    await pool.query(
      `INSERT INTO vendor_auth (id, phone, password_hash, otp, otp_expires)
       VALUES ($1,$2,$3,$4,$5)
       ON CONFLICT (phone) DO UPDATE SET otp=$4, otp_expires=$5`,
      [uuidv4(), phone, '', otp, expires]
    );
    console.log(`OTP for ${phone}: ${otp}`);
    res.json({ message: 'OTP sent', dev_otp: otp });
  } catch (err) { next(err); }
};

// POST /api/auth/login
const login = async (req, res, next) => {
  try {
    const { phone, otp } = req.body;
    if (!phone || !otp) return res.status(400).json({ error: 'Phone and OTP required' });
    const { rows } = await pool.query(
      `SELECT va.*, v.id as vendor_id FROM vendor_auth va
       LEFT JOIN vendors v ON v.phone = va.phone
       WHERE va.phone = $1`,
      [phone]
    );
    if (!rows.length) return res.status(400).json({ error: 'Phone not registered' });
    const auth = rows[0];
    if (auth.otp !== otp) return res.status(400).json({ error: 'Invalid OTP' });
    if (new Date() > new Date(auth.otp_expires)) return res.status(400).json({ error: 'OTP expired' });
    if (!auth.vendor_id) return res.status(400).json({ error: 'Vendor not found. Please register first.' });
    const { rows: vRows } = await pool.query('SELECT * FROM vendors WHERE id=$1', [auth.vendor_id]);
    const vendor = vRows[0];
    res.json({ token: signToken(vendor), vendor: mapVendor(vendor) });
  } catch (err) { next(err); }
};

// POST /api/auth/register
const register = async (req, res, next) => {
  const client = await pool.connect();
  try {
    const { phone, otp, shopName, ownerName, gstNumber, location, area,
            bankAccount, ifsc, bankName, selfDelivery } = req.body;
    if (!phone || !otp) return res.status(400).json({ error: 'Phone and OTP required' });
    if (!shopName || !ownerName) return res.status(400).json({ error: 'Shop and owner name required' });

    const { rows: authRows } = await pool.query('SELECT * FROM vendor_auth WHERE phone=$1', [phone]);
    if (!authRows.length) return res.status(400).json({ error: 'Send OTP first' });
    const auth = authRows[0];
    if (auth.otp !== otp) return res.status(400).json({ error: 'Invalid OTP' });
    if (new Date() > new Date(auth.otp_expires)) return res.status(400).json({ error: 'OTP expired' });

    await client.query('BEGIN');
    const vendorId = uuidv4();
    const email    = `${phone.replace(/\D/g,'')}@dechta.com`;

    const { rows: vRows } = await client.query(
      `INSERT INTO vendors (id,owner_name,shop_name,email,phone,gst_number,location,area,
         bank_account_no,ifsc_code,bank_name,self_delivery)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`,
      [vendorId, ownerName, shopName, email, phone,
       gstNumber||null, location||null, area||null,
       bankAccount||null, ifsc||null, bankName||null, selfDelivery||false]
    );
    await client.query('UPDATE vendor_auth SET vendor_id=$1 WHERE phone=$2', [vendorId, phone]);
    await client.query('COMMIT');
    const vendor = vRows[0];
    res.status(201).json({ token: signToken(vendor), vendor: mapVendor(vendor) });
  } catch (err) {
    await client.query('ROLLBACK');
    if (err.code === '23505') return res.status(400).json({ error: 'Phone already registered' });
    next(err);
  } finally { client.release(); }
};

const mapVendor = (v) => ({
  id: v.id, shopName: v.shop_name, ownerName: v.owner_name,
  email: v.email, phone: v.phone, gst: v.gst_number,
  location: v.location, area: v.area,
  bankAccount: v.bank_account_no, ifsc: v.ifsc_code,
  bankName: v.bank_name, isActive: v.is_active,
});

module.exports = { sendOTP, login, register };
