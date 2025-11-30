const express = require('express');
const router = express.Router();
const connection = require('../DB/database');

// GET
router.get("/", (req, res) => {
    const query = "SELECT * FROM marcas WHERE activo = 1";

    connection.query(query, (err, results) => {
        if (err) {
            console.error('Error en GET /marcas:', err);
            return res.status(500).json({ error: "Error del servidor" });
        }
        res.json(results);
    });
});

// GETBYID
router.get("/:id", (req, res) => {
    const { id } = req.params;
    const query = "SELECT * FROM marcas WHERE id_marca = ? AND activo = 1";

    connection.query(query, [id], (err, results) => {
        if (err) return res.status(500).json(err);
        if (results.length === 0) return res.status(404).json({ message: "Marca no encontrada" });
        res.json(results[0]);
    });
});

// POST
router.post("/", (req, res) => {
    const { nombre, descripcion, logo_url } = req.body;

    if (!nombre) {
        return res.status(400).json({ error: "El nombre es requerido" });
    }

    const query = `
        INSERT INTO marcas(nombre, descripcion, logo_url)
        VALUES (?, ?, ?)
    `;

    connection.query(query, [nombre, descripcion, logo_url], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Marca creada", id: result.insertId });
    });
});

// PUT
router.put("/:id", (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion, logo_url, activo } = req.body;

    const query = `
        UPDATE marcas
        SET nombre=?, descripcion=?, logo_url=?, activo=?
        WHERE id_marca=?
    `;

    connection.query(query, [nombre, descripcion, logo_url, activo, id], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Marca no encontrada" });
        res.json({ message: "Marca actualizada" });
    });
});

// DELETE
router.delete("/:id", (req, res) => {
    const { id } = req.params;

    const query = "UPDATE marcas SET activo = 0 WHERE id_marca = ?";

    connection.query(query, [id], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Marca no encontrada" });
        res.json({ message: "Marca eliminada (lógica)" });
    });
});

module.exports = router;