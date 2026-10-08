// Login e cadastro (validação no front-end)
renderLayout();

const msg = $("#msg");
const forms = { login: $("#form-login"), cadastro: $("#form-cadastro") };

// ---------- Abas ----------
function mostrarAba(nome) {
  Object.entries(forms).forEach(([k, f]) => (f.hidden = k !== nome));
  document.querySelectorAll(".abas button").forEach(b =>
    b.classList.toggle("ativa", b.dataset.aba === nome));
  msg.className = "msg";
  history.replaceState(null, "", "#" + nome);
}
document.querySelectorAll("[data-aba]").forEach(el =>
  el.addEventListener("click", e => { e.preventDefault(); mostrarAba(el.dataset.aba); }));
mostrarAba(location.hash === "#cadastro" ? "cadastro" : "login");

// ---------- Validação ----------
const regras = {
  nome:    (v)    => v.trim().length >= 3 || "Informe seu nome completo.",
  email:   (v)    => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "E-mail inválido.",
  senha:   (v)    => v.length >= 8 || "A senha precisa ter 8 caracteres ou mais.",
  confirma:(v, f) => v === f.querySelector("[name=senha]").value || "As senhas não coincidem.",
  termos:  (_, f, i) => i.checked || "É preciso aceitar os termos."
};

function validar(form) {
  let ok = true;
  form.querySelectorAll("[data-regra]").forEach(input => {
    const r = regras[input.dataset.regra](input.value, form, input);
    const campo = input.closest(".campo");
    campo.classList.toggle("invalido", r !== true);
    campo.querySelector(".erro").textContent = r === true ? "" : r;
    if (r !== true) ok = false;
  });
  return ok;
}

// ---------- Envio ----------
function aviso(texto, tipo) {
  msg.textContent = texto;
  msg.className = "msg " + tipo;
}

forms.login.addEventListener("submit", e => {
  e.preventDefault();
  if (!validar(forms.login)) return;
  // TODO: fetch("/api/login", { method: "POST", body: ... })
  aviso("Dados válidos! Falta conectar ao back-end.", "ok");
});

forms.cadastro.addEventListener("submit", e => {
  e.preventDefault();
  if (!validar(forms.cadastro)) return;
  // TODO: fetch("/api/cadastro", { method: "POST", body: ... })
  forms.cadastro.reset();
  mostrarAba("login");
  aviso("Cadastro validado! Agora é só entrar.", "ok");
});

// ---------- Mostrar/ocultar senha ----------
document.querySelectorAll(".ver").forEach(btn =>
  btn.addEventListener("click", () => {
    const input = btn.previousElementSibling;
    input.type = input.type === "password" ? "text" : "password";
  }));