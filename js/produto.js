document.addEventListener("DOMContentLoaded", carregarProdutoSelecionado);

async function carregarProdutoSelecionado() {
  const params = new URLSearchParams(window.location.search);
  const idProduto = params.get("id");
  const info = document.getElementById("info-produto");

  if (!idProduto) {
    info.innerHTML = '<p class="produto-descricao">Produto não encontrado.</p>';
    return;
  }

  try {
    const resposta = await fetch("/produtos/florescer_chique_produtos.json");
    if (!resposta.ok) throw new Error("Não foi possível carregar o produto.");

    const produtos = await resposta.json();
    const produto = produtos.find(item => String(item.id) === String(idProduto));

    if (!produto) {
      info.innerHTML = '<p class="produto-descricao">Produto não encontrado.</p>';
      return;
    }

    document.title = `${produto.nome} | Florescer Chique`;
    exibirDetalhesProduto(produto);
  } catch (erro) {
    console.error("Erro ao carregar produto:", erro);
    info.innerHTML = '<p class="produto-descricao">Erro ao carregar produto.</p>';
  }
}

function exibirDetalhesProduto(produto) {
  const imagensContainer = document.getElementById("imagens-produto");
  const infoContainer = document.getElementById("info-produto");
  const imagens = produto.imagens?.length ? produto.imagens : [produto.imagem];
  const emPromocao = produto.promocao === true && Number(produto.desconto) > 0;
  const precoFinal = calcularPrecoComDesconto(produto.preco, produto.desconto);

  imagensContainer.innerHTML = `
    <section class="carrossel" aria-label="Imagens do produto">
      ${emPromocao ? '<span class="selo-promocao-produto">Promoção</span>' : ""}
      <button class="anterior" type="button" aria-label="Imagem anterior">&#10094;</button>
      <div class="imagens">
        ${imagens.map((img, index) => `
          <img src="${img}" class="imagem-carrossel ${index === 0 ? "ativa" : ""}" alt="${produto.nome}" loading="${index === 0 ? "eager" : "lazy"}">
        `).join("")}
      </div>
      <button class="proximo" type="button" aria-label="Próxima imagem">&#10095;</button>
    </section>
  `;

  infoContainer.innerHTML = `
    <p class="produto-id">Código: ${produto.id}</p>
    <h1 class="produto-titulo">${produto.nome}</h1>
    <p class="produto-descricao">${produto.descricao}</p>
    <p class="produto-preco">
      ${emPromocao ? `<span class="preco-antigo">${formatarPreco(produto.preco)}</span>` : ""}
      <strong class="preco-novo">${formatarPreco(precoFinal)}</strong>
      ${emPromocao ? `<span class="badge-desconto">${produto.desconto}% OFF</span>` : ""}
    </p>
    <ul class="lista-cuidados">
      <li>Hipoalergênica, leve e confortável.</li>
      <li>Alta durabilidade e brilho prolongado.</li>
      <li>Evite água, suor e produtos químicos.</li>
      <li>Limpe com flanela macia e guarde em local seco.</li>
      <li>Garantia de 7 dias para troca por defeito de fabricação.</li>
    </ul>
    <div class="acoes-produto">
      <button class="botao-sacola" type="button">Adicionar à sacola</button>
    </div>
  `;

  infoContainer.querySelector(".botao-sacola").addEventListener("click", () => {
    adicionarProduto(produto, precoFinal);
    alert("Produto adicionado à sacola.");
  });

  configurarCarrosselProduto();
}

function configurarCarrosselProduto() {
  let indice = 0;
  const imagens = document.querySelectorAll(".imagem-carrossel");
  const anterior = document.querySelector(".anterior");
  const proximo = document.querySelector(".proximo");

  if (imagens.length <= 1) {
    anterior.hidden = true;
    proximo.hidden = true;
    return;
  }

  function mostrar(novoIndice) {
    indice = (novoIndice + imagens.length) % imagens.length;
    imagens.forEach((img, index) => img.classList.toggle("ativa", index === indice));
  }

  anterior.addEventListener("click", () => mostrar(indice - 1));
  proximo.addEventListener("click", () => mostrar(indice + 1));
}

function adicionarProduto(produto, precoFinal) {
  const sacola = obterSacola();
  const existente = sacola.find(item => item.id === produto.id);

  if (existente) {
    existente.quantidade += 1;
  } else {
    sacola.push({
      id: produto.id,
      nome: produto.nome,
      preco: precoFinal,
      imagem: produto.imagem,
      quantidade: 1
    });
  }

  salvarSacola(sacola);
}
