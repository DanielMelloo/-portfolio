import { PROJETOS, SECOES, CONTATOS, CATEGORIAS } from "./data.js";
import { icone } from "./icones.js";

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const html = String.raw;
const reduzMovimento = matchMedia("(prefers-reduced-motion: reduce)").matches;
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);

// ---------- Toast ----------
let toastTimer;
function toast(msg) {
  const t = $(".toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (t.hidden = true), 2200);
}

// ---------- Tema ----------
function configurarTema() {
  const raiz = document.documentElement;
  const botao = $(".dark-light");
  const sync = () => botao.setAttribute("aria-pressed", raiz.classList.contains("light-mode"));
  sync();
  botao.addEventListener("click", () => {
    raiz.classList.toggle("light-mode");
    try { localStorage.setItem("theme", raiz.classList.contains("light-mode") ? "light" : "dark"); } catch {}
    sync();
  });
}

// ---------- Partículas (mesmo efeito do site original) ----------
function configurarParticulas() {
  if (reduzMovimento || !window.Particles) return;
  Particles.init({
    selector: ".background",
    color: ["#9fd3ff", "#68b2f8"],
    connectParticles: true,
    maxParticles: 90,
    speed: 0.35,
    minDistance: 130,
    responsive: [
      { breakpoint: 900, options: { maxParticles: 55 } },
      { breakpoint: 560, options: { maxParticles: 30, minDistance: 100 } },
    ],
  });
  // economiza bateria com a aba escondida
  document.addEventListener("visibilitychange", () => (document.hidden ? Particles.pauseAnimation() : Particles.resumeAnimation()));
}

// ---------- Contatos ----------
function renderContatos() {
  const itens = [
    ["github", "GitHub", CONTATOS.github],
    ["linkedin", "LinkedIn", CONTATOS.linkedin],
    ["instagram", "Instagram", CONTATOS.instagram],
    ["discord", "Discord", CONTATOS.discord],
    ["email", "E-mail", "mailto:" + CONTATOS.email],
  ];
  $$("[data-contatos]").forEach((el) => {
    el.innerHTML = itens.map(([ic, nome, url]) => html`
      <a href="${url}" ${url.startsWith("mailto") ? "" : 'target="_blank" rel="noopener noreferrer"'}>
        ${icone(ic, "icons")}${nome}
      </a>`).join("");
  });
  $$("[data-email-link]").forEach((a) => (a.href = "mailto:" + CONTATOS.email));
  $$("[data-copiar]").forEach((b) => b.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(CONTATOS.email); toast("E-mail copiado: " + CONTATOS.email); }
    catch { toast(CONTATOS.email); }
  }));
  $$("[data-ano]").forEach((s) => (s.textContent = new Date().getFullYear()));
}

// ---------- Card de projeto ----------
const ICONE_STACK = {
  Python: "python", JavaScript: "javascript", "C++": "cplusplus", Django: "django", Flask: "flask",
  MySQL: "mysql", PostgreSQL: "postgresql", Redis: "redis", AWS: "aws", Nginx: "nginx",
  ESP32: "arduino", PlatformIO: "arduino", HTML: "html5", CSS: "css3", systemd: "linux", "React Flow": "javascript",
};
function capa(p) {
  if (p.imagem) return html`<img src="${p.imagem}" alt="Tela do ${esc(p.titulo)}" loading="lazy" decoding="async">`;
  // Capa gerada: ícones da stack sobre um gradiente derivado do nome
  let h = 0;
  for (const c of p.id) h = (h * 31 + c.charCodeAt(0)) % 360;
  const icones = [...new Set(p.stack.map((s) => ICONE_STACK[s]).filter(Boolean))].slice(0, 3);
  return html`<div class="capa-gerada" style="--h:${h}" aria-hidden="true">
    <span class="capa-titulo">${esc(p.titulo)}</span>
    <span class="capa-icones">${icones.map((i) => `<img src="icons/${i}.svg" alt="" width="40" height="40">`).join("")}</span>
  </div>`;
}

