// ---------- Header e footer compartilhados ----------
function renderLayout() {
  const q = new URLSearchParams(location.search).get("q") || "";
  $("#header").innerHTML = `
  <header class="topo">
<a class="logo" href="index.html">
  <img src="img/logo.png" alt="">
  <span class="logo-nome">AgricoShop<span>.com</span></span>
</a>    <form class="busca" id="busca" role="search">
      <label class="busca-todos" for="q">Todos</label>
      <input id="q" type="search" placeholder="Buscar frutas, verduras, flores…" value="${q}">
      <button type="submit" aria-label="Buscar">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4"><circle cx="10" cy="10" r="6.5"/><path d="m15 15 6 6"/></svg>
      </button>
    </form>
    <a class="conta" href="login.html"><span>Olá, <b>faça seu login</b><br>Cadastre-se</span><i class="avatar">👤</i></a>
    <a class="pedidos" href="pedidos.html">Pedidos e<br>Devoluções</a>
    <a class="carrinho" href="carrinho.html"><span class="cart-ico">🛒<b id="contador">0</b></span>Carrinho</a>
  </header>
  <nav class="menu">
    <a class="dep" href="#">Departamentos ▾</a>
    <a href="#">Ofertas</a><a href="#">Mais vendidos</a><a href="#">Frutas</a>
    <a href="#">Vegetais</a><a href="#">Verduras</a><a href="#">Flores</a>
    <a href="#">Bebidas</a><a href="#">Temperos e Condimentos</a>
  </nav>`;
  $("#footer").innerHTML = `
  <footer class="rodape">
    <div>
      <p>Copyright © AgricoShop. Todos os direitos reservados.</p>
      <small>HNT COMÉRCIO AGRICOSHOP LTDA. · Rua Vila Nova, 997 · CNPJ: 00.000.000/0000-00</small>
    </div>
    <ul><li><a href="#">Fale Conosco</a></li><li><a href="#">Sobre nós</a></li><li><a href="#">Trocas e Devoluções</a></li><li><a href="#">Aviso de Privacidade</a></li></ul>
    <img class="logo-rodape" src="img/logo.png" alt="AgricoShop">
  </footer>`;
  $("#busca").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("#q").value.trim();
    if (document.body.dataset.page === "produtos") filtrar();
    else location.href = "produtos.html" + (v ? "?q=" + encodeURIComponent(v) : "");
  });
  atualizaContador();
}

// ---------- Cards ----------
const card = p => `
  <article class="card">
    ${p.oferta ? '<span class="selo">Oferta</span>' : ""}
    <div class="card-img" aria-hidden="true">${p.icone}</div>
    <div class="card-info">
      <h3>${p.nome}</h3>
      <p class="preco">${brl(p.preco)} <small>/ ${p.un}</small></p>
      <button class="btn btn-sm" onclick="adicionar(${p.id})">Adicionar</button>
    </div>
  </article>`;