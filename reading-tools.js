/* Reading options for The Other Speaks.
   Add <script src="reading-tools.js" defer></script> before </body> on every page.
   Adds a light/dark toggle and an "Aa" menu (font, text size, spacing) to the top right.
   Choices are remembered across pages. */
(function () {
  var KEY = "rt-prefs", d = document, h = d.documentElement;
  var P = { font: "orig", size: "100", space: false, theme: "dark" };
  try { Object.assign(P, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) {}

  var css = [
    /* light mode: the red becomes burgundy */
    'html.rt-light{--black:#f7f0e1;--ash:#3a3025;--bone:#1d150f;--slate:#5f5547;--blood:#7a1f2e;--candle:#7d5a1c}',
    'html.rt-light a:hover,html.rt-light a:focus-visible,html.rt-light .title:hover{color:var(--blood)}',
    'html.rt-light .rule::before,html.rt-light .rule::after{border-color:#cdbfa3}',
    'html.rt-light :is(.books,.path,.steps,.tips){border-top-color:#cdbfa3}',
    'html.rt-light :is(.books,.path,.steps,.tips) li{border-bottom-color:#cdbfa3}',
    'html.rt-light .imgbox{background:#ede4cf;border-color:#a89a7c;outline-color:#cdbfa3}',
    'html.rt-light .chip{border-color:#a89a7c}',
    'html.rt-light .chip:hover,html.rt-light .chip[aria-pressed="true"]{border-color:var(--blood);background:rgba(122,31,46,.12)}',
    'html.rt-light dialog{background:var(--black);border-color:#a89a7c}',
    'html.rt-light .cover img{box-shadow:0 0 0 1px #a89a7c}',
    'html.rt-light .demo{color:var(--bone);background:var(--black)}',
    /* fonts and spacing */
    'html.rt-tnr{--serif:"Times New Roman",Times,serif;--blackletter:"Times New Roman",Times,serif}',
    'html.rt-dys{--serif:"Lexend",Verdana,sans-serif;--blackletter:"Lexend",Verdana,sans-serif}',
    'html.rt-dys h1,html.rt-dys h2,html.rt-dys h3{font-weight:600}',
    'html.rt-space body,html.rt-space body *{letter-spacing:.04em;word-spacing:.12em}',
    'html.rt-space p,html.rt-space li,html.rt-space figcaption{line-height:1.95!important}',
    /* the tools */
    '#rt-bar{position:fixed;right:1rem;top:.9rem;z-index:60;display:flex;gap:.5rem}',
    '#rt-bar button{display:flex;align-items:center;gap:.35rem;font:700 1.15rem Georgia,"Times New Roman",serif;color:var(--bone,#efe5cd);background:var(--black,#0c0a08);border:1px solid var(--blood,#c8402a);padding:.35rem .6rem;cursor:pointer}',
    '#rt-bar button:hover,#rt-btn[aria-expanded="true"]{background:color-mix(in srgb,var(--blood,#c8402a) 22%,var(--black,#0c0a08))}',
    '#rt-bar svg{width:1.1rem;height:1.1rem}',
    '#rt-btn svg{width:.7rem;height:.7rem;transition:transform .2s}',
    '#rt-btn[aria-expanded="true"] svg{transform:rotate(180deg)}',
    '#rt-theme .moon{display:none}',
    'html.rt-light #rt-theme .sun{display:none}',
    'html.rt-light #rt-theme .moon{display:block}',
    '#rt-panel{position:fixed;right:1rem;top:3.6rem;z-index:60;width:min(19rem,calc(100vw - 2rem));max-height:calc(100vh - 5rem);overflow:auto;background:var(--black,#0c0a08);color:var(--ash,#d9cdb4);border:1px solid var(--slate,#a09580);padding:1rem 1.2rem;font-size:1rem;line-height:1.5;animation:rtIn .2s ease-out}',
    '@keyframes rtIn{from{opacity:0;transform:translateY(-6px)}to{opacity:1;transform:none}}',
    '#rt-panel[hidden]{display:none}',
    '#rt-panel fieldset{border:0;margin:0 0 .9rem;padding:0}',
    '#rt-panel legend{color:var(--bone,#efe5cd);font-size:1.05rem;margin-bottom:.2rem}',
    '#rt-panel label{display:block;padding:.15rem 0;cursor:pointer}',
    '#rt-panel input{accent-color:var(--blood,#c8402a);margin-right:.5rem}',
    '#rt-reset{font:inherit;font-size:.95rem;font-style:italic;color:var(--slate,#a09580);background:none;border:1px solid var(--slate,#a09580);padding:.3rem .9rem;cursor:pointer}',
    '#rt-reset:hover{color:var(--bone,#efe5cd)}',
    '#rt-bar button:focus-visible,#rt-reset:focus-visible,#rt-panel input:focus-visible{outline:2px solid var(--candle,#c4a574);outline-offset:3px}',
    '@media(max-width:62rem){header .wrap{padding-right:8.5rem}}',
    '@media(prefers-reduced-motion:reduce){#rt-panel{animation:none}#rt-btn svg{transition:none}}'
  ].join("\n");
  var st = d.createElement("style"); st.textContent = css; d.head.appendChild(st);

  function radios(name, items) {
    return items.map(function (i) {
      return '<label><input type="radio" name="' + name + '" value="' + i[0] + '"> ' + i[1] + '</label>';
    }).join("");
  }
  var icons = '<svg class="sun" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>' +
    '<svg class="moon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.8A9 9 0 1 1 11.2 3 7 7 0 0 0 21 12.8z"/></svg>';
  var root = d.createElement("div");
  root.innerHTML =
    '<div id="rt-bar">' +
    '<button id="rt-theme" type="button" aria-label="Switch to light mode" title="Switch to light mode">' + icons + '</button>' +
    '<button id="rt-btn" type="button" aria-expanded="false" aria-controls="rt-panel" aria-label="Reading options" title="Reading options"><span aria-hidden="true">Aa</span><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1 3l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.5"/></svg></button>' +
    '</div>' +
    '<div id="rt-panel" role="group" aria-label="Reading options" hidden>' +
    '<fieldset><legend>Font</legend>' + radios("rt-font", [["orig", "Original"], ["tnr", "Times New Roman"], ["dys", "Dyslexia-friendly"]]) + '</fieldset>' +
    '<fieldset><legend>Text size</legend>' + radios("rt-size", [["100", "Normal"], ["115", "Larger"], ["130", "Largest"]]) + '</fieldset>' +
    '<fieldset><label><input type="checkbox" id="rt-space"> Wider letter and line spacing</label></fieldset>' +
    '<button id="rt-reset" type="button">Reset</button></div>';
  d.body.appendChild(root);

  var btn = d.getElementById("rt-btn"), panel = d.getElementById("rt-panel"), th = d.getElementById("rt-theme");

  function loadLexend() {
    if (d.getElementById("rt-lexend")) return;
    var l = d.createElement("link");
    l.id = "rt-lexend"; l.rel = "stylesheet";
    l.href = "https://fonts.googleapis.com/css2?family=Lexend:wght@400;600&display=swap";
    d.head.appendChild(l);
  }
  function apply() {
    var light = P.theme === "light";
    h.classList.toggle("rt-light", light);
    h.classList.toggle("rt-tnr", P.font === "tnr");
    h.classList.toggle("rt-dys", P.font === "dys");
    h.classList.toggle("rt-space", !!P.space);
    h.style.fontSize = P.size === "100" ? "" : P.size + "%";
    if (P.font === "dys") loadLexend();
    var label = light ? "Switch to dark mode" : "Switch to light mode";
    th.setAttribute("aria-label", label); th.title = label;
    d.querySelectorAll('input[name="rt-font"]').forEach(function (r) { r.checked = r.value === P.font; });
    d.querySelectorAll('input[name="rt-size"]').forEach(function (r) { r.checked = r.value === P.size; });
    d.getElementById("rt-space").checked = !!P.space;
    try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) {}
  }
  function toggle(open) {
    panel.hidden = !open;
    btn.setAttribute("aria-expanded", String(open));
  }

  th.addEventListener("click", function () { P.theme = P.theme === "light" ? "dark" : "light"; apply(); });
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
    P = { font: "orig", size: "100", space: false, theme: "dark" };
    apply();
  });
  apply();
})();