function card(p) {
  const links = [
    p.demo && html`<a class="link-card" href="${p.demo}" target="_blank" rel="noopener noreferrer">Abrir</a>`,
    p.codigo && html`<a class="link-card" href="${p.codigo}" target="_blank" rel="noopener noreferrer">Código</a>`,
  ].filter(Boolean).join("");
  return html`
    <article class="projeto" id="p-${p.id}">
      <div class="projeto-capa">${capa(p)}</div>
      <div class="projeto-corpo">
        <h3>${esc(p.titulo)} <span class="ano">${p.ano}</span></h3>
        <p>${esc(p.resumo)}</p>
        <p class="descricao">${esc(p.descricao)}</p>
        <ul class="stack" aria-label="Tecnologias">${p.stack.map((s) => `<li>${esc(s)}</li>`).join("")}</ul>
        <div class="projeto-links">${links || '<span class="privado">Código privado</span>'}</div>
      </div>
    </article>`;
}

// ---------- Busca ----------
function configurarBusca() {
  const input = $("#search-bar-input");
  const lista = $("#search-results");
  const header = $(".header");
  if (!input) return;
  let itens = [];
  let ativo = -1;

  const indice = [
    ...PROJETOS.map((p) => ({
      titulo: p.titulo, resumo: p.resumo, tipo: "Projeto",
      href: `projetos.html?todos#p-${p.id}`,
      busca: [p.titulo, p.resumo, p.descricao, ...p.stack, ...p.categorias.map((c) => CATEGORIAS[c])].join(" "),
    })),
    ...SECOES.map((s) => ({ ...s, tipo: "Seção", busca: s.titulo + " " + s.resumo })),
  ];
  const norm = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");

  const fechar = () => { lista.hidden = true; input.setAttribute("aria-expanded", "false"); ativo = -1; };
  const marcar = (i) => {
    ativo = i;
    $$("li", lista).forEach((li, j) => li.setAttribute("aria-selected", j === i));
    if (i >= 0) { lista.children[i].scrollIntoView({ block: "nearest" }); input.setAttribute("aria-activedescendant", lista.children[i].id); }
    else input.removeAttribute("aria-activedescendant");
  };

  const atualizar = () => {
    const termo = norm(input.value.trim());
    // vazio ou "." mostra tudo (atalho do site original)
    itens = !termo || termo === "." ? indice : indice.filter((i) => norm(i.busca).includes(termo));
    lista.innerHTML = itens.length
      ? itens.map((i, n) => html`<li id="r-${n}" role="option"><a href="${i.href}" tabindex="-1"><strong>${esc(i.titulo)}</strong><span>${i.tipo} · ${esc(i.resumo)}</span></a></li>`).join("")
      : `<li class="vazio" role="option" aria-disabled="true">Nada encontrado para “${esc(input.value)}”. Tente “django”, “esp32” ou “python”.</li>`;
    lista.hidden = false;
    input.setAttribute("aria-expanded", "true");
    marcar(-1);
  };

  input.addEventListener("focus", () => { header.classList.add("wide"); atualizar(); });
  input.addEventListener("input", atualizar);
  input.addEventListener("blur", () => setTimeout(() => { header.classList.remove("wide"); fechar(); }, 150));
  input.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { input.value = ""; input.blur(); return; }
    if (!itens.length) return;
    if (e.key === "ArrowDown") { e.preventDefault(); marcar((ativo + 1) % itens.length); }
    if (e.key === "ArrowUp") { e.preventDefault(); marcar((ativo - 1 + itens.length) % itens.length); }
    if (e.key === "Enter") { e.preventDefault(); location.href = itens[Math.max(ativo, 0)].href; fechar(); }
  });
  // "/" ou Ctrl+K abre a busca
  document.addEventListener("keydown", (e) => {
    const digitando = /input|textarea/i.test(document.activeElement?.tagName);
    if ((e.key === "/" && !digitando) || (e.key.toLowerCase() === "k" && (e.ctrlKey || e.metaKey))) {
      e.preventDefault();
      input.focus();
    }
  });
}

