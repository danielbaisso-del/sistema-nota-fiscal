-- Script SQL inicial para criar as tabelas mínimas
CREATE DATABASE IF NOT EXISTS sistema_nf;
USE sistema_nf;
CREATE TABLE IF NOT EXISTS categorias (
  id VARCHAR(36) PRIMARY KEY,
  nome VARCHAR(100) NOT NULL
);

CREATE TABLE IF NOT EXISTS produtos (
  id VARCHAR(36) PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  sku VARCHAR(100),
  preco_unidade DECIMAL(10,2) NOT NULL DEFAULT 0,
  preco_kg DECIMAL(10,2) DEFAULT NULL,
  por_peso TINYINT(1) DEFAULT 0,
  custo DECIMAL(10,2) DEFAULT 0,
  estoque INT DEFAULT 0,
  estoque_gramas INT DEFAULT NULL,
  min_stock INT DEFAULT 0,
  categoria_id VARCHAR(36) DEFAULT NULL,
  imagem VARCHAR(500) DEFAULT NULL,
  FOREIGN KEY (categoria_id) REFERENCES categorias(id)
);

CREATE TABLE IF NOT EXISTS vendas (
  id VARCHAR(36) PRIMARY KEY,
  data_abertura DATETIME NOT NULL,
  data_fechamento DATETIME DEFAULT NULL,
  total DECIMAL(12,2) NOT NULL DEFAULT 0,
  itens INT DEFAULT 0,
  mesa VARCHAR(50) DEFAULT NULL,
  cliente_nome VARCHAR(255) DEFAULT NULL,
  status VARCHAR(50) DEFAULT 'aberta',
  desconto_percentual DECIMAL(6,2) DEFAULT 0,
  desconto_valor DECIMAL(12,2) DEFAULT 0,
  pagamento_metodo VARCHAR(50) DEFAULT NULL
);

CREATE TABLE IF NOT EXISTS itens_venda (
  id VARCHAR(36) PRIMARY KEY,
  venda_id VARCHAR(36) NOT NULL,
  produto_id VARCHAR(36) DEFAULT NULL,
  nome VARCHAR(255) NOT NULL,
  quantidade INT DEFAULT 1,
  peso_gramas INT DEFAULT NULL,
  preco_unitario DECIMAL(12,2) NOT NULL,
  total_item DECIMAL(12,2) NOT NULL,
  FOREIGN KEY (venda_id) REFERENCES vendas(id),
  FOREIGN KEY (produto_id) REFERENCES produtos(id)
);

CREATE TABLE IF NOT EXISTS clientes (
  id VARCHAR(36) PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  telefone VARCHAR(50)
);
