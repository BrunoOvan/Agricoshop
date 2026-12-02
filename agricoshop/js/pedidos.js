// Pedidos e devoluções (dados do back-end)
renderLayout();
if (!usuarioLogado()) { sessionStorage.setItem("agrico-voltar", "pedidos.html"); location.href = "login.html"; }

const PRAZO_DIAS = 7;
const MOTIVOS = ["Produto estragado ou danificado", "Produto diferente do pedido", "Item faltando no pedido", "Arrependimento da compra"];
const dentroDoPrazo = p => Date.now() - new Date(p.data).getTime() < PRAZO_DIAS * 864e5;
let pedidos = [];

function render() {
  $("#vazio").hidden = pedidos.length > 0;
  $("#lista-pedidos").innerHTML = pedidos.map(p => `
    <article class="pedido">
      <header>
        <div><strong>Pedido #${p.id}</strong> <span>${new Date(p.data).toLocaleDateString("pt-BR")}</span></div>
        <span class="status ${p.devolucao ? "dev" : ""}">${p.devolucao ? "Devolução solicitada" : esc(p.status)}</span>
      </header>
      <p class="entrega">📅 Entrega: ${new Date(p.entrega.data + "T12:00").toLocaleDateString("pt-BR")} · ${esc(p.entrega.horario)} · Pagamento: ${esc(p.pagamento)}</p>
      <ul>${p.itens.map(i => `<li>${i.qtd}× ${esc(i.nome)}<span>${brl(i.preco * i.qtd)}</span></li>`).join("")}</ul>
      <footer>
        <strong>Total: ${brl(p.total)}</strong>
        ${p.devolucao ? `<small>Motivo: ${esc(p.devolucao)}</small>`
          : dentroDoPrazo(p) ? `<button class="btn btn-sm" data-abrir="${p.id}">Solicitar troca ou devolução</button>`
          : `<small>Prazo de ${PRAZO_DIAS} dias encerrado</small>`}
      </footer>
      <form class="form-dev" data-id="${p.id}" hidden>
        <label for="mot-${p.id}">Motivo</label>
        <select id="mot-${p.id}">${MOTIVOS.map(m => `<option>${m}</option>`).join("")}</select>
        <button class="btn btn-sm" type="submit">Enviar solicitação</button>
      </form>
    </article>`).join("");
}

$("#lista-pedidos").addEventListener("click", e => {
  const id = e.target.dataset.abrir;
  if (id) document.querySelector(`.form-dev[data-id="${id}"]`).hidden = false;
});
$("#lista-pedidos").addEventListener("submit", async e => {
  e.preventDefault();
  const id = e.target.dataset.id, motivo = e.target.querySelector("select").value;
  try {
    await api("/devolucoes", { id, motivo });
    pedidos.find(p => String(p.id) === id).devolucao = motivo;
    render();
  } catch (err) { alert(err.message); }
});

api("/pedidos").then(l => { pedidos = l; render(); })
  .catch(err => { $("#vazio").hidden = true; $("#lista-pedidos").innerHTML = `<p class="msg erro-geral">${esc(err.message)}</p>`; });
