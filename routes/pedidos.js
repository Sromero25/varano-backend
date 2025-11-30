const express = require('express');
const router = express.Router();
const connection = require('../DB/database');

// GET todos los pedidos con información del cliente
router.get("/", (req, res) => {
    const query = `
        SELECT p.*, c.nombre as cliente_nombre, c.apellido as cliente_apellido, c.email
        FROM pedidos p
        LEFT JOIN clientes c ON p.id_cliente = c.id_cliente
        ORDER BY p.fecha_pedido DESC
    `;

    connection.query(query, (err, results) => {
        if (err) {
            console.error('Error en GET /pedidos:', err);
            return res.status(500).json({ error: "Error del servidor" });
        }
        res.json(results);
    });
});

// GET pedido por ID con detalles
router.get("/:id", (req, res) => {
    const { id } = req.params;
    
    const pedidoQuery = `
        SELECT p.*, c.nombre as cliente_nombre, c.apellido as cliente_apellido, c.email
        FROM pedidos p
        LEFT JOIN clientes c ON p.id_cliente = c.id_cliente
        WHERE p.id_pedido = ?
    `;

    const detallesQuery = `
        SELECT d.*, pr.nombre as producto_nombre
        FROM detalles_pedido d
        LEFT JOIN productos pr ON d.id_producto = pr.id_producto
        WHERE d.id_pedido = ?
    `;

    connection.query(pedidoQuery, [id], (err, pedidoResults) => {
        if (err) return res.status(500).json(err);
        if (pedidoResults.length === 0) return res.status(404).json({ message: "Pedido no encontrado" });

        connection.query(detallesQuery, [id], (err, detallesResults) => {
            if (err) return res.status(500).json(err);
            
            const pedido = pedidoResults[0];
            pedido.detalles = detallesResults;
            
            res.json(pedido);
        });
    });
});

// POST crear pedido
router.post("/", async (req, res) => {
    const { id_cliente, total, direccion_envio, metodo_pago, notas, detalles } = req.body;

    if (!id_cliente || !total || !direccion_envio || !detalles || !Array.isArray(detalles)) {
        return res.status(400).json({ error: "Datos incompletos para crear el pedido" });
    }

    const connection = await connection.getConnection();
    
    try {
        await connection.beginTransaction();

        // Insertar pedido
        const pedidoQuery = `
            INSERT INTO pedidos(id_cliente, total, direccion_envio, metodo_pago, notas)
            VALUES (?, ?, ?, ?, ?)
        `;
        
        const [pedidoResult] = await connection.query(pedidoQuery, [id_cliente, total, direccion_envio, metodo_pago, notas]);
        const id_pedido = pedidoResult.insertId;

        // Insertar detalles del pedido
        for (const detalle of detalles) {
            const detalleQuery = `
                INSERT INTO detalles_pedido(id_pedido, id_producto, talla, precio_unitario, cantidad, subtotal)
                VALUES (?, ?, ?, ?, ?, ?)
            `;
            await connection.query(detalleQuery, [
                id_pedido, detalle.id_producto, detalle.talla, 
                detalle.precio_unitario, detalle.cantidad, detalle.subtotal
            ]);
        }

        await connection.commit();
        res.json({ message: "Pedido creado", id: id_pedido });

    } catch (err) {
        await connection.rollback();
        console.error('Error creando pedido:', err);
        res.status(500).json({ error: "Error creando pedido" });
    } finally {
        connection.release();
    }
});

// PUT actualizar estado del pedido
router.put("/:id/estado", (req, res) => {
    const { id } = req.params;
    const { estado } = req.body;

    const query = "UPDATE pedidos SET estado = ? WHERE id_pedido = ?";

    connection.query(query, [estado, id], (err, result) => {
        if (err) return res.status(500).json(err);
        if (result.affectedRows === 0) return res.status(404).json({ message: "Pedido no encontrado" });
        res.json({ message: "Estado del pedido actualizado" });
    });
});

module.exports = router;