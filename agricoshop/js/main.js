// Lógica das páginas (home e produtos)
const params = new URLSearchParams(location.search);
let categoria = params.get("cat") || "Todas";
let soOfertas = params.get("oferta") === "1";

function titulo() {
  $(".trilha strong").textContent = soOfertas ? "Ofertas" : (categoria === "Todas" ? "Faça sua feira" : categoria);
}
function filtrar() {
  const q = ($("#q").value || "").toLowerCase();
  const lista = PRODUTOS.filter(p =>
    (categoria === "Todas" || p.cat === categoria) &&
    (!soOfertas || p.oferta) &&
    p.nome.toLowerCase().includes(q));
  $("#lista").innerHTML = lista.map(card).join("") || "<p>Nenhum produto encontrado.</p>";
  $("#resultado").textContent = `${lista.length} produto(s) encontrado(s)`;
}

renderLayout();
carregarProdutos().then(() => {
  if (document.body.dataset.page === "home") {
    $("#destaques").innerHTML = PRODUTOS.filter(p => p.oferta).map(card).join("");
    return;
  }
  const cats = ["Todas", ...CATEGORIAS.map(c => c.nome)];
  $("#categorias").innerHTML = cats.map(c =>
    `<button class="${c === categoria && !soOfertas ? "ativo" : ""}" data-cat="${c}">${c}</button>`).join("");
  $("#categorias").addEventListener("click", e => {
    if (!e.target.dataset.cat) return;
    categoria = e.target.dataset.cat;
    soOfertas = false;
    document.querySelectorAll("#categorias button").forEach(b => b.classList.toggle("ativo", b.dataset.cat === categoria));
    titulo();
    filtrar();
  });
  $("#q").addEventListener("input", filtrar);
  titulo();
  filtrar();
});
