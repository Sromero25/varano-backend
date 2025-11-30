const express = require('express');
const router = express.Router();
const connection = require('../DB/database');

// GET todos los clientes
router.get("/", (req, res) => {
    const query = "SELECT * FROM clientes WHERE activo = 1";

    connection.query(query, (err, results) => {
        if (err) {
            console.error('Error en GET /clientes:', err);
            return res.status(500).json({ error: "Error del servidor" });
        }
        res.json(results);
    });
});

// GET cliente por ID
router.get("/:id", (req, res) => {
    const { id } = req.params;
    const query = "SELECT * FROM clientes WHERE id_cliente = ? AND activo = 1";

    connection.query(query, [id], (err, results) => {
        if (err) return res.status(500).json(err);
        if (results.length === 0) return res.status(404).json({ message: "Cliente no encontrado" });
        res.json(results[0]);
    });
});

// POST crear cliente
router.post("/", (req, res) => {
    const { nombre, apellido, email, telefono, direccion, ciudad, codigo_postal } = req.body;

    if (!nombre || !apellido || !email) {
        return res.status(400).json({ error: "Nombre, apellido y email son requeridos" });
    }

    const query = `
        INSERT INTO clientes(nombre, apellido, email, telefono, direccion, ciudad, codigo_postal)
        VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    connection.query(query, [nombre, apellido, email, telefono, direccion, ciudad, codigo_postal], (err, result) => {
        if (err) {
            if (err.code === 'ER_DUP_ENTRY') {
                return res.status(400).json({ error: "El email ya está registrado" });
            }
            return res.status(500).json(err);
        }
        res.json({ message: "Cliente creado", id: result.insertId });
    });
});

// PUT actualizar cliente
router.put("/:id", (req, res) => {
    const { id } = req.params;
    const { nombre, apellido, email, telefono, direccion, ciudad, codigo_postal, activo } = req.body;

    const query = `
        UPDATE clientes
        SET nombre=?, apellido=?, email=?, telefono=?, direccion=?, ciudad=?, codigo_postal=?, activo=?
        WHERE id_cliente=?
    `;

    connection.query(query, [nombre, apellido, email, telefono, direccion, ciudad, codigo_postal, activo, id], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Cliente no encontrado" });
        res.json({ message: "Cliente actualizado" });
    });
});

// DELETE cliente
router.delete("/:id", (req, res) => {
    const { id } = req.params;

    const query = "UPDATE clientes SET activo = 0 WHERE id_cliente = ?";

    connection.query(query, [id], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Cliente no encontrado" });
        res.json({ message: "Cliente eliminado" });
    });
});

module.exports = router;