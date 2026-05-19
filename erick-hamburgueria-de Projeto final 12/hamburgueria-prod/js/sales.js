document.addEventListener("DOMContentLoaded", function () {
  const SALES_STORAGE_KEY = "hamburgueriaSalesHistory";
  const ADMIN_AUTH_TOKEN_KEY = 'hamburgueriaAdminAuth';
  const GOOGLE_SHEETS_WEB_APP_URL = ""; // Defina a URL do Apps Script do Google se quiser usar esta opção

  const tableContainer = document.getElementById("sales-table");
  const exportButton = document.getElementById("export-sales-csv");
  const sendButton = document.getElementById("send-google-sheets");
  const logoutButton = document.getElementById("logout-admin");

  function formatCurrency(value) {
    return `R$ ${value.toFixed(2).replace('.', ',')}`;
  }

  function isAuthenticated() {
    return localStorage.getItem(ADMIN_AUTH_TOKEN_KEY) === 'true';
  }

  function redirectToLogin() {
    window.location.href = 'admin.html';
  }

  function loadSalesHistory() {
    const saved = localStorage.getItem(SALES_STORAGE_KEY);
    if (!saved) {
      return [];
    }

    try {
      return JSON.parse(saved);
    } catch (error) {
      console.error('Erro ao carregar histórico de vendas:', error);
      return [];
    }
  }

  function renderSalesTable(salesHistory) {
    tableContainer.innerHTML = "";

    if (!salesHistory || salesHistory.length === 0) {
      tableContainer.innerHTML = `<p class="cart-empty">Nenhuma venda registrada ainda.</p>`;
      return;
    }

    const table = document.createElement("table");
    table.className = "sales-table";
    table.innerHTML = `
      <thead>
        <tr>
          <th>ID do Pedido</th>
          <th>Data</th>
          <th>Item</th>
          <th>Quantidade</th>
          <th>Preço Unitário</th>
          <th>Total Item</th>
          <th>Total Pedido</th>
        </tr>
      </thead>
      <tbody>
        ${salesHistory
          .map((sale) =>
            sale.itens
              .map(
                (item) => `
                  <tr>
                    <td>${sale.id}</td>
                    <td>${sale.data}</td>
                    <td>${item.nome}</td>
                    <td>${item.quantidade}</td>
                    <td>${formatCurrency(item.preco)}</td>
                    <td>${formatCurrency(item.preco * item.quantidade)}</td>
                    <td>${formatCurrency(sale.total)}</td>
                  </tr>
                `
              )
              .join("")
          )
          .join("")}
      </tbody>
    `;

    tableContainer.appendChild(table);
  }

  function buildSalesCsv(salesHistory) {
    const rows = [
      [
        'ID do Pedido',
        'Data',
        'Item',
        'Quantidade',
        'Preço Unitário',
        'Total Item',
        'Total Pedido',
      ],
    ];

    salesHistory.forEach((sale) => {
      sale.itens.forEach((item) => {
        rows.push([
          sale.id,
          sale.data,
          item.nome,
          item.quantidade,
          formatCurrency(item.preco),
          formatCurrency(item.preco * item.quantidade),
          formatCurrency(sale.total),
        ]);
      });
    });

    return rows
      .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
  }

  function downloadCSV(filename, content) {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  }

  function exportSales() {
    if (salesHistory.length === 0) {
      alert('Não há vendas para exportar.');
      return;
    }

    const csv = buildSalesCsv(salesHistory);
    const date = new Date().toISOString().slice(0, 10);
    downloadCSV(`vendas-hamburgueria-${date}.csv`, csv);
  }

  async function sendSalesToGoogleSheets() {
    if (!GOOGLE_SHEETS_WEB_APP_URL) {
      alert('Defina a URL do Apps Script no arquivo js/sales.js para enviar as vendas ao Google Planilhas.');
      return;
    }

    if (salesHistory.length === 0) {
      alert('Não há vendas para enviar.');
      return;
    }

    try {
      const response = await fetch(GOOGLE_SHEETS_WEB_APP_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ vendas: salesHistory }),
      });

      if (response.ok) {
        alert('✅ Vendas enviadas para Google Planilha com sucesso!');
      } else {
        alert('❌ Falha ao enviar para Google Planilha. Verifique a URL e tente novamente.');
      }
    } catch (error) {
      console.error('Erro ao enviar para Google Planilha:', error);
      alert('❌ Erro ao enviar para Google Planilha. Veja o console para detalhes.');
    }
  }

  if (!isAuthenticated()) {
    redirectToLogin();
    return;
  }

  const salesHistory = loadSalesHistory();
  renderSalesTable(salesHistory);

  if (exportButton) {
    exportButton.addEventListener('click', exportSales);
  }

  if (sendButton) {
    sendButton.addEventListener('click', sendSalesToGoogleSheets);
  }

  if (logoutButton) {
    logoutButton.addEventListener('click', function () {
      localStorage.removeItem(ADMIN_AUTH_TOKEN_KEY);
      redirectToLogin();
    });
  }
});
