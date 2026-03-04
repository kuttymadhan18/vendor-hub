const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { getProducts, createProduct, updateProduct,
        toggleActive, boostProduct } = require('../controllers/productController');
router.get('/',             protect, getProducts);
router.post('/',            protect, createProduct);
router.put('/:id',          protect, updateProduct);
router.patch('/:id/toggle', protect, toggleActive);
router.patch('/:id/boost',  protect, boostProduct);
module.exports = router;
