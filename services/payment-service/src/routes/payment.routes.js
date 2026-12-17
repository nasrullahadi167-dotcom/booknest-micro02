const express = require('express');
const authenticateJWT = require('../middleware/auth.middleware');
const paymentController = require('../controllers/payment.controller');

const router = express.Router();

// All Payment Service business endpoints are protected by JWT HS256
router.use(authenticateJWT);

// Exactly 5 business REST endpoints for Payment Service
// Note: /order/:orderId MUST be registered before /:id
router.post('/', paymentController.createPayment);
router.get('/', paymentController.getAllPayments);
router.get('/order/:orderId', paymentController.getPaymentsByOrderId);
router.get('/:id', paymentController.getPaymentById);
router.put('/:id/status', paymentController.updatePaymentStatus);

module.exports = router;
