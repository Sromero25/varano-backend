const mysql = require('mysql2');

const connection = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: 'root',
    database: 'Varano'
});

connection.connect((err) => {
    if (err) {
        console.error('Error conectando a MySQL:', err);
        process.exit(1);
    }
    console.log('Conexión exitosa a MySQL');
});

// Manejo de errores de conexión
connection.on('error', (err) => {
    console.error('Error de MySQL:', err);
    if (err.code === 'PROTOCOL_CONNECTION_LOST') {
        console.error('La conexión con la base de datos se perdió');
    } else {
        throw err;
    }
});

module.exports = connection;
