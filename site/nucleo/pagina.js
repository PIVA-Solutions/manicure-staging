/* PIVA Serviços: transforma o config em HTML. Roda no Node (montar.mjs) e no navegador, que só redesenha o catálogo
   quando a lista oficial da PIVA Agenda chega. Nada de cliente aqui. */
(function (raiz) {
  "use strict";
  function esc(t) { return String(t == null ? "" : t).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function lista(l, f) { return (l || []).map(f).join(""); }
  function ligada(C) { return !!(C.modulos && C.modulos.agenda && C.modulos.agenda.ativo); }
  function reais(v) { return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL", minimumFractionDigits: v % 1 ? 2 : 0, maximumFractionDigits: 2 }).format(v); }
  function tempo(min) { var h = Math.floor(min / 60), m = min % 60; return [h ? h + " h" : "", m ? m + " min" : ""].filter(Boolean).join(" "); }
  // preco null com aPartir: 100 vira "a partir de R$ 100"; sem aPartir, "sob consulta"
  function preco(s) { return s.preco != null ? (s.aPartir === true ? "a partir de " : "") + reais(s.preco) : s.aPartir ? "a partir de " + reais(s.aPartir) : "sob consulta"; }

  /* Texto que muda conforme o modo: "igual nos dois" ou { agenda: "...", pedido: "..." }.
     O HTML sai com o texto do modo ligado; se a agenda não responder, site.js troca pelo data-pedido. */
  function texto(C, t) { return t && typeof t === "object" ? (ligada(C) ? t.agenda : t.pedido) : t || ""; }
  function troca(C, t) { return t && typeof t === "object" && ligada(C) ? ' data-pedido="' + esc(t.pedido) + '"' : ""; }
  function tag(C, nome, atributos, t) { return t ? "<" + nome + (atributos ? " " + atributos : "") + troca(C, t) + ">" + esc(texto(C, t)) + "</" + nome + ">" : ""; }
  function rico(t) { return esc(t).replace(/\*([^*]+)\*/g, "<em>$1</em>").replace(/\n/g, "<br>"); }
  function img(f, extra) { return '<img src="' + esc(f.src) + '" width="' + f.largura + '" height="' + f.altura + '" alt="' + esc(f.alt) + '"' + (extra || ' loading="lazy"') + ">"; }
  function externo(url, t, classe) { return '<a' + (classe ? ' class="' + classe + '"' : "") + ' href="' + esc(url) + '" target="_blank" rel="noopener">' + t + "</a>"; }

  function numero(C) { return String(C.whatsapp || "").replace(/\D/g, ""); }
  function whats(C, mensagem) { return "https://wa.me/" + numero(C) + "?text=" + encodeURIComponent(mensagem); }
  function cta(C, classe) { return '<button class="botao' + (classe ? " " + classe : "") + '" type="button" data-agendar>' + tag(C, "span", "", C.acao) + ' <span class="conta" data-conta hidden></span></button>'; }
  function duvida(C) { return numero(C) ? externo(whats(C, C.mensagens.duvida + "\n#SITE"), esc(C.mensagens.botaoDuvida || "Tirar uma dúvida no WhatsApp"), "botao botao-leve") : ""; }
  function insta(C) { return C.instagram ? "https://www.instagram.com/" + C.instagram + "/" : ""; }
  function linhasEndereco(E) { return [E.rua, [E.bairro, E.cidade + "/" + E.uf].filter(Boolean).join(", "), E.cep].filter(Boolean); }
  function mapa(C) { return "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent((C.endereco.comNome ? [C.negocio.nome] : []).concat(linhasEndereco(C.endereco)).join(", ")); }
  function info(C) { return [["Horário", C.horario && C.horario.texto], ["Pagamento", C.pagamento], ["No local", C.comodidades]].filter(function (x) { return x[1]; }); }
  function dl(C) { var i = info(C); return i.length ? '<dl class="info">' + lista(i, function (x) { return "<div><dt>" + x[0] + "</dt><dd>" + esc(x[1]) + "</dd></div>"; }) + "</dl>" : ""; }

  /* ---------- Catálogo ---------- */
  function locais(C) { return C.servicos.filter(function (s) { return s.ativo !== false; }); }
  // Contrato v1: nome, preço e duração vêm da agenda; o config só completa com os textos do mesmo código
  function juntar(C, oficiais) {
    return oficiais.map(function (o) {
      var s = C.servicos.find(function (x) { return x.codigo === o.codigo; }) || {};
      return { codigo: o.codigo, nome: o.nome, preco: o.preco, duracao: o.duracao_min, categoria: s.categoria || o.categoria || "Outros", grupo: s.grupo || "", descricao: s.descricao, metodo: s.metodo, destaque: s.destaque, aPartir: s.aPartir };
    });
  }
  function categorias(C, servicos) {
    var l = C.categorias.slice();
    servicos.forEach(function (s) { if (!l.some(function (c) { return c.id === s.categoria; })) l.push({ id: s.categoria, nome: s.categoria }); });
    return l.filter(function (c) { return servicos.some(function (s) { return s.categoria === c.id; }); });
  }
  function unicos(l) { return l.filter(function (x, i) { return l.indexOf(x) === i; }); }
  function linha(s) {
    var p = preco(s), detalhe = [s.metodo, s.descricao].filter(Boolean).join(". ");
    return '<li><span class="nome">' + esc(s.nome) + (s.duracao ? ' <span class="tempo">' + tempo(s.duracao) + "</span>" : "") + (detalhe ? '<small class="detalhe">' + esc(detalhe) + "</small>" : "") + '</span><span class="preco' + (s.preco == null && !s.aPartir ? " sob" : s.aPartir ? " desde" : "") + '">' + p + '</span><button class="adicionar" type="button" data-codigo="' + esc(s.codigo) + '">adicionar</button></li>';
  }
  function catalogo(C, servicos) {
    var cfg = C.catalogo || {}, recolher = cfg.recolher == null ? servicos.length > 40 : cfg.recolher, topo = servicos.filter(function (s) { return s.destaque; });
    return (topo.length ? '<div class="categoria destaques"><div class="categoria-texto"><h3>' + esc(cfg.destaques || "Destaques") + '</h3></div><div class="listas"><ul class="lista">' + lista(topo, linha) + "</ul></div></div>" : "") +
      lista(categorias(C, servicos), function (c) {
        var itens = servicos.filter(function (s) { return s.categoria === c.id; });
        var grupos = '<div class="listas">' + lista(unicos(itens.map(function (s) { return s.grupo || ""; })), function (g) {
          return "<div>" + (g ? "<h4>" + esc(g) + "</h4>" : "") + '<ul class="lista">' + lista(itens.filter(function (s) { return (s.grupo || "") === g; }), linha) + "</ul></div>";
        }) + "</div>";
        return '<div class="categoria"><div class="categoria-texto"><h3>' + esc(c.nome) + "</h3>" + (c.texto ? "<p>" + esc(c.texto) + "</p>" : "") +
          (c.metodos && c.metodos.length ? '<dl class="metodos">' + lista(c.metodos, function (m) { return "<div><dt>" + esc(m.nome) + "</dt><dd>" + esc(m.texto) + "</dd></div>"; }) + "</dl>" : "") + "</div>" +
          (recolher ? '<details class="recolhida"><summary>' + (itens.length === 1 ? "Ver 1 serviço" : "Ver " + itens.length + " serviços") + "</summary>" + grupos + "</details>" : grupos) + "</div>";
      });
  }

  /* ---------- Seções ---------- */
  function ancora(S) { return esc(S.ancora || (S.tipo === "abertura" ? "inicio" : S.tipo)); }
  function secao(tipo, S, fundo, miolo) { return '<section class="' + tipo + fundo + '" id="' + ancora(S) + '" data-secao="' + tipo + '"' + (S.titulo && tipo !== "abertura" ? ' aria-labelledby="t-' + tipo + '"' : "") + ">" + miolo + "</section>\n"; }
  function h2(tipo, S) { return '<h2 id="t-' + tipo + '" tabindex="-1">' + esc(S.titulo) + "</h2>"; }
  function cabeca(C, tipo, S, extra) { return '<div class="cabeca">' + h2(tipo, S) + tag(C, "p", "", S.texto) + (extra || "") + "</div>"; }
  function faixa(x, classe) { return '<div class="faixa' + (classe ? " " + classe : "") + '">' + x + "</div>"; }
  function semJs(C) { return "<noscript><p>" + (numero(C) ? "Para pedir um horário sem JavaScript, fale pelo " + externo("https://wa.me/" + numero(C), "WhatsApp") + "." : "Para ver serviços e horários, ative o JavaScript.") + "</p></noscript>"; }

  var comuns = {
    sobre: function (C, S) { return faixa(cabeca(C, "sobre", S) + '<div class="sobre-texto">' + lista(S.paragrafos, function (p) { return "<p>" + esc(p) + "</p>"; }) + (S.diferenciais ? "<ul>" + lista(S.diferenciais, function (d) { return "<li>" + esc(d) + "</li>"; }) + "</ul>" : "") + "</div>", "duas"); },
    como: function (C, S) { return faixa(h2("como", S) + '<div class="passos-area"><ol class="passos">' + lista(S.passos, function (p) { return "<li>" + tag(C, "h3", "", p.titulo) + tag(C, "p", "", p.texto) + "</li>"; }) + "</ol></div>"); },
    depoimentos: function (C, S) { return S.autorizados && S.itens.length ? faixa(h2("depoimentos", S) + '<div class="depo-lista">' + lista(S.itens, function (d) { return "<figure><blockquote>“" + esc(d.texto) + "”</blockquote><figcaption>" + esc(d.autoria) + "</figcaption></figure>"; }) + "</div>") : ""; },
    galeria: function (C, S) { return S.fotos.length >= 4 ? faixa(h2("galeria", S) + '<div class="galeria-fotos">' + lista(S.fotos, function (f) { return img(f); }) + "</div>") : ""; },
    faq: function (C, S) { return faixa(cabeca(C, "faq", S, S.duvida ? duvida(C) : "") + '<div class="perguntas">' + lista(S.perguntas, function (p) { return "<details><summary>" + esc(p[0]) + "</summary><p>" + esc(p[1]) + "</p></details>"; }) + "</div>", "duas"); },
    contato: function (C, S) { return faixa(cabeca(C, "contato", S) + '<div class="acoes">' + duvida(C) + (C.instagram ? externo(insta(C), "@" + esc(C.instagram), "ligacao") : "") + "</div>", "duas"); },
    final: function (C, S) { return faixa(cabeca(C, "final", S) + cta(C)); }
  };
  var classica = {
    abertura: function (C, S) {
      return faixa((S.imagem ? '<div class="abertura-arte"><div class="arte-fundo"></div><div class="arte">' + img(S.imagem, ' fetchpriority="high"') + "</div></div>" : S.arte ? '<div class="abertura-arte" data-arte></div>' : "") +
        '<div class="abertura-texto"><h1>' + rico(S.titulo) + "</h1>" + tag(C, "p", 'class="sub"', S.texto) + '<div class="acoes">' + cta(C) + '<a class="botao botao-leve" href="#servicos">' + esc(S.segundoBotao || "Ver serviços e valores") + '</a></div><p class="selo" data-selo hidden></p></div>', "abertura-grade");
    },
    servicos: function (C, S) { return faixa(cabeca(C, "servicos", S) + "<div data-servicos>" + catalogo(C, locais(C)) + "</div>" + semJs(C)); },
    profissionais: function (C, S) {
      return faixa(lista(C.profissionais, function (p) {
        return '<div class="quem-grade' + (p.foto || S.arte ? "" : " sem-arte") + '">' + (p.foto ? '<div class="quem-arte">' + img(p.foto) + "</div>" : S.arte ? '<div class="quem-arte" data-arte></div>' : "") +
          '<div class="quem-texto">' + (C.profissionais[0] === p ? h2("profissionais", S) : "") + '<p class="quem-frase">' + esc(p.frase || p.nome) + "</p>" + (p.texto ? "<p>" + esc(p.texto) + "</p>" : "") + (S.botao ? cta(C) : "") + "</div></div>";
      }));
    },
    local: function (C, S) {
      return faixa("<div>" + h2("local", S) + tag(C, "p", 'class="local-texto"', S.texto) + (C.endereco ? "<address>" + linhasEndereco(C.endereco).map(esc).join("<br>") + "</address>" + externo(mapa(C), 'Como chegar<span class="so-leitor"> (abre o Google Maps)</span>', "ligacao") : "") + '</div><div class="local-lado">' +
        (S.avisos ? '<ul class="avisos">' + lista(S.avisos, function (a) { return "<li>" + esc(a) + "</li>"; }) + "</ul>" : "") + dl(C) +
        (C.instagram && S.instagram ? "<p>" + esc(S.instagram) + " " + externo(insta(C), "@" + esc(C.instagram), "ligacao") + "</p>" : "") + '<div class="acoes">' + cta(C) + duvida(C) + "</div></div>", "local-grade");
    }
  };
  var palco = {
    abertura: function (C, S) {
      return '<h1><span class="so-leitor">' + esc(C.negocio.nome) + '</span><span class="letreiro" aria-hidden="true">' + lista(S.letreiro.split(""), function (l) { return "<i>" + esc(l) + (l === "ı" ? "<b></b>" : "") + "</i>"; }) + "</span></h1>" +
        '<div class="abertura-pe">' + tag(C, "p", 'class="sub"', S.texto) + '<div class="acoes">' + cta(C) + '<a class="ligacao" href="#servicos">' + esc(S.segundoBotao || "Ver serviços e valores") + '</a></div><p class="aviso" role="status" data-recado></p></div>';
    },
    servicos: function (C, S) {
      return h2("servicos", S) + '<div class="bases" role="radiogroup" aria-label="Serviço principal" data-bases></div><fieldset class="extras"><legend data-extras-titulo></legend><p data-extras-nota></p><div class="extras-lista" data-extras></div></fieldset>' +
        '<details class="tabela"><summary>Tabela completa de valores</summary><label for="busca">Procurar serviço</label><input id="busca" type="search" autocomplete="off" placeholder="' + esc(S.exemploBusca) + '"><div data-lista></div></details>' + semJs(C) +
        '<div class="pedido"><p role="status"><strong data-pedido-nome></strong><span data-pedido-nota></span> <small data-pedido-troca></small></p><button class="botao" type="button" data-pedido-botao>' + esc(texto(C, C.acao)) + "</button></div>";
    },
    profissionais: function (C, S) {
      return h2("profissionais", S) + "<ul>" + lista(C.profissionais, function (p) { var n = p.nome.split(" "); return "<li><span>" + esc(n[0]) + "</span> <span>" + esc(n.slice(1).join(" ")) + "</span></li>"; }) + "</ul>" + tag(C, "p", "", S.texto);
    },
    local: function (C, S) {
      var l = linhasEndereco(C.endereco);
      return '<div class="local-texto">' + h2("local", S) + "<address><strong>" + esc(l[0]) + "</strong>" + esc(l.slice(1).join("\n")) + "</address>" + dl(C) + '<div class="acoes">' + cta(C) + externo(mapa(C), 'Como chegar<span class="so-leitor"> (abre o Google Maps)</span>', "ligacao") + "</div></div>";
    }
  };

  /* ---------- Página ---------- */
  function visiveis(C) {
    var modelos = Object.assign({}, comuns, C.estrutura === "palco" ? palco : classica), n = 0;
    return C.secoes.filter(function (S) { return S.ativa !== false; }).map(function (S) {
      if (!modelos[S.tipo]) throw new Error("Seção desconhecida no config: " + S.tipo);
      return { S: S, miolo: modelos[S.tipo](C, S) };
    }).filter(function (x) { return x.miolo; }).map(function (x) { x.html = secao(x.S.tipo, x.S, x.S.tipo !== "abertura" && n++ % 2 === 0 ? " clara" : "", x.miolo); return x; });
  }
  function links(secoes, rodape) { return lista(secoes.filter(function (x) { return x.S.menu && !(rodape && x.S.soNoTopo); }), function (x) { return '<a href="#' + ancora(x.S) + '">' + esc(x.S.menu) + "</a>"; }); }
  var PIVA = '<a href="https://pivasolutions.com.br" target="_blank" rel="noopener">';

  function gaveta(C) {
    if (!numero(C)) return "";
    return '<dialog class="gaveta" id="pedido" aria-labelledby="t-pedido"><div class="gaveta-topo"><h2 id="t-pedido" tabindex="-1">Seu pedido</h2><button class="fechar" type="button" data-fechar>Fechar</button></div>' +
      '<div class="gaveta-corpo"><p class="vazio" data-vazio>Comece escolhendo o que você quer fazer.</p><ul class="itens" data-itens aria-label="Serviços escolhidos"></ul>' +
      '<p class="subtotal" data-subtotal hidden><span>Subtotal<small data-tempo></small></span> <strong></strong></p>' +
      '<div class="consulta" data-consulta hidden><h3>Valor a confirmar</h3><ul class="itens" data-itens-consulta aria-label="Serviços com valor a confirmar"></ul></div>' +
      (C.estrutura === "palco" ? "" : '<details class="mais" data-mais><summary>Adicionar serviços</summary><div class="opcoes" data-opcoes></div></details>') +
      '<div data-preferencia><fieldset><legend>Quando fica melhor para você? <small>(opcional)</small></legend><div class="periodos">' +
      lista(["Manhã", "Tarde", "Noite"], function (p) { return '<label><input type="checkbox" name="periodo" value="' + p.toLowerCase() + '"><span>' + p + "</span></label>"; }) +
      '</div><label class="dias" for="dias">Dias de preferência</label><input id="dias" name="dias" type="text" maxlength="80" autocomplete="off" placeholder="Ex.: quinta ou sábado"></fieldset>' +
      '<details class="previa"><summary>Ver a mensagem que será enviada</summary><p data-mensagem></p></details></div></div>' +
      '<div class="gaveta-pe"><a class="botao" data-enviar target="_blank" rel="noopener">Enviar pedido pelo WhatsApp</a><p data-dica>A confirmação de horário e valores é feita na conversa.</p></div></dialog>';
  }
  function corpo(C) {
    var s = visiveis(C), M = C.marca || {}, nome = esc(C.negocio.nome), main = '<main id="conteudo" tabindex="-1">\n' + lista(s, function (x) { return x.html; }) + "</main>\n", leitor = '<p class="so-leitor" role="status" aria-live="polite" data-aviso></p>\n';
    var demo = C.demonstracao ? '<p class="demonstracao">' + esc(C.demonstracao) + "</p>" : "";
    if (C.estrutura === "palco") return '<a class="pular" href="#servicos">Ir para os serviços</a>\n<header class="topo">' + (demo || "<p></p>") + '<nav aria-label="Seções">' + links(s) + "</nav></header>\n" + main +
      "<footer><p>" + nome + "</p><p>" + (C.instagram ? externo(insta(C), "Instagram") : "") + '</p><p><a href="privacidade.html">Privacidade</a></p><p>Site por ' + PIVA + "PIVA Solutions</a></p></footer>\n" + gaveta(C) + leitor;
    return '<a class="pular" href="#conteudo">Pular para o conteúdo</a>\n' + demo + '<header class="topo"><div class="faixa topo-linha"><a class="topo-logo" href="#inicio">' + (M.logo ? img(M.logo, "") : "<span>" + nome + "</span>") + '</a><nav class="menu" id="menu" aria-label="Principal">' + links(s) + "</nav>" + cta(C, "topo-pedir") +
      '<button class="menu-botao" type="button" aria-expanded="false" aria-controls="menu">Menu</button></div></header>\n' + main +
      '<footer class="rodape"><div class="faixa rodape-grade">' + (M.logoRodape || M.logo ? img(M.logoRodape || M.logo) : '<span class="rodape-nome">' + nome + "</span>") + '<nav aria-label="Rodapé">' + links(s, true) + '<a href="privacidade.html">Privacidade</a>' + (C.instagram ? externo(insta(C), "@" + esc(C.instagram)) : "") + '</nav><p class="rodape-fim"><span>© ' + C.negocio.ano + " " + nome + "</span>" + PIVA + "Site por PIVA Solutions</a></p></div></footer>\n" +
      '<div class="barra" role="region" aria-label="Agendamento">' + cta(C) + "</div>\n" + gaveta(C) + leitor;
  }
  function dados(C) {
    var E = C.endereco, url = "https://" + C.dominio + "/";
    return JSON.stringify({
      "@context": "https://schema.org", "@type": C.negocio.tipo, name: C.negocio.nome, description: C.pagina.descricao, url: url, image: url + C.pagina.imagem.src,
      address: E ? { "@type": "PostalAddress", streetAddress: E.rua + (E.bairro ? " - " + E.bairro : ""), addressLocality: E.cidade, addressRegion: E.uf, postalCode: E.cep || undefined, addressCountry: "BR" } : undefined,
      areaServed: C.negocio.areas ? C.negocio.areas.map(function (n) { return { "@type": "Place", name: n + ", " + E.cidade + "/" + E.uf }; }) : undefined,
      telephone: numero(C) ? "+" + numero(C) : undefined, sameAs: C.instagram ? [insta(C)] : undefined,
      openingHours: C.horario && C.horario.confirmado === true ? C.horario.schema : undefined
    }).replace(/</g, "\\u003c");
  }
  function inicio(C, v, titulo, base) {
    var M = C.marca || {};
    return '<!DOCTYPE html>\n<html lang="pt-BR" data-estrutura="' + (C.estrutura || "classica") + '">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n' + (base || "") + (C.indexar === true ? "" : '<meta name="robots" content="noindex, nofollow">\n') +
      "<title>" + esc(titulo) + '</title>\n<meta name="theme-color" content="' + esc(C.pagina.corTema) + '">\n' + (M.favicon ? '<link rel="icon" href="' + esc(M.favicon) + '">\n' : "") + (M.icone ? '<link rel="apple-touch-icon" href="' + esc(M.icone) + '">\n' : "") +
      lista(C.pagina.fontes, function (f) { return '<link rel="preload" href="' + esc(f) + '" as="font" type="font/woff2" crossorigin>\n'; }) +
      lista(["nucleo/nucleo.css", "nucleo/" + (C.estrutura || "classica") + ".css", "tema.css"], function (f) { return '<link rel="stylesheet" href="' + f + "?v=" + v(f) + '">\n'; });
  }
  function pagina(C, v) {
    var P = C.pagina, url = "https://" + C.dominio + "/";
    return inicio(C, v, P.titulo) + '<meta name="description" content="' + esc(P.descricao) + '">\n<link rel="canonical" href="' + url + '">\n' +
      lista([["type", "website"], ["locale", "pt_BR"], ["site_name", C.negocio.nome], ["title", P.tituloCompartilhar || P.titulo], ["description", P.descricaoCompartilhar || P.descricao], ["url", url], ["image", url + P.imagem.src], ["image:width", P.imagem.largura], ["image:height", P.imagem.altura], ["image:alt", P.imagem.alt]], function (x) { return '<meta property="og:' + x[0] + '" content="' + esc(x[1]) + '">\n'; }) +
      '<meta name="twitter:card" content="summary_large_image">\n' + lista(["config.js", "nucleo/pagina.js"].concat(C.ornamento || [], "nucleo/site.js"), function (f) { return '<script src="' + esc(f) + "?v=" + v(f) + '" defer></script>\n'; }) +
      (C.negocio.tipo ? '<script type="application/ld+json">' + dados(C) + "</script>\n" : "") + "</head>\n<body>\n" + corpo(C) + "</body>\n</html>\n";
  }
  function simples(C, v, titulo, miolo) { return inicio(C, v, titulo + " | " + C.negocio.nome, '<base href="/">\n') + '</head>\n<body class="avulsa"><main class="faixa pagina"><h1>' + titulo + "</h1>" + miolo + '<p><a class="ligacao" href="/">Voltar ao site</a></p></main></body>\n</html>\n'; }
  function privacidade(C, v) {
    var nome = esc(C.negocio.nome), p = function (t) { return "<p>" + t + "</p>"; };
    return simples(C, v, "Aviso de privacidade",
      (C.demonstracao || C.indexar !== true ? p("Este site está em demonstração.") : "") +
      "<h2>No seu aparelho</h2>" + p("A lista de serviços e as preferências de horário ficam salvas no seu navegador, para você não perder o pedido. O site não usa cookies de publicidade.") +
      (numero(C) ? "<h2>Pelo WhatsApp</h2>" + p("Quando você envia um pedido ou uma dúvida, a conversa abre no WhatsApp com a mensagem pronta. Nada é enviado antes de você confirmar lá, e o site não guarda uma cópia.") : "") +
      (ligada(C) ? "<h2>No agendamento online</h2>" + p("O horário é marcado pela PIVA Agenda, que guarda os dados que você informa para reservar o horário e falar com você sobre ele. Veja o " + externo(new URL("../privacidade/", C.modulos.agenda.base + "/").href, "aviso de privacidade da agenda", "ligacao") + ".") : "") +
      "<h2>Seus direitos</h2>" + p("Você pode pedir a " + nome + " para ver, corrigir ou apagar os seus dados" + (numero(C) ? " pelo " + externo("https://wa.me/" + numero(C), "WhatsApp", "ligacao") : "") + "."));
  }
  function naoExiste(C, v) { return simples(C, v, "Esta página não existe", "<p>O endereço pode ter mudado.</p>"); }

  raiz.PIVAPagina = { pagina: pagina, privacidade: privacidade, naoExiste: naoExiste, catalogo: catalogo, categorias: categorias, locais: locais, juntar: juntar, ligada: ligada, numero: numero, whats: whats, reais: reais, tempo: tempo, preco: preco };
})(globalThis);
