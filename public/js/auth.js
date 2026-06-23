document.addEventListener('DOMContentLoaded', () => {
    const tabLogin = document.getElementById('tab-login');
    const tabRegister = document.getElementById('tab-register');
    const loginForm = document.getElementById('login-form');
    const registerForm = document.getElementById('register-form');
    
    // Tab switching
    tabLogin.addEventListener('click', () => {
        tabLogin.classList.add('active');
        tabRegister.classList.remove('active');
        loginForm.classList.add('active');
        registerForm.classList.remove('active');
    });

    tabRegister.addEventListener('click', () => {
        tabRegister.classList.add('active');
        tabLogin.classList.remove('active');
        registerForm.classList.add('active');
        loginForm.classList.remove('active');
    });

    // Login Handling
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('login-username').value;
        const password = document.getElementById('login-password').value;
        const errorEl = document.getElementById('login-error');
        
        try {
            const res = await fetch('/api/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            
            if (res.ok) {
                window.location.href = '/dashboard';
            } else {
                errorEl.textContent = data.error || 'Login failed';
            }
        } catch (error) {
            errorEl.textContent = 'Network error. Try again later.';
        }
    });

    // Registration Handling
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('reg-username').value;
        const password = document.getElementById('reg-password').value;
        const errorEl = document.getElementById('reg-error');
        const successEl = document.getElementById('reg-success');
        
        errorEl.textContent = '';
        successEl.textContent = '';
        
        try {
            const res = await fetch('/api/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, password })
            });
            const data = await res.json();
            
            if (res.ok) {
                successEl.textContent = 'Registration successful! You can now login.';
                registerForm.reset();
                setTimeout(() => {
                    tabLogin.click();
                    successEl.textContent = '';
                }, 2000);
            } else {
                errorEl.textContent = data.error || 'Registration failed';
            }
        } catch (error) {
            errorEl.textContent = 'Network error. Try again later.';
        }
    });

    // Forgot Password Handling
    const forgotForm = document.getElementById('forgot-form');
    const forgotLink = document.getElementById('forgot-password-link');
    const backToLoginLink = document.getElementById('back-to-login-link');
    
    forgotLink.addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.classList.remove('active');
        registerForm.classList.remove('active');
        forgotForm.classList.add('active');
        document.querySelector('.tabs').style.display = 'none'; // hide tabs
    });

    backToLoginLink.addEventListener('click', (e) => {
        e.preventDefault();
        forgotForm.classList.remove('active');
        tabLogin.click();
        document.querySelector('.tabs').style.display = 'flex'; // show tabs
    });

    forgotForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = document.getElementById('forgot-username').value;
        const newPassword = document.getElementById('forgot-new-password').value;
        const errorEl = document.getElementById('forgot-error');
        const successEl = document.getElementById('forgot-success');
        
        errorEl.textContent = '';
        successEl.textContent = '';
        
        try {
            const res = await fetch('/api/reset-password', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ username, newPassword })
            });
            const data = await res.json();
            
            if (res.ok) {
                successEl.textContent = 'Password reset successfully! You can now login.';
                forgotForm.reset();
                setTimeout(() => {
                    backToLoginLink.click();
                    successEl.textContent = '';
                }, 2000);
            } else {
                errorEl.textContent = data.error || 'Reset failed';
            }
        } catch (error) {
            errorEl.textContent = 'Network error. Try again later.';
        }
    });
});
