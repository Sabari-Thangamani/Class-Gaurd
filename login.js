document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('login-form');
    const authStatus = document.getElementById('auth-status');
    const authBtn = document.querySelector('.auth-btn');

    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;

        // Visual feedback
        authBtn.disabled = true;
        authBtn.innerHTML = 'Authenticating...';
        authStatus.className = 'auth-status';
        authStatus.innerText = '';

        // Simulate API call
        setTimeout(() => {
            // For demo purposes, we accept any admin/faculty login
            // Or simple check: email ends with @college.edu
            if (email.includes('@') && password.length >= 4) {
                authStatus.className = 'auth-status success';
                authStatus.innerText = 'Access Granted. Redirecting to Dashboard...';
                
                // Save session (simulation)
                localStorage.setItem('scms_authenticated', 'true');
                localStorage.setItem('scms_user', email.split('@')[0]);

                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } else {
                authStatus.className = 'auth-status error';
                authStatus.innerText = 'Invalid credentials or restricted domain.';
                authBtn.disabled = false;
                authBtn.innerHTML = 'Sign In';
            }
        }, 1500);
    });
});
