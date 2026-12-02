-- Banco do AgricoShop (PostgreSQL)
-- Sem Docker: crie o banco antes (CREATE DATABASE agricoshop;) e execute este arquivo dentro dele.
CREATE TABLE IF NOT EXISTS usuario (
  id_usuario SERIAL PRIMARY KEY,
  nome       VARCHAR(120) NOT NULL,
  email      VARCHAR(120) NOT NULL UNIQUE,
  senha_hash VARCHAR(255) NOT NULL,
  perfil     VARCHAR(10) NOT NULL DEFAULT 'cliente' CHECK (perfil IN ('cliente','admin'))
);

CREATE TABLE IF NOT EXISTS endereco (
  id_endereco SERIAL PRIMARY KEY,
  id_usuario  INT NOT NULL REFERENCES usuario(id_usuario),
  cep VARCHAR(9) NOT NULL, rua VARCHAR(120) NOT NULL, numero VARCHAR(10) NOT NULL, complemento VARCHAR(60),
  bairro VARCHAR(60) NOT NULL, cidade VARCHAR(60) NOT NULL, uf CHAR(2) NOT NULL
);

CREATE TABLE IF NOT EXISTS produto (
  id_produto   SERIAL PRIMARY KEY,
  nome         VARCHAR(100) NOT NULL,
  preco        NUMERIC(10,2) NOT NULL,
  preco_antigo NUMERIC(10,2),
  un           VARCHAR(20) NOT NULL,
  categoria    VARCHAR(40) NOT NULL,
  icone        VARCHAR(20),
  origem       VARCHAR(60),
  colheita     INT DEFAULT 0,
  estoque      INT NOT NULL DEFAULT 0,
  descricao    VARCHAR(200),
  oferta       BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS pedido (
  id_pedido    SERIAL PRIMARY KEY,
  id_usuario   INT NOT NULL REFERENCES usuario(id_usuario),
  data_pedido  TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  total        NUMERIC(10,2) NOT NULL,
  frete        NUMERIC(10,2) NOT NULL,
  pagamento    VARCHAR(30) NOT NULL,
  data_entrega DATE NOT NULL,
  horario      VARCHAR(30) NOT NULL,
  cep VARCHAR(9), rua VARCHAR(120), numero VARCHAR(10), complemento VARCHAR(60),
  bairro VARCHAR(60), cidade VARCHAR(60), uf CHAR(2),
  status       VARCHAR(20) NOT NULL DEFAULT 'Em preparo'
);

CREATE TABLE IF NOT EXISTS item_pedido (
  id_pedido       INT NOT NULL REFERENCES pedido(id_pedido),
  id_produto      INT NOT NULL REFERENCES produto(id_produto),
  quantidade      INT NOT NULL,
  preco_negociado NUMERIC(10,2) NOT NULL,
  PRIMARY KEY (id_pedido, id_produto)
);

CREATE TABLE IF NOT EXISTS devolucao (
  id_devolucao     SERIAL PRIMARY KEY,
  id_pedido        INT NOT NULL UNIQUE REFERENCES pedido(id_pedido),
  motivo           VARCHAR(120) NOT NULL,
  data_solicitacao TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO produto (id_produto, nome, preco, preco_antigo, un, categoria, icone, origem, colheita, estoque, descricao, oferta) VALUES
(1,'Maçã Fuji',7.90,9.90,'kg','Frutas','🍎','Fraiburgo (SC)',2,120,'Maçã doce e crocante, ótima para comer ao natural.',TRUE),
(2,'Alface crespa',3.50,NULL,'unidade','Verduras','🥬','Ibiúna (SP)',1,80,'Folhas macias e frescas, ideais para saladas.',FALSE),
(3,'Morango',12.90,15.90,'bandeja','Frutas','🍓','Atibaia (SP)',1,45,'Morangos vermelhos e doces, vendidos em bandeja.',TRUE),
(4,'Cereja',39.90,NULL,'kg','Frutas','🍒','Caldas (MG)',3,20,'Cereja selecionada, perfeita para sobremesas.',FALSE),
(5,'Uva Itália',14.90,18.90,'kg','Frutas','🍇','Petrolina (PE)',2,90,'Uva doce e sem sementes, em cachos.',TRUE),
(6,'Limão Taiti',5.90,NULL,'kg','Frutas','🍋','Bebedouro (SP)',2,150,'Limão suculento, ótimo para sucos e temperos.',FALSE),
(7,'Banana prata',6.50,7.90,'kg','Frutas','🍌','Registro (SP)',2,200,'Banana prata fresca, no ponto certo de maturação.',TRUE),
(8,'Abacaxi pérola',8.90,NULL,'unidade','Frutas','🍍','Frutal (MG)',3,60,'Abacaxi doce e aromático, pronto para consumo.',FALSE),
(9,'Tomate',6.90,NULL,'kg','Vegetais','🍅','Mogi das Cruzes (SP)',1,110,'Tomate firme e saboroso para saladas e molhos.',FALSE),
(10,'Rosa vermelha',4.50,NULL,'unidade','Flores','🌹','Holambra (SP)',1,70,'Rosa vermelha de haste longa, cultivada em estufa.',FALSE),
(11,'Suco de laranja',8.90,NULL,'litro','Bebidas','🧃','Araraquara (SP)',1,40,'Suco natural de laranja, sem conservantes.',FALSE),
(12,'Orégano',3.90,NULL,'pacote','Temperos e Condimentos','🌿','Santa Maria (RS)',5,100,'Orégano desidratado para pizzas, molhos e carnes.',FALSE)
ON CONFLICT (id_produto) DO NOTHING;

-- acerta a sequência, já que os produtos acima foram inseridos com id fixo
SELECT setval(pg_get_serial_sequence('produto','id_produto'), (SELECT MAX(id_produto) FROM produto));