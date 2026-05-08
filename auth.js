/**
 * Auth Module - Login, Registration, Logout
 * Uses DB module (MySQL or localStorage fallback)
 */

// Session check on load
document.addEventListener('DOMContentLoaded', () => {
    const currentUser = JSON.parse(sessionStorage.getItem('sikkoCurrentUser'));
    if (currentUser) {
        proceedToLogin(currentUser);
    }
});

function toggleAuthMode(mode) {
    if (mode === 'register') {
        document.getElementById('login-form-container').style.display = 'none';
        document.getElementById('register-form-container').style.display = 'block';
    } else {
        document.getElementById('register-form-container').style.display = 'none';
        document.getElementById('login-form-container').style.display = 'block';
    }
}

async function handleLogin(e) {
    if (e) e.preventDefault();
    const name = document.getElementById('login-name').value.trim();
    const pass = document.getElementById('password').value.trim(); // Match HTML ID
    const role = document.getElementById('login-role').value;

    if (!name || !pass) {
        alert("Please enter both Name and Password.");
        return;
    }

    const user = await DB.findUser(name, pass);

    if (user) {
        // Optional: verify role if backend supports it, otherwise just use selected
        user.role = role;
        sessionStorage.setItem('sikkoCurrentUser', JSON.stringify(user));
        proceedToLogin(user);
    } else {
        alert("Invalid Name or Password.\n\nTip: Use Admin / 123 for testing.");
    }
}

async function handleRegister(e) {
    if (e) e.preventDefault();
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
}

function proceedToLogin(user) {
    document.getElementById('auth-screen').style.display = 'none';
    document.getElementById('main-app').style.display = 'block';
    
    const roleText = user.role ? ` (${user.role.charAt(0).toUpperCase() + user.role.slice(1)})` : '';
    document.getElementById('dashboard-user-name').innerHTML = `${user.name} <span style="font-size: 0.8rem; opacity: 0.7; font-weight: 400;">${roleText}</span>`;
    
    switchView('dashboard');
}

function handleLogout() {
    sessionStorage.removeItem('sikkoCurrentUser');
    document.getElementById('main-app').style.display = 'none';
    document.getElementById('auth-screen').style.display = 'flex';
    document.querySelectorAll('.auth-form input').forEach(input => input.value = '');
    switchView('dashboard');
}
