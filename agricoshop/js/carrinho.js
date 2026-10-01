// ---------- Carrinho (localStorage) ----------
const getCarrinho = () => JSON.parse(localStorage.getItem("agrico-carrinho") || "{}");
function atualizaContador() {
  const total = Object.values(getCarrinho()).reduce((a, b) => a + b, 0);
  $("#contador").textContent = total;
}
function adicionar(id) {
  const c = getCarrinho();
  c[id] = (c[id] || 0) + 1;
  localStorage.setItem("agrico-carrinho", JSON.stringify(c));
  atualizaContador();
  const el = $("#contador");
  el.classList.remove("pulo"); void el.offsetWidth; el.classList.add("pulo");
}