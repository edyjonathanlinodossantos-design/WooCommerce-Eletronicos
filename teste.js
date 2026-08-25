<!DOCTYPE html>
<html lang="pt-BR">

<head>

<meta charset="UTF-8">

<meta name="viewport"
content="width=device-width, initial-scale=1.0">

<title>Painel Administrativo - WooCommerce Eletrônicos</title>

<link rel="stylesheet" href="style.css">

<style>

*{
    margin:0;
    padding:0;
    box-sizing:border-box;
}

body{
    font-family:Arial,Helvetica,sans-serif;
    background:#f4f4f4;
}

header{
    background:#111;
    color:#fff;
    padding:20px;
    text-align:center;
}

.container{
    max-width:1000px;
    margin:30px auto;
    background:#fff;
    padding:25px;
    border-radius:10px;
    box-shadow:0 5px 15px rgba(0,0,0,.1);
}

h2{
    margin-bottom:15px;
}

input,
textarea,
select,
button{

    width:100%;
    padding:12px;
    margin:10px 0;
    font-size:16px;

}

textarea{
    resize:vertical;
    min-height:120px;
}

button{

    background:#0066cc;
    color:white;
    border:none;
    border-radius:6px;
    cursor:pointer;
    transition:.3s;

}

button:hover{

    background:#004c99;

}

#preview{

    width:220px;
    margin-top:15px;
    border-radius:8px;
    display:none;

}

.card{

    border:1px solid #ddd;
    border-radius:8px;
    padding:15px;
    margin-top:20px;
    background:#fafafa;

}

.card img{

    width:140px;
    border-radius:8px;
    margin-bottom:10px;

}

.acoes{

    margin-top:15px;

}

.acoes button{

    width:auto;
    margin-right:10px;
    padding:10px 18px;

}

.btnEditar{

    background:#28a745;

}

.btnEditar:hover{

    background:#218838;

}

.btnExcluir{

    background:#dc3545;

}

.btnExcluir:hover{

    background:#c82333;

}

</style>

</head>

<body>

<header>

<h1>

WooCommerce Eletrônicos

</h1>

<p>

Painel Administrativo

</p>

</header>

<div class="container">

<h2>

Cadastrar Produto

</h2>

<input
id="nome"
placeholder="Nome do produto">

<textarea
id="descricao"
placeholder="Descrição do produto"></textarea>

<input
id="preco"
type="number"
step="0.01"
placeholder="Preço">

<input
id="estoque"
type="number"
placeholder="Quantidade em estoque">

<select id="categoria">

<option value="Smartphones">
Smartphones
</option>

<option value="Notebooks">
Notebooks
</option>

<option value="TVs">
TVs
</option>

<option value="Games">
Games
</option>

<option value="Áudio">
Áudio
</option>

<option value="Acessórios">
Acessórios
</option>

</select>

<label>

Imagem do produto

</label>

<input
type="file"
id="imagem"
accept="image/*">

<img id="preview" alt="Pré-visualização da imagem">

<button
onclick="cadastrarProduto()">

Cadastrar Produto

</button>

<hr style="margin:35px 0;">

<h2>

produtos cadastrado

</h2>

<div id="listaProdutos">

</div>

</div>

<script>

const token = localStorage.getItem("token");

let produtos = [];


async function carregarProdutos(){

    alert("Carregar produtos funcionando");

    try{

        const resposta = await fetch(
            "http://127.0.0.1:3000/api/admin/produtos",
            {
                headers:{
                    "Authorization":"Bearer " + token
                }
            }
        );


        produtos = await resposta.json();


        const lista =
        document.getElementById("listaProdutos");


        lista.innerHTML = "";


        produtos.forEach(produto => {


            lista.innerHTML += `

            <div class="card">

            <img 
            src="http://127.0.0.1:3000/uploads/${produto.imagem}"
            width="140">


            <h3>${produto.nome}</h3>

            <p>${produto.descricao}</p>

            <p>
            Categoria: ${produto.categoria}
            </p>

            <p>
            Preço:
            R$ ${Number(produto.preco)
            .toFixed(2)
            .replace(".",",")}
            </p>

            <p>
            Estoque:
            ${produto.estoque}
            </p>

            </div>

            `;

        });


    }catch(erro){

        alert(
        "Erro ao carregar produtos: "
        + erro.message
        );

    }

}

async function cadastrarProduto(){

alert("A função cadastrarProduto iniciou");

    const produto = {

        nome: document.getElementById("nome").value,

        descricao: document.getElementById("descricao").value,

        preco: document.getElementById("preco").value,

        estoque: document.getElementById("estoque").value,

        categoria: document.getElementById("categoria").value,

        imagem: ""

    };


    try{

        const resposta = await fetch(
            "http://127.0.0.1:3000/api/admin/produtos",
            {

                method:"POST",

                headers:{
                    "Content-Type":"application/json",
                    "Authorization":"Bearer " + token
                },

                body:JSON.stringify(produto)

            }
        );


        const dados = await resposta.json();


        if(resposta.ok){

            alert("Produto cadastrado com sucesso!");

            carregarProdutos();

        }else{

            alert(dados.mensagem || "Erro ao cadastrar produto");

        }


    }catch(erro){

        alert("Erro: " + erro.message);

    }

}

carregarProdutos(); 

