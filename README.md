# AgricoShop

Loja virtual de hortifruti (frutas, verduras, legumes e flores), projeto acadêmico (A3).
Equipe: Bruno Ovando Rios, Arthur Silva Martins de Sousa e Murilo Gabriel Borgis Pereira da Silva.

## O que o sistema faz
- Cadastro, login e perfil (avatar, troca de senha e endereços de entrega)
- Catálogo com busca, categorias, ofertas e detalhe do produto (origem, frescor e estoque)
- Carrinho, finalização da compra com entrega agendada e pagamento **simulado** (Pix e cartão)
- Histórico de pedidos e solicitação de devolução (até 7 dias)
- Páginas institucionais (sobre nós, contato, trocas e devoluções, privacidade)

## Tecnologias
Front-end: HTML, CSS e JavaScript · Back-end: Java 21 · Banco: PostgreSQL (há também `banco-mysql.sql`)

## Estrutura
```
agricoshop/   site (abrir index.html com o Live Server do VS Code)
backend/      Servidor.java, banco-postgres.sql, Dockerfile e docker-compose.yml
```

## Como rodar

**Com Docker**
```
cd backend
docker compose up --build
```

**Sem Docker**
1. Instale o JDK 21 e o PostgreSQL.
2. Crie o banco `agricoshop` e execute o `backend/banco-postgres.sql` nele.
3. Coloque o `postgresql-42.7.3.jar` em `backend/lib/`.
4. Na pasta `backend`:
   ```
   javac -cp "lib/*" Servidor.java
   java -cp ".;lib/*" Servidor      (Windows; no Linux/Mac use ":" no lugar de ";")
   ```
   Se o usuário do PostgreSQL não for `postgres`, defina `DB_USER` e `DB_PASS` antes.
5. A API fica em `http://localhost:8080`. Abra o site pelo Live Server.

## Administrador
Cadastre-se pelo site e rode no banco:
`UPDATE usuario SET perfil = 'admin' WHERE email = 'seu@email.com';`

## Observações
- Nenhum pagamento real é feito: o Pix e o cartão são simulados, conforme o escopo do projeto.
- Os dados dos produtos são fictícios.
