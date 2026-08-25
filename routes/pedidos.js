const express = require("express");
const router = express.Router();

const pool = require("../database");
const ASAAS_BASE_URL = process.env.ASAAS_BASE_URL;
const ASAAS_API_KEY = process.env.ASAAS_API_KEY;

router.post("/", async (req, res) => {

    try {

        const {
            nome_cliente,
            email_cliente,
            telefone_cliente,
            cpf_cnpj,
            cep,
            endereco,
            numero,
            bairro,
            cidade,
            estado,
            pagamento,
            observacoes,
            total,
            itens
        } = req.body;


        if (
            !nome_cliente ||
            !email_cliente ||
            !telefone_cliente ||
            !cep ||
            !endereco ||
            !numero ||
            !bairro ||
            !cidade ||
            !estado ||
            !pagamento ||
            !total ||
            !itens ||
            !itens.length
        ) {

            return res.status(400).json({
                mensagem: "Dados do pedido incompletos."
            });

        }


        const conexao =
            await pool.getConnection();


        try {

            await conexao.beginTransaction();


            const [resultado] =
                await conexao.query(
                    `
                    INSERT INTO pedidos (
                        nome_cliente,
                        email_cliente,
                        telefone_cliente,
                        cep,
                        endereco,
                        numero,
                        bairro,
                        cidade,
                        estado,
                        pagamento,
                        observacoes,
                        total
                    )
                    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                    `,
                    [
                        nome_cliente,
                        email_cliente,
                        telefone_cliente,
                        cep,
                        endereco,
                        numero,
                        bairro,
                        cidade,
                        estado,
                        pagamento,
                        observacoes || "",
                        total
                    ]
                );


            const pedidoId =
                resultado.insertId;


            for (const item of itens) {

                await conexao.query(
                    `
                    INSERT INTO itens_pedido (
                        pedido_id,
                        produto_id,
                        nome_produto,
                        quantidade,
                        preco
                    )
                    VALUES (?, ?, ?, ?, ?)
                    `,
                    [
                        pedidoId,
                        item.produto_id,
                        item.nome_produto,
                        item.quantidade,
                        item.preco
                    ]
                );

            }

// ==========================================
// ASAAS - CRIAR CLIENTE
// ==========================================

const respostaCliente = await fetch(
    `${ASAAS_BASE_URL}/customers`,
    {
        method: "POST",

        headers: {
            "Content-Type": "application/json",
            "User-Agent":
                "WooCommerce-Eletronicos/1.0 (Node.js; sandbox)",
            "access_token": ASAAS_API_KEY
        },

        body: JSON.stringify({
    name: nome_cliente,
    email: email_cliente,
    phone: telefone_cliente,
    cpfCnpj: cpf_cnpj,

    externalReference:
        `pedido-${pedidoId}`
})
    }
);

const clienteAsaas =
    await respostaCliente.json();

if (!respostaCliente.ok) {

    console.error(
        "Erro ao criar cliente no Asaas:",
        clienteAsaas
    );

    throw new Error(
        clienteAsaas.errors?.[0]?.description ||
        "Erro ao criar cliente no Asaas."
    );
}


// ==========================================
// ASAAS - CRIAR COBRANÇA PIX
// ==========================================

const dataVencimento =
    new Date();

dataVencimento.setDate(
    dataVencimento.getDate() + 1
);

const dueDate =
    dataVencimento
        .toISOString()
        .split("T")[0];


const respostaPagamento =
    await fetch(
        `${ASAAS_BASE_URL}/payments`,
        {
            method: "POST",

            headers: {
                "Content-Type": "application/json",
                "User-Agent":
                    "WooCommerce-Eletronicos/1.0 (Node.js; sandbox)",
                "access_token": ASAAS_API_KEY
            },

            body: JSON.stringify({

                customer:
                    clienteAsaas.id,

                billingType:
                    "PIX",

                value:
                    Number(total),

                dueDate:

                    dueDate,

                description:
                    `Pedido #${pedidoId} - WooCommerce Eletrônicos`,

                externalReference:
                    String(pedidoId)
            })
        }
    );


const pagamentoAsaas =
    await respostaPagamento.json();


if (!respostaPagamento.ok) {

    console.error(
        "Erro ao criar cobrança no Asaas:",
        pagamentoAsaas
    );

    throw new Error(
        pagamentoAsaas.errors?.[0]?.description ||
        "Erro ao criar cobrança no Asaas."
    );
}


// ==========================================
// ASAAS - OBTER QR CODE PIX
// ==========================================

const respostaPix =
    await fetch(
        `${ASAAS_BASE_URL}/payments/${pagamentoAsaas.id}/pixQrCode`,
        {
            method: "GET",

            headers: {
                "User-Agent":
                    "WooCommerce-Eletronicos/1.0 (Node.js; sandbox)",
                "access_token": ASAAS_API_KEY
            }
        }
    );


const dadosPix =
    await respostaPix.json();


if (!respostaPix.ok) {

    console.error(
        "Erro ao obter QR Code:",
        dadosPix
    );

    throw new Error(
        dadosPix.errors?.[0]?.description ||
        "Erro ao obter QR Code PIX."
    );
}


// ==========================================
// SALVAR DADOS DO ASAAS NO PEDIDO
// ==========================================

await conexao.query(
    `
    UPDATE pedidos
    SET
        asaas_customer_id = ?,
        asaas_payment_id = ?,
        pix_payload = ?,
        pix_qr_code = ?
    WHERE id = ?
    `,
    [
        clienteAsaas.id,
        pagamentoAsaas.id,
        dadosPix.payload,
        dadosPix.encodedImage,
        pedidoId
    ]
);

            await conexao.commit();


            res.status(201).json({

    mensagem:
        "Pedido criado com sucesso.",

    pedido_id:
        pedidoId,

    pagamento: {
        tipo: "PIX",

        status:
            pagamentoAsaas.status,

        asaas_payment_id:
            pagamentoAsaas.id,

        pix_payload:
            dadosPix.payload,

        pix_qr_code:
            dadosPix.encodedImage,

        pix_expiracao:
            dadosPix.expirationDate
    }

});


        } catch (erro) {

            await conexao.rollback();

            throw erro;

        } finally {

            conexao.release();

        }


    } catch (erro) {

        console.error(
            "Erro ao criar pedido:",
            erro
        );

        res.status(500).json({

            mensagem:
                "Erro ao criar pedido."

        });

    }

});

