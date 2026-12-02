import com.sun.net.httpserver.*;
import java.io.*;
import java.math.BigDecimal;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.*;
import java.sql.*;
import java.util.*;
import java.util.concurrent.*;
import javax.crypto.SecretKeyFactory;
import javax.crypto.spec.PBEKeySpec;

/** Back-end do AgricoShop: API em Java puro + PostgreSQL (ou MySQL). Porta 8080. */
public class Servidor {
    static final String DB_URL  = env("DB_URL", "jdbc:postgresql://localhost:5432/agricoshop");
    static final String DB_USER = env("DB_USER", "postgres");
    static final String DB_PASS = env("DB_PASS", "");
    static final double FRETE = 9.9, FRETE_GRATIS = 80;

    record Sessao(int id, String perfil) {}
    static final Map<String, Sessao> SESSOES = new ConcurrentHashMap<>();

    static class Erro extends RuntimeException {
        final int codigo;
        Erro(int codigo, String msg) { super(msg); this.codigo = codigo; }
    }
    interface Rota { void tratar(HttpExchange ex) throws Exception; }

    public static void main(String[] args) throws Exception {
        HttpServer s = HttpServer.create(new InetSocketAddress(Integer.parseInt(env("PORT", "8080"))), 0);
        rota(s, "/api/cadastro", Servidor::cadastro);
        rota(s, "/api/login", Servidor::login);
        rota(s, "/api/produtos", Servidor::produtos);
        rota(s, "/api/pedidos", Servidor::pedidos);
        rota(s, "/api/devolucoes", Servidor::devolucoes);
        rota(s, "/api/pagamentos", Servidor::pagamentos);
        rota(s, "/api/perfil", Servidor::perfil);
        rota(s, "/api/senha", Servidor::senha);
        rota(s, "/api/enderecos", Servidor::enderecos);
        rota(s, "/api/enderecos/remover", Servidor::removerEndereco);
        s.start();
        System.out.println("AgricoShop API rodando na porta " + env("PORT", "8080"));
    }

    // ---------- Cadastro e login ----------
    static void cadastro(HttpExchange ex) throws Exception {
        exigir(ex, "POST");
        var f = form(ex);
        String nome = f.getOrDefault("nome", "").trim();
        String email = f.getOrDefault("email", "").trim().toLowerCase();
        String senha = f.getOrDefault("senha", "");
        if (nome.length() < 3) throw new Erro(400, "Informe seu nome completo.");
        if (!email.matches("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$")) throw new Erro(400, "E-mail inválido.");
        if (senha.length() < 8) throw new Erro(400, "A senha precisa ter 8 caracteres ou mais.");
        byte[] salt = new byte[16];
        new SecureRandom().nextBytes(salt);
        try (var c = db(); var p = c.prepareStatement("INSERT INTO usuario (nome, email, senha_hash) VALUES (?,?,?)")) {
            p.setString(1, nome); p.setString(2, email); p.setString(3, hash(senha, salt));
            p.executeUpdate();
        } catch (SQLException e) {
            if (e.getSQLState() != null && e.getSQLState().startsWith("23"))   // violação de chave única
                throw new Erro(409, "Este e-mail já está cadastrado.");
            throw e;
        }
        responder(ex, 201, "{\"ok\":true}");
    }

    static void login(HttpExchange ex) throws Exception {
        exigir(ex, "POST");
        var f = form(ex);
        try (var c = db(); var p = c.prepareStatement("SELECT id_usuario, nome, senha_hash, perfil FROM usuario WHERE email = ?")) {
            p.setString(1, f.getOrDefault("email", "").trim().toLowerCase());
            var r = p.executeQuery();
            if (!r.next() || !confere(f.getOrDefault("senha", ""), r.getString("senha_hash")))
                throw new Erro(401, "E-mail ou senha incorretos.");
            String token = UUID.randomUUID().toString();
            SESSOES.put(token, new Sessao(r.getInt("id_usuario"), r.getString("perfil")));
            responder(ex, 200, "{\"token\":" + q(token) + ",\"nome\":" + q(r.getString("nome")) + ",\"perfil\":" + q(r.getString("perfil")) + "}");
        }
    }

