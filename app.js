const express = require("express");
const cors = require("cors");
const app = express();
const connection = require('./DB/database');
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Importar rutas
const marcasRoutes = require('./routes/marcas');
const categoriasRoutes = require('./routes/categorias');
const productosRoutes = require('./routes/productos');
const clientesRoutes = require('./routes/clientes');
const pedidosRoutes = require('./routes/pedidos');
const inventarioRoutes = require('./routes/inventario');

// Montar rutas
app.use('/marcas', marcasRoutes);
app.use('/categorias', categoriasRoutes);
app.use('/productos', productosRoutes);
app.use('/clientes', clientesRoutes);
app.use('/pedidos', pedidosRoutes);
app.use('/inventario', inventarioRoutes);

// Ruta raíz
app.get("/", (req, res) => {
    res.json({ 
        message: "API Varano funcionando correctamente",
        rutas: {
            marcas: "/marcas",
            categorias: "/categorias", 
            productos: "/productos",
            clientes: "/clientes",
            pedidos: "/pedidos",
            inventario: "/inventario"
        }
    });
});

// Manejo de rutas no encontradas
app.use((req, res) => {
    res.status(404).json({ 
        error: "Ruta no encontrada",
        method: req.method,
        url: req.originalUrl
    });
});

app.listen(PORT, () => {
    console.log(`Servidor iniciado en http://localhost:${PORT}`);
});