/* Ornamento da demonstração: dez unhas na abertura. O esmalte escolhido pinta as unhas e o site inteiro. */
(function () {
  "use strict";
  var CORES = [ // nome, esmalte, versão escura para o toque (as duas com contraste AA sobre branco)
    ["Cereja", "#B0123B", "#8A0C2D"], ["Petróleo", "#0B5C6B", "#07434F"], ["Ameixa", "#6B2A78", "#50195B"], ["Telha", "#A63F16", "#822E0D"], ["Mata", "#23603F", "#17462D"]
  ];
  var TAMANHOS = [.74, .9, 1, .93, 1.12, 1.12, .93, 1, .9, .74], caixa = document.querySelector(".abertura-arte"), raiz = document.documentElement;
  function el(tag, classe) { var n = document.createElement(tag); n.className = classe || ""; return n; }
  var unhas = el("div", "unhas"), paleta = el("fieldset", "paleta"), titulo = el("legend", ""); titulo.textContent = "Esmalte"; unhas.setAttribute("aria-hidden", "true"); paleta.append(titulo);
  TAMANHOS.forEach(function (t, i) { var u = el("div", "unha"); u.style.setProperty("--t", t); u.style.setProperty("--i", i); u.append(el("i", "velha"), el("i", "tinta")); unhas.append(u); });
  function pintar(c) {
    raiz.style.setProperty("--destaque", c[1]); raiz.style.setProperty("--destaque-forte", c[2]); raiz.style.setProperty("--destaque-ativo", c[2]);
    [].forEach.call(unhas.children, function (u) { var v = u.firstChild, t = u.lastChild; v.style.background = t.style.background; t.remove(); t = el("i", "tinta"); t.style.background = c[1]; u.append(t); });
  }
  CORES.forEach(function (c, i) {
    var l = el("label"), r = el("input"), b = el("b"), n = el("span"); r.type = "radio"; r.name = "esmalte"; r.checked = !i; b.style.background = c[1]; n.textContent = c[0];
    r.addEventListener("change", function () { pintar(c); }); l.append(r, b, n); paleta.append(l);
  });
  caixa.append(unhas, paleta); pintar(CORES[0]);
})();
