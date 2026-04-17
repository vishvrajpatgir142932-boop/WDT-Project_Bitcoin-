// auth.js - Handles Authentication, LocalStorage, Sessions, Validation

// User Class (JS Classes & Objects)
class User {
    constructor(username, email, password) {
        this.username = username;
        this.email = email;
        this.password = password; // In a real app, never store plain text!
        this.kycVerified = false; // Add KYC status
        this.walletAddress = 'VSHV' + Math.random().toString(36).substr(2, 9).toUpperCase(); // Auto-generate wallet address
        this.portfolio = {
            balance: 10000, // Starting fake balance
            assets: [] // Array of bought cryptos
        };
    }
}

// Check session on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeDefaultUser();
    updateNavigation();
});

function initializeDefaultUser() {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Auto-create a test user if it doesn't exist
    if (!users.find(u => u.email === "test@example.com")) {
        const testUser = {
            username: "TestUser",
            email: "test@example.com",
            password: "password123",
            kycVerified: true,
            walletAddress: "VSHVTEST12345",
            portfolio: { 
                balance: 10000, 
                assets: [
                    { id: "bitcoin", name: "Bitcoin", symbol: "btc", amount: 0.5, buyPrice: 60000 }
                ] 
            }
        };
        users.push(testUser);
        localStorage.setItem('users', JSON.stringify(users));
    }
}

function updateNavigation() {
    const navLinks = document.getElementById('nav-links');
    if (!navLinks) return; // Skip if no nav container

    const currentUser = JSON.parse(localStorage.getItem('sessionUser'));

    if (currentUser) {
        // Logged in Navigation
        const kycBadge = currentUser.kycVerified ? 
            `<span class="text-green-400 text-xs font-bold border border-green-400 px-1 rounded">KYC ✓</span>` : 
            `<a href="kyc.html" class="text-yellow-400 text-xs font-bold border border-yellow-400 px-1 rounded hover:bg-yellow-400 hover:text-gray-900 transition">KYC Pending</a>`;
            
        const balanceBadge = `<span class="bg-gray-700 text-green-400 text-sm font-bold px-2 py-1 rounded ml-2" title="Available Balance">$${currentUser.portfolio.balance.toLocaleString(undefined, {minimumFractionDigits: 2, maximumFractionDigits: 2})}</span>`;

        navLinks.innerHTML = `
            <span class="text-gray-300 hidden md:flex items-center">Welcome, <strong class="text-white ml-1 mr-2">${currentUser.username}</strong> ${kycBadge} ${balanceBadge}</span>
            <a href="market.html" class="hover:text-blue-400 transition">Market</a>
            <a href="buy.html" class="hover:text-blue-400 transition">Trade</a>
            <a href="portfolio.html" class="hover:text-blue-400 transition">Portfolio</a>
            <a href="wallet.html" class="hover:text-blue-400 transition">Wallet</a>
            <button onclick="logout()" class="bg-red-500 hover:bg-red-600 px-4 py-2 rounded text-white transition">Logout</button>
        `;
    } else {
        // Logged out Navigation
        navLinks.innerHTML = `
            <a href="market.html" class="hover:text-blue-400 transition">Market</a>
            <a href="login.html" class="hover:text-blue-400 transition">Login</a>
            <a href="register.html" class="bg-blue-600 hover:bg-blue-500 px-4 py-2 rounded text-white transition">Register</a>
        `;
    }
}

// Validation function for forms (JS validation)
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
}

// Registration logic
function handleRegister(event) {
    event.preventDefault();
    
    const username = document.getElementById('username').value.trim();
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const confirm = document.getElementById('confirmPassword').value;
    const errorBox = document.getElementById('error-msg');

    if (!username || !email || !password) {
        errorBox.textContent = "All fields are required.";
        return;
    }

    if (!validateEmail(email)) {
        errorBox.textContent = "Invalid email format.";
        return;
    }

    if (password !== confirm) {
        errorBox.textContent = "Passwords do not match.";
        return;
    }

    // Get existing users
    let users = JSON.parse(localStorage.getItem('users')) || [];
    
    // Check if email exists
    if (users.find(u => u.email === email)) {
        errorBox.textContent = "Email already registered.";
        return;
    }

    // Create and save new user
    const newUser = new User(username, email, password);
    users.push(newUser);
    localStorage.setItem('users', JSON.stringify(users));

    alert("Registration successful! Please login.");
    window.location.href = 'login.html';
}

// Login logic
function handleLogin(event) {
    event.preventDefault();
    
    const email = document.getElementById('email').value.trim();
    const password = document.getElementById('password').value;
    const errorBox = document.getElementById('error-msg');

    let users = JSON.parse(localStorage.getItem('users')) || [];
    const user = users.find(u => u.email === email && u.password === password);

    if (user) {
        // Set Session
        localStorage.setItem('sessionUser', JSON.stringify(user));
        window.location.href = 'portfolio.html'; // Redirect to protected page
    } else {
        errorBox.textContent = "Invalid email or password.";
    }
}

// Logout logic
function logout() {
    localStorage.removeItem('sessionUser');
    window.location.href = 'index.html';
}

// Route Guard (Protect Pages)
function requireAuth() {
    const currentUser = localStorage.getItem('sessionUser');
    if (!currentUser) {
        alert("Please login to access this page.");
        window.location.href = 'login.html';
    }
}

// Sync session data with global users array (for updating balances/portfolio)
function syncUserData(updatedUser) {
    let users = JSON.parse(localStorage.getItem('users')) || [];
    const index = users.findIndex(u => u.email === updatedUser.email);
    if (index !== -1) {
        users[index] = updatedUser;
        localStorage.setItem('users', JSON.stringify(users));
        localStorage.setItem('sessionUser', JSON.stringify(updatedUser)); // update session too
    }
}
