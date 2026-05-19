// Aguarda o DOM estar pronto
document.addEventListener("DOMContentLoaded", function () {

  // Formulário de contato
  const formulario = document.getElementById("contato-form");

  if (formulario) {
    formulario.addEventListener("submit", function (event) {
      event.preventDefault();

      const nome = document.getElementById("nome").value;
      const email = document.getElementById("email").value;
      const mensagem = document.getElementById("mensagem").value;

      if (nome === "" || email === "" || mensagem === "") {
        alert("⚠ Preencha todos os campos!");
      } else {
        alert(`✅ Obrigado pelo contato, ${nome}!`);
        console.log("Nome:", nome);
        console.log("Email:", email);
        console.log("Mensagem:", mensagem);
        formulario.reset();
      }
    });
  }

  // Hover nos links de navegação (já tratado no CSS, mas mantido para compatibilidade)
  const links = document.querySelectorAll(".navegacao a");

  links.forEach((link) => {
    link.addEventListener("mouseenter", () => {
      link.style.transition = "0.3s";
    });
    link.addEventListener("mouseleave", () => {
      link.style.transition = "0.3s";
    });
  });

  // Verifica se hamburgueria está aberta
  const horario = new Date().getHours();
  if (horario >= 11 && horario <= 23) {
    console.log("🍔 Hamburgueria aberta!");
  } else {
    console.log("❌ Hamburgueria fechada!");
  }

  // Botão voltar ao topo
  const botaoTopo = document.createElement("button");
  botaoTopo.innerText = "⬆ Topo";
  botaoTopo.style.cssText = `
    position: fixed;
    bottom: 25px;
    right: 25px;
    padding: 12px 16px;
    border: none;
    border-radius: 50px;
    cursor: pointer;
    background-color: #d2691e;
    color: #fff;
    font-size: 14px;
    font-weight: bold;
    box-shadow: 0 4px 15px rgba(0,0,0,0.3);
    z-index: 999;
    display: none;
    transition: opacity 0.3s;
  `;

  document.body.appendChild(botaoTopo);

  // Mostra o botão apenas ao rolar para baixo
  window.addEventListener("scroll", () => {
    botaoTopo.style.display = window.scrollY > 300 ? "block" : "none";
  });

  botaoTopo.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });

  // Log do cardápio
  const hamburgueres = document.querySelectorAll(".item");
  console.log(`🍔 Temos ${hamburgueres.length} hambúrgueres no cardápio!`);

  const cart = [];
  const cartList = document.getElementById("cart-list");
  const cartTotal = document.getElementById("cart-total");
  const clearCartBtn = document.getElementById("clear-cart");
  const checkoutCartBtn = document.getElementById("checkout-cart");
  const cartModal = document.getElementById("cart-modal");
  const cartCloseBtn = document.getElementById("cart-close");

  const SALES_STORAGE_KEY = "hamburgueriaSalesHistory";

  let salesHistory = [];

  function formatCurrency(value) {
    return `R$ ${value.toFixed(2).replace('.', ',')}`;
  }

  function loadSalesHistory() {
    const saved = localStorage.getItem(SALES_STORAGE_KEY);
    if (saved) {
      try {
        salesHistory = JSON.parse(saved);
      } catch (error) {
        salesHistory = [];
      }
    }
  }

  function saveSalesHistory() {
    localStorage.setItem(SALES_STORAGE_KEY, JSON.stringify(salesHistory));
  }

  function renderCart() {
    if (!cartList || !cartTotal || !clearCartBtn) return;

    cartList.innerHTML = "";

    if (cart.length === 0) {
      cartList.innerHTML = `<p class="cart-empty">Seu carrinho está vazio.</p>`;
      cartTotal.textContent = "Total: R$ 0,00";
      clearCartBtn.disabled = true;
      if (checkoutCartBtn) checkoutCartBtn.disabled = true;
      return;
    }

    cart.forEach((item) => {
      const itemEl = document.createElement("div");
      itemEl.className = "cart-item";
      itemEl.innerHTML = `
        <span class="cart-item-name">${item.nome}</span>
        <span class="cart-item-quantity">x${item.quantidade}</span>
        <span class="cart-item-price">${formatCurrency(item.preco)}</span>
        <button type="button" class="remove-item" data-nome="${item.nome}">Remover</button>
      `;
      cartList.appendChild(itemEl);
    });

    const total = cart.reduce((sum, item) => sum + item.preco * item.quantidade, 0);
    cartTotal.textContent = `Total: ${formatCurrency(total)}`;
    clearCartBtn.disabled = false;
    if (checkoutCartBtn) checkoutCartBtn.disabled = false;
  }

  function removeFromCart(nome) {
    const index = cart.findIndex((item) => item.nome === nome);
    if (index !== -1) {
      cart.splice(index, 1);
      renderCart();
    }
  }

  function openCartModal() {
    if (cartModal) {
      cartModal.classList.remove('hidden');
    }
  }

  function closeCartModal() {
    if (cartModal) {
      cartModal.classList.add('hidden');
    }
  }

  function clearCart() {
    cart.length = 0;
    renderCart();
    closeCartModal();
  }

  function checkoutCart() {
    if (cart.length === 0) {
      alert("⚠️ O carrinho está vazio.");
      return;
    }

    const paymentMethodInput = document.querySelector('input[name="payment-method"]:checked');
    const paymentMethod = paymentMethodInput ? paymentMethodInput.value : "Pix";

    const total = cart.reduce((sum, item) => sum + item.preco * item.quantidade, 0);
    const sale = {
      id: Date.now(),
      data: new Date().toLocaleString('pt-BR'),
      itens: cart.map((item) => ({ nome: item.nome, quantidade: item.quantidade, preco: item.preco })),
      total,
      pagamento: paymentMethod,
    };

    salesHistory.push(sale);
    saveSalesHistory();
    clearCart();
    alert(`✅ Pedido finalizado com sucesso! Total: ${formatCurrency(total)}\nPagamento: ${paymentMethod}`);
  }

  function addToCart(item, quantidade = 1) {
    if (!item || quantidade <= 0) {
      return;
    }

    const existing = cart.find((cartItem) => cartItem.nome === item.nome);
    if (existing) {
      existing.quantidade += quantidade;
    } else {
      cart.push({ ...item, quantidade });
    }

    renderCart();
    openCartModal();
  }

  function parseItemData(itemElement) {
    const texto = itemElement.querySelector("span").textContent;
    const [nome, precoTexto] = texto.split("–").map((part) => part.trim());
    const preco = parseFloat(precoTexto.replace(/[R$\s]/g, "").replace(",", "."));
    return { nome, preco };
  }

  function resetItemQuantity(itemElement) {
    const qtyValue = itemElement.querySelector(".qty-value");
    if (qtyValue) {
      qtyValue.textContent = "1";
    }
  }

  loadSalesHistory();

  const itemElements = document.querySelectorAll(".menu .item");
  itemElements.forEach((itemElement) => {
    const quantityControl = document.createElement("div");
    quantityControl.className = "quantity-control";
    quantityControl.innerHTML = `
      <button type="button" class="qty-btn qty-decrease">-</button>
      <span class="qty-value">1</span>
      <button type="button" class="qty-btn qty-increase">+</button>
    `;

    const button = itemElement.querySelector("button");
    const actionGroup = document.createElement("div");
    actionGroup.className = "item-actions";
    actionGroup.appendChild(button);
    actionGroup.appendChild(quantityControl);
    itemElement.appendChild(actionGroup);

    const qtyValue = quantityControl.querySelector(".qty-value");
    quantityControl.querySelector(".qty-decrease").addEventListener("click", () => {
      const current = parseInt(qtyValue.textContent, 10);
      if (current > 1) {
        qtyValue.textContent = String(current - 1);
      }
    });

    quantityControl.querySelector(".qty-increase").addEventListener("click", () => {
      const current = parseInt(qtyValue.textContent, 10);
      qtyValue.textContent = String(current + 1);
    });
  });

  const itemButtons = document.querySelectorAll(".menu .item button");
  itemButtons.forEach((button) => {
    button.type = "button";
    button.addEventListener("click", () => {
      const itemElement = button.closest(".item");
      const item = parseItemData(itemElement);
      const quantidade = parseInt(itemElement.querySelector(".qty-value").textContent, 10) || 1;
      addToCart(item, quantidade);
      resetItemQuantity(itemElement);
      button.classList.add("button-added");
      setTimeout(() => button.classList.remove("button-added"), 250);
    });
  });

  if (cartList) {
    cartList.addEventListener("click", (event) => {
      if (event.target.classList.contains("remove-item")) {
        removeFromCart(event.target.dataset.nome);
      }
    });
  }

  if (cartCloseBtn) {
    cartCloseBtn.addEventListener('click', closeCartModal);
  }

  if (cartModal) {
    cartModal.addEventListener('click', (event) => {
      if (event.target === cartModal) {
        closeCartModal();
      }
    });
  }

  if (clearCartBtn) {
    clearCartBtn.addEventListener("click", clearCart);
  }

  if (checkoutCartBtn) {
    checkoutCartBtn.addEventListener("click", checkoutCart);
  }

  renderCart();

});
