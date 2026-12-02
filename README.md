# 🌿 AgricoShop

> Loja virtual de hortifruti (frutas, verduras, legumes e flores) desenvolvida como projeto acadêmico (A3).

---

## 📋 O que o sistema faz

- **Conta e Perfil:** Cadastro, login, avatar, troca de senha e gerenciamento de endereços de entrega.
- **Catálogo:** Busca, filtros por categorias, ofertas e página de detalhes do produto (origem, frescor e estoque).
- **Compras:** Carrinho, finalização com entrega agendada e pagamento **simulado** (Pix e cartão).
- **Pós-venda:** Histórico de pedidos e solicitação de devolução (até 7 dias).
- **Institucional:** Páginas de sobre nós, contato, trocas e devoluções e privacidade.

---
OBS: pra acessar o site se estar online ou não 
link: https://agricoshop-site.onrender.com

## 🛠️ Tecnologias

**Front-end**
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/html5/html5-original.svg" width="20" align="center" /> HTML
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/css3/css3-original.svg" width="20" align="center" /> CSS
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/javascript/javascript-original.svg" width="20" align="center" /> JavaScript

**Back-end**
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/java/java-original.svg" width="20" align="center" /> Java 21

**Banco de Dados**
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/postgresql/postgresql-original.svg" width="20" align="center" /> PostgreSQL

**Ferramentas & Infraestrutura**
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/docker/docker-original.svg" width="20" align="center" /> Docker
- <img src="https://cdn.jsdelivr.net/gh/devicons/devicon/icons/vscode/vscode-original.svg" width="20" align="center" /> VS Code (Live Server)

---

## 📂 Estrutura do Projeto

```text
├── agricoshop/   # Front-end (abrir index.html com o Live Server do VS Code)
└── backend/      # Servidor.java, banco-postgres.sql, Dockerfile e docker-compose.yml
```

---

## 🚀 Como rodar

### Opção 1: Com Docker

```bash
cd backend
docker compose up --build
```

### Opção 2: Sem Docker

1. Instale o **JDK 21** e o **PostgreSQL**.
2. Crie o banco `agricoshop` e execute o script `backend/banco-postgres.sql`.
3. Coloque o driver `postgresql-42.7.3.jar` dentro da pasta `backend/lib/`.
4. Acesse a pasta `backend` e compile/execute o servidor:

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

Cadastre uma conta normalmente pelo site e execute o comando abaixo no banco de dados:

```sql
UPDATE usuario SET perfil = 'admin' WHERE email = 'seu@email.com';
```

---

## 📌 Observações

> [!NOTE]
> - Nenhum pagamento real é processado: as opções de Pix e cartão são **simuladas**, conforme o escopo do projeto.
> - Todos os dados dos produtos são fictícios.

---

## 👥 Equipe

- **Bruno Ovando Rios**
- **Arthur Silva Martins de Sousa**
- **Murilo Gabriel Borgis Pereira da Silva**
