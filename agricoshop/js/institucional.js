// Páginas institucionais: institucional.html?p=sobre | contato | trocas | privacidade
renderLayout();

const PAGINAS = {
  sobre: { menu: "Sobre nós", html: `
    <h1>Sobre nós</h1>
    <p>A AgricoShop conecta consumidores a produtores e lojas agrícolas, levando frutas, verduras, legumes e flores frescas até a sua mesa.</p>
    <h2>Como funciona</h2>
    <ol><li>Você escolhe os produtos no catálogo.</li><li>Monta o carrinho e agenda a entrega.</li><li>Acompanha o pedido até receber em casa.</li></ol>
    <h2>Nosso compromisso</h2>
    <p>Produtos frescos, informação clara de origem e preço justo.</p>` },

  contato: { menu: "Fale conosco", html: `
    <h1>Fale conosco</h1>
    <p>Envie sua dúvida, sugestão ou reclamação. Respondemos por e-mail.</p>
    <p class="msg" id="msg" role="status" aria-live="polite"></p>
    <form id="form-contato" class="form" novalidate>
      <div class="campo"><label for="c-nome">Nome</label><input id="c-nome" type="text" data-regra="nome"><small class="erro"></small></div>
      <div class="campo"><label for="c-email">E-mail</label><input id="c-email" type="email" data-regra="email"><small class="erro"></small></div>
      <div class="campo"><label for="c-assunto">Assunto</label>
        <select id="c-assunto"><option>Dúvida</option><option>Pedido</option><option>Sugestão</option><option>Reclamação</option></select></div>
      <div class="campo"><label for="c-msg">Mensagem</label><textarea id="c-msg" rows="5" data-regra="mensagem"></textarea><small class="erro"></small></div>
      <button class="btn" type="submit">Enviar mensagem</button>
    </form>` },

  trocas: { menu: "Trocas e devoluções", html: `
    <h1>Trocas e devoluções</h1>
    <p><em>Texto de exemplo: ajuste conforme as regras definidas pelo grupo.</em></p>
    <h2>Prazo</h2>
    <p>Você pode pedir troca ou devolução em até 7 dias após o pedido, pela página Pedidos e devoluções.</p>
    <h2>Quando posso pedir</h2>
    <ul><li>Produto estragado ou danificado</li><li>Produto diferente do pedido</li><li>Item faltando</li><li>Arrependimento da compra</li></ul>
    <h2>Como funciona</h2>
    <ol><li>Acesse Pedidos e devoluções e escolha o pedido.</li><li>Clique em Solicitar troca ou devolução e informe o motivo.</li><li>Nossa equipe analisa e retorna por e-mail.</li></ol>` },

  privacidade: { menu: "Aviso de privacidade", html: `
    <h1>Aviso de privacidade</h1>
    <p><em>Texto de exemplo: revise junto com a parte de segurança do projeto.</em></p>
    <h2>Dados que coletamos</h2>
    <p>Nome, e-mail, endereço de entrega e histórico de pedidos, usados apenas para processar suas compras.</p>
    <h2>Como protegemos</h2>
    <p>As senhas são armazenadas de forma criptografada e o acesso aos dados é restrito.</p>
    <h2>Seus direitos</h2>
    <p>Você pode pedir a correção ou a exclusão dos seus dados pelo Fale conosco.</p>` }
};

const chave = new URLSearchParams(location.search).get("p");
const atual = chave in PAGINAS ? chave : "sobre";
document.title = PAGINAS[atual].menu + " — AgricoShop.com";
$("#inst-menu").innerHTML = Object.entries(PAGINAS).map(([k, p]) =>
  `<a href="institucional.html?p=${k}" class="${k === atual ? "ativo" : ""}">${p.menu}</a>`).join("");
$("#inst-corpo").innerHTML = PAGINAS[atual].html;

// ---------- Formulário de contato ----------
const form = $("#form-contato");
if (form) {
  const regras = {
    nome:     v => v.trim().length >= 3 || "Informe seu nome.",
    email:    v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v) || "E-mail inválido.",
    mensagem: v => v.trim().length >= 10 || "Escreva pelo menos 10 caracteres."
  };
  form.addEventListener("submit", e => {
    e.preventDefault();
    let ok = true;
    form.querySelectorAll("[data-regra]").forEach(el => {
      const r = regras[el.dataset.regra](el.value);
      el.closest(".campo").classList.toggle("invalido", r !== true);
      el.closest(".campo").querySelector(".erro").textContent = r === true ? "" : r;
      if (r !== true) ok = false;
    });
    if (!ok) return;
    // TODO: fetch("/api/contato", { method: "POST", body: ... })
    form.reset();
    $("#msg").textContent = "Mensagem enviada! Falta conectar ao back-end.";
    $("#msg").className = "msg ok";
  });
}
