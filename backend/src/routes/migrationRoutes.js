const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');

// Embedded schema SQL (removed CREATE DATABASE and USE statements)
const SCHEMA_SQL = `
-- Users table
CREATE TABLE IF NOT EXISTS users (
    id INT PRIMARY KEY AUTO_INCREMENT,
    first_name VARCHAR(50) NOT NULL,
    last_name VARCHAR(50) NOT NULL,
    email VARCHAR(100) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    phone VARCHAR(20),
    role ENUM('admin', 'customer') DEFAULT 'customer',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Categories table
CREATE TABLE IF NOT EXISTS categories (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL UNIQUE,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Products table
CREATE TABLE IF NOT EXISTS products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    name VARCHAR(100) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL DEFAULT 0,
    image_url VARCHAR(255),
    category_id INT,
    featured BOOLEAN DEFAULT FALSE,
    FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);

-- Cart items table
CREATE TABLE IF NOT EXISTS cart_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL DEFAULT 1,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Orders table
CREATE TABLE IF NOT EXISTS orders (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    order_number VARCHAR(20) UNIQUE NOT NULL,
    status ENUM('diproses', 'dikirim', 'selesai') DEFAULT 'diproses',
    delivery_method ENUM('delivery', 'pickup') NOT NULL,
    delivery_date DATE NOT NULL,
    delivery_time TIME NOT NULL,
    recipient_name VARCHAR(100) NOT NULL,
    recipient_phone VARCHAR(20) NOT NULL,
    sender_name VARCHAR(100) NOT NULL,
    sender_phone VARCHAR(20) NOT NULL,
    delivery_address TEXT,
    province VARCHAR(50),
    postal_code VARCHAR(10),
    card_message TEXT,
    card_from VARCHAR(100),
    card_to VARCHAR(100),
    subtotal DECIMAL(10, 2) NOT NULL,
    delivery_fee DECIMAL(10, 2) DEFAULT 0,
    handling_fee DECIMAL(10, 2) DEFAULT 0,
    total_amount DECIMAL(10, 2) NOT NULL,
    payment_method ENUM('qris') DEFAULT 'qris',
    payment_status ENUM('pending', 'paid', 'failed') DEFAULT 'pending',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);

-- Order items table
CREATE TABLE IF NOT EXISTS order_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL,
    product_id INT NOT NULL,
    quantity INT NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Payments table
CREATE TABLE IF NOT EXISTS payments (
    id INT PRIMARY KEY AUTO_INCREMENT,
    order_id INT NOT NULL UNIQUE,
    amount DECIMAL(10, 2) NOT NULL,
    payment_method VARCHAR(50) NOT NULL,
    transaction_id VARCHAR(100),
    status ENUM('pending', 'completed', 'failed') DEFAULT 'pending',
    payment_url VARCHAR(255),
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE
);

-- User addresses table
CREATE TABLE IF NOT EXISTS user_addresses (
    id INT PRIMARY KEY AUTO_INCREMENT,
    user_id INT NOT NULL,
    address_line TEXT NOT NULL,
    city VARCHAR(100) NOT NULL,
    postal_code VARCHAR(10) NOT NULL,
    is_default BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
);

-- Product images table
CREATE TABLE IF NOT EXISTS product_images (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    image_url VARCHAR(255) NOT NULL,
    is_primary BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
);

-- Related products table
CREATE TABLE IF NOT EXISTS related_products (
    id INT PRIMARY KEY AUTO_INCREMENT,
    product_id INT NOT NULL,
    related_product_id INT NOT NULL,
    FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
    FOREIGN KEY (related_product_id) REFERENCES products(id) ON DELETE CASCADE,
    UNIQUE KEY unique_relation (product_id, related_product_id)
);
`;

// Migration endpoint (should be protected in production)
// Route is mounted at /api/migrate, so this handles POST /api/migrate
router.post('/', async (req, res) => {
    // Simple protection - check for a secret key
    const migrationKey = req.headers['x-migration-key'] || req.body.key;
    const expectedKey = process.env.MIGRATION_KEY || 'change-this-in-production';
    
    if (migrationKey !== expectedKey) {
        return res.status(401).json({
            status: 'error',
            message: 'Unauthorized. Migration key required.'
        });
    }

    let connection;
    try {
        console.log('Starting database migration...');
        
        // Create connection
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('✅ Connected to MySQL');

        // Clean SQL: remove comments and empty lines
        let cleanedSQL = SCHEMA_SQL
            .split('\n')
            .map(line => line.trim())
            .filter(line => line.length > 0 && !line.startsWith('--'))
            .join(' ');
        
        // Split by semicolon and filter
        let statements = cleanedSQL
            .split(';')
            .map(s => s.trim())
            .filter(s => {
                const trimmed = s.trim();
                return trimmed.length > 0 && 
                       !trimmed.toLowerCase().includes('create database') &&
                       !trimmed.toLowerCase().includes('use ');
            });

        console.log(`Found ${statements.length} statements to execute`);
        if (statements.length > 0) {
            console.log('First statement:', statements[0].substring(0, 80));
        }

        const results = [];
        let successCount = 0;
        let skipCount = 0;
        let errorCount = 0;

        console.log(`Executing ${statements.length} SQL statements...`);

        // Execute each statement
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            if (statement.length === 0) continue;
            
            try {
                await connection.execute(statement);
                successCount++;
                const firstLine = statement.split('\n').find(line => line.trim() && !line.trim().startsWith('--')) || statement.substring(0, 50);
                results.push({
                    statement: i + 1,
                    status: 'success',
                    message: firstLine.trim().substring(0, 60)
                });
            } catch (error) {
                // Ignore "table already exists" errors
                if (error.code === 'ER_TABLE_EXISTS_ERROR' || error.message.includes('already exists')) {
                    skipCount++;
                    results.push({
                        statement: i + 1,
                        status: 'skipped',
                        message: 'Table already exists'
                    });
                } else {
                    errorCount++;
                    results.push({
                        statement: i + 1,
                        status: 'error',
                        message: error.message.substring(0, 100)
                    });
                    console.error(`Error executing statement ${i + 1}:`, error.message);
                }
            }
        }

        // Verify tables
        const [tables] = await connection.execute('SHOW TABLES');
        const tableNames = tables.map(table => Object.values(table)[0]);

        await connection.end();

        res.json({
            status: 'success',
            message: 'Migration completed',
            summary: {
                total: statements.length,
                success: successCount,
                skipped: skipCount,
                errors: errorCount
            },
            tables: tableNames,
            results: results.slice(0, 20) // Limit results
        });

    } catch (error) {
        console.error('Migration error:', error);
        if (connection) await connection.end();
        
        res.status(500).json({
            status: 'error',
            message: 'Migration failed',
            error: error.message,
            stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
        });
    }
});

module.exports = router;
