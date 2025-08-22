const app = document.getElementById('app');
const API_URL = 'http://127.0.0.1:5001/api'; // The backend is running on port 5001

const state = {
    isLoggedIn: false,
    username: null,
    currentView: 'login' // 'login', 'register', 'dashboard'
};

// --- API Functions ---
const api = {
    async request(endpoint, method = 'GET', body = null) {
        const options = {
            method,
            headers: {
                'Content-Type': 'application/json'
            },
        };
        if (body) {
            options.body = JSON.stringify(body);
        }

        // This is a simplified way to handle credentials.
        // In a real app, you would use more secure methods.
        options.credentials = 'include';

        const response = await fetch(`${API_URL}${endpoint}`, options);
        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'API request failed');
        }
        return response.json();
    },

    register(username, password) {
        return this.request('/register', 'POST', { username, password });
    },

    login(username, password) {
        return this.request('/login', 'POST', { username, password });
    },

    logout() {
        return this.request('/logout', 'POST');
    },

    getStatus() {
        return this.request('/status');
    }
};

// --- Render Functions ---
function render() {
    app.innerHTML = '';
    switch (state.currentView) {
        case 'login':
            app.appendChild(createLoginView());
            break;
        case 'register':
            app.appendChild(createRegisterView());
            break;
        case 'dashboard':
            app.appendChild(createDashboardView());
            break;
    }
}

function createLoginView() {
    const container = document.createElement('div');
    container.className = 'auth-container';
    container.innerHTML = `
        <h1>Login</h1>
        <input type="text" id="username" placeholder="Username" required>
        <input type="password" id="password" placeholder="Password" required>
        <button id="login-btn">Login</button>
        <div class="nav-links">
            <button id="show-register-btn">Don't have an account? Register</button>
        </div>
    `;

    container.querySelector('#login-btn').addEventListener('click', handleLogin);
    container.querySelector('#show-register-btn').addEventListener('click', () => {
        state.currentView = 'register';
        render();
    });

    return container;
}

function createRegisterView() {
    const container = document.createElement('div');
    container.className = 'auth-container';
    container.innerHTML = `
        <h1>Register</h1>
        <input type="text" id="username" placeholder="Username" required>
        <input type="password" id="password" placeholder="Password" required>
        <button id="register-btn">Register</button>
        <div class="nav-links">
            <button id="show-login-btn">Already have an account? Login</button>
        </div>
    `;

    container.querySelector('#register-btn').addEventListener('click', handleRegister);
    container.querySelector('#show-login-btn').addEventListener('click', () => {
        state.currentView = 'login';
        render();
    });

    return container;
}

function createDashboardView() {
    const container = document.createElement('div');
    container.className = 'dashboard-container';
    container.innerHTML = `
        <h2>Welcome, ${state.username}!</h2>
        <button id="logout-btn">Logout</button>
        <div class="timer-container">
            <h3>Focus Timer</h3>
            <div id="timer-display">00:00</div>
            <button id="start-stop-btn">Start</button>
        </div>
        <div class="notes-container">
            <h3>Weekly Notes</h3>
            <textarea id="weekly-notes" placeholder="What did you put out live this week?"></textarea>
            <button id="save-note-btn">Save Note</button>
        </div>
        <div class="value-container">
            <h3>Value Generated ($)</h3>
            <input type="number" id="value-generated" placeholder="Enter amount">
            <button id="save-value-btn">Save Value</button>
        </div>
    `;

    container.querySelector('#logout-btn').addEventListener('click', handleLogout);

    // Placeholder for timer and other dashboard logic
    return container;
}


// --- Event Handlers ---
async function handleLogin() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    try {
        await api.login(username, password);
        state.isLoggedIn = true;
        state.username = username;
        state.currentView = 'dashboard';
        render();
    } catch (error) {
        alert(`Login failed: ${error.message}`);
    }
}

async function handleRegister() {
    const username = document.getElementById('username').value;
    const password = document.getElementById('password').value;
    try {
        await api.register(username, password);
        console.log('Registration successful! Please log in.');
        state.currentView = 'login';
        render();
    } catch (error) {
        console.error(`Registration failed: ${error.message}`);
    }
}

async function handleLogout() {
    try {
        await api.logout();
        state.isLoggedIn = false;
        state.username = null;
        state.currentView = 'login';
        render();
    } catch (error) {
        alert(`Logout failed: ${error.message}`);
    }
}


// --- Initialization ---
async function init() {
    try {
        const status = await api.getStatus();
        if (status.is_logged_in) {
            state.isLoggedIn = true;
            state.username = status.username;
            state.currentView = 'dashboard';
        }
    } catch (error) {
        // Not logged in, do nothing
    }
    render();
}

init();
