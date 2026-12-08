/* PIVA Serviços: comportamento do site. Pedido pelo WhatsApp e encaixe da PIVA Agenda (Contrato de Módulo v1). */
(function () {
  "use strict";
  var C = window.SITE, P = window.PIVAPagina, CHAVE = "pedido:" + C.dominio;
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var servicos = P.locais(C), agenda = false, pronta = Promise.resolve(), palco = null;
  var parado = matchMedia("(prefers-reduced-motion: reduce)"), aviso = $("[data-aviso]");

  // Cria elemento com texto seguro (nada de innerHTML com dados)
  function el(tag, classe, conteudo) {
    var n = document.createElement(tag); if (classe) n.className = classe;
    [].concat(conteudo == null ? [] : conteudo).forEach(function (c) { n.append(c); }); return n;
  }
  function por(caixa, filhos) { caixa.replaceChildren.apply(caixa, filhos); }
  function icone(d, vb) {
    var ns = "http://www.w3.org/2000/svg", s = document.createElementNS(ns, "svg"), p = document.createElementNS(ns, "path");
    s.setAttribute("viewBox", vb || "0 0 14 14"); s.setAttribute("aria-hidden", "true"); p.setAttribute("d", d); s.append(p); return s;
  }
  var MAIS = "M7 1.5v11M1.5 7h11", FEITO = "M2 7.5l3.5 3.5L12 3.5", ESTRELA = "M12 2l3 6.6 7 .8-5.200 4.800 1.400 7L12 17.700 5.800 21.200l1.400-7L2 9.400l7-.8z";
  function temPreco(s) { return s.preco != null; }
  function subtotal(l) { return (l.some(function (s) { return s.aPartir; }) ? "a partir de " : "") + P.reais(somar(l)); }
  function somar(l) { return l.reduce(function (t, s) { return t + s.preco; }, 0); }
  function achar(codigo) { return servicos.find(function (s) { return s.codigo === codigo; }); }

  /* ---------- Pedido ---------- */
  var pedido = { codigos: [], periodos: [], dias: "" };
  try {
    var salvo = JSON.parse(localStorage.getItem(CHAVE));
    if (salvo && Array.isArray(salvo.codigos)) pedido = { codigos: salvo.codigos, periodos: Array.isArray(salvo.periodos) ? salvo.periodos : [], dias: typeof salvo.dias === "string" ? salvo.dias : "" };
  } catch (e) { /* sem armazenamento: o pedido vale só nesta visita */ }
  function salvar() { try { localStorage.setItem(CHAVE, JSON.stringify(pedido)); } catch (e) { /* idem */ } }
  function escolhidos() { return servicos.filter(function (s) { return pedido.codigos.indexOf(s.codigo) > -1; }); }
  function mensagem() {
    var l = escolhidos(), com = l.filter(temPreco), pref = [pedido.dias.trim(), pedido.periodos.join(" ou ")].filter(Boolean).join(", ") || "sem preferência";
    // Só texto simples: o wa.me quebra emojis, e o WhatsApp transforma linhas com "- " em lista
    var t = [C.mensagens.pedido, "", "Serviços:"].concat(l.map(function (s) { return s.nome + ": " + (temPreco(s) || s.aPartir ? P.preco(s) : "valor a confirmar"); }), "");
    if (com.length) t.push("Subtotal dos serviços com preço: " + subtotal(com));
    return t.concat("Preferência: " + pref, "#SITE").join("\n").replace(/ /g, " ");
  }

  var gaveta = $("#pedido"), mais = $("[data-mais]"), origem = null;
  function item(s) {
    var b = el("button", "remover", "Remover"); b.type = "button"; b.dataset.remover = s.codigo; b.setAttribute("aria-label", "Remover " + s.nome);
    return el("li", "", [el("span", "nome", s.nome), temPreco(s) || s.aPartir ? el("span", "preco", P.preco(s)) : "", b]);
  }
  function atualizarMensagem() { if (gaveta) { var t = mensagem(); $("[data-mensagem]").textContent = t; if (pedido.codigos.length) $("[data-enviar]").href = P.whats(C, t); } }
  function atualizar() {
    pedido.codigos = pedido.codigos.filter(achar); // serviço que saiu da tabela sai do pedido
    var l = escolhidos(), n = l.length;
    $$(".adicionar[data-codigo]").forEach(function (b) {
      var s = achar(b.dataset.codigo), sim = pedido.codigos.indexOf(s.codigo) > -1; b.setAttribute("aria-pressed", sim);
      por(b, [icone(sim ? FEITO : MAIS), sim ? "adicionado" : "adicionar", el("span", "so-leitor", " " + s.nome)]);
    });
    if (!palco) $$("[data-conta]").forEach(function (c) { c.hidden = !n; por(c, [String(n), el("span", "so-leitor", n === 1 ? " serviço escolhido" : " serviços escolhidos")]); });
    salvar(); if (!gaveta) return;
    var com = l.filter(temPreco), sem = l.filter(function (s) { return !temPreco(s); }), min = com.reduce(function (t, s) { return t + (s.duracao || 0); }, 0);
    por($("[data-itens]"), com.map(item)); $("[data-itens]").hidden = !com.length;
    por($("[data-itens-consulta]"), sem.map(item)); $("[data-consulta]").hidden = !sem.length;
    $("[data-subtotal]").hidden = !com.length; $("[data-subtotal] strong").textContent = subtotal(com); $("[data-tempo]").textContent = min ? "cerca de " + P.tempo(min) : "";
    $("[data-vazio]").hidden = n > 0; $("[data-preferencia]").hidden = $(".gaveta-pe").hidden = !n;
    if (mais) {
      var resto = servicos.filter(function (s) { return l.indexOf(s) < 0; }); mais.hidden = !resto.length;
      por($("[data-opcoes]"), resto.map(function (s) { var b = el("button", "adicionar", [icone(MAIS), el("span", "", s.nome)]); b.type = "button"; b.dataset.incluir = s.codigo; b.setAttribute("aria-label", "Adicionar " + s.nome); return b; }));
    }
    atualizarMensagem();
  }
  function alternar(codigo) {
    var i = pedido.codigos.indexOf(codigo), s = achar(codigo);
    if (i > -1) pedido.codigos.splice(i, 1); else pedido.codigos.push(codigo);
    atualizar(); aviso.textContent = s.nome + (i > -1 ? " saiu do pedido." : " entrou no pedido.");
  }

  /* ---------- Gaveta "Seu pedido" ---------- */
  function abrirGaveta(botao) {
    origem = botao; atualizar(); if (mais) mais.open = !escolhidos().length;
    gaveta.classList.remove("saindo"); gaveta.append(aviso); // o leitor de tela só anuncia avisos de dentro do diálogo aberto
    gaveta.showModal(); document.body.classList.add("travado"); $(".gaveta-corpo").scrollTop = 0; $("#t-pedido").focus();
  }
  function fecharGaveta() {
    if (!gaveta.open || gaveta.classList.contains("saindo")) return;
    gaveta.classList.add("saindo"); setTimeout(function () { gaveta.close(); }, parado.matches ? 0 : 300);
  }
  if (gaveta) {
    gaveta.addEventListener("close", function () { gaveta.classList.remove("saindo"); document.body.classList.remove("travado"); document.body.append(aviso); origem.focus({ preventScroll: true }); });
    gaveta.addEventListener("cancel", function (e) { e.preventDefault(); fecharGaveta(); });
    gaveta.addEventListener("click", function (e) { if (e.target === gaveta) fecharGaveta(); });
    gaveta.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); fecharGaveta(); return; }
      if (e.key !== "Tab") return;
      // O Safari pula links no Tab: a ordem é conduzida aqui para o foco nunca sair da gaveta
      var f = $$("button, a[href], input, summary", gaveta).filter(function (x) { return x.checkVisibility ? x.checkVisibility() : x.getClientRects().length; });
      var i = f.indexOf(document.activeElement), passo = e.shiftKey ? (i < 0 ? f.length - 1 : i - 1) : i + 1;
      e.preventDefault(); f[(passo + f.length) % f.length].focus();
    });
    var campoDias = $("#dias"), periodos = $$('input[name="periodo"]'); campoDias.value = pedido.dias;
    periodos.forEach(function (p) {
      p.checked = pedido.periodos.indexOf(p.value) > -1;
      p.addEventListener("change", function () { pedido.periodos = periodos.filter(function (x) { return x.checked; }).map(function (x) { return x.value; }); atualizarMensagem(); salvar(); });
    });
    campoDias.addEventListener("input", function () { pedido.dias = campoDias.value; atualizarMensagem(); salvar(); });
  }

  /* ---------- Agendar: abre a PIVA Agenda; sem ela, o pedido pelo WhatsApp ---------- */
  function agendar(codigos, botao) {
    botao.setAttribute("aria-busy", "true");
    pronta.then(function () {
      botao.removeAttribute("aria-busy"); botao.focus({ preventScroll: true });
      if (agenda) return window.PIVAAgenda.abrir({ servicos: codigos || escolhidos().map(function (s) { return s.codigo; }) });
      if (gaveta) { if (codigos) pedido.codigos = codigos; return abrirGaveta(botao); }
      var r = $("[data-recado]") || aviso; r.textContent = C.mensagens.semContato || "O pedido de horário está fora do ar agora. Tente de novo em alguns minutos."; r.scrollIntoView({ block: "center" });
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (b.hasAttribute("data-agendar")) agendar(palco ? palco.daAbertura() : null, b);
    else if (b.hasAttribute("data-fechar")) fecharGaveta();
    else if (b.classList.contains("adicionar") && b.dataset.codigo) alternar(b.dataset.codigo);
    else if (b.dataset.remover || b.dataset.incluir) {
      alternar(b.dataset.remover || b.dataset.incluir);
      if (mais && !pedido.codigos.length) mais.open = true;
      if (palco && !pedido.codigos.length) return fecharGaveta();
      $("#t-pedido").focus({ preventScroll: true }); // o botão tocado some: o foco fica na gaveta
    }
  });
  document.addEventListener("piva-agenda:agendado", function (e) {
    var feitos = e.detail && e.detail.codigos || []; pedido.codigos = pedido.codigos.filter(function (c) { return feitos.indexOf(c) < 0; }); atualizar();
  });

  /* ---------- Estrutura "palco": escolha em dois passos ----------
     1) o serviço principal; 2) o que incluir. Cada combinação é um serviço que já existe na tabela, com preço próprio:
     nada é somado. O preço ao lado de cada adicional é o total do pedido com ele. */
  function criarPalco(M) {
    var mapa, base, atual = null, saiu = [], principais = [].concat.apply([], M.bases.map(function (b) { return b.partes; }));
    function tem(l, x) { return l.indexOf(x) > -1; }
    function parte(id) { return M.partes.find(function (p) { return p.id === id; }); }
    function maiuscula(t) { return t.charAt(0).toUpperCase() + t.slice(1); }
    function enumerar(l) { return l.length < 2 ? l.join("") : l.slice(0, -1).join(", ") + " e " + l[l.length - 1]; }
    function partes(s) {
      var resto = "-" + s.codigo + "-", achadas = [];
      M.partes.forEach(function (p) { p.achar.forEach(function (a) { if (!tem(achadas, p.id) && resto.indexOf("-" + a + "-") > -1) { resto = resto.replace("-" + a + "-", "-"); achadas.push(p.id); } }); });
      return /^[-e]*$/.test(resto) ? achadas : []; // parte desconhecida: o serviço fica só na tabela
    }
    function da(b) { return mapa.filter(function (m) { return m.p.length && principais.every(function (x) { return tem(m.p, x) === tem(b.partes, x); }); }); }
    // O maior serviço da tabela que cabe no que foi pedido (e que tem o adicional "com", se houver)
    function melhor(b, extras, com) {
      var pode = b.partes.concat(extras, com || []);
      return da(b).filter(function (m) { return (!com || tem(m.p, com)) && m.p.every(function (x) { return tem(pode, x); }); }).sort(function (x, y) { return y.p.length - x.p.length; })[0];
    }
    function opcao(tipo, grupo, marcada, nome, valor, mudar) {
      var i = el("input"), l = el("label", "opcao", [i, el("span", "", nome), el("b", "", valor)]); i.type = tipo; i.name = grupo; i.checked = marcada;
      i.addEventListener("change", function () { mudar(); document.dispatchEvent(new CustomEvent("piva-site:escolha")); }); return l;
    }
    function inicial(b) { base = b; atual = b.partes.length ? melhor(b, []) : null; saiu = []; }
    function bases() {
      por($("[data-bases]"), M.bases.filter(function (b) { return b.partes.length ? melhor(b, []) : da(b).length; }).map(function (b) {
        var precos = da(b).map(function (m) { return m.s.preco; }).filter(function (v) { return v != null; });
        return opcao("radio", "base", b === base, b.nome, b.partes.length ? P.preco(melhor(b, []).s) : precos.length ? "desde " + P.reais(Math.min.apply(null, precos)) : "", function () { inicial(b); adicionais(); resumo(); });
      }));
    }
    function adicionais() {
      var caixa = $("[data-extras]"), agora, linhas;
      $("[data-extras-titulo]").textContent = base.partes.length ? "Quer incluir algo?" : "Qual serviço?";
      $("[data-extras-nota]").textContent = base.partes.length ? "O valor ao lado é o total, já com " + base.nome.toLowerCase() + "." : "";
      if (!base.partes.length) linhas = da(base).map(function (m) { return opcao("radio", "extra", m === atual, m.s.nome, P.preco(m.s), function () { atual = m; resumo(); }); });
      else {
        agora = atual.p.filter(function (x) { return !tem(principais, x); });
        linhas = M.partes.filter(function (p) { return !tem(base.partes, p.id) && da(base).some(function (m) { return tem(m.p, p.id); }); }).map(function (p) {
          var marcada = tem(agora, p.id), novo = marcada ? melhor(base, agora.filter(function (x) { return x !== p.id; })) : melhor(base, agora, p.id);
          return novo && opcao("checkbox", p.id, marcada, maiuscula(p.nome), P.preco(marcada ? atual.s : novo.s), function () {
            saiu = marcada ? [] : agora.filter(function (x) { return !tem(novo.p, x); }); atual = novo; adicionais(); resumo(); $("[name='" + p.id + "']", caixa).focus({ preventScroll: true });
          });
        }).filter(Boolean);
      }
      por(caixa, linhas);
    }
    function resumo() {
      var b = $("[data-pedido-botao]"), s = atual && atual.s, comAgenda = agenda || P.ligada(C) && document.body.dataset.agenda !== "nao";
      $("[data-pedido-nome]").textContent = s ? s.nome : "Escolha o serviço";
      $("[data-pedido-nota]").textContent = s ? P.preco(s) + (s.duracao ? ", " + P.tempo(s.duracao) : "") : "";
      $("[data-pedido-troca]").textContent = saiu.length ? "Sem " + enumerar(saiu.map(function (x) { return parte(x).nome; })) + ": não há esse combo." : "";
      b.textContent = comAgenda ? (s ? "Ver horários" : "Abrir agenda") : "Pedir horário"; b.disabled = !s && !comAgenda;
      b.onclick = function () { agendar(s ? [s.codigo] : [], b); };
    }
    function semAcento(t) { return t.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); }
    function tabela() {
      var q = semAcento($("#busca").value.trim()), achados = servicos.filter(function (s) { return semAcento(s.nome).indexOf(q) > -1; });
      por($("[data-lista]"), achados.length ? P.categorias(C, achados).map(function (c) {
        var d = el("details", "", [el("summary", "", c.nome), el("ul", "", achados.filter(function (s) { return s.categoria === c.id; }).map(function (s) {
          var b = el("button", "servico", [el("span", "", s.nome), el("small", "", s.duracao ? P.tempo(s.duracao) : ""), el("b", "", P.preco(s))]); b.type = "button"; b.addEventListener("click", function () { agendar([s.codigo], b); }); return el("li", "", b);
        }))]); d.open = !!q; return d;
      }) : [el("p", "", "Nenhum serviço com esse nome. Tente outra palavra.")]);
    }
    $("#busca").addEventListener("input", tabela);
    return {
      daAbertura: function () { return agenda || !atual ? [] : [atual.s.codigo]; }, resumo: resumo,
      mostrar: function () { mapa = servicos.map(function (s) { return { s: s, p: partes(s) }; }); inicial(M.bases.find(function (b) { return b.partes.length && melhor(b, []); }) || M.bases[M.bases.length - 1]); bases(); adicionais(); resumo(); tabela(); }
    };
  }

  /* ---------- Catálogo e módulo da agenda ---------- */
  function resumir(l) { return JSON.stringify(l.map(function (s) { return [s.codigo, s.nome, s.preco, s.duracao]; }).sort()); }
  function mostrar(novos) {
    var igual = resumir(novos) === resumir(servicos); servicos = novos; if (igual) return; // nada mudou: não mexe no que a pessoa já está usando
    if (palco) palco.mostrar(); else if ($("[data-servicos]")) $("[data-servicos]").innerHTML = P.catalogo(C, servicos); // pagina.js escapa todos os dados
    atualizar();
  }
  function carregar(m) { // resolve { disponivel: true } só se o módulo respondeu em até 8 s
    return new Promise(function (ok) {
      var nada = function () { ok({}); }, css = el("link"), js = el("script"); setTimeout(nada, 8000);
      css.rel = "stylesheet"; css.href = m.base + "/piva-agenda.css"; js.src = m.base + "/piva-agenda.js"; js.defer = true; js.onerror = nada;
      js.onload = function () { try { window.PIVAAgenda.iniciar({ empresa: m.empresa }).then(ok, nada); } catch (e) { nada(); } };
      document.head.prepend(css); document.head.append(js); // o CSS do módulo vem antes: o tema do site manda nas variáveis --pa-*
    });
  }
  if ($("[data-bases]")) { palco = criarPalco(C.montagem); palco.mostrar(); }
  atualizar();
  if (P.ligada(C)) pronta = carregar(C.modulos.agenda).then(function (r) {
    agenda = !!r && r.disponivel === true && Array.isArray(r.servicos); document.body.dataset.agenda = agenda ? "sim" : "nao";
    if (agenda) mostrar(P.juntar(C, r.servicos));
    else { $$("[data-pedido]").forEach(function (n) { n.textContent = n.dataset.pedido; }); if (palco) palco.resumo(); }
  });

  // Selo do Google: só entra pela chave do config, nunca escrito no HTML nem nos dados estruturados
  if (C.google && C.google.visivel && $("[data-selo]")) {
    var G = C.google, frase = G.nota ? G.nota + " no Google · " + G.avaliacoes + " avaliações" : "Ver avaliações no Google", alvo = el(G.link ? "a" : "span", "", frase);
    if (G.link) { alvo.href = G.link; alvo.target = "_blank"; alvo.rel = "noopener"; }
    $("[data-selo]").append(icone(ESTRELA, "0 0 24 24"), alvo); $("[data-selo]").hidden = false;
  }

  /* ---------- Menu do celular, topo e revelação (estrutura clássica) ---------- */
  var menu = $("#menu"), topo = $(".topo"); if (!menu) return;
  var menuBotao = $(".menu-botao");
  function abrirMenu(sim) { menu.classList.toggle("aberto", sim); menuBotao.setAttribute("aria-expanded", sim); menuBotao.textContent = sim ? "Fechar" : "Menu"; }
  menuBotao.addEventListener("click", function () { abrirMenu(!menu.classList.contains("aberto")); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) abrirMenu(false); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape" && menu.classList.contains("aberto")) { abrirMenu(false); menuBotao.focus(); } });
  function rolar() { topo.classList.toggle("rolou", scrollY > 8); }
  addEventListener("scroll", rolar, { passive: true }); rolar();
  if ("IntersectionObserver" in window) {
    var olho = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add("visto"); olho.unobserve(e.target); } }); }, { rootMargin: "0px 0px -6% 0px" });
    $$(".cabeca, .como h2, .passos li, .quem-texto, .local-grade > div").concat($$("[data-servicos]").length && servicos.length ? $$(".categoria") : []).forEach(function (n) { n.classList.add("revela"); olho.observe(n); });
    var movimento = function () { document.documentElement.classList.toggle("anima", !parado.matches); }; parado.addEventListener("change", movimento); movimento();
  }
})();