    // ---------- Produtos: GET lista, POST cadastra (só admin) ----------
    static void produtos(HttpExchange ex) throws Exception {
        if (ex.getRequestMethod().equals("GET")) {
            var sb = new StringBuilder("[");
            try (var c = db(); var r = c.createStatement().executeQuery("SELECT * FROM produto ORDER BY id_produto")) {
                while (r.next()) {
                    BigDecimal antigo = r.getBigDecimal("preco_antigo");
                    if (sb.length() > 1) sb.append(",");
                    sb.append("{\"id\":").append(r.getInt("id_produto"))
                      .append(",\"nome\":").append(q(r.getString("nome")))
                      .append(",\"preco\":").append(r.getBigDecimal("preco").toPlainString())
                      .append(",\"antigo\":").append(antigo == null ? "null" : antigo.toPlainString())
                      .append(",\"un\":").append(q(r.getString("un")))
                      .append(",\"cat\":").append(q(r.getString("categoria")))
                      .append(",\"icone\":").append(q(r.getString("icone")))
                      .append(",\"origem\":").append(q(r.getString("origem")))
                      .append(",\"colheita\":").append(r.getInt("colheita"))
                      .append(",\"estoque\":").append(r.getInt("estoque"))
                      .append(",\"descricao\":").append(q(r.getString("descricao")))
                      .append(",\"oferta\":").append(r.getBoolean("oferta")).append("}");
                }
            }
            responder(ex, 200, sb.append("]").toString());
            return;
        }
        exigir(ex, "POST");
        if (!auth(ex).perfil().equals("admin")) throw new Erro(403, "Apenas administradores podem cadastrar produtos.");
        var f = form(ex);
        if (f.getOrDefault("nome", "").isBlank()) throw new Erro(400, "Informe o nome do produto.");
        try (var c = db(); var p = c.prepareStatement(
                "INSERT INTO produto (nome, preco, un, categoria, icone, origem, colheita, estoque, descricao) VALUES (?,?,?,?,?,?,?,?,?)",
                Statement.RETURN_GENERATED_KEYS)) {
            p.setString(1, f.get("nome").trim());
            p.setBigDecimal(2, new BigDecimal(f.getOrDefault("preco", "")));
            p.setString(3, f.getOrDefault("un", "unidade"));
            p.setString(4, f.getOrDefault("categoria", "Frutas"));
            p.setString(5, f.getOrDefault("icone", "🛒"));
            p.setString(6, f.getOrDefault("origem", ""));
            p.setInt(7, Integer.parseInt(f.getOrDefault("colheita", "0")));
            p.setInt(8, Integer.parseInt(f.getOrDefault("estoque", "0")));
            p.setString(9, f.getOrDefault("descricao", ""));
            p.executeUpdate();
            var k = p.getGeneratedKeys(); k.next();
            responder(ex, 201, "{\"ok\":true,\"id\":" + k.getInt(1) + "}");
        }
    }

