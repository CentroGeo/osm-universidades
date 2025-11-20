require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require("cors");

const app = express();
const PORT = process.env.PORT || 3000;

//cors
app.use(cors());

// Middleware
app.use(express.json());

// Rutas
app.use('/', require('./routes/eduNameStrict.routes'));

// Inicio de servidor
app.listen(PORT, () => console.log(`Servidor en http://localhost:${PORT}`));
