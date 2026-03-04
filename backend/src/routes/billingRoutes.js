const router = require('express').Router();
const { protect } = require('../middleware/authMiddleware');
const { getInvoices, getInvoiceById, createInvoice, deleteInvoice,
        getSettlements, createSettlement, createTicket } = require('../controllers/billingController');
router.get('/invoices',        protect, getInvoices);
router.get('/invoices/:id',    protect, getInvoiceById);
router.post('/invoices',       protect, createInvoice);
router.delete('/invoices/:id', protect, deleteInvoice);
router.get('/settlements',     protect, getSettlements);
router.post('/settlements',    protect, createSettlement);
router.post('/tickets',        protect, createTicket);
module.exports = router;
