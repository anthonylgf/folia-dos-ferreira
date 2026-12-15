/*
 * Livreto de Orações — versão para impressão.
 *
 * ?formato=a5 (padrão): uma página A5 por folha, na ordem de leitura.
 *   Ideal para gráficas (que fazem a imposição) ou para gerar o PDF A5.
 * ?formato=a4: imposição de livreto — duas páginas A5 lado a lado em A4
 *   deitado, já na ordem de grampear. Imprima frente e verso virando pela
 *   borda curta, dobre ao meio e grampeie.
 */
(function () {
  "use strict";

  var raiz = document.getElementById("livreto");
  var area = document.getElementById("paginas");
  var regraPagina = document.getElementById("regra-pagina");
  var parametros = new URLSearchParams(location.search);
  var formato = parametros.get("formato") === "a4" ? "a4" : "a5";

  document.querySelectorAll("[data-formato]").forEach(function (el) {
    var ativo = el.getAttribute("data-formato") === formato;
    el.classList.toggle("botao--primario", ativo);
    if (ativo) el.setAttribute("aria-current", "page");
  });

  regraPagina.textContent = formato === "a4"
    ? "@page { size: 297mm 210mm; margin: 0; }"
    : "@page { size: 148mm 210mm; margin: 0; }";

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

  Livreto.montar({ capa: raiz.getAttribute("data-capa") }).then(function (resultado) {
    var carregando = document.getElementById("carregando");
    if (carregando) carregando.remove();

    if (formato === "a4") {
      impor(resultado.paginas).forEach(function (par) {
        area.appendChild(par[0]);
        area.appendChild(par[1]);
      });
    } else {
      resultado.paginas.forEach(function (p) { area.appendChild(p); });
    }

    // links do sumário apontam para a página (funcionam também no PDF)
    resultado.sumario.forEach(function (item) {
      item.link.href = "#pagina-" + item.numero;
    });

    raiz.removeAttribute("aria-busy");
    document.getElementById("total-paginas").textContent = String(resultado.total);
    // sinal usado pela geração automática do PDF
    document.documentElement.setAttribute("data-livreto-pronto", "true");
  });

  var botaoImprimir = document.getElementById("btn-imprimir");
  if (botaoImprimir) botaoImprimir.addEventListener("click", function () { window.print(); });
})();