    // ---------- Pedidos: o preço e o estoque vêm sempre do banco ----------
    static void pedidos(HttpExchange ex) throws Exception {
        Sessao s = auth(ex);
        if (ex.getRequestMethod().equals("GET")) { listarPedidos(ex, s); return; }
        exigir(ex, "POST");
        var f = form(ex);
        String itens = f.getOrDefault("itens", "");   // formato: id:quantidade,id:quantidade
        if (itens.isBlank()) throw new Erro(400, "O carrinho está vazio.");
        try (var c = db()) {
            c.setAutoCommit(false);
            try {
                BigDecimal sub = BigDecimal.ZERO;
                List<Object[]> linhas = new ArrayList<>();
                for (String it : itens.split(",")) {
                    String[] a = it.split(":");
                    int id = Integer.parseInt(a[0]), qtd = Integer.parseInt(a[1]);
                    if (qtd <= 0) throw new Erro(400, "Quantidade inválida.");
                    try (var p = c.prepareStatement("SELECT nome, preco, estoque FROM produto WHERE id_produto = ? FOR UPDATE")) {
                        p.setInt(1, id);
                        var r = p.executeQuery();
                        if (!r.next()) throw new Erro(404, "Produto não encontrado.");
                        if (r.getInt("estoque") < qtd) throw new Erro(409, "Estoque insuficiente de " + r.getString("nome") + ".");
                        BigDecimal preco = r.getBigDecimal("preco");
                        sub = sub.add(preco.multiply(BigDecimal.valueOf(qtd)));
                        linhas.add(new Object[]{id, qtd, preco});
                    }
                }
                BigDecimal frete = sub.compareTo(BigDecimal.valueOf(FRETE_GRATIS)) >= 0 ? BigDecimal.ZERO : BigDecimal.valueOf(FRETE);
                BigDecimal total = sub.add(frete);
                int idPedido;
                try (var p = c.prepareStatement(
                        "INSERT INTO pedido (id_usuario,total,frete,pagamento,data_entrega,horario,cep,rua,numero,complemento,bairro,cidade,uf) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?)",
                        Statement.RETURN_GENERATED_KEYS)) {
                    p.setInt(1, s.id()); p.setBigDecimal(2, total); p.setBigDecimal(3, frete);
                    p.setString(4, f.getOrDefault("pagamento", "Pix"));
                    p.setDate(5, java.sql.Date.valueOf(f.getOrDefault("data", "")));
                    p.setString(6, f.getOrDefault("horario", ""));
                    String[] campos = {"cep", "rua", "numero", "complemento", "bairro", "cidade", "uf"};
                    for (int i = 0; i < campos.length; i++) p.setString(7 + i, f.getOrDefault(campos[i], ""));
                    p.executeUpdate();
                    var k = p.getGeneratedKeys(); k.next();
                    idPedido = k.getInt(1);
                }
                for (Object[] l : linhas) {
                    try (var p = c.prepareStatement("INSERT INTO item_pedido VALUES (?,?,?,?)")) {
                        p.setInt(1, idPedido); p.setInt(2, (int) l[0]); p.setInt(3, (int) l[1]); p.setBigDecimal(4, (BigDecimal) l[2]);
                        p.executeUpdate();
                    }
                    try (var p = c.prepareStatement("UPDATE produto SET estoque = estoque - ? WHERE id_produto = ?")) {
                        p.setInt(1, (int) l[1]); p.setInt(2, (int) l[0]);
                        p.executeUpdate();
                    }
                }
                c.commit();
                responder(ex, 201, "{\"ok\":true,\"id\":" + idPedido + ",\"total\":" + total.toPlainString() + "}");
            } catch (Exception e) {
                c.rollback();
                throw e;
            }
        }
    }

    // ---------- Histórico de pedidos e devoluções do usuário logado ----------
    static void listarPedidos(HttpExchange ex, Sessao s) throws Exception {
        var sb = new StringBuilder("[");
        try (var c = db(); var p = c.prepareStatement(
                "SELECT p.id_pedido, p.data_pedido, p.total, p.pagamento, p.data_entrega, p.horario, p.status, d.motivo " +
                "FROM pedido p LEFT JOIN devolucao d ON d.id_pedido = p.id_pedido WHERE p.id_usuario = ? ORDER BY p.id_pedido DESC")) {
            p.setInt(1, s.id());
            var r = p.executeQuery();
            while (r.next()) {
                if (sb.length() > 1) sb.append(",");
                int id = r.getInt("id_pedido");
                sb.append("{\"id\":").append(id)
                  .append(",\"data\":").append(q(r.getTimestamp("data_pedido").toInstant().toString()))
                  .append(",\"total\":").append(r.getBigDecimal("total").toPlainString())
                  .append(",\"pagamento\":").append(q(r.getString("pagamento")))
                  .append(",\"entrega\":{\"data\":").append(q(r.getDate("data_entrega").toString()))
                  .append(",\"horario\":").append(q(r.getString("horario"))).append("}")
                  .append(",\"status\":").append(q(r.getString("status")))
                  .append(",\"devolucao\":").append(q(r.getString("motivo")))
                  .append(",\"itens\":[").append(itensDoPedido(c, id)).append("]}");
            }
        }
        responder(ex, 200, sb.append("]").toString());
    }

