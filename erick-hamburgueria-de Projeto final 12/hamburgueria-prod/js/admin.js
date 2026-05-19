document.addEventListener('DOMContentLoaded', function () {
  const ADMIN_AUTH_TOKEN_KEY = 'hamburgueriaAdminAuth';
  const ADMIN_USERNAME = 'admin';
  const ADMIN_PASSWORD = 'hamburgueria123';
  const form = document.getElementById('admin-login-form');
  const userInput = document.getElementById('admin-user');
  const passwordInput = document.getElementById('admin-password');

  function isAuthenticated() {
    return localStorage.getItem(ADMIN_AUTH_TOKEN_KEY) === 'true';
  }

  function redirectToSales() {
    window.location.href = 'vendas.html';
  }

  if (isAuthenticated()) {
    redirectToSales();
    return;
  }

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();

      const user = userInput.value.trim();
      const password = passwordInput.value.trim();

      if (user === ADMIN_USERNAME && password === ADMIN_PASSWORD) {
        localStorage.setItem(ADMIN_AUTH_TOKEN_KEY, 'true');
        redirectToSales();
      } else {
        alert('Usuário ou senha incorretos.');
      }
    });
  }
});
