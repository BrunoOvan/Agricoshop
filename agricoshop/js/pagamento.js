// Pagamento SIMULADO (Pix com QR de demonstração ou cartão aprovado direto)
renderLayout();
if (!usuarioLogado()) { sessionStorage.setItem("agrico-voltar", "pagamento.html" + location.search); location.href = "login.html"; }

const params = new URLSearchParams(location.search);
const id = Number(params.get("pedido"));
const forma = params.get("forma") || "Pix";

// QR de demonstração: desenho aleatório fixo por pedido (não é um QR Code real)
function qrDemo(seed) {
  const n = 25, c = 8;
  let x = seed * 9301 + 49297;
  const rnd = () => (x = (x * 9301 + 49297) % 233280) / 233280;
  let pontos = "";
  for (let r = 0; r < n; r++) for (let k = 0; k < n; k++) {
    const canto = (r < 8 && k < 8) || (r < 8 && k >= n - 8) || (r >= n - 8 && k < 8);
    if (!canto && rnd() > 0.5) pontos += `<rect x="${k * c}" y="${r * c}" width="${c}" height="${c}"/>`;
  }
  const marca = (a, b) => `<rect x="${a * c}" y="${b * c}" width="${7 * c}" height="${7 * c}"/><rect x="${(a + 1) * c}" y="${(b + 1) * c}" width="${5 * c}" height="${5 * c}" fill="#fff"/><rect x="${(a + 2) * c}" y="${(b + 2) * c}" width="${3 * c}" height="${3 * c}"/>`;
  return `<svg viewBox="0 0 ${n * c} ${n * c}" role="img" aria-label="QR Code de demonstração"><rect width="100%" height="100%" fill="#fff"/><g fill="#000">${pontos}${marca(0, 0)}${marca(n - 7, 0)}${marca(0, n - 7)}</g></svg>`;
}

const aviso = `<p class="demo"><strong>Ambiente de demonstração:</strong> nenhum pagamento real é feito.</p>`;

api("/pedidos").then(lista => {
  const p = lista.find(x => x.id === id);
  if (!p) throw new Error("Pedido não encontrado.");
  const caixa = $("#conteudo");

  if (p.status.startsWith("Pago")) {
    caixa.innerHTML = `<div class="pag">${aviso}<h2>Pagamento já confirmado</h2><p>O pedido #${p.id} está pago (simulado).</p><a class="btn" href="pedidos.html">Ver meus pedidos</a></div>`;
    return;
  }

  const codigo = `00020126DEMONSTRACAO-AGRICOSHOP-PEDIDO-${p.id}-NAO-E-UM-PIX-REAL`;
  const corpo = forma === "Pix"
    ? `<div class="qr">${qrDemo(p.id)}<small>QR Code de demonstração (não é um Pix real)</small></div>
       <p class="codigo" id="codigo">${codigo}</p>
       <button type="button" class="btn btn-claro" id="copiar">Copiar código</button>
       <button type="button" class="btn" id="pagar">Já paguei</button>`
    : `<p>Pagamento no cartão de crédito. Nenhum dado de cartão é pedido.</p>
       <button type="button" class="btn" id="pagar">Confirmar pagamento (simulado)</button>`;

  caixa.innerHTML = `<div class="pag">${aviso}<h2>Pedido #${p.id} · ${esc(forma)}</h2><p class="valor">${brl(p.total)}</p>${corpo}<p class="msg" id="msg" role="status"></p></div>`;

  const copiar = $("#copiar");
  if (copiar) copiar.addEventListener("click", () => {
    navigator.clipboard.writeText(codigo).then(() => (copiar.textContent = "Código copiado!"));
  });
  $("#pagar").addEventListener("click", async e => {
    e.target.disabled = true;
    try {
      await api("/pagamentos", { id: p.id });
      location.href = "pedidos.html";
    } catch (err) {
      $("#msg").textContent = err.message; $("#msg").className = "msg erro-geral"; e.target.disabled = false;
    }
  });
}).catch(err => { $("#conteudo").innerHTML = `<p class="msg erro-geral">${esc(err.message)}</p>`; });
