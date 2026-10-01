// Lógica das páginas (home e produtos)
let categoria = "Todas";
function filtrar() {
  const q = ($("#q").value || "").toLowerCase();
  const lista = PRODUTOS.filter(p =>
    (categoria === "Todas" || p.cat === categoria) && p.nome.toLowerCase().includes(q));
  $("#lista").innerHTML = lista.map(card).join("") || "<p>Nenhum produto encontrado.</p>";
  $("#resultado").textContent = `${lista.length} produto(s) encontrado(s)`;
}

renderLayout();
if (document.body.dataset.page === "home") {
  $("#destaques").innerHTML = PRODUTOS.filter(p => p.oferta).map(card).join("");
} else {
  const cats = ["Todas", ...new Set(PRODUTOS.map(p => p.cat))];
  $("#categorias").innerHTML = cats.map(c =>
    `<button class="${c === categoria ? "ativo" : ""}" data-cat="${c}">${c}</button>`).join("");
  $("#categorias").addEventListener("click", e => {
    if (!e.target.dataset.cat) return;
    categoria = e.target.dataset.cat;
    document.querySelectorAll("#categorias button").forEach(b => b.classList.toggle("ativo", b.dataset.cat === categoria));
    filtrar();
  });
  $("#q").addEventListener("input", filtrar);
  filtrar();
}