let produtos = [];
let produtosFiltrados = [];

document.addEventListener("DOMContentLoaded", async () => {
  await carregarProdutos();
  configurarFiltros();
  exibirProdutos(produtos);
});

async function carregarProdutos() {
  try {
    const resposta = await fetch("/produtos/florescer_chique_produtos.json");
    if (!resposta.ok) throw new Error("Não foi possível carregar o catálogo.");

    produtos = await resposta.json();
    produtosFiltrados = [...produtos];
  } catch (erro) {
    console.error("Erro ao carregar produtos:", erro);
    const container = document.getElementById("catalogo-lista");
    container.innerHTML = '<p class="estado-vazio">Não foi possível carregar o catálogo agora.</p>';
  }
}

function configurarFiltros() {
  const filtroCategoria = document.getElementById("filtro-categoria");
  const filtroOrdem = document.getElementById("filtro-ordem");
  if (!filtroCategoria || !filtroOrdem) return;

  filtroCategoria.addEventListener("change", filtrar);
  filtroOrdem.addEventListener("change", filtrar);
}

function filtrar() {
  const categoria = document.getElementById("filtro-categoria").value.toLowerCase();
  const ordem = document.getElementById("filtro-ordem").value;

  produtosFiltrados = produtos.filter(produto => {
    return categoria === "todos" || produto.categoria?.toLowerCase() === categoria;
  });

  const ordenadores = {
    maior_preco: (a, b) => b.preco - a.preco,
    menor_preco: (a, b) => a.preco - b.preco,
    destaques: (a, b) => Number(b.destaque) - Number(a.destaque)
  };

  if (ordenadores[ordem]) {
    produtosFiltrados.sort(ordenadores[ordem]);
  }

  exibirProdutos(produtosFiltrados);
}

function exibirProdutos(lista) {
  const container = document.getElementById("catalogo-lista");
  container.innerHTML = "";

  if (!lista.length) {
    container.innerHTML = '<p class="estado-vazio">Nenhum produto encontrado com esses filtros.</p>';
    return;
  }

  lista.forEach(produto => container.appendChild(criarCardCatalogo(produto)));
}

function criarCardCatalogo(produto) {
  const card = document.createElement("article");
  card.className = "card";

  const emPromocao = produto.promocao === true && Number(produto.desconto) > 0;
  const precoFinal = calcularPrecoComDesconto(produto.preco, produto.desconto);

  card.innerHTML = `
    <div class="card-imagem">
      ${emPromocao ? `<span class="selo-promocao">-${produto.desconto}%</span>` : ""}
      <img src="${produto.imagem}" alt="${produto.nome}" loading="lazy">
    </div>
    <div class="card-body">
      <h3>${produto.nome}</h3>
      ${emPromocao ? `<p class="preco-antigo">${formatarPreco(produto.preco)}</p>` : ""}
      <p class="preco-novo">${formatarPreco(precoFinal)}</p>
      <button type="button" data-produto-id="${produto.id}">Ver detalhes</button>
    </div>
  `;

  card.querySelector("button").addEventListener("click", () => irParaDetalhesProduto(produto.id));
  return card;
}
