const API = ["localhost", "127.0.0.1"].includes(location.hostname)
  ? "http://localhost:8080/api"
  : "https://agricoshop.onrender.com/api";

// ---------- Dados (troque por uma API quando tiver back-end) ----------
const CATEGORIAS = [
  { nome: "Frutas",                 icone: "🍎" },
  { nome: "Vegetais",               icone: "🍅" },
  { nome: "Verduras",               icone: "🥬" },
  { nome: "Flores",                 icone: "🌹" },
  { nome: "Bebidas",                icone: "🧃" },
  { nome: "Temperos e Condimentos", icone: "🌿" }
];

// antigo = preço antes da oferta · colheita = dias desde a colheita · dados de exemplo
let PRODUTOS = [
  { id: 1,  nome: "Maçã Fuji",       preco: 7.9,  antigo: 9.9,  un: "kg",      cat: "Frutas",   icone: "🍎", oferta: true, origem: "Fraiburgo (SC)", colheita: 2, estoque: 120, descricao: "Maçã doce e crocante, ótima para comer ao natural." },
  { id: 2,  nome: "Alface crespa",   preco: 3.5,  un: "unidade", cat: "Verduras", icone: "🥬", origem: "Ibiúna (SP)", colheita: 1, estoque: 80, descricao: "Folhas macias e frescas, ideais para saladas." },
  { id: 3,  nome: "Morango",         preco: 12.9, antigo: 15.9, un: "bandeja", cat: "Frutas",   icone: "🍓", oferta: true, origem: "Atibaia (SP)", colheita: 1, estoque: 45, descricao: "Morangos vermelhos e doces, vendidos em bandeja." },
  { id: 4,  nome: "Cereja",          preco: 39.9, un: "kg",      cat: "Frutas",   icone: "🍒", origem: "Caldas (MG)", colheita: 3, estoque: 20, descricao: "Cereja selecionada, perfeita para sobremesas." },
  { id: 5,  nome: "Uva Itália",      preco: 14.9, antigo: 18.9, un: "kg",      cat: "Frutas",   icone: "🍇", oferta: true, origem: "Petrolina (PE)", colheita: 2, estoque: 90, descricao: "Uva doce e sem sementes, em cachos." },
  { id: 6,  nome: "Limão Taiti",     preco: 5.9,  un: "kg",      cat: "Frutas",   icone: "🍋", origem: "Bebedouro (SP)", colheita: 2, estoque: 150, descricao: "Limão suculento, ótimo para sucos e temperos." },
  { id: 7,  nome: "Banana prata",    preco: 6.5,  antigo: 7.9,  un: "kg",      cat: "Frutas",   icone: "🍌", oferta: true, origem: "Registro (SP)", colheita: 2, estoque: 200, descricao: "Banana prata fresca, no ponto certo de maturação." },
  { id: 8,  nome: "Abacaxi pérola",  preco: 8.9,  un: "unidade", cat: "Frutas",   icone: "🍍", origem: "Frutal (MG)", colheita: 3, estoque: 60, descricao: "Abacaxi doce e aromático, pronto para consumo." },
  { id: 9,  nome: "Tomate",          preco: 6.9,  un: "kg",      cat: "Vegetais", icone: "🍅", origem: "Mogi das Cruzes (SP)", colheita: 1, estoque: 110, descricao: "Tomate firme e saboroso para saladas e molhos." },
  { id: 10, nome: "Rosa vermelha",   preco: 4.5,  un: "unidade", cat: "Flores",   icone: "🌹", origem: "Holambra (SP)", colheita: 1, estoque: 70, descricao: "Rosa vermelha de haste longa, cultivada em estufa." },
  { id: 11, nome: "Suco de laranja", preco: 8.9,  un: "litro",   cat: "Bebidas",  icone: "🧃", origem: "Araraquara (SP)", colheita: 1, estoque: 40, descricao: "Suco natural de laranja, sem conservantes." },
  { id: 12, nome: "Orégano",         preco: 3.9,  un: "pacote",  cat: "Temperos e Condimentos", icone: "🌿", origem: "Santa Maria (RS)", colheita: 5, estoque: 100, descricao: "Orégano desidratado para pizzas, molhos e carnes." }
];
// Frete (usado no carrinho e no checkout)
const FRETE = 9.9;
const FRETE_GRATIS = 80;
const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const $ = s => document.querySelector(s);

// ---------- Servidor ----------
async function carregarProdutos() {
  try {
    const r = await fetch(API + "/produtos");
    if (r.ok) PRODUTOS = await r.json();
  } catch { /* servidor desligado: usa os produtos de exemplo acima */ }
}
const usuarioLogado = () => JSON.parse(localStorage.getItem("agrico-usuario") || "null");
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// Chamada com login. Sem "dados" faz GET; com "dados" faz POST.
async function api(rota, dados) {
  const u = usuarioLogado();
  const opcoes = { headers: u ? { Authorization: "Bearer " + u.token } : {} };
  if (dados) { opcoes.method = "POST"; opcoes.body = new URLSearchParams(dados); }
  let r;
  try { r = await fetch(API + rota, opcoes); }
  catch { throw new Error("Não foi possível conectar ao servidor. O back-end está ligado?"); }
  const j = await r.json().catch(() => ({}));
  if (r.status === 401) {   // sessão expirada (o servidor foi reiniciado, por exemplo)
    localStorage.removeItem("agrico-usuario");
    sessionStorage.setItem("agrico-voltar", location.pathname.split("/").pop());
    location.href = "login.html";
    throw new Error("Sessão expirada. Faça login novamente.");
  }
  if (!r.ok) throw new Error(j.erro || "Erro no servidor.");
  return j;
}
