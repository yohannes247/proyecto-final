document.addEventListener('DOMContentLoaded', () => {
  const form = document.querySelector('.auth-form');
  if (!form) return;

  const password = document.getElementById('auth-password');
  if (password) {
    password.value = 'NovaSys123';
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    const user = document.getElementById('auth-usuario')?.value.trim();
    const pass = password?.value;
    const sede = document.getElementById('auth-sede')?.value;

    if (!user || !pass) {
      alert('Ingresa tu usuario y contraseña.');
      return;
    }

    if (user.toLowerCase() !== 'admin@novasys.co' || pass !== 'NovaSys123') {
      alert('Credenciales incorrectas. Usa admin@novasys.co / NovaSys123.');
      return;
    }

    sessionStorage.setItem('trebolUser', JSON.stringify({ email: user, sede }));
    window.location.href = 'terminal-pos.html';
  });

  const submit = form.querySelector('.btn-auth-submit');
  submit?.addEventListener('click', () => form.requestSubmit());

  const recovery = document.querySelector('.auth-link');
  recovery?.addEventListener('click', event => {
    event.preventDefault();
    alert('La recuperación de contraseña será enviada al correo registrado.');
  });
});
