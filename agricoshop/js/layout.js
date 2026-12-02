// ---------- Header e footer compartilhados ----------
function renderLayout() {
  const u = usuarioLogado();
  const conta = u
    ? `<div class="conta"><span>Olá, <a href="perfil.html"><b>${esc(u.nome.split(" ")[0])}</b></a><br><a href="#" id="sair">Sair</a></span><a class="avatar" href="perfil.html" aria-label="Meu perfil">👤</a></div>`
    : `<a class="conta" href="login.html"><span>Olá, <b>faça seu login</b><br>Cadastre-se</span><i class="avatar">👤</i></a>`;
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
    ${conta}
    <a class="pedidos" href="pedidos.html">Pedidos e<br>Devoluções</a>
    <a class="carrinho" href="carrinho.html"><span class="cart-ico">🛒<b id="contador">0</b></span>Carrinho</a>
  </header>
  <nav class="menu">
    <div class="dep-wrap">
      <button class="dep" id="btn-dep" type="button" aria-expanded="false" aria-controls="dep-menu">Departamentos ▾</button>
      <div class="dep-menu" id="dep-menu" hidden>
        <a href="produtos.html">🛍️ Todos os produtos</a>
        ${CATEGORIAS.map(c => `<a href="produtos.html?cat=${encodeURIComponent(c.nome)}">${c.icone} ${c.nome}</a>`).join("")}
      </div>
    </div>
    <a href="produtos.html?oferta=1">Ofertas</a>
    <a href="produtos.html">Mais vendidos</a>
  </nav>`;
  $("#footer").innerHTML = `
  <footer class="rodape">
    <div>
      <p>Copyright © AgricoShop. Todos os direitos reservados.</p>
      <small>HNT COMÉRCIO AGRICOSHOP LTDA. · Rua Vila Nova, 997 · CNPJ: 00.000.000/0000-00</small>
    </div>
    <ul><li><a href="institucional.html?p=contato">Fale Conosco</a></li><li><a href="institucional.html?p=sobre">Sobre nós</a></li><li><a href="institucional.html?p=trocas">Trocas e Devoluções</a></li><li><a href="institucional.html?p=privacidade">Aviso de Privacidade</a></li></ul>
    <img class="logo-rodape" src="img/logo.png" alt="AgricoShop">
  </footer>`;
  $("#busca").addEventListener("submit", e => {
    e.preventDefault();
    const v = $("#q").value.trim();
    if (document.body.dataset.page === "produtos") filtrar();
    else location.href = "produtos.html" + (v ? "?q=" + encodeURIComponent(v) : "");
  });
  // Menu Departamentos (abre ao clicar)
  const btn = $("#btn-dep"), menu = $("#dep-menu");
  const fechar = () => { menu.hidden = true; btn.setAttribute("aria-expanded", "false"); };
  btn.addEventListener("click", e => {
    e.stopPropagation();
    menu.hidden = !menu.hidden;
    btn.setAttribute("aria-expanded", String(!menu.hidden));
  });
  document.addEventListener("click", e => { if (!menu.contains(e.target)) fechar(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") fechar(); });
  const sair = $("#sair");
  if (sair) sair.addEventListener("click", e => { e.preventDefault(); localStorage.removeItem("agrico-usuario"); location.href = "index.html"; });
  atualizaContador();
}

// ---------- Cards ----------
const desconto = p => p.antigo ? Math.round((1 - p.preco / p.antigo) * 100) : 0;
const card = p => `
  <article class="card">
    ${p.oferta ? `<span class="selo ${p.antigo ? "desc" : ""}">${p.antigo ? "-" + desconto(p) + "%" : "Oferta"}</span>` : ""}
    <a class="card-img" href="produto.html?id=${p.id}" aria-label="Ver ${p.nome}">${p.img ? `<img src="${p.img}" alt="">` : p.icone}</a>
    <div class="card-info">
      <h3><a href="produto.html?id=${p.id}">${p.nome}</a></h3>
      <p class="preco">${p.antigo ? `<s>${brl(p.antigo)}</s> ` : ""}${brl(p.preco)} <small>/ ${p.un}</small></p>
      <button class="btn btn-sm" onclick="adicionar(${p.id})">Adicionar</button>
    </div>
  </article>`;
