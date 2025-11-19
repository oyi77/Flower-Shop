const express = require('express');
const router = express.Router();
const PaymentController = require('../controllers/paymentController');
const { authenticateToken, requireCustomer } = require('../middleware/auth');
const { initiatePaymentValidator, getPaymentStatusValidator, simulateNotificationValidator } = require('../validators/paymentValidator');

/**
 * @swagger
 * components:
 *   schemas:
 *     Payment:
 *       type: object
 *       properties:
 *         orderId:
 *           type: integer
 *           description: ID of the order being paid
 *         amount:
 *           type: number
 *           description: Payment amount
 *         status:
 *           type: string
 *           enum: [pending, success, failed, expired]
 *           description: Payment status
 *         paymentToken:
 *           type: string
 *           description: Payment token from Midtrans
 *         redirectUrl:
 *           type: string
 *           description: URL to payment gateway
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * /api/payments/orders/{orderId}/pay:
 *   post:
 *     summary: Initiate payment for an order
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Order ID to pay for
 *     responses:
 *       200:
 *         description: Payment initiated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Payment'
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Customer access required
 *       404:
 *         description: Order not found
 *       400:
 *         description: Order already paid or invalid status
 */
router.post('/orders/:orderId/pay', authenticateToken, requireCustomer, initiatePaymentValidator, PaymentController.initiatePayment);

/**
 * @swagger
 * /api/payments/orders/{orderId}/payment-status:
 *   get:
 *     summary: Get payment status for an order
 *     tags: [Payments]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: orderId
 *         required: true
 *         schema:
 *           type: integer
 *         description: Order ID to check payment status
 *     responses:
 *       200:
 *         description: Payment status retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: success
 *                 data:
 *                   $ref: '#/components/schemas/Payment'
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Order or payment not found
 */
router.get('/orders/:orderId/payment-status', authenticateToken, getPaymentStatusValidator, PaymentController.getPaymentStatus);

/**
 * @swagger
 * /api/payments/payment-notification:
 *   post:
 *     summary: Handle payment notification from Midtrans (Webhook)
 *     tags: [Payments]
 *     description: This endpoint is called by Midtrans to update payment status. This is a webhook endpoint and does not require authentication.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               transaction_status:
 *                 type: string
 *                 enum: [settlement, pending, cancel, expire, deny]
 *                 description: Transaction status from Midtrans
 *               order_id:
 *                 type: string
 *                 description: Order ID
 *               transaction_id:
 *                 type: string
 *                 description: Transaction ID from Midtrans
 *               payment_type:
 *                 type: string
 *                 description: Payment method used
 *     responses:
 *       200:
 *         description: Payment notification processed successfully
 *       400:
 *         description: Invalid notification data
 */
router.post('/payment-notification', PaymentController.handleNotification);

/**
 * @swagger
 * /api/payments/simulate-notification:
 *   post:
 *     summary: Simulate payment notification (Testing only)
 *     tags: [Payments]
 *     description: Simulate a payment notification from Midtrans for testing purposes
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - orderId
 *               - transaction_status
 *             properties:
 *               orderId:
 *                 type: integer
 *                 description: Order ID to simulate payment for
 *               transaction_status:
 *                 type: string
 *                 enum: [settlement, pending, cancel, expire, deny]
 *                 description: Transaction status to simulate
 *     responses:
 *       200:
 *         description: Payment notification simulated successfully
 *       400:
 *         description: Invalid input data
 */
// Test-only: simulate payment notification from gateway
router.post('/simulate-notification', simulateNotificationValidator, PaymentController.simulateNotification);

module.exports = router;