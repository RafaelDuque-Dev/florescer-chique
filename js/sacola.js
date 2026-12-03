const WHATSAPP_NUMERO = "5511989065804";

document.addEventListener("DOMContentLoaded", renderizarSacola);

function renderizarSacola() {
  const lista = document.getElementById("lista-sacola");
  if (!lista) return;

  const sacola = obterSacola();

  if (!sacola.length) {
    lista.innerHTML = '<p class="sacola-vazia">Sua sacola está vazia.</p>';
    return;
  }

  lista.innerHTML = sacola.map((item, index) => `
    <article class="item-sacola">
      <div class="item-sacola__produto">
        <img src="${item.imagem}" alt="${item.nome}">
        <div>
          <strong>${item.nome}</strong>
          <span>Quantidade: ${item.quantidade}</span>
          <span>Total: ${formatarPreco(item.preco * item.quantidade)}</span>
        </div>
      </div>
      <button type="button" onclick="removerItem(${index})">Remover</button>
    </article>
  `).join("");
}

function removerItem(index) {
  const sacola = obterSacola();
  sacola.splice(index, 1);
  salvarSacola(sacola);
  renderizarSacola();
}

function enviarSacolaWhatsApp() {
  const sacola = obterSacola();

  if (!sacola.length) {
    alert("Sua sacola está vazia.");
    return;
  }

  const linhas = sacola.map(item => {
    return `- ${item.nome} (x${item.quantidade}) - ${formatarPreco(item.preco * item.quantidade)}`;
  });

  const total = sacola.reduce((soma, item) => soma + item.preco * item.quantidade, 0);
  const mensagem = [
    "Olá! Tenho interesse nos seguintes produtos:",
    "",
    ...linhas,
    "",
    `Total aproximado: ${formatarPreco(total)}`,
    "",
    "Aguardo retorno."
  ].join("\n");

  window.open(`https://wa.me/${WHATSAPP_NUMERO}?text=${encodeURIComponent(mensagem)}`, "_blank", "noopener");

  localStorage.removeItem("sacola");
  atualizarContadorSacola();
  renderizarSacola();
}
