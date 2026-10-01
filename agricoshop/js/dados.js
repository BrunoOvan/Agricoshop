// ---------- Dados (troque por uma API quando tiver back-end) ----------
const PRODUTOS = [
  { id: 1, nome: "Maçã Fuji",      preco: 7.9,  un: "kg",      cat: "Frutas",   icone: "🍎", oferta: true },
  { id: 2, nome: "Alface crespa",  preco: 3.5,  un: "unidade", cat: "Verduras", icone: "🥬" },
  { id: 3, nome: "Morango",        preco: 12.9, un: "bandeja", cat: "Frutas",   icone: "🍓", oferta: true },
  { id: 4, nome: "Cereja",         preco: 39.9, un: "kg",      cat: "Frutas",   icone: "🍒" },
  { id: 5, nome: "Uva Itália",     preco: 14.9, un: "kg",      cat: "Frutas",   icone: "🍇", oferta: true },
  { id: 6, nome: "Limão Taiti",    preco: 5.9,  un: "kg",      cat: "Frutas",   icone: "🍋" },
  { id: 7, nome: "Banana prata",   preco: 6.5,  un: "kg",      cat: "Frutas",   icone: "🍌", oferta: true },
  { id: 8, nome: "Abacaxi pérola", preco: 8.9,  un: "unidade", cat: "Frutas",   icone: "🍍" }
];
const brl = v => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL" });
const $ = s => document.querySelector(s);