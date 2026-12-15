/*
 * Livreto de Orações — folheador.
 *
 * Telas largas: livro aberto em duas páginas, com folhas que giram em 3D
 * em torno da lombada. Telas estreitas: uma página por vez, com a página
 * virando para a esquerda. Navegação por botões, teclado (setas, Home, End),
 * clique nas páginas, gesto de arrastar e links do sumário.
 */
(function () {
  "use strict";

  var raiz = document.getElementById("livreto");
  var palco = document.getElementById("palco");
  var moldura = document.getElementById("livro-moldura");
  var indicador = document.getElementById("indicador");
  var aviso = document.getElementById("aviso-pagina");
  var botoes = {
    primeira: document.getElementById("btn-primeira"),
    anterior: document.getElementById("btn-anterior"),
    proxima: document.getElementById("btn-proxima"),
    ultima: document.getElementById("btn-ultima")
  };

  var PX_POR_MM = 96 / 25.4;
  var LARGURA_PAGINA = 148 * PX_POR_MM;
  var ALTURA_PAGINA = 210 * PX_POR_MM;
  var semMovimento = window.matchMedia("(prefers-reduced-motion: reduce)");

  var paginas = [];
  var total = 0;
  var modo = null; // "duplo" | "simples"
  var atual = 1; // página de referência (no modo duplo, a da direita ou a capa)
  var livro = null;
  var folhas = [];
  var viradas = 0;
  var camadaGiro = 1000;

  /* ---------------- Layout e escala ---------------- */

  function escolherModo() {
    var largura = palco.clientWidth;
    var altura = palco.clientHeight;
    // duas páginas só quando cada uma fica legível (≥ 300px de largura)
    var escalaDupla = Math.min(largura / (LARGURA_PAGINA * 2), altura / ALTURA_PAGINA);
    return escalaDupla * LARGURA_PAGINA >= 300 ? "duplo" : "simples";
  }

  function ajustarEscala() {
    var estilo = getComputedStyle(palco);
    var largura = palco.clientWidth - parseFloat(estilo.paddingLeft) - parseFloat(estilo.paddingRight);
    var altura = palco.clientHeight - parseFloat(estilo.paddingTop) - parseFloat(estilo.paddingBottom);
    var larguraLivro = LARGURA_PAGINA * (modo === "duplo" ? 2 : 1);
    var escala = Math.min(largura / larguraLivro, altura / ALTURA_PAGINA);
    livro.style.transform = "scale(" + escala + ")";
    moldura.style.width = larguraLivro * escala + "px";
    moldura.style.height = ALTURA_PAGINA * escala + "px";
  }

  /* ---------------- Modo duplo ---------------- */

  function montarDuplo() {
    livro = document.createElement("div");
    livro.className = "livro livro--duplo";
    var desloc = document.createElement("div");
    desloc.className = "livro__deslocamento";
    livro.appendChild(desloc);

    folhas = [];
    for (var i = 0; i < total; i += 2) {
      var folha = document.createElement("div");
      folha.className = "folha";
      var frente = document.createElement("div");
      frente.className = "folha__face folha__face--frente";
      frente.appendChild(paginas[i]);
      folha.appendChild(frente);
      if (paginas[i + 1]) {
        var verso = document.createElement("div");
        verso.className = "folha__face folha__face--verso";
        verso.appendChild(paginas[i + 1]);
        folha.appendChild(verso);
      }
      folha.addEventListener("transitionend", fimDoGiro);
      desloc.appendChild(folha);
      folhas.push(folha);
    }

    viradas = Math.floor(atual / 2);
    folhas.forEach(function (f, idx) {
      if (idx < viradas) f.classList.add("folha--virada");
    });
    moldura.appendChild(livro);
    atualizarDuplo(false);
  }

  function camadaRepouso(idx) {
    return idx < viradas ? idx + 1 : folhas.length - idx;
  }

  function fimDoGiro(evento) {
    if (evento.propertyName !== "transform") return;
    var f = evento.currentTarget;
    f.classList.remove("folha--girando");
    f.style.zIndex = camadaRepouso(folhas.indexOf(f));
  }

  function atualizarDuplo(animar) {
    folhas.forEach(function (f, idx) {
      var deveVirar = idx < viradas;
      var mudou = f.classList.contains("folha--virada") !== deveVirar;
      if (mudou && animar && !semMovimento.matches) {
        f.style.zIndex = ++camadaGiro;
        f.classList.add("folha--girando");
      } else if (!f.classList.contains("folha--girando")) {
        f.style.zIndex = camadaRepouso(idx);
      }
      f.classList.toggle("folha--virada", deveVirar);
    });
    livro.classList.toggle("livro--fechado-frente", viradas === 0);
    livro.classList.toggle("livro--fechado-verso", viradas === folhas.length);
    atual = viradas === 0 ? 1 : Math.min(viradas * 2, total);
    atualizarInterface();
  }

  function paginasVisiveisDuplo() {
    var visiveis = [];
    if (viradas > 0) visiveis.push(viradas * 2); // verso da última folha virada
    if (viradas < folhas.length) visiveis.push(viradas * 2 + 1); // frente da próxima
    return visiveis.filter(function (n) { return n >= 1 && n <= total; });
  }

  /* ---------------- Modo simples ---------------- */

  function montarSimples() {
    livro = document.createElement("div");
    livro.className = "livro livro--simples";
    paginas.forEach(function (p) { livro.appendChild(p); });
    moldura.appendChild(livro);
    paginas[atual - 1].classList.add("pagina--atual");
    atualizarInterface();
  }

  function irSimples(destino) {
    var origem = atual;
    if (destino === origem) return;
    var de = paginas[origem - 1];
    var para = paginas[destino - 1];
    var avancando = destino > origem;

    paginas.forEach(function (p) {
      p.classList.remove("pagina--atual", "pagina--animando", "pagina--saindo", "pagina--entrando");
    });
    para.classList.add("pagina--atual");
    atual = destino;
    atualizarInterface();

    if (semMovimento.matches) return;

    // ao avançar a página atual vira para fora; ao voltar a anterior volta por cima
    var animada = avancando ? de : para;
    animada.classList.add("pagina--animando", avancando ? "pagina--saindo" : "pagina--entrando");
    animada.addEventListener("animationend", function limpar() {
      animada.removeEventListener("animationend", limpar);
      animada.classList.remove("pagina--animando", "pagina--saindo", "pagina--entrando");
    });
  }

  /* ---------------- Navegação ---------------- */

  function ir(destino) {
    destino = Math.max(1, Math.min(total, destino));
    if (modo === "duplo") {
      var novo = Math.floor(destino / 2);
      if (novo === viradas) return;
      viradas = novo;
      atualizarDuplo(true);
    } else {
      irSimples(destino);
    }
  }

  function proxima() {
    if (modo === "duplo") {
      if (viradas < folhas.length) { viradas++; atualizarDuplo(true); }
    } else {
      ir(atual + 1);
    }
  }

  function anterior() {
    if (modo === "duplo") {
      if (viradas > 0) { viradas--; atualizarDuplo(true); }
    } else {
      ir(atual - 1);
    }
  }

  function visiveis() {
    return modo === "duplo" ? paginasVisiveisDuplo() : [atual];
  }

  function atualizarInterface() {
    var vis = visiveis();
    paginas.forEach(function (p, idx) {
      var mostra = vis.indexOf(idx + 1) !== -1;
      p.toggleAttribute("inert", !mostra);
      p.setAttribute("aria-hidden", mostra ? "false" : "true");
    });

    var texto = vis.length === 2
      ? "Páginas " + vis[0] + " e " + vis[1] + " de " + total
      : "Página " + vis[0] + " de " + total;
    indicador.textContent = vis.length === 2 ? vis[0] + "–" + vis[1] + " / " + total : vis[0] + " / " + total;
    indicador.setAttribute("aria-label", texto);
    aviso.textContent = texto;

    var inicio = vis[0] <= 1;
    var fim = vis[vis.length - 1] >= total;
    botoes.primeira.disabled = botoes.anterior.disabled = inicio;
    botoes.proxima.disabled = botoes.ultima.disabled = fim;

    if (history.replaceState) history.replaceState(null, "", "#pagina-" + vis[0]);
  }

  function aplicarModo() {
    var novo = escolherModo();
    if (novo !== modo) {
      if (livro) moldura.removeChild(livro);
      paginas.forEach(function (p) {
        p.classList.remove("pagina--atual", "pagina--animando", "pagina--saindo", "pagina--entrando");
      });
      modo = novo;
      if (modo === "duplo") montarDuplo(); else montarSimples();
    }
    ajustarEscala();
  }

  /* ---------------- Eventos ---------------- */

  function ligarEventos(sumario) {
    botoes.primeira.addEventListener("click", function () { ir(1); });
    botoes.anterior.addEventListener("click", anterior);
    botoes.proxima.addEventListener("click", proxima);
    botoes.ultima.addEventListener("click", function () { ir(total); });

    document.addEventListener("keydown", function (e) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      var alvo = e.target;
      if (alvo && /^(INPUT|TEXTAREA|SELECT)$/.test(alvo.tagName)) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") { e.preventDefault(); proxima(); }
      else if (e.key === "ArrowLeft" || e.key === "PageUp") { e.preventDefault(); anterior(); }
      else if (e.key === "Home") { e.preventDefault(); ir(1); }
      else if (e.key === "End") { e.preventDefault(); ir(total); }
    });

    // links do sumário levam à página do título
    sumario.forEach(function (item) {
      item.link.addEventListener("click", function (e) {
        e.preventDefault();
        e.stopPropagation();
        ir(item.numero);
      });
    });

    // clique na metade direita avança, na esquerda volta
    palco.addEventListener("click", function (e) {
      if (e.target.closest("a, button")) return;
      var caixa = moldura.getBoundingClientRect();
      if (e.clientX < caixa.left || e.clientX > caixa.right) return;
      if (modo === "duplo") {
        var pagina = e.target.closest(".pagina");
        if (!pagina) return;
        var n = Number(pagina.getAttribute("data-pagina"));
        if (n % 2 === 1) proxima(); else anterior();
      } else {
        if (e.clientX > caixa.left + caixa.width / 2) proxima(); else anterior();
      }
    });

    // gesto de arrastar (toque ou mouse)
    var inicioX = null;
    var inicioY = null;
    palco.addEventListener("pointerdown", function (e) { inicioX = e.clientX; inicioY = e.clientY; });
    palco.addEventListener("pointerup", function (e) {
      if (inicioX === null) return;
      var dx = e.clientX - inicioX;
      var dy = e.clientY - inicioY;
      inicioX = null;
      if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
        // o clique que o navegador dispara após o arrasto não deve virar outra página
        var bloquear = function (ev) { ev.stopPropagation(); };
        palco.addEventListener("click", bloquear, true);
        setTimeout(function () { palco.removeEventListener("click", bloquear, true); }, 350);
        if (dx < 0) proxima(); else anterior();
      }
    });

    var espera = null;
    window.addEventListener("resize", function () {
      clearTimeout(espera);
      espera = setTimeout(aplicarModo, 120);
    });
  }

  /* ---------------- Início ---------------- */

  Livreto.montar({ capa: raiz.getAttribute("data-capa") }).then(function (resultado) {
    paginas = resultado.paginas;
    total = resultado.total;
    var hash = /^#pagina-(\d+)$/.exec(location.hash);
    if (hash) atual = Math.max(1, Math.min(total, Number(hash[1])));

    var carregando = document.getElementById("carregando");
    if (carregando) carregando.remove();
    raiz.removeAttribute("aria-busy");

    aplicarModo();
    ligarEventos(resultado.sumario);
    document.documentElement.classList.add("livreto-pronto");
  });
})();
