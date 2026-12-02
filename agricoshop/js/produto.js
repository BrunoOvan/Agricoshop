// Detalhe do produto: produto.html?id=3
renderLayout();
carregarProdutos().then(() => {

const id = Number(new URLSearchParams(location.search).get("id"));
const p = PRODUTOS.find(x => x.id === id);
const caixa = $("#produto");

const frescor = d => d === 0 ? "Colhido hoje" : d === 1 ? "Colhido ontem" : `Colhido há ${d} dias`;

if (!p) {
  $("#trilha").innerHTML = `<a href="index.html">Início</a> › <strong>Produto</strong>`;
  caixa.innerHTML = `<div class="nao-achou"><h2>Produto não encontrado</h2><p>Esse produto não existe ou foi removido.</p><a class="btn" href="produtos.html">Ver produtos</a></div>`;
} else {
  document.title = `${p.nome} — AgricoShop.com`;
  $("#trilha").innerHTML = `<a href="index.html">Início</a> › <a href="produtos.html?cat=${encodeURIComponent(p.cat)}">${p.cat}</a> › <strong>${p.nome}</strong>`;

  const estoqueTag = p.estoque === 0 ? `<span class="tag fim">Indisponível</span>`
    : p.estoque <= 20 ? `<span class="tag alerta">Poucas unidades</span>` : `<span class="tag ok">Em estoque</span>`;
  const frescoTag = p.colheita <= 1 ? `<span class="tag ok">Muito fresco</span>` : "";

  caixa.innerHTML = `
    <article class="pd">
      <div class="pd-img" aria-hidden="true">${p.img ? `<img src="${p.img}" alt="">` : p.icone}</div>
      <div class="pd-info">
        <span class="pd-cat">${p.cat}</span>
        <h1>${p.nome}</h1>
        <p class="pd-preco">${p.antigo ? `<s>${brl(p.antigo)}</s>` : ""}${brl(p.preco)} <small>/ ${p.un}</small></p>
        <p class="pd-desc">${p.descricao}</p>
        <dl class="pd-infos">
          <dt>Origem</dt><dd>${p.origem}</dd>
          <dt>Frescor</dt><dd>${frescor(p.colheita)}${frescoTag}</dd>
          <dt>Estoque</dt><dd>${p.estoque} ${p.un}(s) ${estoqueTag}</dd>
        </dl>
        <div class="pd-compra">
          <div class="pd-qtd">
            <button type="button" id="menos" aria-label="Diminuir">−</button>
            <span id="qtd">1</span>
            <button type="button" id="mais" aria-label="Aumentar">+</button>
          </div>
          <button type="button" class="btn" id="add" ${p.estoque === 0 ? "disabled" : ""}>Adicionar ao carrinho</button>
        </div>
        <p class="pd-msg" id="msg" role="status" aria-live="polite"></p>
      </div>
    </article>`;

  let qtd = 1;
  const msg = $("#msg");
  const mostrar = () => ($("#qtd").textContent = qtd);
  $("#menos").addEventListener("click", () => { qtd = Math.max(1, qtd - 1); mostrar(); });
  $("#mais").addEventListener("click", () => { qtd = Math.min(p.estoque || 1, qtd + 1); mostrar(); });
  $("#add").addEventListener("click", () => {
    const noCarrinho = getCarrinho()[p.id] || 0;
    if (noCarrinho + qtd > p.estoque) {
      msg.className = "pd-msg erro";
      msg.textContent = `Só temos ${p.estoque} em estoque (você já tem ${noCarrinho} no carrinho).`;
      return;
    }
    alterarQtd(p.id, qtd);
    msg.className = "pd-msg";
    msg.innerHTML = `✔ ${qtd} adicionado(s) ao carrinho. <a href="carrinho.html">Ver carrinho</a>`;
  });

  // Mais produtos da mesma categoria
  const rel = PRODUTOS.filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 4);
  if (rel.length) {
    $("#relacionados").hidden = false;
    $("#lista-rel").innerHTML = rel.map(card).join("");
  }
}
});
