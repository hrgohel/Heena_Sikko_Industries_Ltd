/**
 * Sikko Billing System - Database Module
 * Connects to MySQL via backend API (server.js)
 * Falls back to localStorage if server is not running
 */

var API_URL = window.API_URL || 'http://localhost:3000/api';
var isServerOnline = false;

// Check if backend server is running with timeout
async function checkServer() {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 2000); // 2 second timeout

    try {
        const res = await fetch(API_URL + '/dashboard/stats', { 
            method: 'GET',
            signal: controller.signal 
        });
        clearTimeout(timeoutId);
        if (res.ok) {
            isServerOnline = true;
            console.log('✅ Connected to MySQL Database');
        }
    } catch (e) {
        clearTimeout(timeoutId);
        isServerOnline = false;
        console.warn('⚠️ Server offline - Using localStorage fallback');
    }
}

// Run check on page load
checkServer();

window.DB = {

    // --- USER MANAGEMENT ---
    findUser: async (name, password) => {
        console.log(`📡 DB: Searching for user "${name}"...`);
        
        if (isServerOnline) {
            try {
                const res = await fetch(API_URL + '/login', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, password })
                });
                const data = await res.json();
                if (data.success) return data.user;
            } catch (e) { 
                console.error('DB API Error:', e); 
            }
        }
        
        // Fallback to localStorage
        console.log("📂 DB: Using localStorage fallback");
        
        // Hardcoded Admin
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
        let serverUsers = [];
        if (isServerOnline) {
            try {
                const res = await fetch(API_URL + '/users');
                if (res.ok) {
                    serverUsers = await res.json();
                }
            } catch (e) { console.error('Server getUsers error:', e); }
        }
        
        // Merge with local users to ensure static edits aren't lost during testing
        const localUsers = JSON.parse(localStorage.getItem('sikkoUsers')) || [];
        
        // Combine them, preferring local edits if they exist for testing
        const mergedMap = new Map();
        serverUsers.forEach(u => mergedMap.set(u.empId, u));
        localUsers.forEach(u => mergedMap.set(u.empId, u)); // Local overrides server
        
        const mergedUsers = Array.from(mergedMap.values());
        return mergedUsers.length > 0 ? mergedUsers : localUsers;
    },

    updateUser: async (empId, updatedUser) => {
        if (isServerOnline) {
            try {
                const res = await fetch(API_URL + '/users/' + empId, {
                    method: 'PUT',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(updatedUser)
                });
                if (res.ok) {
                    return await res.json();
                }
                console.warn('Server updateUser returned ' + res.status + '. Falling back to localStorage.');
            } catch (e) { console.error('Server updateUser error:', e); }
        }
        // Fallback
        const users = JSON.parse(localStorage.getItem('sikkoUsers')) || [];
        const index = users.findIndex(u => u.empId === empId);
        if (index !== -1) {
            users[index] = { ...users[index], ...updatedUser };
        } else {
            // If the user was from static HTML and not in localStorage yet, add them
            users.push({ empId, ...updatedUser });
        }
        localStorage.setItem('sikkoUsers', JSON.stringify(users));
        return { success: true };
    },

    deleteUser: async (empId) => {
        if (isServerOnline) {
            try {
                await fetch(API_URL + '/users/' + empId, { method: 'DELETE' });
            } catch (e) { console.error('Server deleteUser error:', e); }
        }
        // Fallback
        const users = JSON.parse(localStorage.getItem('sikkoUsers')) || [];
        const newUsers = users.filter(u => u.empId !== empId && u.id !== empId);
        localStorage.setItem('sikkoUsers', JSON.stringify(newUsers));
        return { success: true };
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
        return { success: true };
    },

    deleteCustomer: async (id) => {
        if (isServerOnline) {
            try {
                await fetch(API_URL + '/customers/' + id, { method: 'DELETE' });
                return { success: true };
            } catch (e) { console.error(e); }
        }
        return { success: true }; // Simulating success in fallback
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
        return { success: true };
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
        return { success: true };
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

// Auto-seed or update default users in localStorage on script load
(function() {
    try {
        let users = JSON.parse(localStorage.getItem('sikkoUsers')) || [];
        let updated = false;

        // 1. Update Heena to Admin
        let heena = users.find(u => u.name && u.name.toLowerCase().includes('heena'));
        if (heena) {
            if (heena.role !== 'admin') {
                heena.role = 'admin';
                updated = true;
            }
        } else {
            users.push({ empId: '1234', name: 'Heena', email: 'hrgohel2004@gmail.com', role: 'admin', password: '123' });
            updated = true;
        }

        // 2. Add Jinesh as Salesman
        let jinesh = users.find(u => u.name && u.name.toLowerCase().includes('jinesh'));
        if (jinesh) {
            if (jinesh.role !== 'salesman') {
                jinesh.role = 'salesman';
                updated = true;
            }
        } else {
            users.push({ empId: '5678', name: 'Jinesh', email: 'jinesh@sikko.com', role: 'salesman', password: '123' });
            updated = true;
        }

        // 3. Update Bhavesh's Employee ID
        let bhavesh = users.find(u => u.name && u.name.toLowerCase().includes('bhavesh'));
        if (bhavesh) {
            if (!bhavesh.empId || bhavesh.empId === '---' || bhavesh.empId.trim() === '') {
                bhavesh.empId = '1235';
                updated = true;
            }
        }

        if (updated) {
            localStorage.setItem('sikkoUsers', JSON.stringify(users));
        }
    } catch (e) {
        console.error("Auto-seed users error:", e);
    }
})();
