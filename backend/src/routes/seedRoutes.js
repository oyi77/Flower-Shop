const express = require('express');
const router = express.Router();
const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');

// Seed data endpoint (for development/testing)
// Route is mounted at /api/seed, so this handles POST /api/seed
router.post('/', async (req, res) => {
    // Simple protection - check for a secret key
    const seedKey = req.headers['x-seed-key'] || req.body.key;
    const expectedKey = process.env.SEED_KEY || process.env.MIGRATION_KEY || 'change-this-in-production';
    
    if (seedKey !== expectedKey) {
        return res.status(401).json({
            status: 'error',
            message: 'Unauthorized. Seed key required.'
        });
    }

    let connection;
    try {
        console.log('Starting database seeding...');
        
        // Create connection
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('✅ Connected to MySQL');

        // Seed categories
        const categories = [
            { name: 'Birthday', description: 'Bunga untuk ulang tahun' },
            { name: 'Mother\'s Day', description: 'Bunga untuk hari ibu' },
            { name: 'Just Because', description: 'Bunga untuk hadiah spontan' },
            { name: 'Anniversary', description: 'Bunga untuk hari jadi' },
            { name: 'Graduation', description: 'Bunga untuk wisuda' }
        ];

        const categoryIds = {};
        for (const cat of categories) {
            const [result] = await connection.execute(
                'INSERT INTO categories (name, description) VALUES (?, ?) ON DUPLICATE KEY UPDATE name = name',
                [cat.name, cat.description]
            );
            const [rows] = await connection.execute('SELECT id FROM categories WHERE name = ?', [cat.name]);
            categoryIds[cat.name] = rows[0].id;
            console.log(`✅ Category: ${cat.name} (ID: ${categoryIds[cat.name]})`);
        }

        // Seed products
        const products = [
            {
                nama: 'Rose Harmony',
                deskripsi: 'Buket mawar merah yang indah dengan sentuhan hijau, sempurna untuk mengungkapkan cinta dan kasih sayang.',
                harga: 250000,
                stok: 15,
                gambar: 'https://i.pinimg.com/1200x/68/a1/48/68a14894f37c6659176c61a20a57bb0d.jpg',
                category_id: categoryIds['Mother\'s Day'],
                featured: true
            },
            {
                nama: 'Lily Blossom',
                deskripsi: 'Buket lily putih yang elegan, melambangkan kemurnian dan kebahagiaan.',
                harga: 275000,
                stok: 20,
                gambar: 'https://i.pinimg.com/736x/99/e2/ab/99e2ab5199035c32e4a4b1f564e76d0c.jpg',
                category_id: categoryIds['Mother\'s Day'],
                featured: true
            },
            {
                nama: 'Tulip Delight',
                deskripsi: 'Buket tulip warna-warni yang cerah, membawa kebahagiaan dan semangat baru.',
                harga: 300000,
                stok: 12,
                gambar: 'https://i.pinimg.com/736x/bd/6a/ec/bd6aec14520f3b5763ac221063db719e.jpg',
                category_id: categoryIds['Graduation'],
                featured: true
            },
            {
                nama: 'Sunflower Joy',
                deskripsi: 'Buket bunga matahari yang ceria, sempurna untuk merayakan momen bahagia.',
                harga: 225000,
                stok: 18,
                gambar: 'https://i.pinimg.com/564x/8a/5c/8a/8a5c8a3c4e5f6d7e8f9a0b1c2d3e4f5a.jpg',
                category_id: categoryIds['Birthday'],
                featured: true
            },
            {
                nama: 'Orchid Elegance',
                deskripsi: 'Buket anggrek yang anggun dan eksotis, melambangkan keindahan dan keanggunan.',
                harga: 350000,
                stok: 10,
                gambar: 'https://i.pinimg.com/564x/7b/8c/9d/7b8c9d5e6f7a8b9c0d1e2f3a4b5c6d7e.jpg',
                category_id: categoryIds['Anniversary'],
                featured: true
            },
            {
                nama: 'Carnation Bouquet',
                deskripsi: 'Buket anyelir yang indah dengan berbagai warna, cocok untuk berbagai acara.',
                harga: 200000,
                stok: 25,
                gambar: 'https://i.pinimg.com/564x/6a/7b/8c/6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d.jpg',
                category_id: categoryIds['Just Because'],
                featured: false
            },
            {
                nama: 'Peony Dream',
                deskripsi: 'Buket peony yang mewah dan romantis, sempurna untuk momen spesial.',
                harga: 400000,
                stok: 8,
                gambar: 'https://i.pinimg.com/564x/5b/6c/7d/5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e.jpg',
                category_id: categoryIds['Anniversary'],
                featured: true
            },
            {
                nama: 'Mixed Garden',
                deskripsi: 'Buket bunga campuran yang indah dengan berbagai jenis bunga segar.',
                harga: 280000,
                stok: 15,
                gambar: 'https://i.pinimg.com/564x/4c/5d/6e/4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f.jpg',
                category_id: categoryIds['Just Because'],
                featured: false
            },
            {
                nama: 'Red Rose Classic',
                deskripsi: 'Buket mawar merah klasik yang romantis, melambangkan cinta sejati.',
                harga: 320000,
                stok: 20,
                gambar: 'https://i.pinimg.com/564x/3d/4e/5f/3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a.jpg',
                category_id: categoryIds['Anniversary'],
                featured: true
            },
            {
                nama: 'Spring Bloom',
                deskripsi: 'Buket bunga musim semi yang segar dan cerah, membawa suasana ceria.',
                harga: 240000,
                stok: 22,
                gambar: 'https://i.pinimg.com/564x/2e/3f/4a/2e3f4a5b6c7d8e9f0a1b2c3d4e5f6a7b.jpg',
                category_id: categoryIds['Birthday'],
                featured: false
            },
            // More Birthday products
            {
                nama: 'Birthday Surprise',
                deskripsi: 'Buket bunga warna-warni yang ceria, sempurna untuk merayakan ulang tahun.',
                harga: 260000,
                stok: 16,
                gambar: 'https://i.pinimg.com/1200x/93/ab/8c/93ab8c4747d23016d3b6cbc1194c0a63.jpg',
                category_id: categoryIds['Birthday'],
                featured: true
            },
            {
                nama: 'Party Flowers',
                deskripsi: 'Buket bunga segar untuk pesta ulang tahun yang meriah.',
                harga: 220000,
                stok: 20,
                gambar: 'https://i.pinimg.com/736x/1e/df/fb/1edffbba617cbfe9c3576aead8e823ee.jpg',
                category_id: categoryIds['Birthday'],
                featured: false
            },
            // More Mother's Day products
            {
                nama: 'Mother\'s Love',
                deskripsi: 'Buket bunga lembut yang penuh kasih sayang untuk ibu tercinta.',
                harga: 290000,
                stok: 14,
                gambar: 'https://i.pinimg.com/1200x/9e/71/1e/9e711e33e43ad8a805459c941bd8ff01.jpg',
                category_id: categoryIds['Mother\'s Day'],
                featured: true
            },
            {
                nama: 'Gratitude Bouquet',
                deskripsi: 'Buket bunga untuk mengungkapkan rasa terima kasih kepada ibu.',
                harga: 270000,
                stok: 18,
                gambar: 'https://i.pinimg.com/736x/99/e2/ab/99e2ab5199035c32e4a4b1f564e76d0c.jpg',
                category_id: categoryIds['Mother\'s Day'],
                featured: false
            },
            // More Graduation products
            {
                nama: 'Achievement Bloom',
                deskripsi: 'Buket bunga untuk merayakan pencapaian dan kesuksesan.',
                harga: 310000,
                stok: 12,
                gambar: 'https://i.pinimg.com/736x/bd/6a/ec/bd6aec14520f3b5763ac221063db719e.jpg',
                category_id: categoryIds['Graduation'],
                featured: true
            },
            {
                nama: 'Success Flowers',
                deskripsi: 'Buket bunga elegan untuk merayakan kelulusan.',
                harga: 280000,
                stok: 15,
                gambar: 'https://i.pinimg.com/564x/8a/5c/8a/8a5c8a3c4e5f6d7e8f9a0b1c2d3e4f5a.jpg',
                category_id: categoryIds['Graduation'],
                featured: false
            },
            // More Anniversary products
            {
                nama: 'Eternal Love',
                deskripsi: 'Buket mawar merah yang romantis untuk merayakan cinta abadi.',
                harga: 380000,
                stok: 10,
                gambar: 'https://i.pinimg.com/564x/3d/4e/5f/3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a.jpg',
                category_id: categoryIds['Anniversary'],
                featured: true
            },
            {
                nama: 'Romantic Roses',
                deskripsi: 'Buket mawar merah dan putih yang elegan untuk hari jadi.',
                harga: 360000,
                stok: 12,
                gambar: 'https://i.pinimg.com/564x/5b/6c/7d/5b6c7d8e9f0a1b2c3d4e5f6a7b8c9d0e.jpg',
                category_id: categoryIds['Anniversary'],
                featured: false
            },
            // More Just Because products
            {
                nama: 'Spontaneous Joy',
                deskripsi: 'Buket bunga segar untuk hadiah spontan yang penuh kejutan.',
                harga: 230000,
                stok: 20,
                gambar: 'https://i.pinimg.com/564x/6a/7b/8c/6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d.jpg',
                category_id: categoryIds['Just Because'],
                featured: true
            },
            {
                nama: 'Surprise Bouquet',
                deskripsi: 'Buket bunga cantik untuk membuat seseorang tersenyum.',
                harga: 210000,
                stok: 22,
                gambar: 'https://i.pinimg.com/564x/4c/5d/6e/4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f.jpg',
                category_id: categoryIds['Just Because'],
                featured: false
            }
        ];

        let inserted = 0;
        let skipped = 0;

        for (const product of products) {
            try {
                const [result] = await connection.execute(
                    `INSERT INTO products (name, description, price, stock, image_url, category_id, featured) 
                     VALUES (?, ?, ?, ?, ?, ?, ?)`,
                    [
                        product.nama,
                        product.deskripsi,
                        product.harga,
                        product.stok,
                        product.gambar,
                        product.category_id,
                        product.featured ? 1 : 0
                    ]
                );
                inserted++;
                console.log(`✅ Product inserted: ${product.nama} (ID: ${result.insertId})`);
            } catch (error) {
                if (error.code === 'ER_DUP_ENTRY') {
                    skipped++;
                    console.log(`⚠️  Product already exists: ${product.nama}`);
                } else {
                    console.error(`❌ Error inserting ${product.nama}:`, error.message);
                    console.error('Error details:', error);
                }
            }
        }

        // Seed users (if not exists)
        const adminPassword = 'admin123';
        const customerPassword = 'customer123';
        
        const adminHash = await bcrypt.hash(adminPassword, 10);
        const customerHash = await bcrypt.hash(customerPassword, 10);
        
        try {
            // Check if admin user exists
            const [adminCheck] = await connection.execute('SELECT id FROM users WHERE email = ?', ['admin@fairygarden.com']);
            if (adminCheck.length === 0) {
                await connection.execute(
                    'INSERT INTO users (first_name, last_name, email, password, phone_number, role) VALUES (?, ?, ?, ?, ?, ?)',
                    ['Admin', 'Fairy Garden', 'admin@fairygarden.com', adminHash, '081234567890', 'admin']
                );
                console.log('✅ Admin user created: admin@fairygarden.com / admin123');
            } else {
                console.log('⚠️  Admin user already exists');
            }
        } catch (error) {
            console.error('❌ Error creating admin user:', error.message);
        }
        
        try {
            // Check if customer user exists
            const [customerCheck] = await connection.execute('SELECT id FROM users WHERE email = ?', ['customer@example.com']);
            if (customerCheck.length === 0) {
                await connection.execute(
                    'INSERT INTO users (first_name, last_name, email, password, phone_number, role) VALUES (?, ?, ?, ?, ?, ?)',
                    ['John', 'Doe', 'customer@example.com', customerHash, '081234567891', 'customer']
                );
                console.log('✅ Customer user created: customer@example.com / customer123');
            } else {
                console.log('⚠️  Customer user already exists');
            }
        } catch (error) {
            console.error('❌ Error creating customer user:', error.message);
        }

        // Get summary
        const [productCount] = await connection.execute('SELECT COUNT(*) as count FROM products');
        const [categoryCount] = await connection.execute('SELECT COUNT(*) as count FROM categories');
        const [featuredCount] = await connection.execute('SELECT COUNT(*) as count FROM products WHERE featured = true');
        const [userCount] = await connection.execute('SELECT COUNT(*) as count FROM users');

        await connection.end();

        res.json({
            status: 'success',
            message: 'Database seeded successfully',
            summary: {
                categories: {
                    total: categoryCount[0].count,
                    inserted: categories.length
                },
                products: {
                    total: productCount[0].count,
                    inserted: inserted,
                    skipped: skipped,
                    featured: featuredCount[0].count
                },
                users: {
                    total: userCount[0].count
                }
            }
        });

    } catch (error) {
        console.error('Seeding error:', error);
        if (connection) await connection.end();
        
        res.status(500).json({
            status: 'error',
            message: 'Seeding failed',
            error: error.message
        });
    }
});

module.exports = router;

