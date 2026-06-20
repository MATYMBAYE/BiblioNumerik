const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();

const { swaggerUi, swaggerSpec } = require('./swagger');
const errorMiddleware = require('./middlewares/error');

const app = express();

// Middlewares
app.use(cors());
app.use(express.json());

// Serve static uploads
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Swagger Documentation Route
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Base Route
app.get("/", (req, res) => {
    res.json({
        message: "API BiblioNumerik opérationnelle",
        docs: "/api-docs"
    });
});

// API Routes
app.use('/api', require('./routes/api'));

// Error handler (MUST be registered last)
app.use(errorMiddleware);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Serveur démarré sur le port ${PORT}`);
    console.log(`Documentation Swagger disponible sur http://localhost:${PORT}/api-docs`);
});

console.log("SERVER.JS CHARGÉ");