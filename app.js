let autoCarouselInterval;
let isMoving = false;

document.addEventListener("DOMContentLoaded", () => {
  iniciarHero();
  carregarProdutosDestaque();
});

function iniciarHero() {
  const track = document.getElementById("hero-track");
  if (!track) return;

  const total = track.children.length;
  let indice = 0;

  setInterval(() => {
    indice = (indice + 1) % total;
    track.style.transform = `translateX(-${indice * 100}%)`;
  }, 4800);
}

async function carregarProdutosDestaque() {
  const produtosTrack = document.getElementById("produtos-track");
  if (!produtosTrack) return;

  try {
    const resposta = await fetch("/produtos/florescer_chique_produtos.json");
    if (!resposta.ok) throw new Error("Não foi possível carregar o catálogo.");

    const produtos = await resposta.json();
    const destaques = produtos.filter(produto => produto.destaque === true);

    produtosTrack.innerHTML = "";

    if (!destaques.length) {
      produtosTrack.innerHTML = '<p class="estado-vazio">Nenhum destaque disponível no momento.</p>';
      return;
    }

    destaques.forEach(produto => produtosTrack.appendChild(criarCardProduto(produto)));
    iniciarCarrosselProdutos(produtosTrack);
  } catch (erro) {
    console.error("Erro ao carregar produtos:", erro);
    produtosTrack.innerHTML = '<p class="estado-vazio">Não foi possível carregar os destaques agora.</p>';
  }
}

function criarCardProduto(produto) {
  const card = document.createElement("article");
  card.className = "produtos-card";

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

function iniciarCarrosselProdutos(track) {
  const btnPrev = document.getElementById("btn-prev");
  const btnNext = document.getElementById("btn-next");
  if (!btnPrev || !btnNext || track.children.length < 2) return;

  const getCardWidth = () => {
    const card = track.firstElementChild;
    const gap = parseFloat(getComputedStyle(track).gap) || 0;
    return card.getBoundingClientRect().width + gap;
  };

  function moverParaDireita() {
    if (isMoving || !track.firstElementChild) return;
    isMoving = true;

    track.style.transition = "transform 0.5s ease";
    track.style.transform = `translateX(-${getCardWidth()}px)`;

    setTimeout(() => {
      track.style.transition = "none";
      track.appendChild(track.firstElementChild);
      track.style.transform = "translateX(0)";
      isMoving = false;
    }, 500);
  }

  function moverParaEsquerda() {
    if (isMoving || !track.lastElementChild) return;
    isMoving = true;

    track.style.transition = "none";
    track.insertBefore(track.lastElementChild, track.firstElementChild);
    track.style.transform = `translateX(-${getCardWidth()}px)`;

    requestAnimationFrame(() => {
      track.style.transition = "transform 0.5s ease";
      track.style.transform = "translateX(0)";
    });

    setTimeout(() => {
      isMoving = false;
    }, 500);
  }

  function resetAuto() {
    clearInterval(autoCarouselInterval);
    autoCarouselInterval = setInterval(moverParaDireita, 4200);
  }

  btnNext.addEventListener("click", () => {
    resetAuto();
    moverParaDireita();
  });

  btnPrev.addEventListener("click", () => {
    resetAuto();
    moverParaEsquerda();
  });

  autoCarouselInterval = setInterval(moverParaDireita, 4200);
}