// ---------- Página inicial ----------
const HABILIDADES = [
  {
    id: "linguagens", nome: "Linguagens", icones: ["python", "javascript", "c", "cplusplus"],
    texto: "Python é a minha linguagem principal, do backend à automação e à ciência de dados. Uso JavaScript no front-end sem framework e em interfaces mais ricas como editores de blocos. Com C e C++ estudei algoritmos e estruturas de dados, e hoje escrevo firmware para ESP32.",
    itens: ["Python", "JavaScript", "C", "C++"],
  },
  {
    id: "backend", nome: "Backend", icones: ["django", "flask", "postgresql", "redis", "mysql"],
    texto: "Desenvolvo aplicações e APIs REST com Django e Flask: modelagem, autenticação, integrações de pagamento como Pix, painéis administrativos e otimização de consultas, com PostgreSQL, MySQL e Redis.",
    itens: ["Django", "Flask", "APIs REST", "PostgreSQL", "MySQL", "Redis", "SQLAlchemy"],
  },
  {
    id: "infra", nome: "Infra e DevOps", icones: ["linux", "nginx", "docker", "githubactions", "aws"],
    texto: "Coloco os sistemas no ar e mantenho eles de pé: servidores Linux com Nginx e Gunicorn, serviços com systemd, containers com Docker, deploy na AWS e pipelines de CI/CD no GitHub Actions.",
    itens: ["Linux", "Nginx", "Gunicorn", "systemd", "Docker", "AWS", "GitHub Actions", "Bash"],
  },
  {
    id: "embarcados", nome: "Embarcados", icones: ["arduino", "cplusplus"],
    texto: "Trabalho com ESP32 usando Arduino e PlatformIO: firmware conectado a APIs, atualização OTA e ferramentas desktop que ajudam a montar e validar projetos embarcados.",
    itens: ["ESP32", "PlatformIO", "Arduino", "OTA", "PyWebView"],
  },
  {
    id: "web", nome: "Front-end", icones: ["html5", "css3", "javascript"],
    texto: "HTML semântico, CSS moderno e JavaScript puro, com atenção a acessibilidade, performance e SEO técnico. Este site é um exemplo.",
    itens: ["HTML", "CSS", "JavaScript", "Acessibilidade", "SEO técnico"],
  },
];

function configurarHabilidades() {
  const tabs = $("[data-hab-tabs]");
  const painel = $("[data-hab-painel]");
  if (!tabs) return;
  tabs.innerHTML = HABILIDADES.map((h, i) => html`
    <button class="hab-tab" role="tab" id="tab-${h.id}" aria-controls="painel-hab" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" data-i="${i}">
      <span class="hab-icones">${h.icones.slice(0, 3).map((ic) => `<img src="icons/${ic}.svg" alt="" width="28" height="28">`).join("")}</span>
      ${h.nome}
    </button>`).join("");
  painel.id = "painel-hab";

  const mostrar = (i, foco = false) => {
    const h = HABILIDADES[i];
    $$(".hab-tab", tabs).forEach((b, j) => { b.setAttribute("aria-selected", j === i); b.tabIndex = j === i ? 0 : -1; });
    if (foco) tabs.children[i].focus();
    painel.setAttribute("aria-labelledby", "tab-" + h.id);
    painel.innerHTML = html`
      <h3>${h.nome}</h3>
      <p>${h.texto}</p>
      <ul class="stack">${h.itens.map((x) => `<li>${x}</li>`).join("")}</ul>`;
  };
  tabs.addEventListener("click", (e) => { const b = e.target.closest(".hab-tab"); if (b) mostrar(+b.dataset.i); });
  tabs.addEventListener("keydown", (e) => {
    const atual = $$(".hab-tab", tabs).findIndex((b) => b.getAttribute("aria-selected") === "true");
    const n = HABILIDADES.length;
    if (e.key === "ArrowRight") mostrar((atual + 1) % n, true);
    if (e.key === "ArrowLeft") mostrar((atual - 1 + n) % n, true);
  });
  mostrar(0);
}

function renderDestaques() {
  const el = $("[data-destaques]");
  if (!el) return;
  const d = PROJETOS.filter((p) => p.destaque).slice(0, 4);
  el.innerHTML = html`
    <h2 class="sr-only">Projetos em destaque</h2>
    ${d.map((p) => html`
      <a class="mini" href="projetos.html#p-${p.id}">
        <strong>${esc(p.titulo)}</strong>
        <span>${esc(p.resumo)}</span>
      </a>`).join("")}`;
}

