const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool({
    user: process.env.DB_USER || 'postgres',
    host: process.env.DB_HOST || 'localhost',
    database: 'postgres', // Connect to default postgres database first
    password: process.env.DB_PASSWORD || 'password',
    port: process.env.DB_PORT || 5432,
});

async function initializeDatabase() {
    try {
        console.log('Initializing Customer Management System database...');

        // Create database if it doesn't exist
        const dbCheck = await pool.query("SELECT 1 FROM pg_database WHERE datname = 'cms_db'");
        if (dbCheck.rows.length === 0) {
            await pool.query('CREATE DATABASE cms_db');
            console.log('Database cms_db created successfully');
        } else {
            console.log('Database cms_db already exists');
        }

        // Connect to cms_db
        await pool.end();
        
        const cmsPool = new Pool({
            user: process.env.DB_USER || 'postgres',
            host: process.env.DB_HOST || 'localhost',
            database: 'cms_db',
            password: process.env.DB_PASSWORD || 'password',
            port: process.env.DB_PORT || 5432,
        });

        // Create tables
        await cmsPool.query(`
            CREATE TABLE IF NOT EXISTS users (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                name VARCHAR(100),
                email VARCHAR(255) UNIQUE NOT NULL,
                password_hash VARCHAR(255) NOT NULL,
                role VARCHAR(50) NOT NULL DEFAULT 'customer',
                department VARCHAR(50),
                company_name VARCHAR(255),
                contact_person VARCHAR(100),
                phone VARCHAR(50),
                address TEXT,
                tax_id VARCHAR(100),
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await cmsPool.query(`
            CREATE TABLE IF NOT EXISTS service_requests (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                customer_id UUID REFERENCES users(id) ON DELETE CASCADE,
                tracking_code VARCHAR(50) UNIQUE NOT NULL,
                service_type VARCHAR(100) NOT NULL,
                department VARCHAR(50) NOT NULL,
                description TEXT NOT NULL,
                priority VARCHAR(20) DEFAULT 'medium',
                status VARCHAR(50) DEFAULT 'pending',
                assigned_to UUID REFERENCES users(id),
                due_date TIMESTAMP,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await cmsPool.query(`
            CREATE TABLE IF NOT EXISTS workflow_steps (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                request_id UUID REFERENCES service_requests(id) ON DELETE CASCADE,
                step_name VARCHAR(255) NOT NULL,
                step_description TEXT,
                sequence INTEGER NOT NULL,
                status VARCHAR(50) DEFAULT 'not-started',
                assigned_to UUID REFERENCES users(id),
                due_date TIMESTAMP,
                completed_at TIMESTAMP,
                notes TEXT,
                requires_approval BOOLEAN DEFAULT false,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await cmsPool.query(`
            CREATE TABLE IF NOT EXISTS request_comments (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                request_id UUID REFERENCES service_requests(id) ON DELETE CASCADE,
                user_id UUID REFERENCES users(id) ON DELETE CASCADE,
                comment_type VARCHAR(50) DEFAULT 'internal',
                comment_text TEXT NOT NULL,
                is_internal BOOLEAN DEFAULT true,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        await cmsPool.query(`
            CREATE TABLE IF NOT EXISTS sessions (
                id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
                user_id UUID REFERENCES users(id) ON DELETE CASCADE,
                token VARCHAR(500) NOT NULL,
                expires_at TIMESTAMP NOT NULL,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            )
        `);

        console.log('All tables created successfully!');
        console.log('');
        console.log('📊 Database Schema Overview:');
        console.log('   👥 users - User accounts and profiles');
        console.log('   📋 service_requests - Customer service requests');
        console.log('   🔄 workflow_steps - Request workflow steps');
        console.log('   💬 request_comments - Request comments and updates');
        console.log('   🔐 sessions - User authentication sessions');
        console.log('');
        console.log('✅ Database initialization completed!');
        console.log('🚀 You can now start the server with: npm start');

        await cmsPool.end();

    } catch (error) {
        console.error('Error initializing database:', error);
        process.exit(1);
    }
}

initializeDatabase();