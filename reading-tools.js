/* Reading options for The Other Speaks.
   Add <script src="reading-tools.js" defer></script> before </body> on every page.
   It adds a "Reading options" button with font, text size, and spacing choices,
   and remembers the visitor's choice across pages. */
(function () {
  var KEY = "rt-prefs", d = document, h = d.documentElement;
  var P = { font: "orig", size: "100", space: false };
  try { Object.assign(P, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}

  var css = '\
html.rt-tnr{--serif:"Times New Roman",Times,serif;--blackletter:"Times New Roman",Times,serif}\
html.rt-dys{--serif:"Lexend",Verdana,sans-serif;--blackletter:"Lexend",Verdana,sans-serif}\
html.rt-dys h1,html.rt-dys h2,html.rt-dys h3{font-weight:600}\
html.rt-space body,html.rt-space body *{letter-spacing:.04em;word-spacing:.12em}\
html.rt-space p,html.rt-space li,html.rt-space figcaption{line-height:1.95!important}\
#rt-btn{position:fixed;right:1rem;top:.9rem;z-index:60;display:flex;align-items:center;gap:.35rem;font:700 1.15rem Georgia,"Times New Roman",serif;color:#efe5cd;background:#120e0a;border:1px solid #c8402a;padding:.35rem .6rem;cursor:pointer}\
#rt-btn:hover,#rt-btn[aria-expanded="true"]{background:rgba(200,64,42,.25)}\
#rt-btn svg{width:.7rem;height:.7rem;transition:transform .2s}\
#rt-btn[aria-expanded="true"] svg{transform:rotate(180deg)}\
#rt-panel{position:fixed;right:1rem;top:3.6rem;z-index:60;width:min(19rem,calc(100vw - 2rem));max-height:calc(100vh - 5rem);overflow:auto;background:#120e0a;color:#d9cdb4;border:1px solid #4a3a2a;padding:1rem 1.2rem;font-size:1rem;line-height:1.5;animation:rtIn .2s ease-out}\
@keyframes rtIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}\
@media(max-width:62rem){header .wrap{padding-right:5rem}}\
@media(prefers-reduced-motion:reduce){#rt-panel{animation:none}#rt-btn svg{transition:none}}\
#rt-panel[hidden]{display:none}\
#rt-panel fieldset{border:0;margin:0 0 .9rem;padding:0}\
#rt-panel legend{color:#efe5cd;font-size:1.05rem;margin-bottom:.2rem}\
#rt-panel label{display:block;padding:.15rem 0;cursor:pointer}\
#rt-panel input{accent-color:#c8402a;margin-right:.5rem}\
#rt-reset{font:inherit;font-size:.95rem;font-style:italic;color:#a09580;background:none;border:1px solid #4a3a2a;padding:.3rem .9rem;cursor:pointer}\
#rt-reset:hover{color:#efe5cd}\
#rt-btn:focus-visible,#rt-reset:focus-visible,#rt-panel input:focus-visible{outline:1px solid #c4a574;outline-offset:3px}';
  var st = d.createElement("style"); st.textContent = css; d.head.appendChild(st);

  function radios(name, items) {
    return items.map(function (i) {
      return '<label><input type="radio" name="' + name + '" value="' + i[0] + '"> ' + i[1] + '</label>';
    }).join("");
  }
  var root = d.createElement("div");
  root.innerHTML =
    '<button id="rt-btn" type="button" aria-expanded="false" aria-controls="rt-panel" aria-label="Reading options" title="Reading options"><span aria-hidden="true">Aa</span><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>' +
    '<div id="rt-panel" role="group" aria-label="Reading options" hidden>' +
    '<fieldset><legend>Font</legend>' + radios("rt-font", [["orig", "Original"], ["tnr", "Times New Roman"], ["dys", "Dyslexia-friendly"]]) + '</fieldset>' +
    '<fieldset><legend>Text size</legend>' + radios("rt-size", [["100", "Normal"], ["115", "Larger"], ["130", "Largest"]]) + '</fieldset>' +
    '<fieldset><label><input type="checkbox" id="rt-space"> Wider letter and line spacing</label></fieldset>' +
    '<button id="rt-reset" type="button">Reset</button></div>';
  d.body.appendChild(root);

  var btn = d.getElementById("rt-btn"), panel = d.getElementById("rt-panel");

  function loadLexend() {
    if (d.getElementById("rt-lexend")) return;
    var l = d.createElement("link");
    l.id = "rt-lexend"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Lexend:wght@400;600&display=swap";
    d.head.appendChild(l);
  }
  function apply() {
    h.classList.toggle("rt-tnr", P.font === "tnr");
    h.classList.toggle("rt-dys", P.font === "dys");
    h.classList.toggle("rt-space", !!P.space);
    h.style.fontSize = P.size === "100" ? "" : P.size + "%";
    if (P.font === "dys") loadLexend();
    d.querySelectorAll('input[name="rt-font"]').forEach(function (r) { r.checked = r.value === P.font; });
    d.querySelectorAll('input[name="rt-size"]').forEach(function (r) { r.checked = r.value === P.size; });
    d.getElementById("rt-space").checked = !!P.space;
    try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {}
  }
  function toggle(open) {
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
  }

  btn.addEventListener("click", function () { toggle(panel.hidden); });
  d.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && !panel.hidden) { toggle(false); btn.focus(); }
  });
  d.addEventListener("click", function (e) {
    if (!panel.hidden && !root.contains(e.target)) toggle(false);
  });
  panel.addEventListener("change", function (e) {
    var t = e.target;
    if (t.name === "rt-font") P.font = t.value;
    if (t.name === "rt-size") P.size = t.value;
    if (t.id === "rt-space") P.space = t.checked;
    apply();
  });
  d.getElementById("rt-reset").addEventListener("click", function () {
    P = { font: "orig", size: "100", space: false };
    apply();
  });
  apply();
})();
