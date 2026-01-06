CREATE DATABASE BarTech;
GO

USE BarTech;
GO

/* =========================
   USUARIOS
========================= */
CREATE TABLE usuarios (
    id_usuario INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(100) NOT NULL,
    usuario NVARCHAR(50) NOT NULL,
    password NVARCHAR(100) NOT NULL,
    rol NVARCHAR(50) NOT NULL,
    CONSTRAINT PK_usuarios PRIMARY KEY (id_usuario),
    CONSTRAINT UQ_usuarios_usuario UNIQUE (usuario)
);

/* =========================
   CLIENTES
========================= */
CREATE TABLE clientes (
    id_cliente INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(100),
    telefono NVARCHAR(20),
    fecha_registro DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_clientes PRIMARY KEY (id_cliente)
);

/* =========================
   MESAS
========================= */
CREATE TABLE mesas (
    id_mesa INT IDENTITY(1,1) NOT NULL,
    numero INT NOT NULL,
    estado NVARCHAR(50) NOT NULL DEFAULT 'libre',
    CONSTRAINT PK_mesas PRIMARY KEY (id_mesa)
);

/* =========================
   CATEGORÍAS
========================= */
CREATE TABLE categorias (
    id_categoria INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(50) NOT NULL,
    CONSTRAINT PK_categorias PRIMARY KEY (id_categoria)
);

/* =========================
   BEBIDAS
========================= */
CREATE TABLE bebidas (
    id_bebida INT IDENTITY(1,1) NOT NULL,
    nombre NVARCHAR(100) NOT NULL,
    precio DECIMAL(10,2) NOT NULL,
    id_categoria INT NOT NULL,
    CONSTRAINT PK_bebidas PRIMARY KEY (id_bebida),
    CONSTRAINT FK_bebidas_categoria
        FOREIGN KEY (id_categoria)
        REFERENCES categorias(id_categoria)
        ON UPDATE CASCADE
        ON DELETE NO ACTION
);

/* =========================
   PEDIDOS
========================= */
CREATE TABLE pedidos (
    id_pedido INT IDENTITY(1,1) NOT NULL,
    id_cliente INT NOT NULL,
    id_mesa INT NOT NULL,
    fecha DATETIME NOT NULL DEFAULT GETDATE(),
    estado NVARCHAR(50) NOT NULL DEFAULT 'pendiente',
    total DECIMAL(10,2),
    CONSTRAINT PK_pedidos PRIMARY KEY (id_pedido),
    CONSTRAINT FK_pedidos_cliente
        FOREIGN KEY (id_cliente)
        REFERENCES clientes(id_cliente)
        ON UPDATE CASCADE
        ON DELETE NO ACTION,
    CONSTRAINT FK_pedidos_mesa
        FOREIGN KEY (id_mesa)
        REFERENCES mesas(id_mesa)
        ON UPDATE CASCADE
        ON DELETE NO ACTION
);

/* =========================
   DETALLE PEDIDO
========================= */
CREATE TABLE detalle_pedido (
    id_detalle INT IDENTITY(1,1) NOT NULL,
    id_pedido INT NOT NULL,
    id_bebida INT NOT NULL,
    cantidad INT NOT NULL,
    subtotal DECIMAL(10,2) NOT NULL,
    CONSTRAINT PK_detalle_pedido PRIMARY KEY (id_detalle),
    CONSTRAINT FK_detalle_pedido_pedido
        FOREIGN KEY (id_pedido)
        REFERENCES pedidos(id_pedido)
        ON DELETE CASCADE,
    CONSTRAINT FK_detalle_pedido_bebida
        FOREIGN KEY (id_bebida)
        REFERENCES bebidas(id_bebida)
        ON DELETE NO ACTION
);

/* =========================
   PAGOS
========================= */
CREATE TABLE pagos (
    id_pago INT IDENTITY(1,1) NOT NULL,
    id_pedido INT NOT NULL,
    metodo NVARCHAR(50) NOT NULL,
    estado NVARCHAR(50) NOT NULL,
    fecha DATETIME NOT NULL DEFAULT GETDATE(),
    CONSTRAINT PK_pagos PRIMARY KEY (id_pago),
    CONSTRAINT FK_pagos_pedido
        FOREIGN KEY (id_pedido)
        REFERENCES pedidos(id_pedido)
        ON DELETE NO ACTION
);

/* =========================
   CONTROL DE SALIDA / QR
========================= */
CREATE TABLE qr_salidas (
    id_qr INT IDENTITY(1,1) NOT NULL,
    id_pedido INT NOT NULL,
    codigo_qr NVARCHAR(255) NOT NULL,
    usado BIT NOT NULL DEFAULT 0,
    fecha_generado DATETIME NOT NULL DEFAULT GETDATE(),
    fecha_usado DATETIME NULL,
    CONSTRAINT PK_qr_salidas PRIMARY KEY (id_qr),
    CONSTRAINT FK_qr_salidas_pedido
        FOREIGN KEY (id_pedido)
        REFERENCES pedidos(id_pedido)
        ON DELETE CASCADE
);