router.get("/", async (req, res) => {

    try {

        const [pedidos] = await pool.query(`
            SELECT
                id,
                nome_cliente,
                email_cliente,
                telefone_cliente,
                pagamento,
                total,
                status,
                criado_em
            FROM pedidos
            ORDER BY id DESC
        `);

        for (const pedido of pedidos) {

            const [itens] = await pool.query(`
                SELECT
                    produto_id,
                    nome_produto,
                    quantidade,
                    preco
                FROM itens_pedido
                WHERE pedido_id = ?
            `, [pedido.id]);

            pedido.itens = itens;
        }

        res.json(pedidos);

    } catch (erro) {

        console.error(
            "Erro ao carregar pedidos:",
            erro
        );

        res.status(500).json({
            mensagem: "Erro ao carregar pedidos."
        });

    }

});

router.put("/:id/status", async (req, res) => {

    const { id } = req.params;
    const { status } = req.body;

    const statusPermitidos = [
        "Pendente",
        "Pago",
        "Enviado",
        "Concluído",
        "Cancelado"
    ];

    if (!statusPermitidos.includes(status)) {

        return res.status(400).json({
            mensagem: "Status inválido."
        });

    }

    try {

        const [resultado] = await pool.query(
            `
            UPDATE pedidos
            SET status = ?
            WHERE id = ?
            `,
            [status, id]
        );

        if (resultado.affectedRows === 0) {

            return res.status(404).json({
                mensagem: "Pedido não encontrado."
            });

        }

        res.json({
            mensagem: "Status atualizado com sucesso.",
            pedido_id: Number(id),
            status: status
        });

    } catch (erro) {

        console.error(
            "Erro ao atualizar status:",
            erro
        );

        res.status(500).json({
            mensagem: "Erro ao atualizar status."
        });

    }

});

// ==========================================
// WEBHOOK ASAAS
// ==========================================

router.post("/asaas/webhook", async (req, res) => {

    try {

        const evento = req.body;

        console.log(
            "Webhook Asaas recebido:",
            evento.event
        );

        if (!evento || !evento.event) {

            return res.status(400).json({
                mensagem: "Evento inválido."
            });

        }

        const eventosPagamento = [
            "PAYMENT_RECEIVED",
            "PAYMENT_CONFIRMED"
        ];

        if (
            !eventosPagamento.includes(
                evento.event
            )
        ) {

            return res.json({
                recebido: true,
                processado: false
            });

        }

        const pagamento =
            evento.payment;

        if (!pagamento || !pagamento.id) {

            return res.status(400).json({
                mensagem:
                    "Pagamento não encontrado no evento."
            });

        }

        const paymentId =
            pagamento.id;

        const [resultado] =
            await pool.query(
                `
                UPDATE pedidos
                SET status = 'Pago'
                WHERE asaas_payment_id = ?
                `,
                [paymentId]
            );

        console.log(
            "Pedido atualizado:",
            paymentId,
            "linhas:",
            resultado.affectedRows
        );

        res.json({
            recebido: true,
            processado: true,
            payment_id: paymentId,
            pedidos_atualizados:
                resultado.affectedRows
        });

    } catch (erro) {

        console.error(
            "Erro no webhook Asaas:",
            erro
        );

        res.status(500).json({
            mensagem:
                "Erro ao processar webhook."
        });

    }

});

module.exports = router;
