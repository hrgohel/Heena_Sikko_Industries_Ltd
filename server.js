/**
 * Sikko Billing System - Backend Server
 * Connects to MySQL and provides REST API
 */

const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');
const path = require('path');

const app = express();
const PORT = 3000;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname))); // Serve HTML/CSS/JS files

// MySQL Connection Pool
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: '',  // XAMPP default = no password
    database: 'sikko_billing',
    waitForConnections: true,
    connectionLimit: 10
});

// Test DB connection on startup
async function testConnection() {
    try {
        const conn = await pool.getConnection();
        console.log('✅ MySQL Connected Successfully!');
        conn.release();
    } catch (err) {
        console.error('❌ MySQL Connection Failed:', err.message);
        console.log('\n📌 Make sure:');
        console.log('   1. XAMPP is running (Apache + MySQL both started)');
        console.log('   2. You created the "sikko_billing" database in phpMyAdmin');
        console.log('   3. Run the SQL from mysql_setup_guide.md\n');
    }
}

// ==================== USER APIs ====================

// Login
app.post('/api/login', async (req, res) => {
    try {
        const { name, password } = req.body;
        const [rows] = await pool.query('SELECT id, name, empId, email, role FROM users WHERE name = ? AND password = ?', [name, password]);
        if (rows.length > 0) {
            res.json({ success: true, user: rows[0] });
        } else {
            res.json({ success: false, message: 'Invalid Name or Password' });
        }
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Register
app.post('/api/register', async (req, res) => {
    try {
        const { name, empId, email, password, role } = req.body;
        // Check if user exists
        const [existing] = await pool.query('SELECT id FROM users WHERE name = ?', [name]);
        if (existing.length > 0) {
            return res.json({ success: false, message: 'User already exists' });
        }
        const [result] = await pool.query('INSERT INTO users (name, empId, email, password, role) VALUES (?, ?, ?, ?, ?)', [name, empId, email, password, role || 'employee']);
        res.json({ success: true, user: { id: result.insertId, name, empId, email, role: role || 'employee' } });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Get all users
app.get('/api/users', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT id, name, empId, email, role, created_at FROM users');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// ==================== CUSTOMER APIs ====================

// Get all customers
app.get('/api/customers', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM customers ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add customer
app.post('/api/customers', async (req, res) => {
    try {
        const { name, phone, email, gst, city } = req.body;
        const [result] = await pool.query('INSERT INTO customers (name, phone, email, gst, city) VALUES (?, ?, ?, ?, ?)', [name, phone, email, gst, city]);
        res.json({ success: true, id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Update customer
app.put('/api/customers/:id', async (req, res) => {
    try {
        const { name, phone, email, gst, city } = req.body;
        await pool.query('UPDATE customers SET name=?, phone=?, email=?, gst=?, city=? WHERE id=?', [name, phone, email, gst, city, req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Delete customer
app.delete('/api/customers/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM customers WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ==================== PRODUCT APIs ====================

// Get all products
app.get('/api/products', async (req, res) => {
    try {
        const [rows] = await pool.query('SELECT * FROM products ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add product
app.post('/api/products', async (req, res) => {
    try {
        const { name, hsn, price, unit, category, stock } = req.body;
        const [result] = await pool.query('INSERT INTO products (name, hsn, price, unit, category, stock) VALUES (?, ?, ?, ?, ?, ?)', [name, hsn, price, unit, category, stock]);
        res.json({ success: true, id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Delete product
app.delete('/api/products/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM products WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ==================== INVOICE APIs ====================

// Get all invoices (with optional creator filter)
app.get('/api/invoices', async (req, res) => {
    try {
        const { createdBy } = req.query;
        let query = 'SELECT * FROM invoices';
        let params = [];
        if (createdBy) {
            query += ' WHERE createdBy = ?';
            params.push(createdBy);
        }
        query += ' ORDER BY created_at DESC';
        const [rows] = await pool.query(query, params);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Add invoice
app.post('/api/invoices', async (req, res) => {
    try {
        const { invoiceNo, date, clientName, amount, status, createdBy } = req.body;
        const [result] = await pool.query('INSERT INTO invoices (invoiceNo, date, clientName, amount, status, createdBy) VALUES (?, ?, ?, ?, ?, ?)', [invoiceNo, date, clientName, amount, status || 'Pending', createdBy || 'System']);
        res.json({ success: true, id: result.insertId });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Update invoice status
app.put('/api/invoices/:invoiceNo/status', async (req, res) => {
    try {
        const { status } = req.body;
        await pool.query('UPDATE invoices SET status = ? WHERE invoiceNo = ?', [status, req.params.invoiceNo]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// Delete invoice
app.delete('/api/invoices/:id', async (req, res) => {
    try {
        await pool.query('DELETE FROM invoices WHERE id = ?', [req.params.id]);
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ success: false, message: err.message });
    }
});

// ==================== DASHBOARD STATS ====================

app.get('/api/dashboard/stats', async (req, res) => {
    try {
        const [customers] = await pool.query('SELECT COUNT(*) as count FROM customers');
        const [products] = await pool.query('SELECT COUNT(*) as count FROM products');
        const [invoices] = await pool.query('SELECT COUNT(*) as count FROM invoices');
        const [revenue] = await pool.query('SELECT COALESCE(SUM(amount), 0) as total FROM invoices WHERE status = "Paid"');

        res.json({
            customers: customers[0].count,
            products: products[0].count,
            invoices: invoices[0].count,
            revenue: revenue[0].total
        });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Serve index.html for root
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'index.html'));
});

// Start server
app.listen(PORT, async () => {
    console.log(`\n🚀 Sikko Billing Server running on http://localhost:${PORT}`);
    console.log(`📂 Open http://localhost:${PORT} in your browser\n`);
    await testConnection();
});
