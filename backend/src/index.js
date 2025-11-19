require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const swaggerUi = require('swagger-ui-express');
const swaggerSpec = require('./config/swagger.js');
const { setupSecurity } = require('./middleware/security.js');
const { errorHandler, notFound } = require('./middleware/errorHandler.js');
const logger = require('./config/logger.js');

// Route modules
const productRoutes = require('./routes/productRoutes.js');
const authRoutes = require('./routes/authRoutes.js');
const adminRoutes = require('./routes/adminRoutes.js');
const cartRoutes = require('./routes/cartRoutes.js');
const orderRoutes = require('./routes/orderRoutes.js');
const paymentRoutes = require('./routes/paymentRoutes.js');
const categoryRoutes = require('./routes/categoryRoutes.js');
const profileRoutes = require('./routes/profileRoutes.js');
const migrationRoutes = require('./routes/migrationRoutes.js');
const seedRoutes = require('./routes/seedRoutes.js');

const { authenticateToken, requireCustomer } = require('./middleware/auth');
const OrderController = require('./controllers/orderController');
const setupRequestLogger = require('./middleware/logger');

const app = express();

// ---- CORS configuration -------------------------------------------------
const allowedOrigins = [
  "http://localhost:5500",
  "http://127.0.0.1:5500",
  "https://fairygarden.vercel.app"
];

// Add Railway frontend URL if set
if (process.env.FRONTEND_URL) {
  allowedOrigins.push(process.env.FRONTEND_URL);
}

// Add Railway public domain pattern for frontend
if (process.env.RAILWAY_PUBLIC_DOMAIN) {
  allowedOrigins.push(`https://${process.env.RAILWAY_PUBLIC_DOMAIN}`);
}

app.use(cors({
  origin: function (origin, callback) {
    // Allow requests with no origin (mobile apps, curl, etc.)
    if (!origin) return callback(null, true);
    
    if (allowedOrigins.indexOf(origin) !== -1 || 
        origin.includes('.up.railway.app') || 
        origin.includes('localhost')) {
      callback(null, true);
    } else {
      callback(new Error('Not allowed by CORS'));
    }
  },
  methods: "GET,POST,PUT,DELETE,PATCH,OPTIONS",
  allowedHeaders: "Content-Type, Authorization",
  credentials: true
}));

// ---- Security + parsing -----------------------------------------------
app.use(helmet());
app.use(express.json({ limit: '10kb' }));
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// Request logging (morgan -> logs/access.log and console in dev)
setupRequestLogger(app);

// Additional security features
setupSecurity(app);

// ---- API docs ---------------------------------------------------------
app.use('/api/docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// ---- Public routes ----------------------------------------------------
app.use('/api/auth', authRoutes);
app.use('/api/payments', paymentRoutes); // payment webhooks may be public
app.use('/api/categories', categoryRoutes);
app.use('/api/products', productRoutes); // Products visible to all (customer can view)

// ---- Protected routes -------------------------------------------------
app.use('/api/admin', authenticateToken, adminRoutes);
app.use('/api/cart', authenticateToken, cartRoutes);
app.use('/api/orders', authenticateToken, orderRoutes);
app.use('/api/profile', authenticateToken, profileRoutes);

/**
 * @swagger
 * /api/checkout:
 *   post:
 *     summary: Create order from cart (backwards-compatible endpoint)
 *     tags: [Orders]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               shipping_address:
 *                 type: string
 *               notes:
 *                 type: string
 *     responses:
 *       201:
 *         description: Order created successfully
 *       400:
 *         description: Empty cart or insufficient stock
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Customer access required
 */
// Backwards-compatible checkout endpoint
app.post('/api/checkout', authenticateToken, requireCustomer, OrderController.createOrder);

// Basic route for testing
app.get('/', (req, res) => res.json({ message: 'Welcome to Fairy Garden API' }));

// Migration and seed routes (before error handlers)
app.use('/api/migrate', migrationRoutes);
app.use('/api/seed', seedRoutes);

// ---- Error handlers --------------------------------------------------
app.use(notFound);
app.use(errorHandler);

// ---- Process-level error logging -------------------------------------
process.on('unhandledRejection', (err) => {
  logger.error('UNHANDLED REJECTION! 💥 Shutting down...');
  logger.error({ name: err.name, message: err.message, stack: err.stack || err });
  console.error('Unhandled Rejection:', err.stack || err);
  process.exit(1);
});

process.on('uncaughtException', (err) => {
  logger.error('UNCAUGHT EXCEPTION! 💥 Shutting down...');
  logger.error({ name: err.name, message: err.message, stack: err.stack || err });
  console.error('Uncaught Exception:', err.stack || err);
  process.exit(1);
});

// ---- Start server ----------------------------------------------------
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));