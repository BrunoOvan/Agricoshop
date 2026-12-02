// Finalizar compra: endereço, entrega agendada e pagamento
renderLayout();
if (!usuarioLogado()) { sessionStorage.setItem("agrico-voltar", "checkout.html"); location.href = "login.html"; }
carregarProdutos().then(() => {

const carrinho = getCarrinho();
const itens = PRODUTOS.filter(p => carrinho[p.id]).map(p => ({ id: p.id, nome: p.nome, preco: p.preco, qtd: carrinho[p.id] }));
if (!itens.length) location.href = "carrinho.html";

// ---------- Resumo ----------
const sub = itens.reduce((s, i) => s + i.preco * i.qtd, 0);
const frete = sub >= FRETE_GRATIS ? 0 : FRETE;
const total = sub + frete;
$("#resumo-itens").innerHTML = itens.map(i => `<li><span>${i.qtd}× ${i.nome}</span><span>${brl(i.preco * i.qtd)}</span></li>`).join("");
$("#sub").textContent = brl(sub);
$("#frete").textContent = frete ? brl(frete) : "Grátis";
$("#total").textContent = brl(total);

// ---------- Datas permitidas: de amanhã até 14 dias ----------
const fmt = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const em = dias => { const d = new Date(); d.setDate(d.getDate() + dias); return fmt(d); };
$("#data").min = em(1);
$("#data").max = em(14);

// ---------- CEP com máscara ----------
$("#cep").addEventListener("input", e => {
  const n = e.target.value.replace(/\D/g, "").slice(0, 8);
  e.target.value = n.length > 5 ? n.slice(0, 5) + "-" + n.slice(5) : n;
});
api("/enderecos").then(lista => {
  if (!lista.length) return;
  const sel = $("#salvos");
  sel.innerHTML = `<option value="">Digitar outro endereço</option>` + lista.map((e, i) =>
    `<option value="${i}">${esc(e.rua)}, ${esc(e.numero)} — ${esc(e.cidade)}/${esc(e.uf)}</option>`).join("");
  $("#saved").hidden = false;
  sel.addEventListener("change", () => {
    const e = lista[sel.value];
    if (e) ["cep", "rua", "numero", "complemento", "bairro", "cidade", "uf"].forEach(k => ($("#" + k).value = e[k] || ""));
  });
}).catch(() => {});
$("#uf").addEventListener("input", e => (e.target.value = e.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase()));

// ---------- Validação ----------
const regras = {
  cep:     v => /^\d{5}-\d{3}$/.test(v) || "CEP inválido.",
  rua:     v => v.trim().length >= 3 || "Informe a rua.",
  numero:  v => v.trim() !== "" || "Informe o número.",
  bairro:  v => v.trim().length >= 2 || "Informe o bairro.",
  cidade:  v => v.trim().length >= 2 || "Informe a cidade.",
  uf:      v => /^[A-Z]{2}$/.test(v) || "Use 2 letras (ex.: SP).",
  data:    v => (v >= em(1) && v <= em(14)) || "Escolha uma data entre amanhã e 14 dias.",
  horario: v => v !== "" || "Escolha um horário."
};

const form = $("#form-checkout");
form.addEventListener("submit", e => {
  e.preventDefault();
  let ok = true;
  form.querySelectorAll("[data-regra]").forEach(el => {
    const r = regras[el.dataset.regra](el.value);
    const campo = el.closest(".campo");
    campo.classList.toggle("invalido", r !== true);
    campo.querySelector(".erro").textContent = r === true ? "" : r;
    if (r !== true) ok = false;
  });
  if (!ok) { form.querySelector(".invalido input, .invalido select").focus(); return; }

  const v = id => $("#" + id).value.trim();
  const botao = form.querySelector("button[type=submit]");
  botao.disabled = true;
  api("/pedidos", {
    itens: itens.map(i => i.id + ":" + i.qtd).join(","),
    pagamento: form.querySelector("[name=pagamento]:checked").value,
    data: v("data"), horario: v("horario"),
    cep: v("cep"), rua: v("rua"), numero: v("numero"), complemento: v("complemento"),
    bairro: v("bairro"), cidade: v("cidade"), uf: v("uf")
  }).then(r => {
      esvaziar();
      location.href = "pagamento.html?pedido=" + r.id + "&forma=" + encodeURIComponent(form.querySelector("[name=pagamento]:checked").value);
    })
    .catch(err => { $("#msg-co").textContent = err.message; $("#msg-co").className = "msg erro-geral"; botao.disabled = false; });
});
});
