function obterSacola() {
  try {
    return JSON.parse(localStorage.getItem("sacola")) || [];
  } catch {
    return [];
  }
}

function salvarSacola(sacola) {
  localStorage.setItem("sacola", JSON.stringify(sacola));
  atualizarContadorSacola();
}

function atualizarContadorSacola() {
  const contador = document.getElementById("contador-sacola");
  if (!contador) return;

  const totalItens = obterSacola().reduce((soma, item) => soma + Number(item.quantidade || 0), 0);
  contador.textContent = totalItens;
}

function formatarPreco(valor) {
  return Number(valor || 0).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL"
  });
}

function calcularPrecoComDesconto(preco, desconto = 0) {
  if (!desconto || desconto <= 0) return preco;
  return preco - (preco * desconto) / 100;
}

function irParaDetalhesProduto(id) {
  window.location.href = `/html/produto.html?id=${encodeURIComponent(id)}`;
}

document.addEventListener("DOMContentLoaded", atualizarContadorSacola);
