/**
 * Sikko Billing System - Database Module
 * Connects to MySQL via backend API (server.js)
 * Falls back to localStorage if server is not running
 */

const API_URL = 'http://localhost:3000/api';
let isServerOnline = false;

// Check if backend server is running
async function checkServer() {
    try {
        const res = await fetch(API_URL + '/dashboard/stats', { method: 'GET' });
        if (res.ok) {
            isServerOnline = true;
            console.log('✅ Connected to MySQL Database');
        }
    } catch (e) {
        isServerOnline = false;
        console.warn('⚠️ Server offline - Using localStorage fallback');
    }
}

// Run check on page load
checkServer();

const DB = {

    // --- USER MANAGEMENT ---
    findUser: async (name, password) => {
        if (isServerOnline) {
            try {
                const res = await fetch(API_URL + '/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, password })
                });
                const data = await res.json();
                return data.success ? data.user : null;
            } catch (e) { console.error(e); }
        }
        // Fallback to localStorage
        if (name.toLowerCase() === 'admin' && password === '123') {
            return { name: 'Admin', empId: '101', email: 'admin@sikko.com' };
        }
        const users = JSON.parse(localStorage.getItem('sikkoUsers')) || [];
        return users.find(u => u && u.name && u.name.toLowerCase() === name.toLowerCase() && u.password === password);
    },

    saveUser: async (user) => {
        if (isServerOnline) {
            try {
                const res = await fetch(API_URL + '/register', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(user)
                });
                const data = await res.json();
                return data;
            } catch (e) { console.error(e); }
        }
        // Fallback
        const users = JSON.parse(localStorage.getItem('sikkoUsers')) || [];
        users.push(user);
        localStorage.setItem('sikkoUsers', JSON.stringify(users));
        return { success: true };
    },

    getUsers: async () => {
        if (isServerOnline) {
            try {
                const res = await fetch(API_URL + '/users');
                return await res.json();
            } catch (e) { console.error(e); }
        }
        return JSON.parse(localStorage.getItem('sikkoUsers')) || [];
    },

    // --- CUSTOMER MANAGEMENT ---
    getCustomers: async () => {
        if (isServerOnline) {
            try {
                const res = await fetch(API_URL + '/customers');
                return await res.json();
            } catch (e) { console.error(e); }
        }
        return JSON.parse(localStorage.getItem('sikkoCustomers')) || [];
    },

    saveCustomer: async (customer) => {
        if (isServerOnline) {
            try {
                const res = await fetch(API_URL + '/customers', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(customer)
                });
                return await res.json();
            } catch (e) { console.error(e); }
        }
        const customers = JSON.parse(localStorage.getItem('sikkoCustomers')) || [];
        customers.push(customer);
        localStorage.setItem('sikkoCustomers', JSON.stringify(customers));
    },

    deleteCustomer: async (id) => {
        if (isServerOnline) {
            try {
                await fetch(API_URL + '/customers/' + id, { method: 'DELETE' });
                return { success: true };
            } catch (e) { console.error(e); }
        }
    },

    // --- PRODUCT MANAGEMENT ---
    getProducts: async () => {
        if (isServerOnline) {
            try {
                const res = await fetch(API_URL + '/products');
                return await res.json();
            } catch (e) { console.error(e); }
        }
        return JSON.parse(localStorage.getItem('sikkoProducts')) || [];
    },

    saveProduct: async (product) => {
        if (isServerOnline) {
            try {
                const res = await fetch(API_URL + '/products', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(product)
                });
                return await res.json();
            } catch (e) { console.error(e); }
        }
        const products = JSON.parse(localStorage.getItem('sikkoProducts')) || [];
        products.push(product);
        localStorage.setItem('sikkoProducts', JSON.stringify(products));
    },

    // --- INVOICE MANAGEMENT ---
    getInvoices: async () => {
        if (isServerOnline) {
            try {
                const res = await fetch(API_URL + '/invoices');
                return await res.json();
            } catch (e) { console.error(e); }
        }
        return JSON.parse(localStorage.getItem('sikkoInvoices')) || [];
    },

    saveInvoice: async (invoice) => {
        if (isServerOnline) {
            try {
                const res = await fetch(API_URL + '/invoices', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(invoice)
                });
                return await res.json();
            } catch (e) { console.error(e); }
        }
        const invoices = JSON.parse(localStorage.getItem('sikkoInvoices')) || [];
        invoices.push(invoice);
        localStorage.setItem('sikkoInvoices', JSON.stringify(invoices));
    },

    updateInvoiceStatus: async (invoiceNo, newStatus) => {
        if (isServerOnline) {
            try {
                await fetch(API_URL + '/invoices/' + invoiceNo + '/status', {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ status: newStatus })
                });
            } catch (e) { console.error(e); }
        }
    },

    // --- DASHBOARD STATS ---
    getDashboardStats: async () => {
        if (isServerOnline) {
            try {
                const res = await fetch(API_URL + '/dashboard/stats');
                return await res.json();
            } catch (e) { console.error(e); }
        }
        // Fallback
        return {
            customers: (JSON.parse(localStorage.getItem('sikkoCustomers')) || []).length,
            products: (JSON.parse(localStorage.getItem('sikkoProducts')) || []).length,
            invoices: (JSON.parse(localStorage.getItem('sikkoInvoices')) || []).length,
            revenue: 0
        };
    }
};
