const express = require("express");
const cors = require("cors");
const pool = require("./db");

const app = express();

// Middleware
app.use(cors());
app.use(express.json());


// =========================
// Prueba de funcionamiento
// =========================
app.get("/hola-mundo", (req, res) => {
    res.send("API Libros funcionando");
});


// =========================
// Obtener todos los libros
// =========================
app.get("/libros", async (req, res) => {
    try {

        const resultado = await pool.query(
            "SELECT * FROM libros ORDER BY id"
        );

        res.json(resultado.rows);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: error.message
        });

    }
});


// =========================
// Obtener libro por ID
// =========================
app.get("/libros/:id", async (req, res) => {

    try {

        const { id } = req.params;

        const resultado = await pool.query(
            "SELECT * FROM libros WHERE id=$1",
            [id]
        );

        if (resultado.rows.length === 0) {

            return res.status(404).json({
                mensaje: "Libro no encontrado"
            });

        }

        res.json(resultado.rows[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: error.message
        });

    }

});


// =========================
// Agregar libro
// =========================
app.post("/libros", async (req, res) => {

    try {

        const { titulo, autor } = req.body;

        const resultado = await pool.query(

            "INSERT INTO libros(titulo,autor) VALUES($1,$2) RETURNING *",

            [titulo, autor]

        );

        res.status(201).json(resultado.rows[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: error.message
        });

    }

});


// =========================
// Actualizar libro
// =========================
app.put("/libros/:id", async (req, res) => {

    try {

        const { id } = req.params;
        const { titulo, autor } = req.body;

        const resultado = await pool.query(

            "UPDATE libros SET titulo=$1, autor=$2 WHERE id=$3 RETURNING *",

            [titulo, autor, id]

        );

        if (resultado.rows.length === 0) {

            return res.status(404).json({
                mensaje: "Libro no encontrado"
            });

        }

        res.json(resultado.rows[0]);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: error.message
        });

    }

});


// =========================
// Eliminar libro
// =========================
app.delete("/libros/:id", async (req, res) => {

    try {

        const { id } = req.params;

        const resultado = await pool.query(

            "DELETE FROM libros WHERE id=$1 RETURNING *",

            [id]

        );

        if (resultado.rows.length === 0) {

            return res.status(404).json({
                mensaje: "Libro no encontrado"
            });

        }

        res.json({
            mensaje: "Libro eliminado correctamente"
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            error: error.message
        });

    }

});


// =========================
// Manejo de errores
// =========================
process.on("uncaughtException", (err) => {
    console.error("Error no controlado:", err);
});

process.on("unhandledRejection", (err) => {
    console.error("Promesa rechazada:", err);
});


// =========================
// Servidor
// =========================
const PORT = 5013;

app.listen(PORT, "0.0.0.0", () => {

    console.log(`Servidor escuchando en http://localhost:${PORT}`);

});
