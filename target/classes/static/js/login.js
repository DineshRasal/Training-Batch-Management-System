document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;

    try {
        const res = await fetch('/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email, password })
        });

        if (!res.ok) throw new Error('Invalid credentials');

        const data = await res.json();
        localStorage.setItem('token', data.token);
        localStorage.setItem('role', data.role);

        window.location.href = data.role === 'ADMIN' ? '/admin.html' : '/trainer.html';
    } catch (err) {
        document.getElementById('errorMsg').textContent = err.message;
    }
});
