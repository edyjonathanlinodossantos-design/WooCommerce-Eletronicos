async function carregarProdutos() {
    const resposta = await fetch("http://localhost:3000/api/produtos");
    const produtos = await resposta.json();

    const catalogo = document.getElementById("catalogo");
    catalogo.innerHTML = "";

    produtos.forEach(produto => {
        catalogo.innerHTML += `
            <div class="produto">
                <img src="imagens/${produto.imagem}" alt="${produto.nome}">
                <h3>${produto.nome}</h3>
                <p>${produto.descricao}</p>
                <strong>R$ ${Number(produto.preco).toFixed(2)}</strong>
                <button onclick="adicionarCarrinho(${produto.id})">
                    Comprar
                </button>
            </div>
        `;
    });
}

carregarProdutos();

async function login(){

    const email = document.getElementById("email").value;
    const senha = document.getElementById("senha").value;


    const resposta = await fetch("http://localhost:3000/admin/login",{

        method:"POST",

        headers:{
            "Content-Type":"application/json"
        },

        body:JSON.stringify({
            email,
            senha
        })

    });


    const dados = await resposta.json();


    if(resposta.ok){

        localStorage.setItem(
            "token",
            dados.token
        );


        alert("Login realizado com sucesso!");

        alert("Indo para o painel");

window.location.href="./admin.html";

    }else{

        alert(dados.mensagem);

    }

}
