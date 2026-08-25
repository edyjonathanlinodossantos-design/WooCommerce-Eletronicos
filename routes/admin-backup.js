const multer = require("multer");
const path = require("path");
const express = require("express");
const router = express.Router();
const db = require("../database");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const autenticar = require("../middlewares/auth");

const storage = multer.diskStorage({

    destination: function(req, file, cb){

        cb(null, "uploads/");

    },

    filename: function(req, file, cb){

        const nome =
            Date.now() +
            path.extname(file.originalname);

        cb(null, nome);

    }

});

const upload = multer({storage});

// ===============================
// LISTAR PRODUTOS
// ===============================
router.get("/produtos", async (req, res) => {
    try {

        const [produtos] = await db.query(
            "SELECT * FROM produtos ORDER BY id DESC"
        );

        res.json(produtos);

    } catch (erro) {

        res.status(500).json({
            erro: erro.message
        });

    }
});

// ===============================
// CADASTRAR PRODUTO
// ===============================
router.post("/produtos", autenticar, async (req, res) => {

    try {

        const {
            nome,
            descricao,
            preco,
            estoque,
            categoria,
            imagem
        } = req.body;

        await db.query(

            `INSERT INTO produtos
            (nome, descricao, preco, estoque, categoria, imagem)
            VALUES (?, ?, ?, ?, ?, ?)`,

            [
                nome,
                descricao,
                preco,
                estoque,
                categoria,
                imagem
            ]

        );

        res.json({

            sucesso: true,
            mensagem: "Produto cadastrado com sucesso!"

        });

    } catch (erro) {

        res.status(500).json({
            erro: erro.message
        });

    }

});

// ===============================
// ATUALIZAR PRODUTO
// ===============================
router.post("/produtos", autenticar, async (req, res) => {

    try {

        const {
            nome,
            descricao,
            preco,
            estoque,
            categoria,
            imagem
        } = req.body;

        await db.query(

            `UPDATE produtos SET
                nome = ?,
                descricao = ?,
                preco = ?,
                estoque = ?,
                categoria = ?,
                imagem = ?
             WHERE id = ?`,

            [
                nome,
                descricao,
                preco,
                estoque,
                categoria,
                imagem,
                req.params.id
            ]

        );

        res.json({

            sucesso: true,
            mensagem: "Produto atualizado com sucesso!"

        });

    } catch (erro) {

        res.status(500).json({
            erro: erro.message
        });

    }

});

// ===============================
// EXCLUIR PRODUTO
// ===============================
router.post("/produtos", autenticar, async (req, res) => {

    try {

        await db.query(

            "DELETE FROM produtos WHERE id = ?",

            [req.params.id]

        );

        res.json({

            sucesso: true,
            mensagem: "Produto excluído com sucesso!"

        });

    } catch (erro) {

        res.status(500).json({
            erro: erro.message
        });

    }

});

// Upload de imagem
router.post("/produtos", autenticar, async (req, res) => {

    if (!req.file) {
        return res.status(400).json({
            erro: "Nenhuma imagem enviada."
        });
    }

    res.json({
        sucesso: true,
        arquivo: req.file.filename
    });

});

router.post("/login", async (req, res) => {

    try {

        const { email, senha } = req.body;

        const [usuarios] = await db.query(

            "SELECT * FROM administradores WHERE email = ?",

            [email]

        );

        if (usuarios.length === 0) {

            return res.status(401).json({
                sucesso: false,
                mensagem: "E-mail ou senha inválidos."
            });

        }

        const administrador = usuarios[0];

        const senhaCorreta = await bcrypt.compare(
            senha,
            administrador.senha
        );

        if (!senhaCorreta) {

            return res.status(401).json({
                sucesso: false,
                mensagem: "E-mail ou senha inválidos."
            });

        }

        const token = jwt.sign(

            {
                id: administrador.id,
                email: administrador.email
            },

            process.env.JWT_SECRET,

            {
                expiresIn: "24h"
            }

        );

        res.json({

            sucesso: true,

            mensagem: "Login realizado com sucesso.",

            token

        });

    }

    catch (erro) {

        res.status(500).json({

            sucesso: false,

            erro: erro.message

        });

    }

});

module.exports = router;
