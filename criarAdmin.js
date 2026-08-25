const bcrypt = require("bcryptjs");
const db = require("./database");

async function criarAdmin() {

    try {

        const senhaCriptografada =
            await bcrypt.hash("123456", 10);

        await db.query(

            `INSERT INTO administradores
            (nome, email, senha)
            VALUES (?, ?, ?)`,

            [
                "Administrador",
                "admin@loja.com",
                senhaCriptografada
            ]

        );

        console.log("✅ Administrador criado com sucesso!");

        process.exit();

    } catch (erro) {

        console.error("❌ Erro:", erro.message);

        process.exit();

    }

}

criarAdmin();