    static String itensDoPedido(Connection c, int idPedido) throws SQLException {
        var sb = new StringBuilder();
        try (var p = c.prepareStatement("SELECT pr.nome, i.quantidade, i.preco_negociado FROM item_pedido i " +
                "JOIN produto pr ON pr.id_produto = i.id_produto WHERE i.id_pedido = ?")) {
            p.setInt(1, idPedido);
            var r = p.executeQuery();
            while (r.next()) {
                if (sb.length() > 0) sb.append(",");
                sb.append("{\"nome\":").append(q(r.getString(1))).append(",\"qtd\":").append(r.getInt(2))
                  .append(",\"preco\":").append(r.getBigDecimal(3).toPlainString()).append("}");
            }
        }
        return sb.toString();
    }

    static void devolucoes(HttpExchange ex) throws Exception {
        exigir(ex, "POST");
        Sessao s = auth(ex);
        var f = form(ex);
        int idPedido = Integer.parseInt(f.getOrDefault("id", ""));
        String motivo = f.getOrDefault("motivo", "").trim();
        if (motivo.isEmpty()) throw new Erro(400, "Informe o motivo.");
        try (var c = db(); var p = c.prepareStatement("SELECT data_pedido FROM pedido WHERE id_pedido = ? AND id_usuario = ?")) {
            p.setInt(1, idPedido); p.setInt(2, s.id());
            var r = p.executeQuery();
            if (!r.next()) throw new Erro(404, "Pedido não encontrado.");
            if (r.getTimestamp(1).toInstant().plus(java.time.Duration.ofDays(7)).isBefore(java.time.Instant.now()))
                throw new Erro(400, "O prazo de 7 dias para devolução terminou.");
            try (var ins = c.prepareStatement("INSERT INTO devolucao (id_pedido, motivo) VALUES (?,?)")) {
                ins.setInt(1, idPedido); ins.setString(2, motivo);
                ins.executeUpdate();
            } catch (SQLException e) {
                if (e.getSQLState() != null && e.getSQLState().startsWith("23")) throw new Erro(409, "Já existe uma solicitação para este pedido.");
                throw e;
            }
        }
        responder(ex, 201, "{\"ok\":true}");
    }

    // Pagamento SIMULADO: só marca o pedido como pago
    static void pagamentos(HttpExchange ex) throws Exception {
        exigir(ex, "POST");
        Sessao s = auth(ex);
        int id = Integer.parseInt(form(ex).getOrDefault("id", ""));
        try (var c = db(); var p = c.prepareStatement("UPDATE pedido SET status = 'Pago (simulado)' WHERE id_pedido = ? AND id_usuario = ?")) {
            p.setInt(1, id); p.setInt(2, s.id());
            if (p.executeUpdate() == 0) throw new Erro(404, "Pedido não encontrado.");
        }
        responder(ex, 200, "{\"ok\":true}");
    }

    // ---------- Perfil: dados, troca de senha e endereços ----------
    static final String[] CAMPOS_END = {"cep", "rua", "numero", "complemento", "bairro", "cidade", "uf"};

    static void perfil(HttpExchange ex) throws Exception {
        Sessao s = auth(ex);
        try (var c = db(); var p = c.prepareStatement("SELECT nome, email, perfil FROM usuario WHERE id_usuario = ?")) {
            p.setInt(1, s.id());
            var r = p.executeQuery(); r.next();
            responder(ex, 200, "{\"nome\":" + q(r.getString(1)) + ",\"email\":" + q(r.getString(2))
                + ",\"perfil\":" + q(r.getString(3)) + "}");
        }
    }

