# 🌿 AgricoShop

> Loja virtual de hortifruti (frutas, verduras, legumes e flores) desenvolvida como projeto acadêmico (A3).

## 🌐 Acesse o site online

**👉 [https://agricoshop-site.onrender.com](https://agricoshop-site.onrender.com)**

> [!IMPORTANT]
> O site está hospedado em um plano gratuito e pode ser que fique inativo por inatividade quando nenhum usuário acessa, só volta ao ativo quando surgir um acesso e aguardar 1 minuto para os dados atualizarem.
---

## 📋 O que o sistema faz

- **Conta e Perfil:** Cadastro, login, avatar, troca de senha e gerenciamento de endereços de entrega.
- **Catálogo:** Busca, filtros por categorias, ofertas e página de detalhes do produto (origem, frescor e estoque).
- **Compras:** Carrinho, finalização com entrega agendada e pagamento **simulado** (Pix e cartão).
- **Pós-venda:** Histórico de pedidos e solicitação de devolução (até 7 dias).
- **Institucional:** Páginas de sobre nós, contato, trocas e devoluções e privacidade.

---

## 🛠️ Tecnologias

**Front-end**
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg" width="20" align="center" /> HTML
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg" width="20" align="center" /> CSS
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" width="20" align="center" /> JavaScript

**Back-end**
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg" width="20" align="center" /> Java 21

**Banco de Dados**
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg" width="20" align="center" /> PostgreSQL
- <img src="https://cdn.simpleicons.org/dbeaver/8D6E63" width="20" align="center" /> DBeaver (administração e consulta ao banco)

**Hospedagem**
- <img src="https://cdn.simpleicons.org/render/46E3B7" width="20" align="center" /> Render (site, API e banco de dados online)

**Ferramentas & Infraestrutura**
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg" width="20" align="center" /> Docker
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg" width="20" align="center" /> VS Code (Live Server)

---

## ☁️ Como está publicado

| Parte | Serviço no Render |
|---|---|
| Front-end (telas) | Static Site |
| Back-end (API em Java) | Web Service com Docker |
| Banco de dados | PostgreSQL |

O back-end lê a conexão com o banco pelas variáveis de ambiente `DB_URL`, `DB_USER` e `DB_PASS`, e a porta pela variável `PORT`.

---

## 📂 Estrutura do Projeto

```text
└── agricoshop/             # Front-end (abrir index.html com o Live Server do VS Code)
    ├── backend/            # Servidor.java, banco-postgres.sql, Dockerfile e docker-compose.yml
    ├── css/
    ├── js/
    └── img/
```

---

## 🚀 Como rodar localmente

### Opção 1: Com Docker

```bash
cd agricoshop/backend
docker compose up --build
```

### Opção 2: Sem Docker

1. Instale o **JDK 21** e o **PostgreSQL**.
2. Crie o banco `agricoshop` e execute o script `agricoshop/backend/banco-postgres.sql`.
3. Coloque o driver `postgresql-42.7.3.jar` dentro da pasta `agricoshop/backend/lib/`.
4. Acesse a pasta `agricoshop/backend` e compile/execute o servidor:

```bash
# Compilar
javac -cp "lib/*" Servidor.java

# Executar no Windows
java -cp ".;lib/*" Servidor

# Executar no Linux/Mac
java -cp ".:lib/*" Servidor
```

> Se o usuário do PostgreSQL não for `postgres`, defina as variáveis de ambiente `DB_USER` e `DB_PASS` antes de executar.

5. A API ficará disponível em `http://localhost:8080`. Abra o arquivo `agricoshop/index.html` usando o **Live Server**.

---

## 🔐 Acesso de Administrador

Cadastre uma conta normalmente pelo site e execute o comando abaixo no banco de dados (pode ser feito pelo DBeaver):

```sql
UPDATE usuario SET perfil = 'admin' WHERE email = 'seu@email.com';
```

Depois, saia e entre de novo no site para o perfil de administrador valer.

---

## 📌 Observações

> [!NOTE]
> - Nenhum pagamento real é processado: as opções de Pix e cartão são **simuladas**, conforme o escopo do projeto.
> - Todos os dados dos produtos são fictícios.
> - Se o servidor gratuito reiniciar, é preciso fazer login novamente. Os dados continuam salvos no banco.

---

## 👥 Equipe

- **Bruno Ovando Rios**
- **Arthur Silva Martins de Sousa**
- **Murilo Gabriel Borgis Pereira da Silva**
