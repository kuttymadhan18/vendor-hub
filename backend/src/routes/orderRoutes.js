const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { getOrders, createOrder, updateOrderStatus } = require('../controllers/orderController');
router.get('/',             protect, getOrders);
router.post('/',            protect, createOrder);
router.patch('/:id/status', protect, updateOrderStatus);
module.exports = router;
