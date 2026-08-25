require("dotenv").config();

const path = require("path");
const express = require("express");
const cors = require("cors");

// Importa a conexão com o banco
require("./database");

const produtosRoutes = require("./routes/produtos");
const adminRoutes = require("./routes/admin");
const pedidosRoutes = require("./routes/pedidos");

const app = express();

app.use(cors());
app.use(express.json());

app.use(
    express.static(
        "/data/data/com.termux/files/home/storage/downloads/LojaVirtual"
    )
);

// Disponibiliza a pasta de uploads
app.use(
    "/uploads",
    express.static(path.join(__dirname, "uploads"))
);

// Rotas
app.use("/api/produtos", produtosRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/pedidos", pedidosRoutes);

// Página inicial
app.get("/", (req, res) => {
    res.json({
        projeto: "WooCommerce Eletrônicos",
        status: "API funcionando"
    });
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log(`Servidor iniciado na porta ${PORT}`);
});
