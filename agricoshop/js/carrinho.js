// Carrinho (guardado no localStorage: { idProduto: quantidade })
const CHAVE = "agrico-carrinho";
const getCarrinho = () => JSON.parse(localStorage.getItem(CHAVE) || "{}");

function salvarCarrinho(c) {
  localStorage.setItem(CHAVE, JSON.stringify(c));
  atualizaContador();
}
function atualizaContador() {
  const total = Object.values(getCarrinho()).reduce((a, b) => a + b, 0);
  $("#contador").textContent = total;
}
function adicionar(id) {
  const c = getCarrinho();
  c[id] = (c[id] || 0) + 1;
  salvarCarrinho(c);
  const el = $("#contador");
  el.classList.remove("pulo"); void el.offsetWidth; el.classList.add("pulo");
}
function alterarQtd(id, delta) {
  const c = getCarrinho();
  c[id] = (c[id] || 0) + delta;
  if (c[id] <= 0) delete c[id];
  salvarCarrinho(c);
}
function removerItem(id) {
  const c = getCarrinho();
  delete c[id];
  salvarCarrinho(c);
}
const esvaziar = () => salvarCarrinho({});