    static void senha(HttpExchange ex) throws Exception {
        exigir(ex, "POST");
        Sessao s = auth(ex);
        var f = form(ex);
        String nova = f.getOrDefault("nova", "");
        if (nova.length() < 8) throw new Erro(400, "A nova senha precisa ter 8 caracteres ou mais.");
        try (var c = db()) {
            String atual;
            try (var p = c.prepareStatement("SELECT senha_hash FROM usuario WHERE id_usuario = ?")) {
                p.setInt(1, s.id());
                var r = p.executeQuery(); r.next();
                atual = r.getString(1);
            }
            if (!confere(f.getOrDefault("atual", ""), atual)) throw new Erro(400, "Senha atual incorreta.");
            byte[] salt = new byte[16];
            new SecureRandom().nextBytes(salt);
            try (var p = c.prepareStatement("UPDATE usuario SET senha_hash = ? WHERE id_usuario = ?")) {
                p.setString(1, hash(nova, salt)); p.setInt(2, s.id());
                p.executeUpdate();
            }
        }
        responder(ex, 200, "{\"ok\":true}");
    }

    static void enderecos(HttpExchange ex) throws Exception {
        Sessao s = auth(ex);
        if (ex.getRequestMethod().equals("GET")) {
            var sb = new StringBuilder("[");
            try (var c = db(); var p = c.prepareStatement("SELECT * FROM endereco WHERE id_usuario = ? ORDER BY id_endereco")) {
                p.setInt(1, s.id());
                var r = p.executeQuery();
                while (r.next()) {
                    if (sb.length() > 1) sb.append(",");
                    sb.append("{\"id\":").append(r.getInt("id_endereco"));
                    for (String k : CAMPOS_END) sb.append(",\"").append(k).append("\":").append(q(r.getString(k)));
                    sb.append("}");
                }
            }
            responder(ex, 200, sb.append("]").toString());
            return;
        }
        exigir(ex, "POST");
        var f = form(ex);
        String cep = f.getOrDefault("cep", "").trim(), uf = f.getOrDefault("uf", "").trim().toUpperCase();
        if (!cep.matches("\\d{5}-?\\d{3}")) throw new Erro(400, "CEP inválido.");
        for (String k : new String[]{"rua", "numero", "bairro", "cidade"})
            if (f.getOrDefault(k, "").isBlank()) throw new Erro(400, "Preencha todos os campos obrigatórios.");
        if (!uf.matches("[A-Z]{2}")) throw new Erro(400, "UF inválida (use 2 letras).");
        try (var c = db()) {
            try (var p = c.prepareStatement("SELECT COUNT(*) FROM endereco WHERE id_usuario = ?")) {
                p.setInt(1, s.id());
                var r = p.executeQuery(); r.next();
                if (r.getInt(1) >= 5) throw new Erro(400, "Limite de 5 endereços salvos.");
            }
            try (var p = c.prepareStatement("INSERT INTO endereco (id_usuario, cep, rua, numero, complemento, bairro, cidade, uf) VALUES (?,?,?,?,?,?,?,?)")) {
                p.setInt(1, s.id()); p.setString(2, cep);
                p.setString(3, f.get("rua").trim()); p.setString(4, f.get("numero").trim());
                p.setString(5, f.getOrDefault("complemento", "").trim());
                p.setString(6, f.get("bairro").trim()); p.setString(7, f.get("cidade").trim()); p.setString(8, uf);
                p.executeUpdate();
            }
        }
        responder(ex, 201, "{\"ok\":true}");
    }

    static void removerEndereco(HttpExchange ex) throws Exception {
        exigir(ex, "POST");
        Sessao s = auth(ex);
        int id = Integer.parseInt(form(ex).getOrDefault("id", ""));
        try (var c = db(); var p = c.prepareStatement("DELETE FROM endereco WHERE id_endereco = ? AND id_usuario = ?")) {
            p.setInt(1, id); p.setInt(2, s.id());
            if (p.executeUpdate() == 0) throw new Erro(404, "Endereço não encontrado.");
        }
        responder(ex, 200, "{\"ok\":true}");
    }

