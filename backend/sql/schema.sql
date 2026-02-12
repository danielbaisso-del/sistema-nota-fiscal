-- Script SQL inicial para criar as tabelas mínimas
CREATE DATABASE IF NOT EXISTS sistema_nf;
USE sistema_nf;

CREATE TABLE IF NOT EXISTS produtos (
  id VARCHAR(36) PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  sku VARCHAR(100),
  preco DECIMAL(10,2) NOT NULL DEFAULT 0,
  custo DECIMAL(10,2) DEFAULT 0,
  estoque INT DEFAULT 0,
  min_stock INT DEFAULT 0,
  categoria VARCHAR(100),
  imagem VARCHAR(500)
);

CREATE TABLE IF NOT EXISTS vendas (
  id VARCHAR(36) PRIMARY KEY,
  data_venda DATETIME NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  itens INT DEFAULT 0,
  cliente VARCHAR(255),
  status VARCHAR(50) DEFAULT 'completed'
);

CREATE TABLE IF NOT EXISTS clientes (
  id VARCHAR(36) PRIMARY KEY,
  nome VARCHAR(255) NOT NULL,
  email VARCHAR(255),
  telefone VARCHAR(50)
);