// Destaca a aba da seção visível (scrollspy) e revela as seções
function configurarScroll() {
  const scroller = $("#scroller");
  const links = $$("#header-menu a[href^='#']");
  const revelar = $$(".reveal");
  if (reduzMovimento) revelar.forEach((r) => r.classList.add("show"));
  else {
    const io = new IntersectionObserver((es) => es.forEach((e) => {
      if (e.isIntersecting) { e.target.classList.add("show"); io.unobserve(e.target); }
    }), { root: scroller, threshold: 0.15 });
    revelar.forEach((r) => io.observe(r));
  }
  if (!links.length) return;
  const secoes = links.map((a) => $(a.getAttribute("href")));
  const ativar = () => {
    const topo = scroller.getBoundingClientRect().top + scroller.clientHeight * 0.35;
    let atual = secoes[0];
    for (const s of secoes) if (s.getBoundingClientRect().top <= topo) atual = s;
    if (scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 4) atual = secoes.at(-1);
    links.forEach((a) => {
      const on = a.getAttribute("href") === "#" + atual.id;
      a.classList.toggle("is-active", on);
      on ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
    });
  };
  scroller.addEventListener("scroll", ativar, { passive: true });
  ativar();
}

// ---------- Página de projetos ----------
function configurarProjetos() {
  const grade = $("[data-grade]");
  if (!grade) return;
  const params = new URLSearchParams(location.search);
  const estado = {
    aba: params.has("todos") || params.get("area") ? "todos" : "destaques",
    area: params.get("area") || "",
  };

  const filtros = $("[data-filtros]");
  filtros.innerHTML = [["", "Todas"], ...Object.entries(CATEGORIAS)]
    .map(([k, v]) => `<button class="chip" data-area="${k}" aria-pressed="false">${v}</button>`).join("");

  let primeira = true;
  const render = () => {
    $$("[data-aba]").forEach((b) => {
      const on = b.dataset.aba === estado.aba;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on);
    });
    $$(".chip", filtros).forEach((c) => c.setAttribute("aria-pressed", c.dataset.area === estado.area));
    let lista = PROJETOS;
    if (estado.aba === "destaques" && !estado.area) lista = lista.filter((p) => p.destaque);
    if (estado.area) lista = lista.filter((p) => p.categorias.includes(estado.area));
    lista = [...lista].sort((a, b) => b.ano - a.ano);
    grade.innerHTML = lista.map(card).join("");
    const total = PROJETOS.length;
    $("[data-contagem]").textContent = estado.area
      ? `${lista.length} projeto${lista.length !== 1 ? "s" : ""} em ${CATEGORIAS[estado.area]}`
      : estado.aba === "destaques" ? `${lista.length} em destaque, de ${total} projetos` : `${total} projetos`;
    const q = new URLSearchParams();
    if (estado.aba === "todos" && !estado.area) q.set("todos", "");
    if (estado.area) q.set("area", estado.area);
    // mantém o #projeto só na primeira renderização (quando veio da busca)
    history.replaceState(null, "", "?" + q.toString().replace(/=$/, "") + (primeira ? location.hash : ""));
    primeira = false;
  };

  $$("[data-aba]").forEach((b) => b.addEventListener("click", () => { estado.aba = b.dataset.aba; estado.area = ""; render(); }));
  filtros.addEventListener("click", (e) => {
    const c = e.target.closest(".chip");
    if (!c) return;
    estado.area = c.dataset.area === estado.area ? "" : c.dataset.area;
    if (estado.area) estado.aba = "todos";
    render();
  });
  render();

  // Veio da busca: rola até o projeto e destaca
  const alvo = location.hash && $(location.hash);
  if (alvo) {
    alvo.scrollIntoView({ block: "center", behavior: reduzMovimento ? "auto" : "smooth" });
    alvo.classList.add("alvo");
  }
}

configurarTema();
renderContatos();
renderDestaques();
configurarHabilidades();
configurarBusca();
configurarProjetos();
configurarScroll();
addEventListener("load", configurarParticulas);
