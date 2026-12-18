/* Couche d'interface — La Noblesse du Cœur.
   Préchargeur, transitions entre pages, barre de défilement, révélations, chiffres animés, parallaxe du bandeau.
   Aucune dépendance. Tout est coupé quand l'appareil demande « réduire les animations ».
   Règle de mouvement : seulement transform et opacity (voir style.css). */
(() => {
  const racine = document.documentElement;
  const reduit = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, r = document) => r.querySelector(s);
  const frein = (t, d) => 1 - Math.pow(1 - t, 3) * (d || 1);           // sortie douce (ease-out cubique)
  /* Préchargeur enrichi : titre lettre par lettre, halos dorés autour des logos, étincelles qui montent,
     et un mot de bienvenue personnalisé pour une personne déjà inscrite sur cet appareil. */
  (() => {
    const pre = $("#pre"), titre = pre && $(".pre-titre", pre); if (!pre || !titre || reduit) return;
    const lettres = titre.textContent.trim();
    titre.setAttribute("aria-label", lettres);
    titre.innerHTML = [...lettres].map((c, i) => `<span class="l" aria-hidden="true" style="--k:${i}">${c === " " ? "&nbsp;" : c}</span>`).join("");
    let prenom = ""; try { const p = JSON.parse(localStorage.getItem("ndc_profil")); prenom = p ? String(p.prenom || p.nom || "").split(/\s+/)[0] : ""; } catch (e) {}
    const mot = prenom ? `Bienvenue, ${prenom.replace(/[&<>"]/g, "")}` : "Bienvenue";
    $(".pre-sous", pre).insertAdjacentHTML("afterend", `<p class="pre-bienv">${mot}</p>`);
    const f = document.createElement("div"); f.className = "pre-feu"; f.setAttribute("aria-hidden", "true");
    f.innerHTML = Array.from({ length: 16 }, (_, k) => `<i style="--x:${(k * 37 + 11) % 100}%;--k:${k};--t:${2.6 + (k % 5) * .5}s"></i>`).join("");
    pre.prepend(f);
  })();

  /* Pluie d'insignes dessinés pour le programme, un par valeur : fraternité, écocitoyenneté, réussite, racines, prévention, inclusion.
     Aplats nets orange / vert / or (couleurs du drapeau), lisibles dès 26 px. Jamais sur les champs ni la vidéo. */
  const V = (corps) => `<svg viewBox="0 0 24 24" width="28" height="28" aria-hidden="true">${corps}</svg>`;
  const INSIGNES = [
    V('<path fill="#f77f00" d="M12 21.5C5.2 16.6 2.5 13.2 2.5 9.2 2.5 6.1 4.8 3.9 7.6 3.9c1.9 0 3.5 1 4.4 2.6.9-1.6 2.5-2.6 4.4-2.6 2.8 0 5.1 2.2 5.1 5.3 0 4-2.7 7.4-9.5 12.3z"/><path fill="#fff" fill-opacity=".55" d="M6.4 8.3c.3-1.1 1.2-1.8 2.3-1.9-.9.5-1.5 1.2-1.7 2.3z"/>'),
    V('<path fill="#009e60" d="M20.5 3.5C11 3.2 4.5 8 4.5 14.6c0 1.6.5 2.9 1.3 3.9C7 19.600 8.700 20.200 10.600 20.200 17 20.200 20.800 14 20.500 3.500z"/><path fill="none" stroke="#fff" stroke-width="1.600" stroke-linecap="round" d="M5.500 20C8 14.500 11.500 11 16.500 8.200"/>'),
    V('<path fill="#d9a21b" d="M12 2.2l2.800 6 6.500.8-4.800 4.500 1.300 6.500L12 16.700 6.200 20l1.300-6.500L2.700 9l6.500-.8z"/><path fill="#fff" fill-opacity=".5" d="M12 5.500l1.400 3.400-1.400-.3-1.400.3z"/>'),
    V('<path fill="#7a4b1f" d="M10.500 21l.6-7.500-3-2.600 1.600-.6 1.900 1.300V9.500l1.400-.4v3.100l2-1.400 1.400.7-2.900 2.700.6 7.500z"/><ellipse cx="12" cy="7.500" rx="9" ry="4.600" fill="#009e60"/><ellipse cx="9" cy="6.300" rx="3.200" ry="1.500" fill="#fff" fill-opacity=".3"/>'),
    V('<path fill="#14472f" d="M12 2.300l8 3v6.300c0 4.800-3.300 8.300-8 10.100-4.700-1.800-8-5.300-8-10.100V5.300z"/><path fill="none" stroke="#fff" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round" d="M8 12.200l3 3 5.200-6"/>'),
    V('<circle cx="8.500" cy="12" r="6" fill="#f77f00"/><circle cx="15.500" cy="12" r="6" fill="#009e60" fill-opacity=".92"/><path fill="#fff" fill-opacity=".9" d="M12 7.100a6 6 0 0 1 0 9.800 6 6 0 0 1 0-9.800z"/>'),
    V('<path fill="#f77f00" d="M13.700 3.400c.5 3.300-2.200 4.800-3.600 7.200-1 1.700-.3 3.400.6 4.200-.1-1.700 1-2.700 2.200-3.400-.3 2.700 3 3.200 3.100 6.200.1 2-1.400 3.400-3.200 3.600-2.500.3-5.100-1.700-5.100-5 0-4 5.600-6 6-12.800z"/><path fill="#d9a21b" d="M12.600 21.800c-2.200 0-3.800-1.500-3.800-3.500 0-2.300 2.200-3.100 3.800-5.400 1.600 2.300 3.800 3.100 3.800 5.400 0 2-1.600 3.500-3.800 3.500z"/>'),
    V('<path fill="none" stroke="#14472f" stroke-width="2" stroke-linecap="round" d="M12 22V11"/><path fill="#009e60" d="M12 12C12 7.500 9 5 3.500 5.500 3.200 10.500 6.500 13 12 12z"/><path fill="#7ccf8f" d="M12 10c0-4 2.800-6.500 8.500-6.500.3 5-3 7.600-8.500 6.500z"/>'),
    V('<circle cx="12" cy="12" r="9.500" fill="#009e60"/><path fill="#fff" fill-opacity=".9" d="M7 6.800c2 .2 3.400 1.400 3.600 3.200.1 1.500-1.200 2-1.700 3.200-.5 1.200.3 2.300-.6 3.300C6.400 15 4.800 11.500 7 6.800zM14 5c2.200 0 4 .9 5 2.500-1.700-.2-2.700.5-2.400 1.800.3 1.200 1.600 1.100 1.900 2.400.2 1.500-1 2.600-2.500 2.500-.3-2.200-1.700-2.600-1.900-4.200-.2-1.500.6-2.500-.1-4.200z"/><circle cx="12" cy="12" r="9.500" fill="none" stroke="#14472f" stroke-width="1.200"/>'),
    V('<path fill="#f77f00" d="M7 2h4l1 6-3 1z"/><path fill="#009e60" d="M17 2h-4l-1 6 3 1z"/><circle cx="12" cy="14.500" r="6.500" fill="#d9a21b"/><circle cx="12" cy="14.500" r="4.500" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="1.200"/><path fill="#fff" d="M12 11.300l1 2.100 2.300.3-1.700 1.600.4 2.300-2-1.100-2 1.100.4-2.300-1.700-1.600 2.300-.3z"/>'),
    V('<path fill="#d9a21b" d="M3 8l4.500 4L12 5l4.500 7L21 8l-2 10H5z"/><path fill="#f77f00" d="M5 18h14l.6 2.500H4.400z"/><circle cx="3" cy="7.500" r="1.500" fill="#fff"/><circle cx="12" cy="4.500" r="1.500" fill="#fff"/><circle cx="21" cy="7.500" r="1.500" fill="#fff"/>'),
    V('<rect x="3.500" y="4.500" width="17" height="13.500" rx="2" fill="#fff" stroke="#14472f" stroke-width="1.400"/><path stroke="#009e60" stroke-width="1.500" stroke-linecap="round" d="M7 8.800h10M7 12h6.500"/><circle cx="16.500" cy="16.800" r="3.600" fill="#f77f00"/><path fill="#f77f00" d="M14.400 19.500l-.9 3 3-1.500 3 1.500-.9-3z"/><path fill="none" stroke="#fff" stroke-width="1.300" stroke-linecap="round" stroke-linejoin="round" d="M14.900 16.800l1.100 1.100 1.900-2.200"/>'),
    V('<rect x="2.200" y="2.500" width="1.800" height="19.500" rx=".9" fill="#7a4b1f"/><path fill="#f77f00" d="M4 4.500h5.800v12.500H4z"/><path fill="#fff" stroke="#d9d2bd" stroke-width=".7" d="M9.800 4.500h5.800v12.500H9.800z"/><path fill="#009e60" d="M15.600 4.500h5.800v12.500h-5.800z"/>'),
    V('<path fill="none" stroke="#6f7d76" stroke-width="2.400" stroke-linecap="round" d="M4.200 12.500c-1.800 2-1.500 4.600.6 5.600"/><ellipse cx="14" cy="13.500" rx="7" ry="5" fill="#6f7d76"/><circle cx="7.500" cy="11" r="4.300" fill="#6f7d76"/><ellipse cx="9.800" cy="11.200" rx="2.600" ry="3.500" fill="#59675f"/><rect x="9.500" y="16.500" width="2.600" height="5" rx="1.100" fill="#59675f"/><rect x="16.500" y="16.500" width="2.600" height="5" rx="1.100" fill="#59675f"/><path fill="none" stroke="#fff" stroke-width="1.200" stroke-linecap="round" d="M5.600 14.200c.8 1.500 2 2.300 3.200 2.400"/><circle cx="6.200" cy="10" r=".8" fill="#fff"/>'),
    V('<ellipse cx="12" cy="12.500" rx="5.800" ry="9.200" fill="#f77f00" transform="rotate(25 12 12.500)"/><path fill="none" stroke="#c45f00" stroke-width="1.100" stroke-linecap="round" d="M9 5.500c-1.200 4-.8 9 2 13.500M13 4c-.6 4.200.4 9 3 13.200M11.200 4.500c1.800 4.500 2.200 9.500 0 14"/><path fill="#fff" fill-opacity=".4" d="M8.800 8c.4-1.200 1.100-2.200 2-2.800-.4 1.300-.6 2.600-.4 4z"/><rect x="14.800" y="1.800" width="2" height="3.600" rx="1" fill="#14472f" transform="rotate(25 15.800 3.600)"/>')
  ];
  /* Médaillons : chaque insigne est serti dans un cadre métallique (dégradés doré, biseau, face crème, reflet) pour un rendu réaliste.
     Les dégradés sont définis une seule fois dans la page ; la pluie d'emojis garde les dessins plats, plus lisibles en petit. */
  document.body.insertAdjacentHTML("beforeend", '<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>'
    + '<linearGradient id="gmOr" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fbe9a6"/><stop offset=".42" stop-color="#d4a63a"/><stop offset=".72" stop-color="#8f6418"/><stop offset="1" stop-color="#f3d27a"/></linearGradient>'
    + '<linearGradient id="gmBord" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="#fbe9a6"/><stop offset=".5" stop-color="#b98a2a"/><stop offset="1" stop-color="#7a520f"/></linearGradient>'
    + '<radialGradient id="gmFace" cx=".4" cy=".32" r=".85"><stop offset="0" stop-color="#fffdf5"/><stop offset=".7" stop-color="#f1e6c6"/><stop offset="1" stop-color="#d8c284"/></radialGradient></defs></svg>');
  const MEDAILLONS = INSIGNES.map(v => { const corps = v.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, "");
    return `<svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true"><circle cx="32" cy="32" r="30.5" fill="url(#gmOr)"/><circle cx="32" cy="32" r="25.5" fill="url(#gmBord)"/><circle cx="32" cy="32" r="23.5" fill="url(#gmFace)"/><circle cx="32" cy="32" r="23.5" fill="none" stroke="#7a520f" stroke-opacity=".35" stroke-width=".8"/><g transform="translate(14 14.5) scale(1.5)">${corps}</g><path d="M11.5 26a22 22 0 0 1 41 0c-9-6-32-6-41 0z" fill="#fff" fill-opacity=".42"/></svg>`; });
  /* Insigne « Ambassadeur » (n° 10) : le badge officiel Ambassadeur junior de BMT Green Academy remplace le dessin. */
  MEDAILLONS[10] = `<svg viewBox="0 0 64 64" width="28" height="28" aria-hidden="true"><image href="img/badge-ambassadeur-junior.webp" x="0" y="0" width="64" height="64" preserveAspectRatio="xMidYMid slice"/></svg>`;
  /* Célébration d'un insigne gagné : plein écran, UNE animation propre à chaque insigne (15) + une gerbe de particules assortie.
     celebrer([[indice, titre, texte], …]) ; plusieurs insignes à la suite. Échap ou le bouton ferment. Mouvement réduit : l'insigne apparaît sans animation. */
  const GERBES = [   // [couleurs, mode (rayon | monte | chute), forme (rond | rect | losange)]
    [["#f77f00", "#ff9a3c", "#ffd2a1"], "monte", "losange"], [["#009e60", "#7ccf8f", "#c9f0d3"], "monte", "rond"],
    [["#d9a21b", "#fbe9a6", "#fff"], "rayon", "losange"], [["#7a4b1f", "#009e60", "#d9a21b"], "monte", "rond"],
    [["#14472f", "#fff", "#d9a21b"], "rayon", "rond"], [["#f77f00", "#fff", "#009e60"], "chute", "rond"],
    [["#f77f00", "#ffd24a", "#ff5a1f"], "monte", "rond"], [["#009e60", "#7ccf8f", "#fff"], "monte", "losange"],
    [["#009e60", "#14472f", "#fff"], "rayon", "rond"], [["#d9a21b", "#fbe9a6", "#f77f00"], "chute", "losange"],
    [["#d9a21b", "#f77f00", "#fff"], "chute", "losange"], [["#fff", "#009e60", "#f77f00"], "chute", "rect"],
    [["#f77f00", "#fff", "#009e60"], "chute", "rect"], [["#6f7d76", "#d9a21b", "#fff"], "rayon", "rond"],
    [["#f77f00", "#7a4b1f", "#d9a21b"], "rayon", "rond"]
  ];
  const fileCel = []; let celEnCours = false;
  function gerbe(zone, k) {
    const [couleurs, mode, forme] = GERBES[k] || GERBES[0], W = innerWidth, H = innerHeight, n = mode === "chute" ? 46 : 34;
    for (let i = 0; i < n; i++) {
      const p = document.createElement("i"), c = couleurs[i % couleurs.length], r = Math.random;
      let x0 = 0, y0 = 0, x1, y1;
      if (mode === "rayon") { const a = r() * Math.PI * 2, d = 120 + r() * Math.min(W, H) * .42; x1 = Math.cos(a) * d; y1 = Math.sin(a) * d; }
      else if (mode === "monte") { x0 = (r() - .5) * 120; y0 = 60; x1 = x0 + (r() - .5) * 220; y1 = -(180 + r() * 260); }
      else { x0 = (r() - .5) * W * .9; y0 = -H * .5; x1 = x0 + (r() - .5) * 90; y1 = H * .55; }
      p.style.cssText = `--c:${c};--x0:${x0}px;--y0:${y0}px;--x1:${x1}px;--y1:${y1}px;--r:${Math.round((r() - .5) * 900)}deg;--dl:${(r() * .5).toFixed(2)}s;--t:${(1.6 + r() * 1.1).toFixed(2)}s;`
        + (forme === "rect" ? "--w:7px;--h:13px;--br:2px;" : forme === "losange" ? "--w:10px;--h:10px;--br:2px;" : `--w:${6 + Math.round(r() * 6)}px;--h:${6 + Math.round(r() * 6)}px;`)
        + (forme === "losange" ? "rotate:45deg;" : "");
      zone.appendChild(p);
    }
  }
  function celebrer(liste, rejeu) {
    if (!liste || !liste.length) return;
    fileCel.push(...liste); if (!celEnCours) suivante(rejeu);
  }
  function suivante(rejeu) {
    const e = fileCel.shift(); if (!e) { celEnCours = false; return; }
    celEnCours = true;
    const [k, titre, texte] = e, medaille = (UI.insignes || [])[k]; if (!medaille) { celEnCours = false; return; }
    const apres = document.activeElement, reste = fileCel.length;
    const o = document.createElement("div"); o.className = "cel"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Insigne gagné : " + titre);
    o.innerHTML = `<div class="cel-parts" aria-hidden="true"></div><div class="cel-carte"><div class="cel-scene an-${k}" aria-hidden="true"><span class="cel-halo"></span><span class="cel-medaille">${medaille}</span><span class="cel-brille"></span></div>
      <p class="cel-sur">${rejeu ? "Ton insigne" : "Nouvel insigne !"}</p><h3></h3><p class="cel-texte"></p><button type="button" class="btn or">${reste ? "Insigne suivant" : "Super !"}</button></div>`;
    o.querySelector("h3").textContent = titre; o.querySelector(".cel-texte").textContent = texte;
    document.body.appendChild(o); document.body.classList.add("cel-ouvert");
    const bouton = o.querySelector(".btn");
    const fermer = () => { document.removeEventListener("keydown", cle); o.classList.add("cel-sortie"); setTimeout(() => { o.remove(); document.body.classList.remove("cel-ouvert"); if (apres && apres.focus) try { apres.focus(); } catch (x) {} suivante(rejeu); }, reduit ? 0 : 280); };
    const cle = ev => { if (ev.key === "Escape") fermer(); else if (ev.key === "Tab") { ev.preventDefault(); bouton.focus(); } };
    document.addEventListener("keydown", cle); bouton.addEventListener("click", fermer); o.addEventListener("click", ev => { if (!ev.target.closest(".cel-carte")) fermer(); });
    bouton.focus();
    if (!reduit) setTimeout(() => gerbe(o.querySelector(".cel-parts"), k), 380);
  }
  if (!reduit) document.addEventListener("click", e => {
    const b = e.target.closest && e.target.closest(".btn, .lancer-video"); if (!b || b.disabled) return;
    for (let i = 0; i < 6; i++) {
      const s = document.createElement("span"); s.className = "emo"; s.setAttribute("aria-hidden", "true"); s.innerHTML = INSIGNES[(i + Math.floor(Math.random() * INSIGNES.length)) % INSIGNES.length];
      s.style.cssText = `--x:${e.clientX - 14}px;--y:${e.clientY - 14}px;--dx:${Math.round((Math.random() - .5) * 130)}px;--dy:${Math.round(Math.random() * 60)}px;--r:${Math.round((Math.random() - .5) * 60)}deg;animation-delay:${i * 40}ms`;
      document.body.appendChild(s); setTimeout(() => s.remove(), 1500);
    }
  }, true);

  let secours = setTimeout(() => UI.pret(), 4000);                   // quoi qu'il arrive, la page apparaît au bout de 4 s
  let deja = false;

  const UI = window.UI = {
    reduit,
    insignes: MEDAILLONS,
    celebrer,                                                        // célébration plein écran d'un insigne gagné                                              // les six insignes dessinés (réutilisés par « Mes insignes »)

    /* avancement du ruban du préchargeur (0 à 1) */
    etape(p) { const pre = $("#pre"); if (pre) pre.style.setProperty("--p", p); },

    /* à appeler quand la page est construite : attend polices et image du bandeau, puis lève le rideau */
    pret() {
      if (deja) return; deja = true; clearTimeout(secours);
      const pre = $("#pre");
      const montrer = () => { racine.classList.remove("prep"); UI.revele(document); UI.mots($(".ouverture h1")); };
      if (!pre || reduit) { if (pre) pre.remove(); montrer(); return; }
      UI.etape(.7);
      const attendre = (p, ms) => Promise.race([p, new Promise(r => setTimeout(r, ms))]).catch(() => {});
      const fond = $(".ouverture .fond"), url = fond && (getComputedStyle(fond).backgroundImage.match(/url\(["']?(.*?)["']?\)/) || [])[1];
      const image = url ? new Promise(r => { const i = new Image(); i.onload = i.onerror = r; i.src = url; }) : Promise.resolve();
      const police = document.fonts ? document.fonts.ready : Promise.resolve();
      Promise.all([attendre(police, 1200), attendre(image, 1400), new Promise(r => setTimeout(r, Math.max(0, 850 - performance.now())))]).then(() => {
        UI.etape(1);
        setTimeout(() => {
          montrer(); pre.classList.add("fin");
          try { sessionStorage.setItem("ndc_vu", "1"); } catch (e) {}
          setTimeout(() => pre.remove(), 600);
        }, 260);
      });
    },

    /* découpe un titre en mots qui montent un à un ; le mot en <em> garde son italique doré ;
       deux morceaux collés (« d'<em>entraînement</em> ») restent collés */
    mots(h) {
      if (!h || reduit || h.dataset.mots) return;
      const texte = h.textContent.trim(); h.dataset.mots = "1"; h.setAttribute("aria-label", texte);
      const echapper = s => s.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]));
      const jetons = []; let finBlanc = true;
      h.childNodes.forEach(n => {
        const em = n.nodeType === 1 && n.tagName === "EM", t = n.textContent || "";
        const mots = t.split(/\s+/).filter(Boolean);
        mots.forEach((m, j) => jetons.push({ espace: j > 0 || /^\s/.test(t) || finBlanc, html: em ? `<em>${echapper(m)}</em>` : echapper(m) }));
        if (mots.length) finBlanc = /\s$/.test(t);
      });
      h.innerHTML = jetons.map((x, k) => (k && x.espace ? " " : "") + `<span class="m" aria-hidden="true"><span style="--k:${k}">${x.html}</span></span>`).join("");
    },

    /* révélation au défilement (fondu + légère montée, en cascade) ; anime les chiffres des tuiles quand elles apparaissent */
    revele(racineEl) {
      const cibles = [...racineEl.querySelectorAll(".etape-tete,.liste,.bloc:not(.no-rv),.kpi,.panneau,h2.sec,.dl a,.envoi,.lnk,.puce-maj,.org,.croix,.devise")].filter(e => !e.classList.contains("rv"));
      const suivis = [...racineEl.querySelectorAll(".etape")];
      if (reduit) { UI.chiffres(racineEl); return; }
      if (!("IntersectionObserver" in window)) { cibles.concat(suivis).forEach(e => e.classList.add("vu")); UI.chiffres(racineEl); return; }
      const parParent = new Map();
      cibles.forEach(e => { const n = parParent.get(e.parentElement) || 0; parParent.set(e.parentElement, n + 1); e.style.setProperty("--i", Math.min(n, 7)); e.classList.add("rv"); });
      try {
        const io = new IntersectionObserver(entrees => entrees.forEach(en => {
          if (!en.isIntersecting) return;
          const e = en.target; e.classList.add("vu"); io.unobserve(e);
          if (e.classList.contains("kpi")) UI.chiffres(e);
        }), { threshold: .12, rootMargin: "0px 0px -6% 0px" });
        cibles.concat(suivis).forEach(e => io.observe(e));
      } catch (err) { cibles.concat(suivis).forEach(e => e.classList.add("vu")); }
    },

    /* chiffres qui montent jusqu'à leur valeur (« 2,71 → 3,05 », « 42,5 % », « 12 / 40 »…) */
    chiffres(r) {
      const zone = r.matches && r.matches(".kpi") ? [r] : [...r.querySelectorAll(".kpi")];
      zone.forEach(k => {
        const v = k.querySelector(".v"); if (!v || v.dataset.fait) return; v.dataset.fait = "1";
        const final = v.textContent, morceaux = final.split(/(\d+(?:,\d+)?)/);
        if (reduit || morceaux.length < 3) return;
        const nombres = morceaux.map((m, i) => i % 2 ? { v: parseFloat(m.replace(",", ".")), d: (m.split(",")[1] || "").length } : null);
        const debut = performance.now(), duree = 1000;
        const image = t => {
          const p = Math.min(1, (t - debut) / duree), e = 1 - Math.pow(1 - p, 3);
          v.textContent = morceaux.map((m, i) => nombres[i] ? (nombres[i].v * e).toFixed(nombres[i].d).replace(".", ",") : m).join("");
          if (p < 1) requestAnimationFrame(image); else v.textContent = final;
        };
        requestAnimationFrame(image);
      });
    },

    /* trait doré glissant sous l'étape active de la frise, et étape active ramenée au centre */
    trait(ol, a) {
      const t = $(".trait", ol), li = a && a.closest("li"); if (!t || !li) return;
      t.style.setProperty("--x", li.offsetLeft + "px"); t.style.setProperty("--s", li.offsetWidth / 100);
      if (ol.scrollWidth > ol.clientWidth) ol.scrollTo({ left: li.offsetLeft - (ol.clientWidth - li.offsetWidth) / 2, behavior: reduit ? "auto" : "smooth" });
    },

    /* bouton en cours d'envoi */
    charge(btn, oui, texte) { btn.disabled = !!oui; btn.classList.toggle("charge", !!oui); if (texte) btn.textContent = texte; },
  };

  /* barres fines (défilement, navigation) et bouton « retour en haut » */
  document.body.insertAdjacentHTML("afterbegin", '<div id="sb" aria-hidden="true"></div><div id="nb" aria-hidden="true"></div>');
  document.body.insertAdjacentHTML("beforeend", '<button type="button" class="haut" aria-label="Retour en haut de la page"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M5 12l7-7 7 7"/></svg></button>');
  const sb = $("#sb"), nb = $("#nb"), haut = $(".haut");
  haut.addEventListener("click", () => scrollTo({ top: 0, behavior: reduit ? "auto" : "smooth" }));
  let attente = false;
  const defiler = () => {
    attente = false;
    const y = scrollY, h = document.documentElement.scrollHeight - innerHeight;
    sb.style.setProperty("--sp", h > 0 ? Math.min(1, y / h) : 0);
    haut.classList.toggle("on", y > 700);
    const id = $(".ident"); if (id) id.classList.toggle("ombre", y > 8);
    const fond = $(".ouverture .fond");
    if (fond && !reduit) { const hero = fond.parentElement.offsetHeight; fond.style.setProperty("--py", (y < hero ? Math.min(y * .2, hero * .07) : 0) + "px"); }
  };
  addEventListener("scroll", () => { if (!attente) { attente = true; requestAnimationFrame(defiler); } }, { passive: true });
  addEventListener("resize", defiler, { passive: true });
  defiler();

  /* sortie en fondu quand on change de page (la nouvelle page entre en fondu) */
  document.addEventListener("click", e => {
    const a = e.target.closest && e.target.closest("a[href]");
    if (!a || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || a.target || a.hasAttribute("download")) return;
    const u = new URL(a.href, location.href);
    if (u.origin !== location.origin || !/\.html?$|\/$/.test(u.pathname)) return;                  // PDF, images, liens externes : comportement normal
    if (u.pathname === location.pathname && u.search === location.search) return;                  // simple ancre dans la même page
    e.preventDefault();
    document.body.classList.add("sort"); nb.classList.add("on");
    setTimeout(() => { location.href = u.href; }, reduit ? 0 : 170);
  });
  addEventListener("pageshow", e => { if (e.persisted) { document.body.classList.remove("sort"); nb.classList.remove("on"); } });   // retour arrière (cache de page)

  /* menu mobile : tiroir latéral ; le focus y entre, Échap le ferme et rend le focus au bouton */
  const tiroir = () => $("#tiroir");
  const menu = oui => {
    const t = tiroir(), b = $(".burger"), v = $(".voile"); if (!t || !b) return;
    t.classList.toggle("on", oui); if (v) v.classList.toggle("on", oui);
    t.setAttribute("aria-hidden", String(!oui)); b.setAttribute("aria-expanded", String(oui)); b.setAttribute("aria-label", oui ? "Fermer le menu" : "Ouvrir le menu");
    document.body.style.overflow = oui ? "hidden" : "";
    if (oui) { const a = t.querySelector("a"); if (a) a.focus({ preventScroll: true }); }
  };
  document.addEventListener("click", e => {
    if (!tiroir()) return;
    if (e.target.closest(".burger")) menu(!tiroir().classList.contains("on"));
    else if (e.target.closest(".voile") || e.target.closest(".tiroir a")) menu(false);
  });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && tiroir() && tiroir().classList.contains("on")) { menu(false); const b = $(".burger"); if (b) b.focus(); } });
  matchMedia("(min-width: 981px)").addEventListener("change", e => { if (e.matches) menu(false); });
})();
