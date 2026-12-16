/*
 * Livreto de Orações — paginação em A5.
 *
 * Lê o roteiro de orações (renderizado pelo Jekyll a partir de
 * _includes/oracoes/roteiro.md dentro de <template id="conteudo-livreto">),
 * prepara os blocos para leitura em livro (estrofes, rubricas, vinhetas) e
 * distribui o conteúdo em páginas A5 medindo o que cabe em cada uma.
 *
 * Regras de diagramação aplicadas:
 *  - títulos nunca ficam sozinhos no pé da página (mantêm-se com o texto);
 *  - estrofes curtas não são partidas entre páginas;
 *  - estrofes longas e parágrafos são partidos deixando ao menos 2 linhas
 *    de cada lado (sem viúvas e órfãs);
 *  - o total de páginas é múltiplo de 4, como exige um livreto grampeado.
 *
 * Uso: Livreto.montar({}) -> Promise<{ paginas, total, sumario }>
 */
(function (global) {
  "use strict";

  var LINHAS_MINIMAS = 2;
  var ESTROFE_INDIVISIVEL = 6; // estrofes até este nº de versos não se partem
  var RESERVA_APOS_TITULO = 3; // linhas que precisam caber após um título
  var PROSA_MEDIA_CARACTERES = 70; // acima disso, linhas com <br> são prosa

  /* ---------------- Utilidades ---------------- */

  function criar(tag, classe, html) {
    var el = document.createElement(tag);
    if (classe) el.className = classe;
    if (html != null) el.innerHTML = html;
    return el;
  }

  function mediaCaracteres(linhas) {
    var total = 0;
    linhas.forEach(function (l) { total += l.replace(/<[^>]+>/g, "").trim().length; });
    return total / linhas.length;
  }

  function marcarBis(html) {
    return html.replace(/\(bis\)/gi, '<span class="bis">(bis)</span>');
  }

  function transbordou(corpo) {
    return corpo.scrollHeight > corpo.clientHeight + 1;
  }

  function alturaLinha(corpo) {
    var p = criar("p", "prosa", "Linha");
    corpo.appendChild(p);
    var a = p.getBoundingClientRect().height;
    corpo.removeChild(p);
    return a;
  }

  /* ---------------- Preparação do conteúdo ---------------- */

  /*
   * Converte o HTML do markdown em blocos de livro:
   *  h2/h3         -> títulos (com a classe "nova-pagina", começam numa página nova)
   *  <hr>          -> vinheta ornamental
   *  "(...)" em itálico -> rubrica (instrução litúrgica)
   *  texto com <br> ou " / " -> estrofe (um verso por linha)
   *  demais <p>    -> prosa justificada
   */
  function prepararBlocos(fonte) {
    var blocos = [];
    Array.prototype.forEach.call(fonte.children, function (no) {
      var tag = no.tagName.toLowerCase();

      if (tag === "h2" || tag === "h3") {
        var t = criar(tag, null, no.innerHTML);
        t.id = no.id;
        blocos.push({
          tipo: "titulo", nivel: tag === "h2" ? 2 : 3, el: t, texto: no.textContent.trim(),
          // {: .nova-pagina} no markdown: o título começa numa página nova
          novaPagina: no.classList.contains("nova-pagina")
        });
        return;
      }

      if (tag === "hr") {
        var hr = criar("div", "vinheta");
        hr.setAttribute("role", "separator");
        blocos.push({ tipo: "vinheta", el: hr });
        return;
      }

      if (tag !== "p") {
        blocos.push({ tipo: "outro", el: no.cloneNode(true) });
        return;
      }

      var texto = no.textContent.trim();
      var html = no.innerHTML.trim();

      if (/^\(.*\)$/.test(texto) && no.querySelector("em")) {
        blocos.push({ tipo: "rubrica", el: criar("p", "rubrica", html) });
        return;
      }

      var linhas = null;
      if (no.querySelector("br")) {
        linhas = html.split(/<br\s*\/?>\s*/i);
      } else if (/\s\/\s/.test(texto)) {
        linhas = html.split(/\s+\/\s+/);
      }

      // linhas longas (ex.: Credo seguido de "Amém.") são prosa, não versos:
      // cada linha vira um parágrafo justificado
      if (linhas && mediaCaracteres(linhas) > PROSA_MEDIA_CARACTERES) {
        linhas.forEach(function (linha) {
          linha = linha.trim();
          if (linha) blocos.push({ tipo: "prosa", el: criar("p", "prosa", marcarBis(linha)) });
        });
        return;
      }

      if (linhas) {
        var estrofe = criar("p", "estrofe");
        linhas.forEach(function (linha) {
          linha = linha.trim();
          if (!linha) return;
          var v = criar("span", "verso", marcarBis(linha));
          if (/^<strong>[^<]+<\/strong>$/.test(linha)) v.className += " verso--rotulo";
          estrofe.appendChild(v);
        });
        blocos.push({ tipo: "estrofe", el: estrofe });
        return;
      }

      blocos.push({ tipo: "prosa", el: criar("p", "prosa", marcarBis(html)) });
    });
    return blocos;
  }

  /* ---------------- Fábrica de páginas ---------------- */

  function paginaConteudo() {
    var pagina = criar("section", "pagina pagina--conteudo");
    var cabecalho = criar("header", "pagina__cabecalho");
    cabecalho.setAttribute("aria-hidden", "true");
    var corpo = criar("div", "pagina__corpo");
    var rodape = criar("footer", "pagina__rodape");
    pagina.appendChild(cabecalho);
    pagina.appendChild(corpo);
    pagina.appendChild(rodape);
    return { el: pagina, corpo: corpo, cabecalho: cabecalho, rodape: rodape, vazia: true };
  }

  function paginaCapa(opcoes, contracapa) {
    var p = criar("section", "pagina " + (contracapa ? "pagina--contracapa" : "pagina--capa"));
    // arte vetorial do logotipo (_includes/livreto/arte-capa.svg): nítida em qualquer resolução
    var arte = document.getElementById("arte-capa").content.firstElementChild.cloneNode(true);
    arte.classList.add("capa__arte");
    if (contracapa) {
      // na contracapa a arte é decorativa; evita ids duplicados do <title>
      arte.setAttribute("aria-hidden", "true");
      arte.removeAttribute("aria-labelledby");
      var titulo = arte.querySelector("title");
      if (titulo) titulo.remove();
    }
    p.appendChild(arte);

    if (contracapa) {
      p.appendChild(criar("p", "capa__rodape", "foliadereisdosferreiras.com.br"));
      // versão do livreto = data de publicação (_data/livreto.yml)
      var dados = document.getElementById("conteudo-livreto").dataset;
      if (dados.versao) {
        var versao = criar("p", "capa__versao", "Versão de ");
        var data = criar("time", "", dados.versao);
        data.setAttribute("datetime", dados.versaoIso);
        versao.appendChild(data);
        p.appendChild(versao);
      }
    } else {
      p.appendChild(criar("h1", "capa__titulo", "Roteiro de Orações"));
      p.appendChild(criar("p", "capa__subtitulo", "Orações · Ladainhas · Benditos"));
      p.appendChild(criar("p", "capa__rodape", "São Joaquim · Januária · MG"));
    }
    return { el: p };
  }

  function paginaRosto() {
    var p = criar("section", "pagina pagina--rosto");
    p.innerHTML =
      '<div class="rosto__estrela" aria-hidden="true">✦</div>' +
      '<h2 class="rosto__titulo">Roteiro de Orações</h2>' +
      '<p class="rosto__subtitulo">Orações, ladainhas e benditos<br>rezados pela Folia de Reis</p>' +
      '<hr class="rosto__filete">' +
      '<p class="rosto__autoria">Folia de Reis dos Ferreira</p>' +
      '<p class="rosto__local">São Joaquim · Januária · MG · Desde 1952</p>';
    return { el: p };
  }

  function paginaBranca() {
    var p = criar("section", "pagina pagina--branca");
    p.setAttribute("aria-label", "Página em branco");
    return { el: p };
  }

  /* ---------------- Paginação do fluxo ---------------- */

  function Paginador(area) {
    this.area = area;
    this.paginas = [];
    this.secao = "";
    this.atual = null;
    this.novaPagina();
    this.linha = alturaLinha(this.atual.corpo);
  }

  Paginador.prototype.novaPagina = function () {
    // vinheta no pé da página não separa nada: a quebra de página já separa
    var anterior = this.atual && this.atual.corpo.lastElementChild;
    if (anterior && anterior.classList.contains("vinheta")) {
      this.atual.corpo.removeChild(anterior);
    }
    var p = paginaConteudo();
    p.secao = this.secao;
    this.area.appendChild(p.el);
    this.paginas.push(p);
    this.atual = p;
    return p;
  };

  Paginador.prototype.cabe = function (el) {
    this.atual.corpo.appendChild(el);
    var ok = !transbordou(this.atual.corpo);
    this.atual.corpo.removeChild(el);
    return ok;
  };

  Paginador.prototype.colocar = function (el) {
    this.atual.corpo.appendChild(el);
    this.atual.vazia = false;
  };

  /* Títulos consecutivos (ex.: h2 seguido de h3) vão juntos e precisam de
     espaço para algumas linhas de texto logo abaixo. */
  Paginador.prototype.colocarTitulos = function (titulos, seguinte) {
    var self = this;
    var reserva = this.reservaPara(seguinte);

    function cabemTodos() {
      titulos.forEach(function (t) { self.atual.corpo.appendChild(t.el); });
      self.atual.corpo.appendChild(reserva);
      var ok = !transbordou(self.atual.corpo);
      titulos.forEach(function (t) { self.atual.corpo.removeChild(t.el); });
      self.atual.corpo.removeChild(reserva);
      return ok;
    }

    if (!this.atual.vazia && (titulos[0].novaPagina || !cabemTodos())) this.novaPagina();

    titulos.forEach(function (t) {
      if (t.nivel === 2) {
        self.secao = t.texto;
        // a página assume a seção que nela começa
        self.atual.secao = t.texto;
      }
      t.pagina = self.paginas.length; // índice (1-based) no fluxo
      self.colocar(t.el);
    });
  };

  /* Espaço que precisa caber junto de um título ou vinheta: o bloco seguinte
     inteiro, se ele não puder ser partido; senão, algumas linhas dele. */
  Paginador.prototype.reservaPara = function (seguinte, linhas) {
    var indivisivel = seguinte && (
      (seguinte.tipo === "estrofe" && seguinte.el.children.length <= ESTROFE_INDIVISIVEL) ||
      seguinte.tipo === "rubrica" || seguinte.tipo === "outro"
    );
    if (indivisivel) return seguinte.el.cloneNode(true);
    var espaco = criar("div");
    espaco.style.height = this.linha * (linhas || RESERVA_APOS_TITULO) + "px";
    return espaco;
  };

  /* Parte uma estrofe por versos. Retorna [parteQueCabe, resto] ou null. */
  Paginador.prototype.partirEstrofe = function (el) {
    var versos = Array.prototype.slice.call(el.children);
    if (versos.length < LINHAS_MINIMAS * 2) return null;

    var parte = el.cloneNode(false);
    var corpo = this.atual.corpo;
    corpo.appendChild(parte);
    var n = 0;
    for (var i = 0; i < versos.length; i++) {
      parte.appendChild(versos[i].cloneNode(true));
      if (transbordou(corpo)) {
        parte.removeChild(parte.lastChild);
        break;
      }
      n++;
    }
    corpo.removeChild(parte);

    // deixa ao menos 2 versos em cada lado da quebra
    if (versos.length - n < LINHAS_MINIMAS) n = versos.length - LINHAS_MINIMAS;
    if (n < LINHAS_MINIMAS) return null;

    var primeira = el.cloneNode(false);
    var resto = el.cloneNode(false);
    versos.forEach(function (v, idx) {
      (idx < n ? primeira : resto).appendChild(v.cloneNode(true));
    });
    return [primeira, resto];
  };

  /* Recorta o conteúdo de um elemento entre dois deslocamentos de texto,
     preservando a formatação (negrito, itálico) via Range. */
  function recortar(el, inicio, fim) {
    var range = document.createRange();
    var caminhante = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    var pos = 0;
    var no;
    var definiuInicio = false;
    range.setStart(el, 0);
    range.setEnd(el, el.childNodes.length);
    while ((no = caminhante.nextNode())) {
      var tam = no.nodeValue.length;
      if (!definiuInicio && inicio <= pos + tam) {
        range.setStart(no, inicio - pos);
        definiuInicio = true;
      }
      if (fim <= pos + tam) {
        range.setEnd(no, fim - pos);
        break;
      }
      pos += tam;
    }
    var copia = el.cloneNode(false);
    copia.appendChild(range.cloneContents());
    return copia;
  }

  /* Parte um parágrafo em prosa sempre no fim de uma linha, deixando ao
     menos 2 linhas na página atual e 2 na seguinte. */
  Paginador.prototype.partirProsa = function (el) {
    var self = this;
    var texto = el.textContent;
    var cortes = [];
    var re = /\s+/g;
    var m;
    while ((m = re.exec(texto))) cortes.push(m.index);
    if (!cortes.length) return null;

    function primeiraParte(i) {
      var parte = recortar(el, 0, cortes[i]);
      parte.classList.add("prosa--partida");
      return parte;
    }

    function restante(i) {
      var parte = recortar(el, cortes[i], texto.length);
      parte.classList.add("prosa--continua");
      var t = document.createTreeWalker(parte, NodeFilter.SHOW_TEXT).nextNode();
      if (t) t.nodeValue = t.nodeValue.replace(/^\s+/, "");
      return parte;
    }

    function linhas(parte) {
      self.atual.corpo.appendChild(parte);
      var a = parte.getBoundingClientRect().height;
      self.atual.corpo.removeChild(parte);
      return Math.round(a / self.linha);
    }

    // maior corte que cabe na página (e, se pedido, com no máximo N linhas)
    function maiorCorte(maxLinhas) {
      var lo = 0;
      var hi = cortes.length - 1;
      var melhor = -1;
      while (lo <= hi) {
        var meio = (lo + hi) >> 1;
        var parte = primeiraParte(meio);
        var ok = self.cabe(parte) && (maxLinhas == null || linhas(parte) <= maxLinhas);
        if (ok) { melhor = meio; lo = meio + 1; } else { hi = meio - 1; }
      }
      return melhor;
    }

    var corte = maiorCorte(null);
    if (corte < 0) return null;
    var nLinhas = linhas(primeiraParte(corte));
    if (nLinhas < LINHAS_MINIMAS) return null;

    if (linhas(restante(corte)) < LINHAS_MINIMAS) {
      // passa uma linha inteira para a página seguinte
      nLinhas -= 1;
      if (nLinhas < LINHAS_MINIMAS) return null;
      corte = maiorCorte(nLinhas);
      if (corte < 0) return null;
    }
    return [primeiraParte(corte), restante(corte)];
  };

  Paginador.prototype.distribuir = function (blocos) {
    var i = 0;
    var pendente = null; // continuação de um bloco partido

    while (i < blocos.length || pendente) {
      var bloco = pendente || blocos[i];

      if (bloco.tipo === "titulo") {
        var titulos = [];
        while (i < blocos.length && blocos[i].tipo === "titulo") titulos.push(blocos[i++]);
        this.colocarTitulos(titulos, blocos[i]);
        continue;
      }

      if (bloco.tipo === "vinheta") {
        // vinheta só faz sentido entre dois blocos na mesma página
        var juntos = criar("div");
        juntos.appendChild(bloco.el.cloneNode(true));
        juntos.appendChild(this.reservaPara(blocos[i + 1], LINHAS_MINIMAS));
        if (!this.atual.vazia && this.cabe(juntos)) this.colocar(bloco.el);
        else if (!this.atual.vazia) this.novaPagina();
        i++;
        continue;
      }

      if (this.cabe(bloco.el)) {
        this.colocar(bloco.el);
        if (pendente) pendente = null; else i++;
        continue;
      }

      var partes = null;
      {
        if (bloco.tipo === "estrofe") {
          var curta = bloco.el.children.length <= ESTROFE_INDIVISIVEL;
          if (!curta || this.atual.vazia) partes = this.partirEstrofe(bloco.el);
        } else if (bloco.tipo === "prosa") {
          partes = this.partirProsa(bloco.el);
        }
      }

      if (partes) {
        this.colocar(partes[0]);
        this.novaPagina();
        if (!pendente) i++;
        pendente = { tipo: bloco.tipo, el: partes[1] };
        continue;
      }

      if (this.atual.vazia) {
        // não cabe nem numa página vazia e não pode ser partido: coloca assim mesmo
        this.colocar(bloco.el);
        if (pendente) pendente = null; else i++;
        continue;
      }

      this.novaPagina();
    }

    // remove página final vazia, se sobrar
    var ultima = this.paginas[this.paginas.length - 1];
    if (ultima.vazia && this.paginas.length > 1) {
      this.area.removeChild(ultima.el);
      this.paginas.pop();
    }
    return this.paginas;
  };

  /* ---------------- Sumário ---------------- */

  // o sumário lista só os títulos principais (h2), sem os subtítulos (h3)
  function itensSumario(blocos) {
    return blocos
      .filter(function (b) { return b.tipo === "titulo" && b.nivel === 2; })
      .map(function (b) { return { titulo: b, nivel: b.nivel, texto: b.texto, id: b.el.id }; });
  }

  function montarSumario(area, itens) {
    var paginas = [];
    var p = paginaConteudo();
    area.appendChild(p.el);
    paginas.push(p);

    var titulo = criar("h2", "sumario__titulo", "Sumário");
    titulo.id = "sumario";
    p.corpo.appendChild(titulo);
    var lista = criar("ol", "sumario");
    p.corpo.appendChild(lista);

    itens.forEach(function (item) {
      var li = criar("li", "sumario__item");
      var a = criar("a");
      a.href = "#" + item.id;
      a.setAttribute("data-destino", item.id);
      a.innerHTML =
        '<span class="sumario__texto">' + item.texto + "</span>" +
        '<span class="sumario__pontos" aria-hidden="true"></span>' +
        '<span class="sumario__numero">00</span>';
      li.appendChild(a);
      item.numeroEl = a.querySelector(".sumario__numero");
      item.link = a;
      lista.appendChild(li);
      if (transbordou(p.corpo)) {
        lista.removeChild(li);
        p = paginaConteudo();
        area.appendChild(p.el);
        paginas.push(p);
        lista = criar("ol", "sumario");
        lista.setAttribute("start", String(itens.indexOf(item) + 1));
        p.corpo.appendChild(lista);
        lista.appendChild(li);
      }
    });
    paginas.forEach(function (pg) { pg.secao = "Sumário"; pg.vazia = false; });
    return paginas;
  }

  /* ---------------- Montagem completa ---------------- */

  function carregarFontes() {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var variantes = [
      '400 12pt "Source Sans 3"', 'italic 400 12pt "Source Sans 3"',
      '600 12pt "Source Sans 3"', 'italic 600 12pt "Source Sans 3"',
      '700 12pt "Source Sans 3"', '500 12pt "EB Garamond"',
      '500 8pt "Poppins"', '600 8pt "Poppins"',
      '700 8pt "Poppins"', '400 20pt "Lobster"'
    ];
    var limite = new Promise(function (ok) { setTimeout(ok, 4000); });
    var cargas = Promise.all(variantes.map(function (v) {
      return document.fonts.load(v, "Ação ✦").catch(function () {});
    })).then(function () { return document.fonts.ready; });
    return Promise.race([cargas, limite]);
  }

  function montar(opcoes) {
    var modelo = document.getElementById("conteudo-livreto");
    var fonte = document.createElement("div");
    fonte.appendChild(modelo.content.cloneNode(true));

    return carregarFontes().then(function () {
      var area = criar("div", "livreto-medicao");
      area.setAttribute("aria-hidden", "true");
      document.body.appendChild(area);

      var blocos = prepararBlocos(fonte);
      var itens = itensSumario(blocos);
      blocos.push({
        tipo: "outro",
        el: criar("div", "fecho", '<span aria-hidden="true">✦</span><p>Fim</p>')
      });

      var capa = paginaCapa(opcoes, false);
      var rosto = paginaRosto();
      var sumario = montarSumario(area, itens);

      var paginador = new Paginador(area);
      var fluxo = paginador.distribuir(blocos);

      // ordem final: capa, rosto, sumário, conteúdo, brancas, contracapa
      var antes = [capa, rosto].concat(sumario);
      var semFinal = antes.length + fluxo.length + 1;
      var brancas = (4 - (semFinal % 4)) % 4;
      var todas = antes.concat(fluxo);
      for (var b = 0; b < brancas; b++) todas.push(paginaBranca());
      todas.push(paginaCapa(opcoes, true));

      // numeração (a capa conta como página 1, mas não exibe número)
      todas.forEach(function (p, idx) {
        var n = idx + 1;
        p.numero = n;
        p.el.classList.add(n % 2 === 0 ? "pagina--par" : "pagina--impar");
        p.el.setAttribute("data-pagina", String(n));
        p.el.id = "pagina-" + n;
        if (!p.el.getAttribute("aria-label")) p.el.setAttribute("aria-label", "Página " + n);
        if (p.rodape) p.rodape.innerHTML = "<span>" + n + "</span>";
        if (p.cabecalho) {
          var texto = n % 2 === 0 ? "Folia dos Ferreira" : p.secao || "Roteiro de Orações";
          p.cabecalho.innerHTML = "<span>" + texto + "</span>";
        }
      });

      // números do sumário
      var desloc = antes.length;
      itens.forEach(function (item) {
        var n = item.titulo.pagina + desloc;
        item.numero = n;
        item.numeroEl.textContent = String(n);
        item.link.setAttribute("aria-label", item.texto + ", página " + n);
        item.link.setAttribute("data-pagina", String(n));
      });

      var elementos = todas.map(function (p) { return p.el; });
      elementos.forEach(function (el) { if (el.parentNode) el.parentNode.removeChild(el); });
      document.body.removeChild(area);

      return { paginas: elementos, total: elementos.length, sumario: itens };
    });
  }

  global.Livreto = { montar: montar };
})(window);
