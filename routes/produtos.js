const express = require("express");
const router = express.Router();
const db = require("../database");

// Listar todos os produtos
router.get("/", async (req, res) => {
    try {
        const [produtos] = await db.query("SELECT * FROM produtos");
        res.json(produtos);
    } catch (erro) {
        res.status(500).json({ erro: erro.message });
    }
});

module.exports = router;
