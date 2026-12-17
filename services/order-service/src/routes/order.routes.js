const express = require('express');
const authenticateJWT = require('../middleware/auth.middleware');
const orderController = require('../controllers/order.controller');

const router = express.Router();

// All Order Service business endpoints are protected by JWT HS256
router.use(authenticateJWT);

// Exactly 5 business REST endpoints for Order Service
router.post('/', orderController.createOrder);
router.get('/', orderController.getAllOrders);
router.get('/:id', orderController.getOrderById);
router.patch('/:id/status', orderController.updateOrderStatus);
router.delete('/:id', orderController.deleteOrder);

module.exports = router;
