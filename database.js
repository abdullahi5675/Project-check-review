// backend/config/database.js
import pkg from 'pg';
const { Pool } = pkg;
import dotenv from 'dotenv';

dotenv.config();

const pool = new Pool({
    connectionString: process.env.DATABASE_URL,
    ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : false,
    max: 20,
    idleTimeoutMillis: 0,
    connectionTimeoutMillis: 10000,
    maxUses: 7500,
});



// Enhanced error handling with retry mechanism
pool.on('connect', () => {
    console.log('✅ Connected to PostgreSQL database');
});

pool.on('error', (err) => {
    console.error('❌ Database connection error:', err.message);
    console.error('🔧 Attempting to reconnect...');
    
    // Implement retry logic for production
    if (process.env.NODE_ENV === 'production') {
        setTimeout(() => {
            pool.connect().catch(e => console.error('Retry failed:', e.message));
        }, 5000);
    }
});

pool.on('remove', () => {
    console.log('🔌 Database connection closed');
});

// Enhanced connection test with schema validation
async function testConnection() {
    let client;
    try {
        client = await pool.connect();
        console.log('🎯 Database connection test: SUCCESS');
        
        // Test basic query
        const versionResult = await client.query('SELECT version()');
        console.log('📊 PostgreSQL Version:', versionResult.rows[0].version.split(',')[0]);
        
        // Test if required tables exist
        const tablesCheck = await client.query(`
            SELECT table_name 
            FROM information_schema.tables 
            WHERE table_schema = 'public' 
            AND table_name IN ('users', 'customers', 'service_requests', 'departments')
        `);
        
        console.log(`📋 Found ${tablesCheck.rows.length} core tables`);
        
        // Check if admin user exists
        const adminCheck = await client.query('SELECT username, role FROM users WHERE username = $1', ['admin']);
        if (adminCheck.rows.length > 0) {
            console.log(`👤 Admin user: ${adminCheck.rows[0].username} (${adminCheck.rows[0].role})`);
        } else {
            console.warn('⚠️  Admin user not found');
        }
        
    } catch (error) {
        console.error('🎯 Database connection test: FAILED', error.message);
        throw error;
    } finally {
        if (client) client.release();
    }
}

// Initialize database connection
testConnection().catch(console.error);

// Enhanced query function with error handling
export const query = async (text, params) => {
    const start = Date.now();
    try {
        const result = await pool.query(text, params);
        const duration = Date.now() - start;
        console.log(`📝 Executed query: ${text} - ${duration}ms`);
        return result;
    } catch (error) {
        console.error('❌ Query error:', error.message);
        console.error('🔧 Query:', text);
        throw error;
    }
};

// Transaction support
export const transaction = async (callback) => {
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        const result = await callback(client);
        await client.query('COMMIT');
        return result;
    } catch (error) {
        await client.query('ROLLBACK');
        throw error;
    } finally {
        client.release();
    }
};

export default pool;