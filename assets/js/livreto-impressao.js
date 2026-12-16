/*
 * Livreto de Orações — versão para impressão.
 *
 * Imposição de livreto: duas páginas A5 lado a lado em cada face de uma
 * folha A4 deitada, já na ordem de grampear. Imprima frente e verso virando
 * pela borda curta, dobre ao meio e grampeie.
 */
(function () {
  "use strict";

  var raiz = document.getElementById("livreto");
  var area = document.getElementById("paginas");

  /* Ordem de imposição para livreto grampeado (total múltiplo de 4):
     folha s, frente: [n - 2s, 2s + 1]; verso: [2s + 2, n - 2s - 1] */
  function impor(paginas) {
    var n = paginas.length;
    var lados = [];
    for (var s = 0; s < n / 4; s++) {
      lados.push({ legenda: "Folha " + (s + 1) + " — frente", par: [n - 2 * s, 2 * s + 1] });
      lados.push({ legenda: "Folha " + (s + 1) + " — verso", par: [2 * s + 2, n - 2 * s - 1] });
    }
    return lados.map(function (lado) {
      var folha = document.createElement("div");
      folha.className = "folha-a4";
      folha.setAttribute("role", "group");
      folha.setAttribute("aria-label", lado.legenda + ": páginas " + lado.par[0] + " e " + lado.par[1]);
      lado.par.forEach(function (num) { folha.appendChild(paginas[num - 1]); });
      var legenda = document.createElement("p");
      legenda.className = "folha-a4__legenda";
      legenda.textContent = lado.legenda + " (páginas " + lado.par[0] + " e " + lado.par[1] + ")";
      return [folha, legenda];
    });
  }

  Livreto.montar({}).then(function (resultado) {
    var carregando = document.getElementById("carregando");
    if (carregando) carregando.remove();

    impor(resultado.paginas).forEach(function (par) {
      area.appendChild(par[0]);
      area.appendChild(par[1]);
    });

    // links do sumário apontam para a página (funcionam também no PDF)
    resultado.sumario.forEach(function (item) {
      item.link.href = "#pagina-" + item.numero;
    });

    raiz.removeAttribute("aria-busy");
    document.getElementById("total-paginas").textContent = String(resultado.total);
    document.getElementById("total-folhas").textContent = String(resultado.total / 4);
    // sinal usado pela geração automática do PDF
    document.documentElement.setAttribute("data-livreto-pronto", "true");
  });

  var botaoImprimir = document.getElementById("btn-imprimir");
  if (botaoImprimir) botaoImprimir.addEventListener("click", function () { window.print(); });
})();
