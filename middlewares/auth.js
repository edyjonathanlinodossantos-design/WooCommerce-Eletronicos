const jwt = require("jsonwebtoken");

function autenticar(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader) {

        return res.status(401).json({
            sucesso: false,
            mensagem: "Token não informado."
        });

    }

    const partes = authHeader.split(" ");

    if (partes.length !== 2) {

        return res.status(401).json({
            sucesso: false,
            mensagem: "Token inválido."
        });

    }

    const token = partes[1];

    try {

        const dados = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.usuario = dados;

        next();

    } catch (erro) {

        return res.status(401).json({
            sucesso: false,
            mensagem: "Token expirado ou inválido."
        });

    }

}

module.exports = autenticar;