    // ---------- Infraestrutura ----------
    static void rota(HttpServer s, String caminho, Rota r) {
        s.createContext(caminho, ex -> {
            try {
                var h = ex.getResponseHeaders();
                h.add("Access-Control-Allow-Origin", "*");
                h.add("Access-Control-Allow-Headers", "Content-Type, Authorization");
                h.add("Access-Control-Allow-Methods", "GET, POST, OPTIONS");
                if (ex.getRequestMethod().equals("OPTIONS")) { ex.sendResponseHeaders(204, -1); return; }
                r.tratar(ex);
            } catch (Erro e) {
                responder(ex, e.codigo, "{\"erro\":" + q(e.getMessage()) + "}");
            } catch (IllegalArgumentException | ArrayIndexOutOfBoundsException e) {
                responder(ex, 400, "{\"erro\":\"Dados inválidos.\"}");
            } catch (Exception e) {
                e.printStackTrace();
                responder(ex, 500, "{\"erro\":\"Erro interno do servidor.\"}");
            } finally {
                ex.close();
            }
        });
    }

    static void exigir(HttpExchange ex, String metodo) {
        if (!ex.getRequestMethod().equals(metodo)) throw new Erro(405, "Use o método " + metodo + ".");
    }
    static Sessao auth(HttpExchange ex) {
        String h = ex.getRequestHeaders().getFirst("Authorization");
        Sessao s = (h != null && h.startsWith("Bearer ")) ? SESSOES.get(h.substring(7)) : null;
        if (s == null) throw new Erro(401, "Faça login para continuar.");
        return s;
    }
    static Connection db() throws SQLException { return DriverManager.getConnection(DB_URL, DB_USER, DB_PASS); }
    static String env(String k, String padrao) { String v = System.getenv(k); return v == null ? padrao : v; }

    static Map<String, String> form(HttpExchange ex) throws IOException {
        String corpo = new String(ex.getRequestBody().readAllBytes(), StandardCharsets.UTF_8);
        Map<String, String> m = new HashMap<>();
        for (String par : corpo.split("&")) {
            if (par.isEmpty()) continue;
            String[] kv = par.split("=", 2);
            m.put(URLDecoder.decode(kv[0], StandardCharsets.UTF_8), kv.length > 1 ? URLDecoder.decode(kv[1], StandardCharsets.UTF_8) : "");
        }
        return m;
    }
    static void responder(HttpExchange ex, int codigo, String json) throws IOException {
        byte[] b = json.getBytes(StandardCharsets.UTF_8);
        ex.getResponseHeaders().set("Content-Type", "application/json; charset=utf-8");
        ex.sendResponseHeaders(codigo, b.length);
        ex.getResponseBody().write(b);
    }
    static String q(String s) {
        return s == null ? "null" : "\"" + s.replace("\\", "\\\\").replace("\"", "\\\"").replace("\n", "\\n").replace("\r", "") + "\"";
    }

    // Senha: PBKDF2 com sal aleatório (nunca guardamos a senha em texto)
    static String hash(String senha, byte[] salt) throws Exception {
        var spec = new PBEKeySpec(senha.toCharArray(), salt, 120_000, 256);
        byte[] h = SecretKeyFactory.getInstance("PBKDF2WithHmacSHA256").generateSecret(spec).getEncoded();
        return Base64.getEncoder().encodeToString(salt) + ":" + Base64.getEncoder().encodeToString(h);
    }
    static boolean confere(String senha, String guardado) throws Exception {
        byte[] salt = Base64.getDecoder().decode(guardado.split(":")[0]);
        return MessageDigest.isEqual(hash(senha, salt).getBytes(), guardado.getBytes());
    }
}