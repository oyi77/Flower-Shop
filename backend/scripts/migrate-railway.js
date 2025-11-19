require('dotenv').config();
const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');

async function migrateDatabase() {
    let connection;
    try {
        console.log('Connecting to MySQL...');
        console.log('Host:', process.env.DB_HOST);
        console.log('Database:', process.env.DB_NAME);
        
        // Create connection
        connection = await mysql.createConnection({
            host: process.env.DB_HOST,
            port: process.env.DB_PORT || 3306,
            user: process.env.DB_USER,
            password: process.env.DB_PASSWORD,
            database: process.env.DB_NAME
        });

        console.log('✅ Connected to MySQL successfully');

        // Read schema file
        const schemaPath = path.join(__dirname, '../src/config/schema.sql');
        
        if (!fs.existsSync(schemaPath)) {
            console.error('❌ Schema file not found:', schemaPath);
            process.exit(1);
        }

        const schema = fs.readFileSync(schemaPath, 'utf8');

        // Remove CREATE DATABASE and USE statements (database already exists)
        let cleanedSchema = schema
            .replace(/CREATE DATABASE.*?;/gi, '')
            .replace(/USE.*?;/gi, '');

        // Split schema into individual statements
        const statements = cleanedSchema
            .split(';')
            .map(statement => statement.trim())
            .filter(statement => statement.length > 0 && !statement.startsWith('--'));

        console.log(`\nExecuting ${statements.length} SQL statements...\n`);

        // Execute each statement
        for (let i = 0; i < statements.length; i++) {
            const statement = statements[i];
            if (statement.length === 0) continue;
            
            try {
                await connection.execute(statement);
                const firstLine = statement.split('\n')[0].substring(0, 60);
                console.log(`✅ [${i + 1}/${statements.length}] ${firstLine}...`);
            } catch (error) {
                // Ignore "table already exists" errors
                if (error.code === 'ER_TABLE_EXISTS_ERROR' || error.message.includes('already exists')) {
                    console.log(`⚠️  [${i + 1}/${statements.length}] Table already exists, skipping...`);
                } else {
                    console.error(`❌ [${i + 1}/${statements.length}] Error:`, error.message);
                    // Continue with other statements
                }
            }
        }

        console.log('\n✅ Database migration completed successfully!');

        // Verify tables were created
        const [tables] = await connection.execute('SHOW TABLES');
        console.log(`\n📊 Tables in database: ${tables.length}`);
        tables.forEach(table => {
            console.log(`   - ${Object.values(table)[0]}`);
        });

    } catch (error) {
        console.error('❌ Error migrating database:', error.message);
        console.error('Details:', error);
        process.exit(1);
    } finally {
        if (connection) {
            await connection.end();
            console.log('\nConnection closed.');
        }
    }
}

migrateDatabase();

