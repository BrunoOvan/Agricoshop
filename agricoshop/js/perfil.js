// Meu perfil: dados, troca de senha e endereços
renderLayout();
if (!usuarioLogado()) { sessionStorage.setItem("agrico-voltar", "perfil.html"); location.href = "login.html"; }

const aviso = (id, texto, ok) => { const m = $(id); m.textContent = texto; m.className = "msg " + (ok ? "ok" : "erro-geral"); };

// ---------- Dados ----------
api("/perfil").then(p => {
  $("#p-nome").textContent = p.nome;
  $("#p-email").textContent = p.email;
  $("#p-tipo").textContent = p.perfil === "admin" ? "Conta de administrador" : "Conta de cliente";
}).catch(e => aviso("#msg-senha", e.message, false));

// ---------- Trocar senha ----------
$("#form-senha").addEventListener("submit", async e => {
  e.preventDefault();
  const atual = $("#s-atual").value, nova = $("#s-nova").value;
  if (!atual) return aviso("#msg-senha", "Informe a senha atual.", false);
  if (nova.length < 8) return aviso("#msg-senha", "A nova senha precisa ter 8 caracteres ou mais.", false);
  if (nova !== $("#s-conf").value) return aviso("#msg-senha", "As senhas não coincidem.", false);
  try {
    await api("/senha", { atual, nova });
    e.target.reset();
    aviso("#msg-senha", "Senha alterada com sucesso!", true);
  } catch (err) { aviso("#msg-senha", err.message, false); }
});

// ---------- Endereços ----------
const CAMPOS = ["cep", "rua", "numero", "complemento", "bairro", "cidade", "uf"];
async function listarEnderecos() {
  const lista = await api("/enderecos");
  $("#lista-end").innerHTML = lista.map(e => `
    <li><div><strong>${esc(e.rua)}, ${esc(e.numero)}${e.complemento ? " — " + esc(e.complemento) : ""}</strong><br>
      <small>${esc(e.bairro)} · ${esc(e.cidade)}/${esc(e.uf)} · CEP ${esc(e.cep)}</small></div>
      <button type="button" data-remover="${e.id}">Remover</button></li>`).join("") || "<li><small>Nenhum endereço salvo ainda.</small></li>";
}
listarEnderecos().catch(e => aviso("#msg-end", e.message, false));

$("#e-cep").addEventListener("input", e => {
  const n = e.target.value.replace(/\D/g, "").slice(0, 8);
  e.target.value = n.length > 5 ? n.slice(0, 5) + "-" + n.slice(5) : n;
});
$("#e-uf").addEventListener("input", e => (e.target.value = e.target.value.replace(/[^a-zA-Z]/g, "").toUpperCase()));

$("#form-end").addEventListener("submit", async e => {
  e.preventDefault();
  const dados = {};
  CAMPOS.forEach(c => (dados[c] = $("#e-" + c).value.trim()));
  try {
    await api("/enderecos", dados);
    e.target.reset();
    aviso("#msg-end", "Endereço salvo!", true);
    listarEnderecos();
  } catch (err) { aviso("#msg-end", err.message, false); }
});

$("#lista-end").addEventListener("click", async e => {
  const id = e.target.dataset.remover;
  if (!id || !confirm("Remover este endereço?")) return;
  try { await api("/enderecos/remover", { id }); listarEnderecos(); } catch (err) { alert(err.message); }
});
