/**
 * Auth Module - Login, Registration, Logout
 * Uses DB module (MySQL or localStorage fallback)
 */

// Session check on load
document.addEventListener('DOMContentLoaded', () => {
    try {
        console.log("🔐 Auth System Initializing...");
        const sessionData = sessionStorage.getItem('sikkoCurrentUser');
        if (sessionData) {
            const currentUser = JSON.parse(sessionData);
            if (currentUser && currentUser.name) {
                console.log("✅ Session found for:", currentUser.name);
                proceedToLogin(currentUser);
            }
        }
    } catch (e) {
        console.error("❌ Session check error:", e);
    }
});

function toggleAuthMode(mode) {
    const loginContainer = document.getElementById('login-form-container');
    const registerContainer = document.getElementById('register-form-container');
    
    if (mode === 'register') {
        if (loginContainer) loginContainer.style.display = 'none';
        if (registerContainer) registerContainer.style.display = 'block';
    } else {
        if (registerContainer) registerContainer.style.display = 'none';
        if (loginContainer) loginContainer.style.display = 'block';
    }
}

async function handleLogin(e) {
    if (e) e.preventDefault();
    console.log("🚀 Login attempt started...");

    try {
        const nameEl = document.getElementById('login-name');
        const passEl = document.getElementById('password');
        const roleEl = document.getElementById('login-role');

        if (!nameEl || !passEl) {
            console.error("❌ Critical: Login fields not found in DOM");
            alert("System Error: Login fields missing. Please refresh the page.");
            return;
        }

        const name = nameEl.value.trim();
        const pass = passEl.value.trim();
        const role = roleEl ? roleEl.value : 'admin';

        if (!name || !pass) {
            alert("Please enter both Name and Password.");
            return;
        }

        console.log(`🔍 Checking credentials for user: ${name}`);
        const user = await DB.findUser(name, pass);

        if (user) {
            console.log("✅ Login successful!");
            user.role = role;
            sessionStorage.setItem('sikkoCurrentUser', JSON.stringify(user));
            proceedToLogin(user);
        } else {
            console.warn("❌ Invalid credentials");
            alert("Invalid Name or Password.\n\nTip: Use Admin / 123 for testing.");
        }
    } catch (error) {
        console.error("🔥 HandleLogin Exception:", error);
        alert("An error occurred during login. Check console for details.");
    }
}

async function handleRegister(e) {
    if (e) e.preventDefault();
    
    try {
        const name = document.getElementById('reg-name').value.trim();
        const empId = document.getElementById('reg-emp-id').value.trim();
        const email = document.getElementById('reg-email').value.trim();
        const role = document.getElementById('reg-role').value;
        const pass = document.getElementById('reg-password').value.trim();

        if (!name || !pass) {
            alert('Please fill all required fields.');
            return;
        }

        const newUser = { name, empId, email, role, password: pass };
        const result = await DB.saveUser(newUser);

        if (result && result.success === false) {
            alert(result.message || 'Registration failed.');
            return;
        }

        alert('Registration successful! Logging you in...');
        sessionStorage.setItem('sikkoCurrentUser', JSON.stringify(newUser));
        proceedToLogin(newUser);
    } catch (error) {
        console.error("🔥 HandleRegister Exception:", error);
        alert("An error occurred during registration.");
    }
}

function proceedToLogin(user) {
    console.log("➡️ Proceeding to dashboard...");
    
    const authScreen = document.getElementById('auth-screen');
    const mainApp = document.getElementById('main-app');
    const userNameEl = document.getElementById('dashboard-user-name');

    if (authScreen) authScreen.style.display = 'none';
    if (mainApp) mainApp.style.display = 'block';
    
    if (userNameEl) {
        let displayRole = user.role;
        let displayName = user.name;

        if (user.role === 'salesman') {
            displayRole = 'Sales';
            displayName = 'Jinesh';
        } else if (user.role === 'account') {
            displayRole = 'Account';
            displayName = 'Bhavesh';
        } else if (user.role === 'admin') {
            displayRole = 'Admin';
            displayName = 'Heena';
        }
        
        const roleText = displayRole ? ` (${displayRole})` : '';
        userNameEl.innerHTML = `${displayName} <span style="font-size: 0.8rem; opacity: 0.7; font-weight: 400;">${roleText}</span>`;
    }
    
    // Role Based Visibility & Interaction Filtering
    const roleElements = document.querySelectorAll('[data-role]');
    roleElements.forEach(function(item) {
        const allowedRoles = item.getAttribute('data-role');
        const isAdminOnly = item.getAttribute('data-admin-only') === 'true';
        
        // Visibility Logic
        if (allowedRoles && allowedRoles !== 'all') {
            const rolesArray = allowedRoles.split(',');
            if (!rolesArray.includes(user.role)) {
                item.style.display = 'none';
                return;
            }
        }
        item.style.display = '';

        // Interaction Logic (Disable for non-admins if flagged)
        if (isAdminOnly && user.role !== 'admin') {
            item.style.opacity = '0.6';
            item.style.cursor = 'not-allowed';
            item.style.pointerEvents = 'none'; // Prevents all clicks
            if (item.classList.contains('menu-item')) {
                item.style.filter = 'grayscale(1)';
            }
        } else {
            item.style.opacity = '';
            item.style.cursor = '';
            item.style.pointerEvents = '';
            item.style.filter = '';
        }
    });

    // Ensure switchView is available
    if (typeof switchView === 'function') {
        switchView('dashboard');
    } else {
        console.warn("⚠️ switchView function not found yet");
    }
}

function handleLogout() {
    sessionStorage.removeItem('sikkoCurrentUser');
    const mainApp = document.getElementById('main-app');
    const authScreen = document.getElementById('auth-screen');

    if (mainApp) mainApp.style.display = 'none';
    if (authScreen) authScreen.style.display = 'flex';
    
    document.querySelectorAll('.auth-form input').forEach(input => input.value = '');
    
    if (typeof switchView === 'function') {
        switchView('dashboard');
    }
}
