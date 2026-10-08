// Página do carrinho
renderLayout();

const FRETE = 9.9;
const FRETE_GRATIS = 80;

const icone = p => p.icone.includes("/") ? `<img src="${p.icone}" alt="${p.nome}">` : p.icone;

function render() {
  const c = getCarrinho();
  const itens = PRODUTOS.filter(p => c[p.id]).map(p => ({ ...p, qtd: c[p.id] }));

  $("#conteudo").hidden = !itens.length;
  $("#vazio").hidden = itens.length > 0;
  if (!itens.length) return;

  $("#itens").innerHTML = itens.map(i => `
    <li class="item">
      <div class="item-img" aria-hidden="true">${icone(i)}</div>
      <div>
        <h3>${i.nome}</h3>
        <span class="un">${brl(i.preco)} / ${i.un}</span><br>
        <div class="qtd">
          <button data-acao="menos" data-id="${i.id}" aria-label="Diminuir">−</button>
          <span>${i.qtd}</span>
          <button data-acao="mais" data-id="${i.id}" aria-label="Aumentar">+</button>
        </div>
      </div>
      <div class="item-fim">
        <span class="item-sub">${brl(i.preco * i.qtd)}</span>
        <button class="remover" data-acao="remover" data-id="${i.id}">Remover</button>
      </div>
    </li>`).join("");

  const sub = itens.reduce((s, i) => s + i.preco * i.qtd, 0);
  const frete = sub >= FRETE_GRATIS ? 0 : FRETE;
  $("#sub").textContent = brl(sub);
  $("#frete").textContent = frete ? brl(frete) : "Grátis";
  $("#total").textContent = brl(sub + frete);
  $("#aviso-frete").textContent = frete
    ? `Faltam ${brl(FRETE_GRATIS - sub)} para ganhar frete grátis.`
    : "Você ganhou frete grátis!";
}

$("#itens").addEventListener("click", e => {
  const { acao, id } = e.target.dataset;
  if (!acao) return;
  if (acao === "mais") alterarQtd(id, 1);
  if (acao === "menos") alterarQtd(id, -1);
  if (acao === "remover") removerItem(id);
  render();
});

$("#esvaziar").addEventListener("click", () => {
  if (confirm("Remover todos os itens do carrinho?")) { esvaziar(); render(); }
});

$("#finalizar").addEventListener("click", () => {
  // TODO: enviar o pedido ao back-end (fetch("/api/pedidos", ...))
  $("#msg").textContent = "Pedido pronto para enviar! Falta conectar ao back-end.";
});

render();