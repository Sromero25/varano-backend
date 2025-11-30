const express = require('express');
const router = express.Router();
const connection = require('../DB/database');

// GET
router.get("/", (req, res) => {
    const query = `
        SELECT p.*, c.nombre as categoria_nombre, m.nombre as marca_nombre
        FROM productos p
        LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
        LEFT JOIN marcas m ON p.id_marca = m.id_marca
        WHERE p.activo = 1
    `;

    connection.query(query, (err, results) => {
        if (err) {
            console.error('Error en GET /productos:', err);
            return res.status(500).json({ error: "Error del servidor" });
        }
        res.json(results);
    });
});

// GETBYID
router.get("/:id", (req, res) => {
    const { id } = req.params;
    const query = `
        SELECT p.*, c.nombre as categoria_nombre, m.nombre as marca_nombre
        FROM productos p
        LEFT JOIN categorias c ON p.id_categoria = c.id_categoria
        LEFT JOIN marcas m ON p.id_marca = m.id_marca
        WHERE p.id_producto = ? AND p.activo = 1
    `;

    connection.query(query, [id], (err, results) => {
        if (err) return res.status(500).json(err);
        if (results.length === 0) return res.status(404).json({ message: "Producto no encontrado" });
        res.json(results[0]);
    });
});

// POST
router.post("/", (req, res) => {
    const { nombre, descripcion, precio, precio_descuento, id_categoria, id_marca, material, color, genero, destacado } = req.body;

    const query = `
        INSERT INTO productos(nombre, descripcion, precio, precio_descuento, id_categoria, id_marca, material, color, genero, destacado)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    connection.query(query, [nombre, descripcion, precio, precio_descuento, id_categoria, id_marca, material, color, genero, destacado], (err, result) => {
        if (err) return res.status(500).json(err);
        
        const inventoryQuery = `
            INSERT INTO inventario(id_producto, talla, cantidad, cantidad_minima)
            VALUES (?, 0, 0, 5)
        `;
        
        connection.query(inventoryQuery, [result.insertId], (err) => {
            if (err) {
                console.error('Error creating inventory:', err);
                // No devolver error para no afectar la creación del producto
            }
            res.json({ message: "Producto creado", id: result.insertId });
        });
    });
});

// PUT
router.put("/:id", (req, res) => {
    const { id } = req.params;
    const { 
        nombre, descripcion, precio, precio_descuento, 
        id_categoria, id_marca, material, color, genero, activo, destacado 
    } = req.body;

    const query = `
        UPDATE productos
        SET nombre=?, descripcion=?, precio=?, precio_descuento=?, id_categoria=?, 
            id_marca=?, material=?, color=?, genero=?, activo=?, destacado=?
        WHERE id_producto=?
    `;

    connection.query(query, [
        nombre, descripcion, precio, precio_descuento, id_categoria, 
        id_marca, material, color, genero, activo, destacado, id
    ], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Producto no encontrado" });
        res.json({ message: "Producto actualizado" });
    });
});

// DELETE
router.delete("/:id", (req, res) => {
    const { id } = req.params;

    const query = "UPDATE productos SET activo = 0 WHERE id_producto = ?";

    connection.query(query, [id], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Producto no encontrado" });
        res.json({ message: "Producto eliminado" });
    });
});

module.exports = router;