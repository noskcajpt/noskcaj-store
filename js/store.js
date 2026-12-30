(function () {
  "use strict";
  const products = window.NOSKCAJ_PRODUCTS || [];
  const country = document.getElementById("country");

  window.money = function (value) {
    return new Intl.NumberFormat("pt-PT", {
      style: "currency", currency: "EUR", maximumFractionDigits: 2
    }).format(Number(value) || 0);
  };

  window.getCart = function () {
    try {
      const value = JSON.parse(localStorage.getItem("noskcaj-cart") || "[]");
      return Array.isArray(value) ? value.filter(item =>
        Number.isInteger(item.id) && Number.isInteger(item.qty) && item.qty > 0
      ) : [];
    } catch (error) { return []; }
  };

  window.updateCount = function () {
    const element = document.getElementById("cart-count");
    if (element) element.textContent = window.getCart().reduce((sum, item) => sum + item.qty, 0);
  };

  window.saveCart = function (cart) {
    localStorage.setItem("noskcaj-cart", JSON.stringify(cart));
    window.updateCount();
  };

  window.addToCart = function (id) {
    const product = products.find(item => item.id === Number(id));
    if (!product) return;
    const cart = window.getCart();
    const existing = cart.find(item => item.id === product.id);
    if (existing) existing.qty += 1;
    else cart.push({ id: product.id, qty: 1 });
    window.saveCart(cart);
    let status = document.getElementById("store-feedback");
    if (!status) {
      status = document.createElement("div");
      status.id = "store-feedback";
      status.className = "store-feedback";
      status.setAttribute("role", "status");
      status.setAttribute("aria-live", "polite");
      document.body.appendChild(status);
    }
    status.textContent = "Adicionado à seleção de demonstração.";
    status.classList.add("is-visible");
    window.clearTimeout(window.__noskcajToastTimer);
    window.__noskcajToastTimer = window.setTimeout(function () {
      status.classList.remove("is-visible");
    }, 2200);
  };

  window.card = function (product) {
    return '<article class="product-card">' +
      '<a href="produto.html?id=' + product.id + '">' +
      '<div class="product-visual"><img src="' + product.image + '" alt="Ilustração de ' + product.name + '" loading="lazy"></div><h3>' + product.name + '</h3></a>' +
      '<p>' + product.category + '</p><p class="price">' + window.money(product.price) + '</p>' +
      '<button type="button" onclick="window.addToCart(' + product.id + ')">Adicionar ao carrinho de demonstração</button>' +
      '</article>';
  };

  if (country) {
    country.value = localStorage.getItem("noskcaj-country") || "PT";
    country.addEventListener("change", function () {
      localStorage.setItem("noskcaj-country", country.value);
    });
  }

  const featured = document.getElementById("featured-products");
  if (featured) featured.innerHTML = products.slice(0, 3).map(window.card).join("");

  document.querySelectorAll(".menu-btn").forEach(function (button) {
    button.addEventListener("click", function () {
      const header = button.closest(".header");
      if (!header) return;
      const isOpen = header.classList.toggle("menu-open");
      const nav = header.querySelector("nav");
      if (nav) {
        nav.style.display = isOpen ? "flex" : "none";
        nav.style.flexDirection = "column";
        nav.style.flexBasis = "100%";
        nav.style.order = "4";
        nav.style.alignItems = "flex-start";
        nav.style.width = "100%";
        nav.style.padding = isOpen ? "12px 0" : "0";
      }
      button.setAttribute("aria-expanded", String(isOpen));
      button.setAttribute("aria-label", isOpen ? "Fechar menu" : "Abrir menu");
      button.textContent = isOpen ? "✕" : "☰";
    });
  });


  // Ampliação individual de imagens: tocar numa imagem abre-a em ecrã inteiro.
  document.addEventListener("click", function (event) {
    const image = event.target.closest("img");
    const existing = document.querySelector(".image-zoom-backdrop");
    if (existing && (event.target === existing || event.target.closest(".image-zoom-close"))) { existing.remove(); return; }
    if (!image || image.closest(".image-zoom-backdrop")) return;
    event.preventDefault();
    const overlay = document.createElement("div");
    overlay.className = "image-zoom-backdrop";
    overlay.setAttribute("role", "dialog");
    overlay.setAttribute("aria-label", "Imagem ampliada");
    const enlarged = document.createElement("img");
    enlarged.src = image.currentSrc || image.src;
    enlarged.alt = image.alt || "";
    const close = document.createElement("button");
    close.className = "image-zoom-close"; close.type = "button"; close.setAttribute("aria-label", "Fechar imagem"); close.textContent = "×";
    overlay.append(enlarged, close);
    overlay.addEventListener("click", function(e){ if(e.target === overlay || e.target === close) overlay.remove(); });
    document.body.appendChild(overlay);
  });
  document.addEventListener("keydown", function(event){ if(event.key === "Escape") document.querySelector(".image-zoom-backdrop")?.remove(); });
  window.updateCount();
})();