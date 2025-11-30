const express = require('express');
const router = express.Router();
const connection = require('../DB/database');


router.get("/", (req, res) => {
    console.log('GET /inventario ejecutándose');
    const query = `
        SELECT i.*, p.nombre as producto_nombre, p.precio, m.nombre as marca_nombre
        FROM inventario i
        LEFT JOIN productos p ON i.id_producto = p.id_producto
        LEFT JOIN marcas m ON p.id_marca = m.id_marca
        ORDER BY p.nombre, i.talla
    `;

    connection.query(query, (err, results) => {
        if (err) {
            console.error('Error en GET /inventario:', err);
            return res.status(500).json({ error: "Error del servidor" });
        }
        console.log(`Registros de inventario encontrados: ${results.length}`);
        res.json(results);
    });
});

// GET inventario por producto
router.get("/producto/:id", (req, res) => {
    const { id } = req.params;
    const query = `
        SELECT i.*, p.nombre as producto_nombre
        FROM inventario i
        LEFT JOIN productos p ON i.id_producto = p.id_producto
        WHERE i.id_producto = ?
    `;

    connection.query(query, [id], (err, results) => {
        if (err) {
            console.error('Error en GET /inventario:', err);
            return res.status(500).json({ error: "Error del servidor" });
        }
        res.json(results);
    });
});

// PUT actualizar inventario
router.put("/:id", (req, res) => {
    const { id } = req.params;
    const { cantidad, cantidad_minima, ubicacion } = req.body;

    const query = `
        UPDATE inventario
        SET cantidad=?, cantidad_minima=?, ubicacion=?
        WHERE id_inventario=?
    `;

    connection.query(query, [cantidad, cantidad_minima, ubicacion, id], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Registro de inventario no encontrado" });
        res.json({ message: "Inventario actualizado" });
    });
});

// POST agregar stock
router.post("/", (req, res) => {
    const { id_producto, talla, cantidad, cantidad_minima, ubicacion } = req.body;

    if (!id_producto || !talla || cantidad === undefined) {
        return res.status(400).json({ error: "Producto, talla y cantidad son requeridos" });
    }

    const query = `
        INSERT INTO inventario(id_producto, talla, cantidad, cantidad_minima, ubicacion)
        VALUES (?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
        cantidad = cantidad + VALUES(cantidad),
        cantidad_minima = VALUES(cantidad_minima),
        ubicacion = VALUES(ubicacion)
    `;

    connection.query(query, [id_producto, talla, cantidad, cantidad_minima || 5, ubicacion], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Inventario actualizado" });
    });
});

module.exports = router;