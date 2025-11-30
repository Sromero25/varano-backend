const express = require('express');
const router = express.Router();
const connection = require('../DB/database');

// GET
router.get("/", (req, res) => {
    const query = "SELECT * FROM categorias WHERE activo = 1";

    connection.query(query, (err, results) => {
        if (err) {
            console.error('Error en GET /categorias:', err);
            return res.status(500).json({ error: "Error del servidor" });
        }
        res.json(results);
    });
});

// GETBYID
router.get("/:id", (req, res) => {
    const { id } = req.params;
    const query = "SELECT * FROM categorias WHERE id_categoria = ? AND activo = 1";

    connection.query(query, [id], (err, results) => {
        if (err) return res.status(500).json(err);
        if (results.length === 0) return res.status(404).json({ message: "Categoría no encontrada" });
        res.json(results[0]);
    });
});

// POST
router.post("/", (req, res) => {
    const { nombre, descripcion } = req.body;

    if (!nombre) {
        return res.status(400).json({ error: "El nombre es requerido" });
    }

    const query = `
        INSERT INTO categorias(nombre, descripcion)
        VALUES (?, ?)
    `;

    connection.query(query, [nombre, descripcion], (err, result) => {
        if (err) return res.status(500).json(err);
        res.json({ message: "Categoría creada", id: result.insertId });
    });
});

// PUT
router.put("/:id", (req, res) => {
    const { id } = req.params;
    const { nombre, descripcion, activo } = req.body;

    const query = `
        UPDATE categorias
        SET nombre=?, descripcion=?, activo=?
        WHERE id_categoria=?
    `;

    connection.query(query, [nombre, descripcion, activo, id], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Categoría no encontrada" });
        res.json({ message: "Categoría actualizada" });
    });
});

// DELETE
router.delete("/:id", (req, res) => {
    const { id } = req.params;

    const query = "UPDATE categorias SET activo = 0 WHERE id_categoria = ?";

    connection.query(query, [id], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Categoría no encontrada" });
        res.json({ message: "Categoría eliminada" });
    });
});

module.exports = router;