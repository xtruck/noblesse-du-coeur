/* Plateforme ONG Lueur d'Espoir × BMT Green Academy — accueil, formulaires, liens, certificat, formations, tableau de bord */
const $ = (s, r = document) => r.querySelector(s);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const BASE = location.href.replace(/[^/]*([?#].*)?$/, "");
const externe = u => /^https?:/.test(u);                                   // adresse d'un autre site : s'ouvre dans un nouvel onglet ; sinon, page de cette application
const cibleLien = u => externe(u) ? ' target="_blank" rel="noopener"' : "";
const notConfigured = () => !API_URL;
const store = { get(k, d) { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } }, set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } } };
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));

/* La page est construite dans #app : le préchargeur, les barres fines et les scripts restent en dehors et ne sont jamais effacés. */
const app = () => document.getElementById("app") || document.body.appendChild(Object.assign(document.createElement("div"), { id: "app" }));
const jauge = p => { const j = $(".jauge i"); if (j) j.style.setProperty("--p", p); };   // barre de progression : transform, pas de largeur animée
const UIok = () => window.UI && UI.pret();

/* Appel au serveur Apps Script avec un délai maximal : jamais de roue qui tourne sans fin.
   Après 45 s sans réponse, l'envoi est abandonné et un message clair s'affiche. */
const DELAI_API = 45000;
async function appelApi(corps) {
  const ctrl = new AbortController(), minuteur = setTimeout(() => ctrl.abort(), DELAI_API);
  try { return await (await fetch(API_URL, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(corps), signal: ctrl.signal })).json(); }
  catch (e) { return { ok: false, error: e.name === "AbortError" ? "Le serveur met trop de temps à répondre. Attendez quelques minutes, puis réessayez." : "Connexion impossible. Vérifiez internet puis réessayez." }; }
  finally { clearTimeout(minuteur); }
}

/* Navigation principale : la même liste sert à l'en-tête (écran large) et au tiroir (mobile) */
/* Profil de la personne (élève ou participant) : gardé sur son appareil après l'inscription. Il décide de ce qu'elle voit dans « Mon espace ». */
const FORMATION_NDC = "La Noblesse du Cœur : programme éducatif de sensibilisation citoyenne";
const profil = () => { const p = store.get("ndc_profil", null); return p && p.type ? p : null; };
const acces = p => ({ quiz: !!p, examen: !!p });   // tout inscrit suit le parcours ; l'examen final noté est ouvert aux élèves des lycées pour l'instant
const NAV = [["index.html", "Accueil"], ["equipe.html", "Espace équipe"]];                                   // site public
const NAV_EQUIPE = [["equipe.html", "Parcours"], ["liens.html", "Liens"], ["dashboard.html", "Résultats"]];   // espace réservé à l'équipe
const ctaNav = mode => mode === "equipe" ? ["index.html", "Site public"] : profil() ? ["espace.html", "Mon espace"] : ["commencer.html", "Commencer"];
const courant = h => { const [p, q] = h.split("?"), ici = location.pathname.split("/").pop() || "index.html"; return p === ici && (!q || location.search.includes(q)); };
const lienNav = ([h, t]) => `<a href="${h}"${courant(h) ? ' aria-current="page"' : ""}>${t}</a>`;

function header(mode) {
  const NAVX = mode === "equipe" ? NAV_EQUIPE : NAV, CTA_NAV = ctaNav(mode);
  const saut = `<a class="saut" href="#contenu">Aller au contenu</a>`;
  if (mode === "ong")   // page publique de l'ONG : en-tête minimal, sans navigation vers le reste du site
    return `${saut}<header class="ident"><div class="wrap"><div class="logo"><span class="nom"><b>ONG <em>Lueur</em> d'Espoir</b><span>Aidez-nous à nous aider</span></span></div>
    <img src="img/logo_lueur-160.webp" width="64" height="64" alt="ONG Lueur d'Espoir"></div></header><div class="tricolore"></div>`;
  return `${saut}<header class="ident"><div class="wrap">
    <a class="logo" href="index.html" aria-label="La Noblesse du Cœur, accueil"><span class="paire-logos"><img src="img/logo_lueur-160.webp" width="62" height="62" alt=""><i class="trait-or"></i><img src="img/logo_bmt-160.webp" width="65" height="62" alt=""></span><span class="nom"><b>La Noblesse du Cœur</b><span>BMT Green Academy et ONG Lueur d'Espoir</span></span></a>
    <nav class="nav" aria-label="Navigation principale">${NAVX.map(lienNav).join("")}<a class="btn" href="${CTA_NAV[0]}">${CTA_NAV[1]}</a></nav>
    <button class="burger" type="button" aria-label="Ouvrir le menu" aria-expanded="false" aria-controls="tiroir"><span></span><span></span></button></div></header>
  <div class="voile"></div>
  <nav class="tiroir" id="tiroir" aria-label="Menu" aria-hidden="true"><div class="t-tete"><img src="img/logo_lueur-160.webp" width="64" height="64" alt="ONG Lueur d'Espoir"><img src="img/logo_bmt-160.webp" width="67" height="64" alt="BMT Green Academy"></div>
    ${NAVX.map(lienNav).join("")}<a class="btn" href="${CTA_NAV[0]}">${CTA_NAV[1]}</a><p class="t-bas">ONG Lueur d'Espoir · BMT Green Academy</p></nav><div class="tricolore"></div>`;
}
/* les deux logos en très grand, présentés tels quels, sans fond (bandeau d'ouverture) */
const DUO = `<div class="duo" aria-hidden="true"><img src="img/logo_lueur-480.webp" width="480" height="480" alt=""><img src="img/logo_bmt-480.webp" width="502" height="480" alt=""></div>`;
/* bandeau d'ouverture : image en WebP (≈70 Ko, 30 Ko sur mobile au lieu de 250 Ko), animée par ui.js, avec le double médaillon */
const BANDEAU = (img, contenu, court) => `<section class="ouverture${court ? " court" : ""}" style="--img:url(img/${img}-1280.webp);--img-m:url(img/${img}-768.webp)"><div class="fond"></div><div class="wrap">${DUO}<div class="corps">${contenu}</div></div></section>`;
/* bande des deux organisations : les logos en très grand, avec leur nom */
const PARTENAIRES = `<section class="bande partenaires" aria-labelledby="deux-orgs"><div class="wrap">
  <p class="eyebrow" id="deux-orgs">Un programme porté par deux organisations</p>
  <div class="paire">
    <figure class="org"><img class="logo-xl" src="img/logo_lueur-480.webp" width="480" height="480" alt="Logo de l'ONG Lueur d'Espoir" loading="lazy"><figcaption><b>ONG Lueur d'<em>Espoir</em></b><span>Aidez-nous à nous aider</span></figcaption></figure>
    <span class="croix" aria-hidden="true">×</span>
    <figure class="org"><img class="logo-xl" src="img/logo_bmt-480.webp" width="502" height="480" alt="Logo de BMT Green Academy" loading="lazy"><figcaption><b>BMT Green <em>Academy</em></b><span>École Internationale des Arts Thérapeutiques, du Leadership Social et des Métiers Verts</span></figcaption></figure>
  </div>
  <p class="devise">Respect, dignité, leadership, paix.</p></div></section>`;
const FOOT = `<footer><div class="wrap">
  <div class="a-propos-pied"><div class="ronds"><img src="img/logo_lueur-160.webp" width="160" height="160" alt="ONG Lueur d'Espoir" loading="lazy"><img src="img/logo_bmt-160.webp" width="167" height="160" alt="BMT Green Academy" loading="lazy"></div><b>La Noblesse du Cœur</b>Respect, dignité, leadership, paix.<br>Programme d'éducation citoyenne, Côte d'Ivoire.</div>
  <div><h4>Élèves et participants</h4><a href="commencer.html">Commencer : s'inscrire</a><a href="espace.html">Mon espace</a>${LIENS.academie ? `<a href="${LIENS.academie}" target="_blank" rel="noopener">Pôle formation BMT Green Academy</a>` : ""}${LIENS.ong ? `<a href="${LIENS.ong}"${cibleLien(LIENS.ong)}>ONG Lueur d'Espoir</a>` : ""}</div>
  <div><h4>L'équipe</h4><a href="equipe.html">Parcours du programme</a><a href="equipe.html#pdf">Fiches à imprimer</a><a href="liens.html">Tous les liens</a><a href="dashboard.html">Tableau de bord</a></div>
  <p class="partenaire">En partenariat avec l'Association des Arts-Thérapeutes, Coachs et Praticiens Holistiques de Côte d'Ivoire.</p></div></footer>`;
const FOOT_ONG = `<footer><div class="wrap"><div><b>ONG Lueur d'Espoir</b>Aidez-nous à nous aider</div></div></footer>`;
const DEMO = () => notConfigured() ? '<div class="warn"><b>Mode démonstration.</b> La base de données n\'est pas encore connectée : les formulaires fonctionnent, mais les réponses ne sont pas enregistrées.</div>' : "";

/* Le parcours du programme : chaque étape et ses supports */
/* Dans les titres, *mot* devient un mot en italique doré (comme sur le site BMT Green Academy) ; brut() retire les marques pour WhatsApp et les listes */
const titreHtml = t => esc(t).replace(/\*(.+?)\*/g, "<em>$1</em>"), brut = t => t.replace(/\*/g, "");
const ETAPES = [
  { id: "avant", court: "Avant", t: "Avant la *formation*", s: "Enregistrer l'établissement et mesurer le point de départ.", items: [
    ["engagement", "", "Kit du responsable", "Enregistrement de l'établissement et engagement du responsable."],
    ["eval", "avant", "Évaluation de l'élève, avant", "7 affirmations notées de 1 à 5, une fiche par élève."],
    ["ens", "avant", "Grille enseignant, avant", "5 comportements notés par l'enseignant, une grille par élève."]] },
  { id: "pendant", court: "Pendant", t: "Pendant la *formation*", s: "Noter les incidents de chaque classe.", items: [
    ["inc", "", "Registre des incidents", "Conflits, bagarres, insultes et sanctions, avant et après."]] },
  { id: "apres", court: "Après", t: "Après la *formation*", s: "Mesurer les progrès et faire le bilan.", items: [
    ["eval", "apres", "Évaluation de l'élève, après", "Les mêmes 7 affirmations, pour comparer avec le départ."],
    ["ens", "apres", "Grille enseignant, après", "Les mêmes 5 comportements, notés à la fin."],
    ["suivi", "", "Fiche de suivi individuel", "4 compétences au début et à la fin, et les incidents éventuels."],
    ["rapport", "", "Rapport d'évaluation", "Le bilan de l'établissement et le retour des enseignants."]] },
  { id: "selection", court: "Sélection", t: "Sélection et *reconnaissance*", s: "Retenir les élèves à fort potentiel et les honorer.", items: [
    ["pv", "", "Procès-verbal de sélection", "La validation officielle de la sélection, un PV par établissement."],
    ["liste", "", "Liste des élèves retenus", "La liste nominative jointe au PV."],
    ["@certificat.html", "", "Certificat Ambassadeur Junior", "Saisir le nom de l'élève et imprimer son certificat."]] },
  { id: "ong", court: "ONG", t: "ONG Lueur d'*Espoir*", s: "Inscrire les personnes accompagnées par l'ONG.", items: [
    ["ong", "", "Inscription des bénéficiaires", "Chaque inscription ouvre un dossier avec un numéro unique."]] },
  { id: "eleves", court: "Élèves", t: "Inscription des *élèves*", s: "Campagne de sensibilisation en milieu scolaire : un lien pour tous les élèves.", items: [
    ["eleve_inscr", "", "Inscription de l'élève (lien général)", "L'élève choisit son lycée dans la liste, puis donne son nom, ses prénoms et sa classe."],
    ["eleve_inscr", "lycee=mamie", "Lycée Mamie Faitai de Bingerville", "Lien à donner aux élèves de ce lycée : l'établissement est déjà choisi."],
    ["eleve_inscr", "lycee=gnalega", "Lycée de Garçons Gnaléga Mémé Jérémie de Bingerville", "Lien à donner aux élèves de ce lycée : l'établissement est déjà choisi."]] },
  { id: "quiz", court: "Parcours", t: "Parcours des *élèves*", s: "Pour les élèves : les cours et auto-évaluations de l'Axe 1 et de l'Axe 2, puis un examen final à la fin de chaque axe.", items: [
    ["@espace.html", "", "Mon espace (parcours de l'élève)", "Inscription, évaluation initiale, Axe 1 puis son examen, Axe 2 puis son examen, évaluation finale, certificat."],
    ["@examen.html", "", "Examens finaux (un par axe)", "7 questions par axe, corrigées par le serveur, avec la note et le corrigé tout de suite : repassables, meilleure note gardée. Le certificat vient après les deux examens."]] },
  { id: "pilotage", court: "Résultats", t: "*Résultats*", s: "Suivre le programme en direct.", items: [
    ["@dashboard.html", "", "Tableau de bord", "Inscrits, progrès, examens, certificats et bénéficiaires.", true]] },
];
const href = (k, ph) => k.startsWith("@") ? k.slice(1) : `form.html?f=${k}${ph ? "&" + (ph.includes("=") ? ph : "phase=" + ph) : ""}`;   // ph = "avant" / "apres", ou un paramètre complet (ex. « lycee=mamie »)
const vignette = k => (FORMS[k] || {}).img || (k.includes("certificat") ? "basilique" : "plateau");

/* ---------------- accueil ---------------- */
function renderHome() {
  document.title = "Espace équipe — La Noblesse du Cœur";
  app().innerHTML = header("equipe") + BANDEAU("basilique", `
    <span class="eyebrow" style="--k:0">Espace équipe · Programme 2026-2027</span>
    <h1>Espace <em>équipe</em></h1>
    <p class="lead" style="--k:1">Saisissez ici les fiches du programme, étape par étape, puis suivez les résultats des élèves et des participants. Chaque formulaire se remplit en une à trois minutes.</p>
    <div class="cta" style="--k:2"><a class="btn or" href="#avant">Commencer le parcours</a><a class="btn clair" href="dashboard.html">Voir les résultats</a></div>`) + PARTENAIRES + `
  <nav class="frise" aria-label="Étapes du programme"><ol>${ETAPES.map((e, i) => `<li><a href="#${e.id}"><i>${i + 1}</i>${e.court}</a></li>`).join("")}<span class="trait" aria-hidden="true"></span></ol></nav>
  <main id="contenu" tabindex="-1">${DEMO() ? `<div class="wrap">${DEMO()}</div>` : ""}
    ${ETAPES.map((e, i) => `<section class="etape bande${i % 2 ? " sable" : ""}${e.id === "quiz" ? " sombre" : ""}" id="${e.id}"><div class="wrap"><div class="etape-tete"><span class="num">${i + 1}</span><div><h2>${titreHtml(e.t)}</h2><p>${esc(e.s)}</p></div></div>
      <div class="liste">${e.items.map(([k, ph, label, d, prive]) => `<a class="item${prive ? " prive" : ""}" href="${href(k, ph)}"><span class="vignette" style="--v:url(img/${vignette(k)}-thumb.webp)"></span>
        <span class="txt"><b>${esc(label)}</b><span>${esc(d)}</span></span><span class="chev" aria-hidden="true"></span></a>`).join("")}</div></div></section>`).join("")}
    <section class="etape bande sable" id="pdf"><div class="wrap"><div class="etape-tete"><div><h2>Fiches à <em>imprimer</em></h2><p>Les mêmes supports en PDF, à imprimer ou à remplir sur l'écran.</p></div></div>
      <div class="dl">${PDFS.map(([f, l]) => `<a href="pdf/${f}.pdf" download>${l}</a>`).join("")}</div>
      <p class="lien-bas"><a href="liens.html">Copier les liens pour WhatsApp</a></p></div></section>
  </main>` + FOOT;
  const liens = [...document.querySelectorAll(".frise a")], secs = ETAPES.map(e => document.getElementById(e.id)), ol = $(".frise ol");
  const io = new IntersectionObserver(en => en.forEach(x => {
    if (!x.isIntersecting) return;
    liens.forEach(a => a.classList.toggle("actif", a.hash === "#" + x.target.id));
    const actif = liens.find(a => a.classList.contains("actif")); if (actif && window.UI) UI.trait(ol, actif);   // le trait doré glisse sous l'étape active
  }), { rootMargin: "-40% 0px -55% 0px" });
  secs.forEach(s => io.observe(s));
  UIok();
}
const PDFS = [["Kit_complet_La_Noblesse_du_Coeur", "Kit complet"], ["01_Kit_responsable_etablissement", "Kit du responsable"], ["02_Evaluation_eleve_AVANT", "Évaluation avant"],
  ["03_Evaluation_eleve_APRES", "Évaluation après"], ["04_Grille_evaluation_enseignant", "Grille enseignant"], ["05_Registre_des_incidents", "Registre des incidents"],
  ["06_Fiche_suivi_individuel", "Suivi individuel"], ["07_Rapport_evaluation_programme", "Rapport d'évaluation"], ["08_PV_selection", "PV de sélection"],
  ["09_Liste_eleves_retenus", "Liste des retenus"], ["10_Certificat_Ambassadeur_Junior", "Certificat"], ["Fiche_beneficiaire_ONG_Lueur_dEspoir", "Fiche bénéficiaire ONG"]];

/* ---------------- page des liens ---------------- */
function renderLinks() {
  document.title = "Tous les liens — La Noblesse du Cœur";
  const text = ETAPES.map((e, i) => `*${i + 1}. ${brut(e.t)}*\n` + e.items.map(it => `${it[2]} :\n${BASE + href(it[0], it[1])}`).join("\n\n")).join("\n\n");
  const titre = "La Noblesse du Cœur — liens des formulaires\n\n";
  app().innerHTML = header("equipe") + BANDEAU("hkb", `<span class="eyebrow" style="--k:0">Pour l'équipe</span><h1>Tous les <em>liens</em></h1><p class="lead" style="--k:1">Chaque lien avec son intitulé, à copier ou à envoyer par WhatsApp.</p>`, true) + `
  <main class="wrap" id="contenu" tabindex="-1"><div class="actions" style="margin:28px 0 4px"><button class="btn" id="cpall">Copier toute la liste</button>
    <a class="btn sec" target="_blank" rel="noopener" href="https://wa.me/?text=${encodeURIComponent(titre + text)}">Envoyer par WhatsApp</a></div>
  ${ETAPES.map((e, i) => `<section class="etape"><div class="etape-tete"><span class="num">${i + 1}</span><div><h2>${titreHtml(e.t)}</h2></div></div><div class="liste">${e.items.map(it => { const u = BASE + href(it[0], it[1]); return `
    <div class="lnk"><div><b>${esc(it[2])}</b><a href="${u}">${esc(u)}</a></div><button class="btn sec cp" data-u="${esc(u)}">Copier</button></div>`; }).join("")}</div></section>`).join("")}
  </main>` + FOOT;
  const copy = (t, b) => navigator.clipboard.writeText(t).then(() => { const o = b.textContent; b.textContent = "Copié"; b.disabled = true; setTimeout(() => { b.textContent = o; b.disabled = false; }, 1500); });
  document.querySelectorAll(".cp").forEach(b => b.onclick = () => copy(b.dataset.u, b));
  $("#cpall").onclick = e => copy(titre + text, e.target);
  UIok();
}

/* ---------------- formulaire ---------------- */
function field(c) {
  const req = c.req ? ' <span class="req">*</span>' : "";
  const help = c.help ? `<div class="help">${esc(c.help)}</div>` : "";
  const cls = "fld" + (c.half ? " half" : "");
  switch (c.t) {
    case "section": return `<div class="fld"><div class="sect">${esc(c.l)}</div></div>`;
    case "fixe": return "";
    case "text": case "number": case "date": case "tel": case "email":
      return `<div class="${cls}"><label for="${c.k}">${esc(c.l)}${req}</label>${help}<input id="${c.k}" name="${c.k}" type="${c.t}" ${c.req ? "required" : ""} ${c.ph ? `placeholder="${esc(c.ph)}"` : ""} ${c.t === "number" ? 'min="0" step="any" inputmode="decimal"' : ""} ${c.list ? `list="${c.list}" autocomplete="on"` : ""}></div>`;
    case "textarea": return `<div class="${cls}"><label for="${c.k}">${esc(c.l)}${req}</label>${help}<textarea id="${c.k}" name="${c.k}" ${c.req ? "required" : ""}></textarea></div>`;
    case "select": return `<div class="${cls}"><label for="${c.k}">${esc(c.l)}${req}</label><select id="${c.k}" name="${c.k}">${c.opts.map(o => `<option>${esc(o)}</option>`).join("")}</select></div>`;
    case "radio": case "checks":
      return `<div class="${cls}"><span class="lb">${esc(c.l)}${req}</span>${help}<div class="opts">${c.opts.map(o =>
        `<label><input type="${c.t === "radio" ? "radio" : "checkbox"}" name="${c.k}" value="${esc(o)}">${esc(o)}</label>`).join("")}</div></div>`;
    case "likert":
      return `<div class="fld"><span class="lb">${esc(c.l)}${req}</span><div class="echelle">${c.scale.map((s, i) => `<span><b>${i + 1}</b> ${s}</span>`).join("")}</div><div class="lk">${c.rows.map((r, i) =>
        `<div class="q" data-q="${c.k}${i + 1}"><div class="qt"><em>${i + 1}</em>${esc(r)}</div><div class="sc">${[1, 2, 3, 4, 5].map(v =>
          `<label><input type="radio" name="${c.k}${i + 1}" value="${v}"><b>${v}</b><span>${esc(c.scale[v - 1])}</span></label>`).join("")}</div></div>`).join("")}</div></div>`;
    case "incidents":
      return `<div class="fld"><span class="lb">${esc(c.l)} <span class="req">*</span></span><div class="box" style="padding:0"><table class="inc"><tr><th>Type d'incident</th><th>Avant</th><th>Après</th></tr>${c.rows.map((r, i) =>
        `<tr><td>${esc(r)}</td><td><input type="number" min="0" inputmode="numeric" name="av${i + 1}"></td><td><input type="number" min="0" inputmode="numeric" name="ap${i + 1}"></td></tr>`).join("")}</table></div></div>`;
    case "rows":
      return `<div class="fld"><span class="lb">${esc(c.l)}${req}</span><div class="box" style="padding:0"><table class="inc rows" data-rows="${c.k}"><tr><th style="width:32px">N°</th>${c.cols.map(x => `<th${x.w ? ` style="width:${x.w}"` : ""}>${esc(x.l)}</th>`).join("")}<th style="width:36px"></th></tr></table></div>
        <div class="actions" style="margin-top:8px"><button type="button" class="btn sec addrow" data-k="${c.k}">Ajouter un élève</button></div></div>`;
  }
  return "";
}
function addRow(c, table) {
  const n = table.rows.length;
  const tr = table.insertRow();
  tr.innerHTML = `<td style="text-align:center;font-weight:700;color:var(--vert)">${n}</td>` + c.cols.map(x => `<td>${x.opts
    ? `<select data-c="${x.k}"><option value="">${esc(x.l)}</option>${x.opts.map(o => `<option>${esc(o)}</option>`).join("")}</select>`
    : `<input placeholder="${esc(x.l)}" type="${x.num ? "number" : "text"}" ${x.num ? 'step="any" min="0" max="5" inputmode="decimal"' : ""} data-c="${x.k}">`}</td>`).join("") +
    `<td><button type="button" class="del" title="Supprimer">✕</button></td>`;
  tr.querySelector(".del").onclick = () => { tr.remove(); [...table.rows].slice(1).forEach((r, i) => r.cells[0].textContent = i + 1); };
}

function blocs(champs) {
  const out = []; let cur = { t: "Identification", items: [] };
  const push = () => { if (cur.items.length) out.push(cur); };
  for (const c of champs) {
    if (c.t === "section") { push(); cur = { t: c.l, items: [] }; }
    else if (["likert", "incidents", "rows"].includes(c.t)) { push(); out.push({ t: c.l, items: [c], solo: true }); cur = { t: "Observations et validation", items: [] }; }
    else cur.items.push(c);
  }
  push(); return out;
}
function renderForm(key) {
  const f = FORMS[key];
  if (!f) { location.href = "index.html"; return; }
  const ph = new URLSearchParams(location.search).get("phase");
  const phaseVal = ph === "avant" ? "Avant le programme" : ph === "apres" ? "Après le programme" : "";
  const titre = f.titre + (phaseVal ? (ph === "avant" ? ", avant le programme" : ", après le programme") : "");
  document.title = titre + " — La Noblesse du Cœur";
  app().innerHTML = header(f.ong ? "ong" : f.profil ? "" : "equipe") + BANDEAU(f.img, `<span class="eyebrow" style="--k:0">${f.ong ? "Inscription" : f.profil ? "Étape 1 · Inscription" : "Saisie du programme"}</span><h1>${esc(titre)}</h1><p class="lead" style="--k:1">${esc(f.desc)}</p>`, true) + `
  <div class="progression"><div class="wrap"><b>${esc(f.court || f.titre)}</b><span class="jauge" role="progressbar" aria-label="Avancement"><i></i></span><small id="pc">0 %</small></div></div>
  <main class="wrap" id="contenu" tabindex="-1"><form class="f" novalidate><input type="text" name="site_web" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute;left:-9999px">${DEMO()}
    ${blocs(f.champs).map(b => `<fieldset class="bloc${b.solo ? " solo" : ""}" style="border:1px solid var(--filet)"><h2>${esc(b.t)}</h2><div class="row">${b.items.map(field).join("")}</div></fieldset>`).join("")}
    <div id="err"></div>
    <div class="envoi"><div class="actions" style="margin:0"><button class="btn" type="submit">Envoyer la fiche</button>${f.ong ? "" : f.profil ? '<a class="btn sec" href="commencer.html">Changer de profil</a>' : '<a class="btn sec" href="equipe.html">Retour à l\'espace équipe</a>'}</div>
    <p class="help" style="margin:8px 0 0">Les champs marqués <span class="req">*</span> sont obligatoires.</p></div>
  </form><datalist id="etabs"></datalist><datalist id="eleves"></datalist></main>` + (f.ong ? FOOT_ONG : FOOT);
  store.get("ndc_etabs", []).forEach(e => $("#etabs").insertAdjacentHTML("beforeend", `<option value="${esc(e)}">`));
  const last = store.get("ndc_last", {}); ["etab", "classe", "enseignant", "resp", "resp_prog", "chef", "ville"].forEach(k => { const el = $(`input[name=${k}]`); if (el && last[k]) el.value = last[k]; });
  if (phaseVal) { const r = $(`input[name=phase][value="${phaseVal}"]`); if (r) { r.checked = true; document.querySelectorAll("input[name=phase]").forEach(i => { if (!i.checked) i.closest("label").style.display = "none"; }); } }
  const lien = new URLSearchParams(location.search);   // liens préremplis (ex. lycee=mamie)
  Object.entries(f.prefill || {}).forEach(([param, [champ, valeurs]]) => { const v = valeurs[lien.get(param)], el = $(`select[name=${champ}]`); if (v && el) el.value = v; });
  const moi = lien.get("moi") && profil() && profil().type === "eleve" && key === "eval" ? profil() : null;   // évaluation faite par l'élève lui-même : identité reprise de son inscription
  if (moi) { [["etab", moi.etab], ["classe", moi.classe], ["nom", (moi.nom + " " + moi.prenom).trim()]].forEach(([n, v]) => { const el = $(`input[name=${n}]`); if (el) { el.value = v; el.readOnly = true; } }); }
  f.champs.filter(c => c.t === "rows").forEach(c => { const t = $(`[data-rows=${c.k}]`); for (let i = 0; i < 5; i++) addRow(c, t); $(`.addrow[data-k=${c.k}]`).onclick = () => addRow(c, t); });
  const majEleves = () => { const g = store.get("ndc_eleves", {}), k = ["etab", "classe"].map(n => { const i = $(`input[name=${n}]`); return i ? i.value.trim().toLowerCase() : ""; }).join("|"); $("#eleves").innerHTML = (g[k] || []).map(n => `<option value="${esc(n)}">`).join(""); };
  ["etab", "classe"].forEach(n => { const i = $(`input[name=${n}]`); if (i) i.addEventListener("input", majEleves); }); majEleves();
  const form = $("form");
  const maj = () => {   // avancement : champs obligatoires et lignes d'échelle remplis
    let tot = 0, ok = 0;
    f.champs.forEach(c => {
      if (c.t === "likert") c.rows.forEach((r, i) => { tot++; if (form.querySelector(`input[name="${c.k}${i + 1}"]:checked`)) ok++; });
      else if (c.t === "incidents") c.rows.forEach((r, i) => ["av", "ap"].forEach(p => { tot++; if (form.querySelector(`[name=${p}${i + 1}]`).value !== "") ok++; }));
      else if (c.t === "rows") { tot++; if ([...form.querySelectorAll(`[data-rows=${c.k}] [data-c=${c.cols[0].k}]`)].some(x => x.value.trim())) ok++; }
      else if (c.req && c.t !== "section") { tot++; if (c.t === "radio" || c.t === "checks" ? form.querySelector(`input[name="${c.k}"]:checked`) : (form.querySelector(`[name="${c.k}"]`).value || "").trim()) ok++; }
    });
    const p = tot ? Math.round(ok / tot * 100) : 0; jauge(p / 100); $("#pc").textContent = p + " %";
  };
  form.addEventListener("input", maj); form.addEventListener("change", maj); maj();
  form.addEventListener("submit", ev => { ev.preventDefault(); submit(key, ev.target); });
  // le message d'un champ disparaît dès que l'élève le corrige ; un clic dans le résumé mène au champ concerné
  const corrige = e => { const fld = e.target.closest && e.target.closest(".fld.invalide"); if (!fld) return; fld.classList.remove("invalide"); fld.querySelectorAll(".err-champ").forEach(x => x.remove()); fld.querySelectorAll("[aria-invalid]").forEach(x => { x.removeAttribute("aria-invalid"); x.removeAttribute("aria-describedby"); }); };
  form.addEventListener("input", corrige); form.addEventListener("change", corrige);
  $("#err").addEventListener("click", e => {
    const a = e.target.closest("a[data-i]"); if (!a || !form._miss) return;
    e.preventDefault(); const el = form._miss[+a.dataset.i].el; el.scrollIntoView({ behavior: UI_REDUIT() ? "auto" : "smooth", block: "center" }); el.focus({ preventScroll: true });
  });
  UIok();
}

/* Lit le formulaire. Chaque champ manquant est repéré avec son élément (el) et son message : voir signaler(). */
function collect(key, form) {
  const f = FORMS[key], data = { form: key }, miss = [];
  effacerErreurs(form);
  const manque = (t, el, msg, ligne) => miss.push({ t, el, msg, ligne });
  for (const c of f.champs) {
    if (c.t === "section") continue;
    if (c.t === "fixe") { data[c.k] = c.v; continue; }
    if (c.t === "likert") {
      c.rows.forEach((r, i) => {
        const n = c.k + (i + 1), v = form.querySelector(`input[name="${n}"]:checked`);
        data[n] = v ? Number(v.value) : "";
        if (c.req && !v) manque(`${c.l} — ${r}`, form.querySelector(`input[name="${n}"]`), "", form.querySelector(`[data-q="${n}"]`));
      });
    } else if (c.t === "incidents") {
      c.rows.forEach((r, i) => ["av", "ap"].forEach(p => {
        const el = form.querySelector(`[name=${p}${i + 1}]`); data[p + (i + 1)] = el.value === "" ? "" : Number(el.value);
        if (el.value === "") manque(`${r} (${p === "av" ? "avant" : "après"})`, el, "Saisissez un nombre dans chaque case (0 s'il n'y a aucun incident).");
      }));
    } else if (c.t === "rows") {
      data[c.k] = [...form.querySelectorAll(`[data-rows=${c.k}] tr`)].slice(1).map(tr => {
        const o = {}; tr.querySelectorAll("[data-c]").forEach(i => o[i.dataset.c] = i.value.trim()); return o;
      }).filter(o => o[c.cols[0].k]);
      if (c.req && !data[c.k].length) manque(c.l + " (au moins un élève)", form.querySelector(`[data-rows=${c.k}] [data-c]`), "Écrivez au moins un nom.");
    } else if (c.t === "radio") {
      const v = form.querySelector(`input[name="${c.k}"]:checked`); data[c.k] = v ? v.value : "";
      if (c.req && !v) manque(c.l, form.querySelector(`input[name="${c.k}"]`), "Choisissez une réponse.");
    } else if (c.t === "checks") {
      data[c.k] = [...form.querySelectorAll(`input[name="${c.k}"]:checked`)].map(i => i.value).join(", ");
      if (c.req && !data[c.k]) manque(c.l, form.querySelector(`input[name="${c.k}"]`), "Cochez au moins une case.");
    } else {
      const el = form.querySelector(`[name="${c.k}"]`); data[c.k] = el.value.trim();
      if (c.req && !data[c.k]) manque(c.l, el, c.t === "select" ? "Choisissez dans la liste." : "Ce champ est obligatoire.");
    }
  }
  return { data, miss };
}

function effacerErreurs(form) {
  form.querySelectorAll(".invalide").forEach(e => e.classList.remove("invalide"));
  form.querySelectorAll(".err-champ").forEach(e => e.remove());
  form.querySelectorAll("[aria-invalid]").forEach(e => { e.removeAttribute("aria-invalid"); e.removeAttribute("aria-describedby"); });
  form.querySelectorAll(".miss").forEach(e => e.classList.remove("miss"));
}

/* Règles d'accessibilité : un message à côté de chaque champ en défaut (relié par aria-describedby), un résumé en tête
   qui reçoit le focus et dont chaque ligne mène au champ concerné. */
function signaler(form, miss) {
  miss.forEach((m, i) => {
    m.el.setAttribute("aria-invalid", "true");
    if (m.ligne) m.ligne.classList.add("miss");
    const fld = m.el.closest(".fld");
    if (!fld || !m.msg || fld.classList.contains("invalide")) return;
    fld.classList.add("invalide");
    const p = document.createElement("p"); p.className = "err-champ"; p.id = "err-champ-" + i; p.textContent = m.msg; fld.appendChild(p);
    m.el.setAttribute("aria-describedby", p.id);
  });
  form._miss = miss;
  const n = miss.length;
  $("#err").innerHTML = `<div class="warn" role="alert" tabindex="-1" id="resume-err"><b>${n} point${n > 1 ? "s" : ""} à corriger avant d'envoyer :</b><ul style="margin:8px 0 0;padding-left:20px">${miss.map((m, i) => `<li><a href="#" data-i="${i}">${esc(m.t)}</a></li>`).join("")}</ul></div>`;
  const r = $("#resume-err"); r.scrollIntoView({ behavior: UI_REDUIT() ? "auto" : "smooth", block: "center" }); r.focus({ preventScroll: true });
}

async function submit(key, form) {
  const { data, miss } = collect(key, form), err = $("#err");
  const hp = form.querySelector("[name=site_web]"); if (hp && hp.value) data.site_web = hp.value;
  if (miss.length) { signaler(form, miss); return; }
  err.innerHTML = "";
  const last = store.get("ndc_last", {}); ["etab", "classe", "enseignant", "resp", "resp_prog", "chef", "ville"].forEach(k => data[k] && (last[k] = data[k])); store.set("ndc_last", last);
  if (data.etab) { const l = new Set(store.get("ndc_etabs", [])); l.add(data.etab); store.set("ndc_etabs", [...l].slice(-30)); }
  if (data.nom && data.etab && data.classe) { const g = store.get("ndc_eleves", {}), k = [data.etab, data.classe].map(s => s.trim().toLowerCase()).join("|"), l = new Set(g[k] || []); l.add(data.nom); g[k] = [...l].slice(-80); store.set("ndc_eleves", g); }
  const btn = form.querySelector("button[type=submit]"); window.UI ? UI.charge(btn, true, "Envoi en cours…") : (btn.disabled = true);
  let res = { ok: true, demo: true };
  if (!notConfigured()) {
    res = await appelApi(data);
  }
  if (!res.ok) { window.UI ? UI.charge(btn, false, "Envoyer la fiche") : (btn.disabled = false); err.innerHTML = `<div class="warn" role="alert">${esc(res.error || "Erreur")}</div>`; return; }
  const f = FORMS[key], again = location.search;
  if (f.profil) { const nouveau = profilDepuis(f.profil, data, res), ancien = profil(); if (!ancien || cleLocale(ancien) !== cleLocale(nouveau)) effacerProgression(); store.set("ndc_profil", nouveau); bienvenue(form, f.profil, data, res); return; }
  if (key === "eval" && new URLSearchParams(location.search).get("moi")) { etapeFaite("eval_" + (new URLSearchParams(location.search).get("phase") === "apres" ? "apres" : "avant")); finEvaluation(form, res); return; }
  form.innerHTML = `<div class="bloc no-rv" style="padding-bottom:14px"><div class="ok centre"><svg class="coche" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="25"/><path d="M14 27l8 8 16-17"/></svg><h3 tabindex="-1" id="merci">${res.demo ? "Fiche complète (mode démonstration, non enregistrée)" : "Fiche enregistrée"}</h3>
    ${res.numero ? `<p style="font-size:18px">Numéro : <b>${esc(res.numero)}</b></p><p>Notez ce numéro : il identifie le dossier.</p>` : ""}
    <p>Merci ! ${["eval", "ens", "suivi"].includes(key) ? "Vous pouvez saisir l'élève suivant : l'établissement et la classe sont conservés." : ""}</p></div>
    <div class="actions"><a class="btn" href="form.html${esc(again)}">${f.ong ? "Inscrire une autre personne" : f.autre || "Saisir une autre fiche"}</a>${f.ong ? "" : '<a class="btn sec" href="index.html">Retour à l\'accueil</a>'}</div>`;
  jauge(1); $("#pc").textContent = "100 %"; scrollTo({ top: 0, behavior: UI_REDUIT() ? "auto" : "smooth" });
  const m = $("#merci"); if (m) m.focus({ preventScroll: true });   // le lecteur d'écran annonce la confirmation
}
const UI_REDUIT = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ---------------- pages 404 et hors connexion ---------------- */
function renderVide(titre, grand, h1, texte, boutons) {
  document.title = titre + " — La Noblesse du Cœur";
  app().innerHTML = header() + `<main id="contenu" tabindex="-1" class="vide"><span class="eyebrow">${esc(titre)}</span><div class="grand" aria-hidden="true">${grand}</div><h1>${h1}</h1><p>${esc(texte)}</p><div class="actions">${boutons}</div></main>` + FOOT;
  UIok();
}
const render404 = () => renderVide("Page introuvable", "404", "Cette page n'existe <em>pas</em>", "Le lien est peut-être ancien ou mal recopié. Revenez à l'accueil pour retrouver tous les formulaires et les quiz.",
  '<a class="btn" href="index.html">Retour à l\'accueil</a><a class="btn sec" href="espace.html">Mon espace</a>');
const renderHorsLigne = () => renderVide("Hors connexion", "·&nbsp;·&nbsp;·", "Vous êtes <em>hors connexion</em>", "Cette page n'a pas encore été ouverte sur cet appareil. Les pages déjà visitées restent disponibles ; reconnectez-vous pour afficher celle-ci.",
  '<button type="button" class="btn" onclick="location.reload()">Réessayer</button><a class="btn sec" href="index.html">Retour à l\'accueil</a>');

/* ---------------- son : fanfare et carillon fabriqués avec Web Audio (aucun fichier à charger) ---------------- */
let ctxSon = null;
const sonActif = () => store.get("ndc_son", true) !== false;
/* à appeler dans un clic : les navigateurs n'autorisent le son qu'après un geste de l'utilisateur */
function deverrouillerSon() { try { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return; ctxSon = ctxSon || new AC(); if (ctxSon.state === "suspended") ctxSon.resume(); } catch (e) {} }
function coupeSon() { try { ctxSon && ctxSon.suspend(); } catch (e) {} }
function noteSon(freq, debut, duree, vol, type) {
  const c = ctxSon, t = c.currentTime + debut, o = c.createOscillator(), g = c.createGain(), f = c.createBiquadFilter();
  o.type = type; o.frequency.value = freq; f.type = "lowpass"; f.frequency.value = 3400;
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + .03); g.gain.exponentialRampToValueAtTime(0.0001, t + duree);
  o.connect(f); f.connect(g); g.connect(c.destination); o.start(t); o.stop(t + duree + .05);
}
/* « Taa-ta-ta-TAAA ! » : do-mi-sol-do en cuivres, puis un accord tenu (2,5 secondes environ) */
function fanfare() {
  if (!sonActif() || !ctxSon) return;
  try {
    [[261.63, 0, .2], [329.63, .18, .2], [392, .36, .2], [523.25, .54, .55]].forEach(([f, t, d]) => { noteSon(f, t, d, .16, "sawtooth"); noteSon(f / 2, t, d, .1, "triangle"); });
    [523.25, 659.25, 783.99, 1046.5].forEach(f => noteSon(f, 1.15, 1.35, .1, "triangle"));
    [1318.5, 1567.98, 2093].forEach((f, k) => noteSon(f, 1.2 + k * .12, .7, .05, "sine"));
  } catch (e) {}
}
/* petit carillon : le diplôme apparaît */
function carillon() {
  if (!sonActif() || !ctxSon) return;
  try { [1046.5, 1318.5, 1567.98, 2093, 2637].forEach((f, k) => noteSon(f, k * .11, .9, .07, "sine")); } catch (e) {}
}

/* ---------------- certificat ---------------- */
/* Le certificat est DESSINÉ dans un canvas (image 2600 × 1732) : le modèle, puis le nom, le matricule et la date écrits « à la main ».
   Le même dessin sert à l'affichage, au téléchargement (image PNG, PDF) et à l'impression.
   Mode élève (?moi=1) : le serveur donne le statut, le nom, le matricule et la date de réussite.
   Mode équipe (?nom=…) : saisie libre du nom, du matricule et de la date. */
const CERT_W = 2600, CERT_H = 1732, CERT_POLICE = '"Dancing Script", "Segoe Script", "Brush Script MT", cursive';
const MOIS = ["janvier", "février", "mars", "avril", "mai", "juin", "juillet", "août", "septembre", "octobre", "novembre", "décembre"];
const dateLongue = iso => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || "")); return m ? `${Number(m[3])} ${MOIS[Number(m[2]) - 1]} ${m[1]}` : ""; };
const sansAccents = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-zA-Z0-9]+/g, "-").replace(/^-|-$/g, "");

/* police manuscrite « Dancing Script » (licence libre OFL), servie par le site lui-même : le certificat s'écrit pareil, même sans réseau */
function chargerPoliceManuscrite() {
  return Promise.race([document.fonts.load('700 100px "Dancing Script"').catch(() => 0), new Promise(r => setTimeout(r, 4000))]);
}
const chargerImage = src => new Promise((ok, ko) => { const i = new Image(); i.onload = () => ok(i); i.onerror = ko; i.src = src; });

async function dessinerCertificat(cv, d) {
  const [modele, , tOng, tBmt] = await Promise.all([chargerImage("img/certificat.jpg"), chargerPoliceManuscrite(), chargerImage("img/tampon-ong.webp"), chargerImage("img/tampon-bmt.webp")]);
  cv.width = CERT_W; cv.height = CERT_H;
  const g = cv.getContext("2d");
  g.drawImage(modele, 0, 0, CERT_W, CERT_H);
  g.fillStyle = "#18244f"; g.textBaseline = "alphabetic"; g.textAlign = "center";           // encre bleu nuit, comme un stylo plume
  const ecrire = (txt, x, y, taille, largeurMax, angle) => {
    let t = taille; g.font = `700 ${t}px ${CERT_POLICE}`;
    while (g.measureText(txt).width > largeurMax && t > 40) { t -= 4; g.font = `700 ${t}px ${CERT_POLICE}`; }
    g.save(); g.translate(x, y); g.rotate(angle); g.fillText(txt, 0, 0); g.restore();
  };
  if (d.nom) ecrire(d.nom, 1450, 694, 195, 1130, -0.012);                                    // le nom, en grand, sur la ligne
  if (d.numero) ecrire("N° " + d.numero, 1000, 1372, 52, 300, -0.01);                        // matricule, entre le logo BMT et la signature
  if (d.date) { g.textAlign = "left"; ecrire(d.date, 1850, 1342, 54, 430, -0.012); g.textAlign = "center"; }                                   // date, sur les pointillés de « Fait à Abidjan, le »
  /* tampons signés de l'ONG Lueur d'Espoir et de BMT Green Academy : de la taille des logos, posés près de la signature.
     « multiply » : l'encre bleue se pose sur le certificat comme un vrai tampon (le fond blanc du tampon disparaît). */
  const tamponner = (img, x, y, larg, angle) => { const h = larg * img.height / img.width; g.save(); g.globalCompositeOperation = "multiply"; g.translate(x, y); g.rotate(angle); g.drawImage(img, -larg / 2, -h / 2, larg, h); g.restore(); };
  tamponner(tBmt, 1290, 1420, 300, 0.1);
  tamponner(tOng, 2370, 1130, 420, -0.14);
  return cv;
}

const canvasEnBlob = (cv, type, q) => new Promise(ok => cv.toBlob(ok, type, q));
function enregistrerBlob(blob, nom) {
  const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = nom;
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
/* PDF fabriqué à la main (largeur A4 paysage, mêmes proportions que l'image) : une seule page, l'image JPEG du certificat en pleine page */
function pdfDepuisJpeg(jpeg, w, h) {
  const enc = new TextEncoder(), parts = [], dec = []; let pos = 0;
  const add = x => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); pos += b.length; };
  const obj = (n, corps, flux) => { dec[n] = pos; add(`${n} 0 obj\n${corps}\n`); if (flux) { add("stream\n"); add(flux); add("\nendstream\n"); } add("endobj\n"); };
  add("%PDF-1.4\n");
  obj(1, "<< /Type /Catalog /Pages 2 0 R >>");
  obj(2, "<< /Type /Pages /Kids [3 0 R] /Count 1 >>");
  obj(3, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 842 561] /Resources << /XObject << /Im0 4 0 R >> >> /Contents 5 0 R >>");
  obj(4, `<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.length} >>`, jpeg);
  const contenu = "q 842 0 0 561 0 0 cm /Im0 Do Q";
  obj(5, `<< /Length ${contenu.length} >>`, contenu);
  const xref = pos;
  add("xref\n0 6\n0000000000 65535 f \n" + [1, 2, 3, 4, 5].map(n => String(dec[n]).padStart(10, "0") + " 00000 n \n").join(""));
  add(`trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
  return new Blob(parts, { type: "application/pdf" });
}
async function boutonsTelechargement(cv, nom, apres) {
  const base = "Certificat-Noblesse-du-Coeur-" + (sansAccents(nom) || "ambassadeur");
  $("#dl-png").onclick = async () => { enregistrerBlob(await canvasEnBlob(cv, "image/png"), base + ".png"); apres && apres(); };
  $("#dl-pdf").onclick = async () => {
    const jpeg = new Uint8Array(await (await canvasEnBlob(cv, "image/jpeg", .93)).arrayBuffer());
    enregistrerBlob(pdfDepuisJpeg(jpeg, CERT_W, CERT_H), base + ".pdf"); apres && apres();
  };
  $("#dl-imp") && ($("#dl-imp").onclick = () => { apres && apres(); print(); });
}
const BOUTONS_CERT = `<div class="actions"><button class="btn or" id="dl-pdf" type="button">Télécharger en PDF</button><button class="btn" id="dl-png" type="button">Télécharger l'image (PNG)</button><button class="btn sec" id="dl-imp" type="button">Imprimer</button></div>`;

/* Distinction d'excellence écocitoyenne : le nom sur la ligne « Décernée à », la date après « Fait à Abidjan, le ». */
async function dessinerCertificatEco(cv, d) {
  const [modele] = await Promise.all([chargerImage("img/certificat-excellence-modele.jpg"), chargerPoliceManuscrite()]);
  const E = 2;                                                       // le modèle fait 1080 × 720 : dessiné au double
  cv.width = 1080 * E; cv.height = 720 * E;
  const g = cv.getContext("2d");
  g.imageSmoothingQuality = "high";
  g.drawImage(modele, 0, 0, cv.width, cv.height);
  g.fillStyle = "#18244f"; g.textBaseline = "alphabetic";
  const ecrire = (txt, x, y, taille, largeurMax, alignement) => {
    let t = taille; g.textAlign = alignement; g.font = `700 ${t * E}px ${CERT_POLICE}`;
    while (g.measureText(txt).width > largeurMax * E && t > 14) { t -= 1; g.font = `700 ${t * E}px ${CERT_POLICE}`; }
    g.fillText(txt, x * E, y * E);
  };
  if (d.nom) ecrire(d.nom, 612, 401, 42, 440, "center");
  if (d.date) ecrire(d.date, 478, 512, 22, 240, "left");
  if (d.numero) ecrire("N° " + d.numero, 538, 548, 17, 260, "center");
  return cv;
}

function renderCertificat() {
  const p = new URLSearchParams(location.search), eco = !!p.get("eco");
  const nomCert = eco ? "Distinction d'excellence écocitoyenne" : "Certificat d'Ambassadeur";
  document.title = nomCert + " — La Noblesse du Cœur";
  if (p.get("moi")) { eco ? certificatEco() : certificatEleve(); return; }
  const aujourdhui = dateLongue(new Date().toISOString());
  app().innerHTML = `<div class="noprint">${header("equipe")}<main class="wrap" id="contenu" tabindex="-1"><h2 class="sec">${nomCert}</h2>
    <div class="bloc" style="margin-top:12px"><div class="row"><div class="fld half"><label for="cn">Nom et prénoms</label><input id="cn" type="text" value="${esc(p.get("nom") || "")}"></div>
    <div class="fld half"><label for="cm">Matricule</label><input id="cm" type="text" value="${esc(p.get("num") || "")}"></div>
    <div class="fld half"><label for="cd">Date</label><input id="cd" type="text" value="${esc(p.get("date") || aujourdhui)}"></div></div>
    ${BOUTONS_CERT}<p class="help">Impression : orientation paysage, marges « aucune ».</p></div></main></div>
    <div class="cert"><canvas id="cv" role="img" aria-label="Aperçu du certificat"></canvas></div><div class="noprint">${FOOT}</div>`;
  const cv = $("#cv"); let en = 0;
  const maj = () => { const n = ++en; setTimeout(() => { if (n === en) (eco ? dessinerCertificatEco : dessinerCertificat)(cv, { nom: $("#cn").value.trim(), numero: $("#cm").value.trim(), date: $("#cd").value.trim() }); }, 180); };
  $("#cn").oninput = $("#cm").oninput = $("#cd").oninput = maj; maj();
  boutonsTelechargement(cv, p.get("nom") || "ambassadeur");
  UIok();
}

/* confettis aux couleurs de la Côte d'Ivoire : orange, blanc, vert, et de l'or */
function confettis(duree = 4200) {
  if (sansMouvement()) return;
  const cv = document.createElement("canvas"); cv.className = "confettis"; cv.setAttribute("aria-hidden", "true"); document.body.appendChild(cv);
  const g = cv.getContext("2d"), dpr = Math.min(devicePixelRatio || 1, 2), W = cv.width = innerWidth * dpr, H = cv.height = innerHeight * dpr;
  const couleurs = ["#f77f00", "#ffffff", "#009e60", "#d4a838", "#ffb347", "#2fbf71"];
  const bouts = Array.from({ length: 170 }, (_, k) => { const cote = k % 2 ? 1 : -1;
    return { x: (cote > 0 ? W * .1 : W * .9) + Math.random() * 40, y: H * .78, vx: -cote * (4 + Math.random() * 10) * dpr, vy: -(14 + Math.random() * 16) * dpr,
      t: (6 + Math.random() * 8) * dpr, r: Math.random() * 6, vr: (Math.random() - .5) * .4, c: couleurs[k % couleurs.length], f: Math.random() * 3 }; });
  const debut = performance.now();
  (function image(now) {
    const dt = now - debut; g.clearRect(0, 0, W, H);
    bouts.forEach(b => { b.vy += .42 * dpr; b.vx *= .992; b.x += b.vx; b.y += b.vy; b.r += b.vr;
      g.save(); g.translate(b.x, b.y); g.rotate(b.r); g.globalAlpha = Math.max(0, Math.min(1, (duree - dt) / 900)); g.fillStyle = b.c; g.fillRect(-b.t / 2, -b.t / 4, b.t, b.t / 2 * (.5 + Math.abs(Math.sin(b.r * 2 + b.f)))); g.restore(); });
    dt < duree ? requestAnimationFrame(image) : cv.remove();
  })(debut);
}

async function certificatEleve() {
  const pr = profil();
  if (!pr) { location.replace("commencer.html"); return; }
  if (profilIncomplet(pr)) { completerProfil(pr, certificatEleve); return; }
  document.title = "Mon certificat — La Noblesse du Cœur";
  const message = (titre, texte, extra = "") => { app().innerHTML = header() + `<section class="qtete"><div class="wrap qtete-in"><div class="qtete-txt"><span class="eyebrow">Mon certificat</span><h1>${titre}</h1></div></div></section>
    <main class="wrap" id="contenu" tabindex="-1"><div class="bloc no-rv entre"><p class="lead-b">${texte}</p>${extra}<div class="actions"><a class="btn sec" href="espace.html">Retour à mon espace</a></div></div></main>` + FOOT; UIok(); };
  message("Je vérifie…", "Un instant : je consulte ton résultat.");
  const r = await appelApi({ action: "certificat", ...identiteExamen(pr) });
  if (!r.ok) { message("Un souci", esc(r.error || "Impossible de vérifier ton certificat pour le moment. Réessaie dans un instant.")); return; }
  if (r.certificat === "aucun") { message("Pas encore d'examen", "Tu n'as pas encore passé d'examen final. Le certificat s'obtient en réussissant les deux examens, un par axe (" + SEUIL_EXAMEN + " % minimum chacun).", '<div class="actions"><a class="btn or" href="examen.html">Aller aux examens finaux</a></div>'); return; }
  if (r.certificat === "non") {
    const manque = (r.reste || []).map(n => `l'examen de l'Axe ${n} (${r["pct" + n] == null ? "pas encore passé" : "ta meilleure note : " + virgule(r["pct" + n]) + " %"})`).join(" et ");
    message("Pas encore de certificat", `Il te reste à réussir ${manque}. Il faut au moins ${SEUIL_EXAMEN} % à chaque examen, et tu peux les repasser autant de fois que tu veux : la meilleure note est gardée.`, `<div class="actions"><a class="btn or" href="examen.html?axe=${(r.reste || [1])[0]}">Aller à l'examen de l'Axe ${(r.reste || [1])[0]}</a></div>`); return;
  }
  const nom = [r.prenom, r.nom].filter(Boolean).join(" ").trim(), numero = r.numero || pr.numero || "", date = dateLongue(r.date) || dateLongue(new Date().toISOString());
  app().innerHTML = `<div class="noprint">${header()}</div>
    <main class="wrap fete" id="contenu" tabindex="-1"><h1 class="fete-titre">Félicitations, <em>${esc(r.prenom || r.nom)}</em> !</h1><p class="fete-sous">Tu es désormais Ambassadeur de la paix, de la fraternité et de la dignité.</p>
      <div class="scene-cert"><div class="cert"><canvas id="cv" role="img" aria-label="Ton certificat d'Ambassadeur, au nom de ${esc(nom)}"></canvas></div></div>
      <figure class="badge-prix noprint"><img src="img/badge-ambassadeur-junior.webp" width="720" height="720" alt="Badge Ambassadeur junior de la fraternité, de la paix et de la dignité" loading="lazy">
        <figcaption><b>Ambassadeur junior</b><a class="btn sec petit" href="img/badge-ambassadeur-junior.webp" download="badge-ambassadeur-junior.webp">Télécharger mon badge</a></figcaption></figure>
      <div class="fete-fin noprint"><p class="mot-fin">Chaque geste de respect fait grandir la paix autour de toi. Garde ce cœur noble : le monde a besoin de lui.</p>
        ${BOUTONS_CERT}<div class="actions"><a class="btn sec" href="espace.html">Retour à mon espace</a></div></div></main><div class="noprint">${FOOT}</div>`;
  UIok();
  const cv = $("#cv"), scene = document.querySelector(".scene-cert"), fin = document.querySelector(".fete-fin");
  await dessinerCertificat(cv, { nom, numero, date });
  boutonsTelechargement(cv, nom, () => etapeFaite("certificat"));
  setTimeout(() => { confettis(); }, sansMouvement() ? 0 : 500);
  setTimeout(() => { scene.classList.add("pop"); fin.classList.add("vu"); carillon(); }, sansMouvement() ? 0 : 1100);   // pouf : le diplôme apparaît, puis le mot de la fin
}

async function certificatEco() {
  const pr = profil();
  if (!pr) { location.replace("commencer.html"); return; }
  if (profilIncomplet(pr)) { completerProfil(pr, certificatEco); return; }
  document.title = "Ma distinction écocitoyenne — La Noblesse du Cœur";
  const message = (titre, texte, extra = "") => { app().innerHTML = header() + `<section class="qtete"><div class="wrap qtete-in"><div class="qtete-txt"><span class="eyebrow">Écocitoyenneté</span><h1>${titre}</h1></div></div></section>
    <main class="wrap" id="contenu" tabindex="-1"><div class="bloc no-rv entre"><p class="lead-b">${texte}</p>${extra}<div class="actions"><a class="btn sec" href="espace.html">Retour à mon espace</a></div></div></main>` + FOOT; UIok(); };
  message("Je vérifie…", "Un instant : je consulte ton résultat.");
  const r = await appelApi({ action: "certificat", eco: true, ...identiteExamen(pr) });
  if (!r.ok) { message("Un souci", esc(r.error || "Impossible de vérifier ta distinction pour le moment. Réessaie dans un instant.")); return; }
  if (r.certificat !== "ouvert") {
    message("Pas encore de distinction", `La Distinction d'excellence écocitoyenne s'obtient en réussissant l'examen final écocitoyen avec au moins ${SEUIL_ECO} %.${r.certificat === "non" ? " Ta meilleure note : " + virgule(r.pct) + " %." : ""}`, '<div class="actions"><a class="btn or" href="examen.html?axe=3">Aller à l\'examen écocitoyen</a></div>'); return;
  }
  const nom = [r.prenom, r.nom].filter(Boolean).join(" ").trim(), numero = r.numero || pr.numero || "", date = dateLongue(r.date) || dateLongue(new Date().toISOString());
  app().innerHTML = `<div class="noprint">${header()}</div>
    <main class="wrap fete" id="contenu" tabindex="-1"><h1 class="fete-titre">Félicitations, <em>${esc(r.prenom || r.nom)}</em> !</h1><p class="fete-sous">Tu reçois la Distinction d'excellence écocitoyenne.</p>
      <div class="scene-cert"><div class="cert"><canvas id="cv" role="img" aria-label="Ta Distinction d'excellence écocitoyenne, au nom de ${esc(nom)}"></canvas></div></div>
      <div class="fete-fin noprint"><p class="mot-fin">Protéger aujourd'hui, c'est offrir demain.</p>${carteBadge(3)}
        ${BOUTONS_CERT}<div class="actions"><a class="btn sec" href="espace.html">Retour à mon espace</a></div></div></main><div class="noprint">${FOOT}</div>`;
  UIok();
  const cv = $("#cv"), scene = document.querySelector(".scene-cert"), fin = document.querySelector(".fete-fin");
  await dessinerCertificatEco(cv, { nom, numero, date });
  boutonsTelechargement(cv, nom);
  setTimeout(() => { confettis(); }, sansMouvement() ? 0 : 500);
  setTimeout(() => { scene.classList.add("pop"); fin.classList.add("vu"); carillon(); }, sansMouvement() ? 0 : 1100);
}

/* ---------------- tableau de bord ---------------- */
function renderDashboard() {
  document.title = "Tableau de bord — La Noblesse du Cœur";
  app().innerHTML = header("equipe") + BANDEAU("plateau", `<span class="eyebrow" style="--k:0">Accès réservé</span><h1>Tableau de <em>bord</em></h1><p class="lead" style="--k:1">Les résultats du programme et les inscriptions de l'ONG, mis à jour à chaque fiche envoyée.</p>`, true) + `
  <main class="wrap" id="dash" tabindex="-1"></main>` + FOOT;
  let saved = ""; try { saved = sessionStorage.getItem("ndc_code") || ""; } catch (e) {}
  if (saved) load(saved); else montrerLogin();
  UIok();
}
/* écran de saisie du code (le code reste masqué à l'écran) */
function montrerLogin(msg) {
  $("#dash").innerHTML = `<form class="bloc login" id="login" style="padding-bottom:16px"><div class="fld"><label for="code">Code d'accès</label><input id="code" type="password" autocomplete="off" required></div><button class="btn">Ouvrir le tableau de bord</button><div id="err" aria-live="polite">${msg ? `<div class="warn" role="alert">${esc(msg)}</div>` : ""}</div></form>`;
  $("#login").addEventListener("submit", e => { e.preventDefault(); load($("#code").value.trim(), $("#login .btn")); });
  if (msg) $("#code").focus();
  window.UI && UI.revele($("#dash"));
}
/* chargement : des blocs qui brillent à la place des chiffres, pour que la page ne paraisse jamais vide */
const SQUELETTE = `<div class="sk t"></div><div class="kpis">${'<div class="sk"></div>'.repeat(8)}</div><div class="sk t"></div><div class="kpis">${'<div class="sk"></div>'.repeat(6)}</div><div class="sk l" style="margin-top:14px"></div>`;
async function load(code, btn) {
  if (notConfigured()) { montrerLogin("La base de données n\'est pas encore connectée."); return; }
  if (btn && window.UI) UI.charge(btn, true, "Vérification…"); else $("#dash").innerHTML = SQUELETTE;
  const d = await appelApi({ action: "stats", code });
  if (!d.ok && btn && btn.id === "rf" && !/code/i.test(d.error || "")) {   // actualisation ratée (réseau, serveur lent) : on garde les chiffres à l'écran et on explique
    window.UI && UI.charge(btn, false, "Actualiser");
    let m = $("#err-rf"); if (!m) { m = Object.assign(document.createElement("div"), { id: "err-rf", className: "warn" }); m.setAttribute("role", "alert"); btn.closest(".actions").after(m); }
    m.textContent = (d.error || "Actualisation impossible.") + " Les chiffres affichés datent de la dernière mise à jour réussie."; return;
  }
  if (!d.ok) { try { sessionStorage.removeItem("ndc_code"); } catch (e) {} montrerLogin(d.error || "Code incorrect"); return; }
  try { sessionStorage.setItem("ndc_code", code); } catch (e) {}
  const fr = x => String(x).replace(".", ","), P = d.programme, O = d.ong, A = d.autres || {}, I = d.inscritsEleves || { total: 0, parGroupe: [] }, pct = x => x == null ? "—" : fr(x) + " %", n2 = x => x == null ? "—" : fr(x);
  const kpi = (v, l, s = "") => `<div class="kpi"><div class="v">${v}</div><div class="l">${l}</div>${s ? `<div class="s">${s}</div>` : ""}</div>`;
  const bars = rows => rows.map(r => `<tr><td>${esc(r[0])}</td><td style="width:60px;text-align:right"><b>${r[1]}</b></td><td style="width:45%"><div class="bar"><i style="--w:${r[2] / 100}"></i></div></td><td style="width:60px">${fr(r[2])} %</td></tr>`).join("");
  const cert = e => `<a href="certificat.html?nom=${encodeURIComponent(e.nom)}&num=${encodeURIComponent(e.numero || "")}" target="_blank" rel="noopener">Certificat</a>`;
  const dbl = (P.doublons || []).length ? `<div class="warn"><b>Noms à vérifier : doublons probables.</b> Un même élève semble écrit de deux façons, ce qui fausse les totaux.<br>${P.doublons.map(x => `${esc(x.a)} / ${esc(x.b)} (${esc(x.etab)}, ${esc(x.classe)})`).join("<br>")}</div>` : "";
  $("#dash").innerHTML = `<div class="actions" style="margin:18px 0 0"><span class="puce-maj">Mis à jour : ${esc(d.maj)}</span><button class="btn sec" id="rf">Actualiser</button></div>
  <h2 class="sec">Participation</h2><div class="kpis">${kpi(A.responsables ?? 0, "Responsables engagés")}${kpi(P.etablissements, "Établissements")}${kpi(P.inscrits, "Élèves suivis")}${kpi(P.evalAvant, "Évaluations AVANT")}${kpi(P.evalApres, "Évaluations APRÈS")}${kpi(P.suivis, "Fiches de suivi")}${kpi(A.rapports ?? 0, "Rapports reçus")}${kpi(A.pv ?? 0, "PV de sélection")}</div>
  <h2 class="sec">Résultats</h2><div class="kpis">
    ${kpi(n2(P.moyAvant) + " → " + n2(P.moyApres), "Auto-évaluation /5", "avant → après")}
    ${kpi(pct(P.amelioration), "Amélioration moyenne")}
    ${kpi(pct(P.pctProgres), "Élèves en progrès", P.progres + " / " + P.paires)}
    ${kpi(n2(P.ensAvant) + " → " + n2(P.ensApres), "Note enseignant /5")}
    ${kpi(n2(P.suiviDebut) + " → " + n2(P.suiviFin), "Compétences /5", "début → fin")}
    ${kpi(pct(P.pctSansIncident), "Élèves sans incident", P.sansIncident + " / " + P.suivis)}
    ${kpi(P.incAvant + " → " + P.incApres, "Incidents (registres)", P.incAvant ? pct(P.reductionInc) + " de baisse" : "")}
    ${kpi((d.examens || {}).reussis ?? 0, "Certificats d'Ambassadeur", "automatiques quand les deux examens sont réussis (" + ((d.examens || {}).seuilPct ?? 70) + " % chacun)")}
    ${kpi(A.retenus ?? 0, "Élèves retenus (listes officielles)")}</div>
  ${dbl}<h2 class="sec">Les 200 meilleurs résultats aux examens finaux</h2><p class="help" style="margin:0 0 10px">Tous ceux qui réussissent les deux examens finaux (${(d.examens || {}).seuilPct ?? 70} % et plus à chacun) reçoivent le même certificat, automatiquement. Ce classement (moyenne des deux examens) garde les ${(d.examens || {}).nbCertificats ?? 200} meilleurs résultats pour la cérémonie. Les égalités à la dernière place sont à départager par la coordination.</p><div class="panneau"><table class="tb"><tr><th>Rang</th><th>Élève</th><th>Établissement</th><th>Classe</th><th>Note</th><th></th></tr>${((d.examens || {}).liste || []).filter(x => x.retenu).map(x => `<tr><td>${x.rang}</td><td><b>${esc((x.nom + " " + x.prenom).trim())}</b></td><td>${esc(x.etab)}</td><td>${esc(x.classe)}</td><td class="yes">${fr(x.pct)} %</td><td>${cert({ nom: (x.nom + " " + x.prenom).trim(), numero: x.numero })}</td></tr>`).join("") || '<tr><td colspan="6">Aucun pour le moment.</td></tr>'}</table></div>
  <h2 class="sec">Par établissement</h2><div class="panneau"><table class="tb"><tr><th>Établissement</th><th>Élèves</th><th>Moy. avant</th><th>Moy. après</th></tr>${P.parEtab.map(e => `<tr><td>${esc(e.etab)}</td><td>${e.n}</td><td>${n2(e.av)}</td><td>${n2(e.ap)}</td></tr>`).join("")}</table></div>
  <h2 class="sec">Tous les élèves</h2><div class="panneau"><table class="tb"><tr><th>Élève</th><th>Établissement</th><th>Classe</th><th>Avant</th><th>Après</th><th>Ens. après</th><th>Suivi fin</th><th>Incident</th><th>Critères</th></tr>${P.eleves.map(e => `<tr><td>${esc(e.nom)}</td><td>${esc(e.etab)}</td><td>${esc(e.classe)}</td><td>${n2(e.av)}</td><td>${n2(e.ap)}</td><td>${n2(e.ensAp)}</td><td>${n2(e.fin)}</td><td>${e.incident == null ? "—" : e.incident ? "Oui" : "Non"}</td><td class="${e.crit >= 3 ? "yes" : ""}">${e.crit}/4</td></tr>`).join("")}</table></div>
  <h2 class="sec">Campagne en milieu scolaire — inscriptions des élèves</h2><div class="kpis">${kpi(I.total, "Élèves inscrits")}</div>
  <div class="panneau"><table class="tb"><tr><th>Établissement</th>${I.parGroupe.some(x => x.groupe) ? "<th>Groupe</th>" : ""}<th>Inscrits</th></tr>${I.parGroupe.map(x => `<tr><td>${esc(x.etab)}</td>${I.parGroupe.some(g => g.groupe) ? `<td>${esc(x.groupe)}</td>` : ""}<td><b>${x.n}</b></td></tr>`).join("") || '<tr><td colspan="3">Aucune inscription pour le moment.</td></tr>'}</table></div>
  ${sectionsResultats(d, fr, kpi, pct, n2)}
  <h2 class="sec">ONG Lueur d'Espoir — bénéficiaires</h2><div class="kpis">${kpi(O.total, "Bénéficiaires inscrits")}</div>
  ${[["Type de handicap", O.handicap], ["Besoins identifiés", O.besoins], ["Sexe", O.sexe], ["Commune / quartier", O.commune]].map(([t, r]) => `<div class="panneau"><b>${t}</b><table class="tb">${bars(r) || "<tr><td>—</td></tr>"}</table></div>`).join("")}`;
  $("#rf").onclick = () => load(code, $("#rf"));
  const ex = $("#export-csv"); if (ex) ex.onclick = () => exporterCsv(d.personnes || []);
  brancherPersonnes();
  window.UI && UI.revele($("#dash"));
}

/* Examens finaux, auto-évaluations des modules et liste de toutes les personnes (élèves et participants), avec export pour Excel */
function sectionsResultats(d, fr, kpi, pct, n2) {
  const X = d.examens || { copies: 0, liste: [], parEtab: [] }, Q = d.quiz || { tentatives: 0, personnes: 0, parModule: [] }, L = d.personnes || [];
  const oui = b => b === true ? '<span class="yes">Réussi</span>' : b === false ? "Non" : "—";
  return `<h2 class="sec">Examens finaux notés (un par axe)</h2><div class="kpis">${kpi(X.copies, "Copies reçues")}${kpi(pct(X.moyennePct), "Note moyenne")}${kpi(X.reussis ?? 0, "Réussites", "seuil : " + (X.seuilPct ?? 70) + " %")}${kpi(pct(X.pctReussite), "Taux de réussite")}</div>
  <div class="panneau"><table class="tb"><tr><th>Établissement</th><th>Copies</th><th>Moyenne</th><th>Réussites</th><th>Certificats (max ${X.nbCertificats ?? 200})</th></tr>${(X.parEtab || []).map(e => `<tr><td>${esc(e.etab)}</td><td>${e.n}</td><td>${pct(e.moyennePct)}</td><td>${e.reussis}</td><td><b>${e.retenus}</b></td></tr>`).join("") || '<tr><td colspan="5">Aucune copie pour le moment.</td></tr>'}</table></div>
  <div class="panneau"><table class="tb"><tr><th>Élève</th><th>Établissement</th><th>Classe</th><th>Moyenne</th><th>Examen Axe 1</th><th>Examen Axe 2</th><th>Tentatives</th><th></th></tr>${(X.liste || []).map(x => `<tr><td><b>${esc(x.nom)} ${esc(x.prenom)}</b></td><td>${esc(x.etab)}</td><td>${esc(x.classe)}</td><td>${fr(x.pct)} %</td><td>${x.a1 ? fr(x.pct1) + " %" : "—"}</td><td>${x.a2 ? fr(x.pct2) + " %" : "—"}</td><td>${x.tentatives}</td><td>${x.complet ? oui(x.reussi) : "Incomplet"}</td></tr>`).join("") || '<tr><td colspan="8">Aucune copie.</td></tr>'}</table></div>
  <h2 class="sec">Auto-évaluations des modules</h2><div class="kpis">${kpi(Q.tentatives, "Essais envoyés")}${kpi(Q.personnes, "Personnes concernées")}${kpi((d.autres || {}).reflexions ?? 0, "Réflexions écrites", "sensibilisation")}</div>
  <div class="panneau"><table class="tb"><tr><th>Module</th><th>Essais</th><th>Score moyen</th></tr>${(Q.parModule || []).map(m => `<tr><td>${esc(m.titre)}</td><td>${m.n}</td><td>${pct(m.moyennePct)}</td></tr>`).join("") || '<tr><td colspan="3">Aucun essai pour le moment.</td></tr>'}</table></div>
  <h2 class="sec">Toutes les personnes (${L.length})</h2><p class="help" style="margin:0 0 10px">Cherche un nom, filtre par profil ou par état, et clique sur une ligne pour voir le détail de la personne (modules de quiz, contact). « Télécharger » donne un fichier Excel avec tout le monde.</p>
  <div class="barre-outils"><input id="rech" type="search" placeholder="Rechercher un nom, une classe, un lycée…" aria-label="Rechercher une personne">
    <select id="filtre-profil" aria-label="Filtrer par profil"><option value="">Tous les profils</option><option>Élève</option><option>Participant</option></select>
    <select id="filtre-etat" aria-label="Filtrer par état"><option value="">Tous les états</option><option value="examen">A passé l'examen</option><option value="sans-examen">N'a pas passé l'examen</option><option value="quiz">A fait des quiz</option><option value="sans-quiz">Aucun quiz</option></select>
    <button class="btn" id="export-csv" type="button">Télécharger pour Excel</button></div>
  <p class="help" id="compte-p" aria-live="polite"></p>
  <div class="panneau"><table class="tb" id="tb-pers"><thead><tr><th>Profil</th><th>Nom</th><th>Établissement ou formation</th><th>Classe</th><th>Auto-évaluations</th><th>Examens</th></tr></thead><tbody>${L.map((p, n) => `<tr class="pers" tabindex="0" aria-expanded="false" data-n="${n}" data-profil="${esc(p.type)}" data-exam="${p.examPct == null ? 0 : 1}" data-quiz="${p.quizEssais ? 1 : 0}" data-q="${esc([p.type, p.nom, p.prenom, p.etab, p.ville, p.classe, p.formation, p.numero].join(" ").toLowerCase())}"><td>${esc(p.type)}</td><td><b>${esc((p.nom + " " + p.prenom).trim())}</b></td><td>${esc(p.etab || p.formation)}</td><td>${esc(p.classe)}</td><td>${p.quizEssais ? p.quizEssais + " essais · " + p.quizMoy + " %" : "—"}</td><td>${p.examPct == null ? "—" : fr(p.examPct) + " % " + (p.examReussi ? "✓" : "")}</td></tr>
      <tr class="detail" hidden data-d="${n}"><td colspan="6">${detailPersonne(p, fr)}</td></tr>`).join("") || '<tr><td colspan="6">Personne pour le moment.</td></tr>'}</tbody></table></div>`;
}
/* fiche d'une personne : contact, résultat à l'examen, meilleur score de chaque module de quiz */
function detailPersonne(p, fr) {
  const mod = (p.modules || []).map(m => `<li><span>${esc(m.titre)}</span><b>${m.best} %</b><small>${m.n} essai${m.n > 1 ? "s" : ""}</small></li>`).join("");
  return `<div class="fiche"><div><h4>Informations</h4><ul class="infos"><li><span>Profil</span><b>${esc(p.type)}</b></li>${p.etab ? `<li><span>Établissement</span><b>${esc(p.etab)}</b></li>` : ""}${p.classe ? `<li><span>Classe</span><b>${esc(p.classe)}</b></li>` : ""}${p.formation ? `<li><span>Formation</span><b>${esc(p.formation)}</b></li>` : ""}${p.tel ? `<li><span>Téléphone</span><b>${esc(p.tel)}</b></li>` : ""}
    <li><span>Examen final</span><b>${p.examPct == null ? "pas encore passé" : fr(p.examPct) + " % · " + (p.examReussi ? "réussi" : "non réussi")}</b></li></ul></div>
    <div><h4>Auto-évaluations des modules</h4>${mod ? `<ul class="scores">${mod}</ul>` : "<p class=\"help\">Aucune auto-évaluation faite pour le moment.</p>"}</div></div>`;
}
/* recherche, filtres et ouverture de la fiche d'une personne */
function brancherPersonnes() {
  const tb = $("#tb-pers"); if (!tb) return;
  const lignes = [...tb.querySelectorAll("tr.pers")], r = $("#rech"), fp = $("#filtre-profil"), fe = $("#filtre-etat"), c = $("#compte-p");
  const appliquer = () => {
    const q = r.value.trim().toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, ""); let n = 0;
    lignes.forEach(l => {
      const e = fe.value, ok = (!q || l.dataset.q.normalize("NFD").replace(/[̀-ͯ]/g, "").includes(q)) && (!fp.value || l.dataset.profil === fp.value)
        && (!e || (e === "examen" ? l.dataset.exam === "1" : e === "sans-examen" ? l.dataset.exam === "0" : e === "quiz" ? l.dataset.quiz === "1" : l.dataset.quiz === "0"));
      l.hidden = !ok; const d = tb.querySelector(`tr.detail[data-d="${l.dataset.n}"]`); if (!ok) { d.hidden = true; l.setAttribute("aria-expanded", "false"); } if (ok) n++;
    });
    c.textContent = n + " personne" + (n > 1 ? "s" : "") + " affichée" + (n > 1 ? "s" : "") + " sur " + lignes.length + ".";
  };
  const basculer = l => { const d = tb.querySelector(`tr.detail[data-d="${l.dataset.n}"]`), ouvert = d.hidden; d.hidden = !ouvert; l.setAttribute("aria-expanded", ouvert); };
  lignes.forEach(l => { l.onclick = () => basculer(l); l.onkeydown = e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); basculer(l); } }; });
  [r, fp, fe].forEach(x => x.addEventListener("input", appliquer)); appliquer();
}
function exporterCsv(L) {
  const cell = v => { v = String(v ?? ""); if (/^[=+\-@]/.test(v)) v = "'" + v; return '"' + v.replace(/"/g, '""') + '"'; };   // aucune cellule ne s'exécute comme une formule dans Excel
  const lignes = [["Profil", "Nom", "Prénoms", "Établissement", "Classe", "Formation", "Téléphone", "Auto-évaluations : essais", "Auto-évaluations : moyenne %", "Examens %", "Examens réussis"], ...L.map(p => [p.type, p.nom, p.prenom, p.etab, p.classe, p.formation, p.tel || "", p.quizEssais, p.quizMoy ?? "", p.examPct ?? "", p.examReussi == null ? "" : p.examReussi ? "oui" : "non"])];
  const blob = new Blob(["﻿" + lignes.map(l => l.map(cell).join(";")).join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = Object.assign(document.createElement("a"), { href: URL.createObjectURL(blob), download: "noblesse-du-coeur-resultats.csv" });
  document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

/* =====================================================================================================
   Parcours de la personne : accueil public → inscription (profil) → mon espace → quiz et examen
   ===================================================================================================== */
const profilDepuis = (type, d, res) => type === "eleve"
  ? { type, etab: d.etablissement, nom: d.nom, prenom: d.prenom, classe: d.classe, numero: (res && res.numero) || "" }
  : { type, nom: d.nom, prenom: d.prenom, ville: d.ville, tel: d.tel || "", formation: d.formation || "", structure: d.structure || "", numero: (res && res.numero) || "" };
const prenomDe = p => String((p && (p.prenom || p.nom)) || "").trim().split(/\s+/)[0];
const ICONE = {   // illustrations dessinées pour le site (aplats orange / vert / or), classe « ill » : pas de trait hérité
  eleve: '<svg class="ill" viewBox="0 0 48 48" aria-hidden="true"><path fill="#1f6b45" d="M11 22.5V31c0 3.200 5.800 6 13 6s13-2.800 13-6v-8.500L24 29z"/><path fill="#14472f" d="M24 7 3.500 16.500 24 26l20.500-9.500z"/><path fill="#fff" fill-opacity=".28" d="M24 9.500 9 16.500l15 4.200z"/><rect x="40.800" y="17.500" width="2.600" height="13" rx="1.300" fill="#d9a21b"/><circle cx="42.100" cy="32.600" r="2.800" fill="#f77f00"/></svg>',
  participant: '<svg class="ill" viewBox="0 0 48 48" aria-hidden="true"><circle cx="10.500" cy="19" r="5" fill="#009e60"/><path fill="#009e60" d="M.500 40c0-6 4-10 10-10 2 0 3.800.5 5 1.300-3 2-5 5.500-5.500 8.700z"/><circle cx="37.500" cy="19" r="5" fill="#d9a21b"/><path fill="#d9a21b" d="M47.500 40c0-6-4-10-10-10-2 0-3.800.5-5 1.300 3 2 5 5.500 5.500 8.700z"/><path fill="#f77f00" stroke="#fff" stroke-width="1.600" stroke-linejoin="round" d="M11.500 41c0-7.500 5-12.500 12.500-12.500S36.500 33.500 36.500 41z"/><circle cx="24" cy="15" r="6.500" fill="#f77f00" stroke="#fff" stroke-width="1.600"/></svg>'
};
const CARTES_PROFIL = `<div class="profils">
  <a class="carte-profil" href="commencer.html?p=eleve" style="--k:0"><span class="pic">${ICONE.eleve}</span><h3>Je suis <em>élève</em></h3>
    <p>Tu es dans un lycée partenaire. Tu choisis ton école dans la liste, puis tu suis le parcours : cours, auto-évaluations corrigées et un examen final par axe.</p><span class="aller">M'inscrire comme élève</span></a>
  <a class="carte-profil" href="commencer.html?p=participant" style="--k:1"><span class="pic">${ICONE.participant}</span><h3>Je suis <em>participant(e)</em></h3>
    <p>ONG, association, enseignant(e), organisation ou particulier : tu suis le même programme La Noblesse du Cœur que les élèves, où que tu sois en Côte d'Ivoire.</p><span class="aller">M'inscrire comme participant</span></a></div>`;

/* installation sur l'écran d'accueil (Android / ordinateur : bouton natif ; iPhone : le mode d'emploi) */
let inviteInstall = null;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); inviteInstall = e; document.querySelectorAll(".installer").forEach(b => { b.hidden = false; }); });
addEventListener("appinstalled", () => document.querySelectorAll(".installer").forEach(b => { b.hidden = true; }));
const INSTALLER = `<button type="button" class="btn sec installer" hidden>Installer l'application</button>`;
function brancherInstaller() { document.querySelectorAll(".installer").forEach(b => { b.hidden = !inviteInstall; b.onclick = async () => { if (!inviteInstall) return; inviteInstall.prompt(); await inviteInstall.userChoice.catch(() => {}); inviteInstall = null; b.hidden = true; }; }); }

/* ---------------- orienter avant de choisir : les trois étapes, puis élève ou participant ---------------- */
const TROIS_ETAPES = () => `<ol class="pas">
        <li style="--k:0">${etapeMed(12, 1)}<h3>Je m'inscris</h3><p>Élève : mon lycée, ma classe et mon nom. Participant : mon nom et ma ville. Une minute suffit.</p></li>
        <li style="--k:1">${etapeMed(7, 2)}<h3>J'étudie, module par module</h3><p>Pour chaque module : le cours, puis son auto-évaluation avec la correction expliquée.</p></li>
        <li style="--k:2">${etapeMed(11, 3)}<h3>Je passe les examens finaux</h3><p>Un examen à la fin de chaque axe, corrigé automatiquement. Je peux les repasser, et je reçois mon certificat après les deux.</p></li></ol>`;
const AIDE_CHOIX = `<div class="aide-choix">
  <div><h3>Choisis <em>élève</em> si…</h3><ul><li>tu es élève au Lycée Mamie Faitai de Bingerville ou au Lycée de Garçons Gnaléga Mémé Jérémie de Bingerville.</li><li>Prépare ton établissement, ta classe, ton nom et tes prénoms.</li></ul></div>
  <div><h3>Choisis <em>participant(e)</em> si…</h3><ul><li>tu viens d'une ONG, d'une association ou d'une organisation, tu es enseignant(e) ou particulier, ou tu étudies dans un autre établissement.</li><li>Prépare ton nom, tes prénoms et ta ville.</li></ul></div>
  <p class="aide-note">Les deux profils suivent le même programme La Noblesse du Cœur. Après ton inscription, la Dame de la Paix t'accueille en vidéo.</p></div>`;

/* ---------------- accueil public ---------------- */
/* Médaillon d'une étape de l'accueil : l'insigne (drapeau, pousse, certificat) avec son numéro ; repli sur le numéro seul si les insignes ne sont pas chargés. */
const etapeMed = (k, n) => (window.UI && UI.insignes && UI.insignes[k]) ? `<span class="pas-med" aria-hidden="true">${UI.insignes[k]}<b>${n}</b></span>` : `<i>${n}</i>`;
function renderAccueil() {
  document.title = "La Noblesse du Cœur — Programme éducatif de sensibilisation citoyenne";
  const p = profil(), nom = prenomDe(p);
  app().innerHTML = header() + BANDEAU("basilique", `
    <h1>La Noblesse du Cœur</h1>
    <p class="sous-titre" style="--k:1">L'art de la politesse</p>
    <p class="lead" style="--k:2">${p ? `Content de te revoir, ${esc(nom)}. Retrouve ton parcours, tes auto-évaluations, tes examens et tes résultats.` : "<strong>Programme éducatif de sensibilisation citoyenne</strong> : cours, auto-évaluations corrigées et examens finaux, en ligne. Inscris-toi, suis l'Axe 1 et l'Axe 2 module par module, puis passe tes examens. Tout se fait sur téléphone, à ton rythme."}</p>
    <div class="cta" style="--k:2">${p ? '<a class="btn or" href="espace.html">Entrer dans mon espace</a>' : '<a class="btn or" href="#parcours">Commencer</a>'}<a class="btn clair" href="#parcours">Comment ça marche</a></div>`) + `
  <main id="contenu" tabindex="-1">${DEMO() ? `<div class="wrap">${DEMO()}</div>` : ""}
    ${p ? "" : `<section class="bande sable" id="parcours"><div class="wrap"><div class="etape-tete"><div><h2>Ton parcours en <em>trois étapes</em></h2><p>Lis ceci d'abord : tu choisiras ton profil juste après.</p></div></div>
      ${TROIS_ETAPES()}</div></section>`}
    <section class="bande" id="commencer"><div class="wrap"><div class="etape-tete"><div><h2>${p ? "Ton <em>espace</em>" : "Élève ou <em>participant</em> ?"}</h2><p>${p ? "Tu es déjà inscrit(e) sur cet appareil." : "Regarde ce qui te correspond, puis choisis ton profil."}</p></div></div>
      ${p ? `<div class="actions"><a class="btn" href="espace.html">Entrer dans mon espace</a><a class="btn sec" href="commencer.html">Ce n'est pas moi</a>${INSTALLER}</div>` : AIDE_CHOIX + CARTES_PROFIL + `<div class="actions" style="justify-content:center">${INSTALLER}</div>`}</div></section>
    ${p ? `<section class="bande sable" id="parcours"><div class="wrap"><div class="etape-tete"><div><h2>Ton parcours en <em>trois étapes</em></h2></div></div>
      ${TROIS_ETAPES()}</div></section>` : ""}
    <section class="bande" id="asynchrone"><div class="wrap"><div class="etape-tete"><div><h2>Une formation <em>asynchrone</em></h2><p>Tu avances à ton rythme, où que tu sois.</p></div></div>
      <div class="pas">
        <div class="pas-i" style="--k:0"><h3>Pas d'horaire imposé</h3><p>Les supports sont disponibles dès l'inscription. Tu les lis et tu t'exerces quand tu veux, sur téléphone.</p></div>
        <div class="pas-i" style="--k:1"><h3>Corrigés immédiats</h3><p>Chaque auto-évaluation explique la bonne réponse, même quand tu te trompes. Tu peux recommencer autant que tu veux.</p></div>
        <div class="pas-i" style="--k:2"><h3>Un examen à la fin de chaque axe</h3><p>L'examen d'un axe s'ouvre quand tu as validé tous ses modules (75 % à chacun). Il est corrigé automatiquement, et tu peux le repasser. Le certificat arrive après les deux examens.</p></div></div></div></section>
    <section class="bande sombre" id="plateformes"><div class="wrap"><div class="etape-tete"><div><h2>Les autres <em>formations</em></h2><p>BMT Green Academy propose bien d'autres formations sur sa plateforme éducative.</p></div></div>
      ${BOUTON_FORMATIONS()}<div class="actions" style="justify-content:center">${lienPlateforme(LIENS.ong, "Découvrir l'ONG Lueur d'Espoir")}</div></div></section>
  </main>` + PARTENAIRES + FOOT;
  brancherInstaller();
  UIok();
}

/* ---------------- commencer : choix du profil puis inscription ---------------- */
function renderCommencer() {
  const q = new URLSearchParams(location.search).get("p"), cle = { eleve: "eleve_inscr", participant: "inscription" }[q];
  if (cle) { renderForm(cle); return; }
  document.title = "Commencer — La Noblesse du Cœur";
  const p = profil();
  app().innerHTML = header() + BANDEAU("plateau", `<span class="eyebrow" style="--k:0">Étape 1 sur 2</span><h1>Qui <em>es-tu</em> ?</h1><p class="lead" style="--k:1">Choisis ton profil. Le site te montrera ensuite uniquement les cours, les auto-évaluations et les examens qui te concernent.</p>`, true) + `
  <main class="wrap" id="contenu" tabindex="-1">
    ${p ? `<div class="ok" style="margin-top:28px"><b>Tu es inscrit(e) sur cet appareil : ${esc(prenomDe(p))}.</b> <a href="espace.html">Aller à mon espace</a>. Pour inscrire quelqu'un d'autre, choisis un profil ci-dessous.</div>` : ""}
    <h2 style="margin-top:32px">Ton parcours en <em>trois étapes</em></h2>${TROIS_ETAPES()}<h2 style="margin-top:32px">Élève ou <em>participant</em> ?</h2>${AIDE_CHOIX}<div style="margin:0 0 8px">${CARTES_PROFIL}</div></main>` + FOOT;
  UIok();
}

/* ---------------- message de bienvenue après l'inscription ---------------- */
function bienvenue(form, type, data, res) {
  const nom = prenomDe(profilDepuis(type, data)), n = 22;
  const feu = UI_REDUIT() ? "" : Array.from({ length: n }, (_, k) => { const a = (k / n) * 2 * Math.PI + Math.random() * .3, r = 90 + Math.random() * 110; return `<i class="etincelle" style="--k:${k};--dx:${Math.round(Math.cos(a) * r)}px;--dy:${Math.round(Math.sin(a) * r)}px"></i>`; }).join("");
  form.innerHTML = `<div class="bloc no-rv bienvenue"><div class="feu" aria-hidden="true">${feu}</div>
    <svg class="coche" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="25"/><path d="M14 27l8 8 16-17"/></svg>
    <p class="eyebrow">${res.demo ? "Mode démonstration : non enregistré" : "Inscription enregistrée"}</p>
    <h2 tabindex="-1" id="merci">Bienvenue, <em>${esc(nom)}</em> !</h2>
    <p class="lead-b">${type === "eleve" ? "Ton espace est prêt : l'Axe 1, l'Axe 2 et leurs examens finaux, à La Noblesse du Cœur." : "Ton espace est prêt : retrouve ici les évaluations de ta formation."}</p>
    <figure class="video-accueil"><video id="v-bienvenue" controls playsinline preload="auto" poster="video/bienvenue.jpg" aria-label="Mot de bienvenue de la Dame de la Paix"><source src="video/bienvenue.mp4" type="video/mp4"></video>
      <figcaption>Le mot de bienvenue de la Dame de la Paix</figcaption></figure>
    ${res.numero ? `<p class="idu-carte">Ton matricule<b>${esc(res.numero)}</b><small>C'est le numéro de ton certificat et ton identifiant pour accéder aux autres formations de BMT Green Academy. Garde-le précieusement.</small></p>` : ""}
    <div class="actions" style="justify-content:center"><a class="btn or" href="espace.html">Entrer dans mon espace</a></div></div>`;
  jauge(1); const pc = $("#pc"); if (pc) pc.textContent = "100 %";
  scrollTo({ top: 0, behavior: UI_REDUIT() ? "auto" : "smooth" });
  const m = $("#merci"); if (m) m.focus({ preventScroll: true });
  // La personne vient de toucher le site : le son est en général autorisé. Sinon la vidéo démarre muette, le son se remet depuis le lecteur.
  const v = $("#v-bienvenue"); if (v) v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
}

/* ---------------- aides communes aux quiz et à « Mon espace » ---------------- */
const NB_QUESTIONS_EXAMEN = 7;                // chaque axe a son examen final : 7 questions de l'axe, tirées au hasard à chaque tentative
const SEUIL_EXAMEN = 70;                     // % pour réussir un examen final (le certificat demande les DEUX examens)
const SEUIL_ECO = 75, NB_QUESTIONS_ECO = 12;    // examen de la formation écocitoyenne (« axe » 3) : ouvre la Distinction d'excellence et le badge Éco-citoyen junior
const SEUIL_DROGUE = 75, NB_QUESTIONS_DROGUE = 12;   // examen « Non à la drogue » (« axe » 4) : donne le badge de la sensibilisation
const MODULE_DROGUE = "a1m5";                   // le module de sensibilisation qui ouvre cet examen
/* Les deux badges des sensibilisations : on les gagne en réussissant l'examen final correspondant. */
const BADGES = {
  3: { nom: "Éco-citoyen junior", img: "img/badge-eco-citoyen", devise: "Réduire, réutiliser, recycler." },
  4: { nom: "Non à la drogue", img: "img/badge-non-drogue", devise: "S'informer, se protéger, agir." },
};
const carteBadge = n => { const b = BADGES[n]; return `<figure class="badge-prix"><img src="${b.img}.webp" width="720" height="720" alt="Badge ${b.nom}" loading="lazy">
  <figcaption><b>${b.nom}</b><a class="btn sec petit" href="${b.img}.webp" download="badge-${n === 3 ? "eco-citoyen" : "non-a-la-drogue"}.webp">Télécharger mon badge</a></figcaption></figure>`; };
const CLE_EXAMEN_FAIT = "ndc_examen_fait";   // { axe1: { cle, n, pct, reussi }, axe2: { … } } : ce que cet appareil sait de chaque examen
const cleLocale = p => [p.etab, p.nom, p.prenom, p.classe || p.ville].map(x => String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim()).join("|");
/* Tout ce qui décrit la PROGRESSION de la personne sur cet appareil : effacé quand quelqu'un d'autre s'inscrit ou clique « Ce n'est pas moi » (téléphone partagé). */
const CLES_PROGRESSION = ["ndc_etapes", "ndc_examen_fait", "ndc_parcours", "ndc_quiz", "ndc_quiz_dernier", "ndc_reflexion"];
const effacerProgression = () => { try { CLES_PROGRESSION.forEach(k => localStorage.removeItem(k)); } catch (e) {} };
const virgule = n => String(n).replace(".", ",");
const examenFait = axe => { const e = store.get(CLE_EXAMEN_FAIT, {}) || {}, p = profil(), x = e["axe" + axe]; return x && x.n > 0 && p && x.cle === cleLocale(p) ? x : null; };
const examenReussi = axe => !!(examenFait(axe) && examenFait(axe).reussi);
const examensReussis = () => examenReussi(1) && examenReussi(2);
/* L'Axe 2 reste verrouillé tant que l'examen final de l'Axe 1 n'est pas réussi (les participants, qui ne passent pas d'examen, ne sont pas concernés).
   Règle côté site : elle guide l'élève sur son appareil. */
const axeVerrouille = id => id === "axe2" && !!profil() && !examenReussi(1);
/* Ce qui identifie la personne auprès du serveur (examens, certificat) : un élève = établissement + nom + prénoms + classe ; un participant = nom + prénoms + ville. */
const identiteExamen = p => p.type === "eleve" ? { profil: "eleve", etablissement: p.etab, nom: p.nom, prenom: p.prenom, classe: p.classe } : { profil: "participant", nom: p.nom, prenom: p.prenom, ville: p.ville };
/* Un participant inscrit avant le changement (nom et téléphone seulement) doit donner ses prénoms et sa ville pour passer les examens et recevoir son certificat :
   on l'inscrit à nouveau avec ces informations, et le serveur lui donne son matricule. */
const profilIncomplet = p => !!p && p.type === "participant" && !(p.prenom && p.ville);
function completerProfil(p, suite) {
  document.title = "Complète ton profil — La Noblesse du Cœur";
  app().innerHTML = header() + `<section class="qtete"><div class="wrap qtete-in"><div class="qtete-txt"><span class="eyebrow">Une dernière chose</span><h1>Complète ton <em>profil</em></h1><p>Pour passer les examens et recevoir ton certificat, vérifie ton nom, indique tes prénoms et où tu habites.</p></div></div></section>
    <main class="wrap" id="contenu" tabindex="-1"><form id="completer" class="bloc no-rv entre" novalidate>
      <div class="fld"><label for="cp-nom">Nom</label><input id="cp-nom" type="text" required autocomplete="family-name" value="${esc(p.nom || "")}"></div>
      <div class="fld"><label for="cp-prenom">Prénoms</label><input id="cp-prenom" type="text" required autocomplete="given-name"></div>
      <div class="fld"><label for="cp-ville">Où habites-tu ? (ville ou commune)</label><input id="cp-ville" type="text" required autocomplete="address-level2"></div>
      <div id="cp-msg" aria-live="polite"></div><div class="actions"><button class="btn or" type="submit">Enregistrer et continuer</button><a class="btn sec" href="espace.html">Plus tard</a></div></form></main>` + FOOT;
  UIok();
  $("#completer").onsubmit = async ev => {
    ev.preventDefault();
    const nom = $("#cp-nom").value.trim(), prenom = $("#cp-prenom").value.trim(), ville = $("#cp-ville").value.trim(), b = $("#completer .btn"), msg = $("#cp-msg");
    if (!nom || !prenom || !ville) { msg.innerHTML = '<div class="warn" role="alert">Écris ton nom, tes prénoms et ta ville.</div>'; return; }
    window.UI && UI.charge(b, true, "Enregistrement…");
    const res = notConfigured() ? { ok: true } : await appelApi({ form: "inscription", profil: "participant", nom, prenom, ville, tel: p.tel || "", structure: p.structure || "", formation: p.formation || FORMATION_NDC });
    if (!res.ok) { window.UI && UI.charge(b, false, "Enregistrer et continuer"); msg.innerHTML = `<div class="warn" role="alert">${esc(res.error || "Enregistrement impossible. Réessaie dans un instant.")}</div>`; return; }
    store.set("ndc_profil", { ...p, nom, prenom, ville, numero: res.numero || p.numero });
    suite();
  };
}
function ecranAxe2Verrouille() {
  document.title = "Axe 2 verrouillé — La Noblesse du Cœur";
  const prete = axeProgres("axe1").pret;
  app().innerHTML = header() + `<section class="qtete"><div class="wrap qtete-in"><div class="qtete-txt"><span class="eyebrow">Axe 2 · L'art de l'impact</span><h1>Axe 2 <em>verrouillé</em></h1></div></div></section>
    <main class="wrap" id="contenu" tabindex="-1"><div class="bloc no-rv entre"><p class="lead-b">L'Axe 2 s'ouvre quand tu as réussi l'examen final de l'Axe 1 (${SEUIL_EXAMEN} % minimum). ${prete ? "Tous les modules de l'Axe 1 sont validés : l'examen t'attend." : "Termine d'abord les modules de l'Axe 1."}</p>
    <div class="actions"><a class="btn or" href="${prete ? "examen.html?axe=1" : "parcours.html?a=axe1"}">${prete ? "Passer l'examen de l'Axe 1" : "Continuer l'Axe 1"}</a><a class="btn sec" href="espace.html">Retour à mon espace</a></div></div></main>` + FOOT;
  UIok();
}
const SEUIL_QUIZ = 75;                       // % pour VALIDER un module et passer au suivant (4 bonnes réponses sur 5)
const SEUIL_EXCELLENCE = 90;                 // % à partir duquel la note est « excellente » (5 sur 5)
const NB_QUESTIONS_QUIZ = 5;                 // questions posées à chaque essai, tirées dans la réserve du module (8 à 12 questions)
/* Tirage d'un essai : n questions de la réserve (on renvoie leurs numéros), toujours dans un ordre mélangé.
   À partir du 2e essai, on prend d'abord les questions que l'élève n'a PAS vues au dernier essai, puis celles qu'il avait ratées, puis les autres :
   l'essai suivant n'est jamais une copie du précédent, et il reste un vrai test. */
function tirerQuestions(total, n, derniers, ratees, hasard) {
  hasard = hasard || Math.random; derniers = derniers || []; ratees = ratees || [];
  const brasser = t => { t = t.slice(); for (let i = t.length - 1; i > 0; i--) { const j = Math.floor(hasard() * (i + 1)); [t[i], t[j]] = [t[j], t[i]]; } return t; };
  const tous = Array.from({ length: total }, (_, i) => i);
  const neuves = brasser(tous.filter(i => !derniers.includes(i)));
  const ratees2 = brasser(tous.filter(i => derniers.includes(i) && ratees.includes(i)));
  const reussies = brasser(tous.filter(i => derniers.includes(i) && !ratees.includes(i)));
  return brasser(neuves.concat(ratees2, reussies).slice(0, Math.min(n, total)));
}

const LETTRES = "ABCD";
const melanger = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const sansMouvement = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const tousModules = () => typeof QUIZ === "undefined" ? [] : QUIZ.flatMap(a => a.modules.map(m => ({ ...m, axe: a.titre, axeId: a.id })));
const etatModule = (best, m) => best[m.id] == null ? "afaire" : best[m.id] >= SEUIL_QUIZ ? "maitrise" : "encours";
const moduleValide = (best, m) => best[m.id] >= SEUIL_QUIZ;
const LIBELLE_ETAT = { afaire: "À faire", encours: "À retravailler", maitrise: "Validé" };
const minutes = m => Math.max(2, Math.round(m.questions.length * 0.4));
/* L'examen final d'UN axe s'ouvre quand TOUS les modules de cet axe sont validés (75 % à leur auto-évaluation). Règle côté site : elle guide l'élève (le serveur ne la contrôle pas). */
const axeProgres = id => { const best = store.get("ndc_quiz", {}) || {}, mods = tousModules().filter(m => m.axeId === id), restants = mods.filter(m => !moduleValide(best, m)); return { mods, restants, pret: mods.length > 0 && restants.length === 0 }; };
/* La formation écocitoyenne (quiz-eco.js) est à part : elle ne compte ni dans les axes ni pour le certificat d'Ambassadeur. */
const modulesEco = () => typeof QUIZ_ECO === "undefined" ? [] : QUIZ_ECO.modules.map(m => ({ ...m, axe: QUIZ_ECO.titre, axeId: "eco" }));
const ecoProgres = () => { const best = store.get("ndc_quiz", {}) || {}, mods = modulesEco(), restants = mods.filter(m => !moduleValide(best, m)); return { mods, restants, pret: mods.length > 0 && restants.length === 0 }; };
/* L'examen « Non à la drogue » s'ouvre quand le module de sensibilisation est validé. */
const drogueProgres = () => { const best = store.get("ndc_quiz", {}) || {}, mods = tousModules().filter(m => m.id === MODULE_DROGUE), restants = mods.filter(m => !moduleValide(best, m)); return { mods, restants, pret: mods.length > 0 && restants.length === 0 }; };
/* adresse de la page d'un module (axes : ?m=a1m2 ; écocitoyenneté : ?e=2) */
const lienModule = m => m.axeId === "eco" ? "parcours.html?e=" + m.id.slice(3) : "parcours.html?m=" + m.id;
/* bilan de la progression de la personne (meilleur score de chaque module, gardé sur son appareil) */
function bilanQuiz() {
  const best = store.get("ndc_quiz", {}), mods = tousModules();
  const essayes = mods.filter(m => best[m.id] != null), maitrises = mods.filter(m => etatModule(best, m) === "maitrise");
  const suivant = mods.find(m => !moduleValide(best, m)) || null;
  return { best, mods, essayes, maitrises, suivant, total: mods.length,
           moyenne: essayes.length ? Math.round(essayes.reduce((s, m) => s + best[m.id], 0) / essayes.length) : null,
           pct: mods.length ? maitrises.length / mods.length : 0 };
}
/* anneau de progression : l'anneau se remplit quand allumerAnneaux() ajoute la classe « go » */
const anneau = (p, texte, cls = "") => `<div class="anneau ${cls}" style="--p:${Math.max(0, Math.min(1, p))}"><svg viewBox="0 0 132 132" aria-hidden="true"><circle class="piste" cx="66" cy="66" r="52"/><circle class="val" cx="66" cy="66" r="52"/></svg><b>${texte}</b></div>`;
const allumerAnneaux = () => requestAnimationFrame(() => requestAnimationFrame(() => document.querySelectorAll(".anneau").forEach(a => a.classList.add("go"))));
const puce = (v, l) => `<div class="puce-stat"><b>${v}</b><span>${l}</span></div>`;

/* ---------- parcours automatisé de l'élève : étapes faites (gardées sur l'appareil) ---------- */
const etapes = () => store.get("ndc_etapes", {});
const etapeFaite = k => { const e = etapes(); e[k] = Date.now(); store.set("ndc_etapes", e); };
function finEvaluation(form, res) {
  const apres = new URLSearchParams(location.search).get("phase") === "apres";
  form.innerHTML = `<div class="bloc no-rv bienvenue"><svg class="coche" viewBox="0 0 52 52" aria-hidden="true"><circle cx="26" cy="26" r="25"/><path d="M14 27l8 8 16-17"/></svg>
    <h2 tabindex="-1" id="merci">${apres ? "Parcours <em>terminé</em>" : "Évaluation <em>enregistrée</em>"}</h2>
    <p class="lead-b">${apres ? "Merci. Tes réponses sont transmises à l'équipe du programme. Ton certificat sera préparé après la validation officielle des résultats." : "Merci. Tu peux maintenant lire les cours, puis t'entraîner avec les quiz."}</p>
    <div class="actions" style="justify-content:center"><a class="btn or" href="espace.html">Retour à mon espace</a></div></div>`;
  jauge(1); const pc = $("#pc"); if (pc) pc.textContent = "100 %";
  scrollTo({ top: 0, behavior: UI_REDUIT() ? "auto" : "smooth" });
  const m = $("#merci"); if (m) m.focus({ preventScroll: true });
}

/* ---------- images des modules (affiches) et fiches récapitulatives ---------- */
const IMG_MODULE = {
  a1m1: { c: "mod-a1m1" }, a1m2: { c: "mod-a1m2" }, a1m3: { c: "mod-a1m3" }, a1m4: { c: "mod-a1m4" },
  a1m5: { c: "mod-a1m5", doc: "axe1-preserver-sa-vie", taille: "4 Mo" },   // sensibilisation : son propre document
  a2m1: { c: "mod-a2m1", f: ["fiche-a2m1"] }, a2m2: { c: "mod-a2m2", f: ["fiche-a2m2"] }, a2m3: { c: "mod-a2m3", f: ["fiche-a2m3"] }, a2m4: { c: "mod-a2m4", f: ["fiche-a2m4"] },
  a2m5: { c: "mod-a2m5" }, a2m6: { c: "mod-a2m6", f: [1, 2, 3, 4, 5, 6].map(n => "fiche-a2m6-" + n) },
};

/* ---------- bibliothèque : cours, guides, fiches pratiques, carnets (PDF) ---------- */
const BIBLIO = [
  { id: "axe1", axe: "Axe 1 · L'art de la paix", intro: "Savoir-vivre, politesse, civisme et vivre ensemble : les 4 modules de l'Axe 1.", docs: [
    ["axe1-art-de-la-paix", "Le cours : L'art de la paix", "Les 4 modules de l'Axe 1.", "23 Mo"],
    ["axe1-guide-ambassadeur", "Guide : L'art de la dignité", "Guide de l'Ambassadeur de la Paix, de la Fraternité et de la Dignité.", "13 Mo"],
    ["axe1-preserver-sa-vie", "Module 5, partie 1 : Prévention et protection de la vie", "Document de sensibilisation, complément du cours.", "4 Mo"]] },
  { id: "axe2", axe: "Axe 2 · L'art de l'impact", intro: "Influence, éthique, réseaux sociaux et liberté d'expression : les 6 modules de l'Axe 2.", docs: [
    ["axe2-cours", "Le cours : L'art de l'impact", "Les 6 modules de l'Axe 2.", "29 Mo"],
    ["axe2-manuel-droit-numerique", "Manuel de l'élève : Droit numérique", "Droit numérique et citoyenneté digitale.", "13 Mo"],
    ["axe2-fiches-pratiques", "Fiches pratiques", "Des fiches à appliquer tout de suite.", "2 Mo"],
    ["axe2-carnets-de-suivi", "Carnets de suivi", "Pour suivre ta progression pas à pas.", "2 Mo"]] },
];
/* Vidéos des modules : [fichier, affiche, mention]. Elles s'ouvrent dans la page du module (parcours.html), avec le PDF et le test. */
const videoSite = nom => [`video/${nom}.mp4`, `video/${nom}.jpg`];
const VIDEO_MODULE = { a1m1: videoSite("module1"), a1m2: videoSite("module2"), a1m3: videoSite("module3"), eco3: videoSite("ecocitoyennete3"), eco4: videoSite("ecocitoyennete4"), eco5: videoSite("ecocitoyennete5"), a2m1: ["https://xtruck.github.io/noblesse-videos/axe2-module1.mp4", "https://xtruck.github.io/noblesse-videos/axe2-module1.jpg"], a2m2: ["https://xtruck.github.io/noblesse-videos/axe2-module2.mp4", "https://xtruck.github.io/noblesse-videos/axe2-module2.jpg"], a2m3: ["https://xtruck.github.io/noblesse-videos/axe2-module3.mp4", "https://xtruck.github.io/noblesse-videos/axe2-module3.jpg"], a2m4: ["https://xtruck.github.io/noblesse-videos/axe2-module4.mp4", "https://xtruck.github.io/noblesse-videos/axe2-module4.jpg"], a2m5: ["https://xtruck.github.io/noblesse-videos/axe2-module5.mp4", "https://xtruck.github.io/noblesse-videos/axe2-module5.jpg"], a2m6: ["https://xtruck.github.io/noblesse-videos/axe2-module6.mp4", "https://xtruck.github.io/noblesse-videos/axe2-module6.jpg"], a1m4: videoSite("module4"), a1m5: videoSite("sensibilisation"), eco1: videoSite("ecocitoyennete1"), eco2: videoSite("ecocitoyennete2") };
const ECO_MODULES = [1, 2, 3, 4, 5].map(n => ({ n, id: "eco" + n, pdf: "ecocitoyennete-module-" + n, couv: "couv-ecocitoyennete-module-" + n }));
BIBLIO.push({ id: "eco", libre: true, axe: "Écocitoyenneté · BMT Green Academy", intro: "Vivre en harmonie avec la nature : les 5 modules de la formation à l'écocitoyenneté.", docs: [
  ["ecocitoyennete-module-1", "Module 1 : L'art de l'écocitoyenneté", "Vivre en harmonie avec la nature.", "8 Mo"],
  ["ecocitoyennete-module-2", "Module 2 : L'art des gestes responsables", "Consommer, réduire et préserver.", "8 Mo"],
  ["ecocitoyennete-module-3", "Module 3 : L'art de respecter le vivant", "Biodiversité, nature et équilibre écologique.", "8 Mo"],
  ["ecocitoyennete-module-4", "Module 4 : L'art d'agir pour un environnement sain", "Propreté, déchets et créativité écologique.", "8 Mo"],
  ["ecocitoyennete-module-5", "Module 5 : L'art de l'engagement écocitoyen", "Devenir acteur du changement.", "8 Mo"]] });
const coursAxe = id => (BIBLIO.find(c => c.id === id) || BIBLIO[0]).docs[0];
const coursModule = m => { const i = IMG_MODULE[m.id] || {}; return i.doc ? [i.doc, "Module 5, partie 1 : Prévention et protection de la vie", "", i.taille] : coursAxe(m.axeId); };   // le PDF propre au module, sinon le cours de l'axe
function renderBibliotheque() {
  const p = profil();
  if (!p) { location.replace("commencer.html"); return; }
  document.title = "Bibliothèque — La Noblesse du Cœur";
  app().innerHTML = header() + `<section class="qtete"><div class="wrap qtete-in"><div class="qtete-txt"><span class="eyebrow">Bibliothèque</span><h1>Cours, guides et <em>fiches</em></h1>
    <p>Tous les documents du programme, avec leur couverture. Ouvre-les quand tu veux, à ton rythme. Les cours sont aussi proposés module par module (PDF, vidéo quand elle existe, puis auto-évaluation), dans chaque axe. Les modules d'écocitoyenneté s'ouvrent d'un seul toucher.</p></div></div></section>
  <main class="wrap" id="contenu" tabindex="-1">
    <div class="biblio-outils"><label class="sr-seul" for="biblio-q">Chercher un document</label><input id="biblio-q" type="search" placeholder="Chercher un cours, un guide, une fiche…" autocomplete="off" enterkeyhint="search"><p class="biblio-compte" id="biblio-n" aria-live="polite"></p></div>
    ${BIBLIO.map(c => `<section class="axe"><h2 class="axe-t">${esc(c.axe)}${c.libre ? "" : `<small><a class="lien-cours" href="parcours.html?a=${c.id}">Aller aux modules</a></small>`}</h2><p class="help" style="margin:-6px 0 12px">${esc(c.intro)}</p>
      <div class="liste biblio-grille">${c.docs.map(([f, t, d, taille]) => `<a class="item" ${/^ecocitoyennete-module-(\d)$/.test(f) ? `href="parcours.html?e=${f.slice(-1)}"` : `href="pdf/cours/${f}.pdf" target="_blank" rel="noopener"`}><span class="couv" aria-hidden="true"><img src="img/couv-${f}.webp" width="58" height="82" loading="lazy" alt=""></span><span class="txt"><b>${esc(t)}</b><span>${esc(d)} · ${taille}</span><i class="chip-doc">${/^ecocitoyennete-module-(\d)$/.test(f) ? "Module interactif" : "PDF"}</i></span><span class="chev" aria-hidden="true"></span></a>`).join("")}</div>${c.video ? `<figure style="margin:16px 0 4px"><video controls preload="metadata" playsinline poster="${c.video[1]}" style="width:100%;border-radius:12px;background:#000"><source src="${c.video[0]}" type="video/mp4"></video><figcaption class="help" style="margin-top:6px">${esc(c.video[2])}</figcaption></figure>` : ""}</section>`).join("")}
    <p class="help" style="margin-top:22px">Les fichiers sont volumineux : sur téléphone, télécharge-les une fois avec le wifi si tu peux.</p>
    <p class="biblio-vide" id="biblio-vide" hidden>Aucun document ne correspond. Essaie un autre mot (par exemple « manuel », « fiche » ou « module »).</p>
    <div class="actions"><a class="btn" href="espace.html">Retour à mon espace</a></div></main>` + FOOT;
  UIok();
  /* Recherche instantanée : on masque les documents (et les axes vides) qui ne contiennent pas les mots tapés, sans accent ni majuscule. */
  const champ = document.getElementById("biblio-q"), compte = document.getElementById("biblio-n"), vide = document.getElementById("biblio-vide");
  const nu = t => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const items = [...document.querySelectorAll(".biblio-grille .item")].map(a => [a, nu(a.textContent)]), total = items.length;
  const filtrer = () => {
    const mots = nu(champ.value).split(/\s+/).filter(Boolean); let n = 0;
    items.forEach(([a, t]) => { const ok = mots.every(m => t.includes(m)); a.hidden = !ok; if (ok) n++; });
    document.querySelectorAll("section.axe").forEach(z => { z.hidden = !z.querySelector(".item:not([hidden])"); });
    compte.textContent = mots.length ? n + " document" + (n > 1 ? "s" : "") + " sur " + total : total + " documents";
    vide.hidden = n > 0;
  };
  champ.addEventListener("input", filtrer); filtrer();
}

/* ---------------- mon espace : Axe 1, Axe 2, examen final : simple et regroupé ---------------- */
const lienPlateforme = (url, txt, cls = "sec") => url ? `<a class="btn ${cls}" href="${esc(url)}"${cibleLien(url)}>${txt}</a>` : "";
/* Accès au pôle formation de BMT Green Academy : l'image du bouton (fond retiré), avec une phrase en vert gras au-dessus */
const BOUTON_FORMATIONS = () => LIENS.academie
  ? `<div class="acces-formations"><p class="acces-txt">Pour découvrir les autres formations, accède au <strong>pôle formation de BMT Green Academy</strong> : touche le bouton.</p>
  <a class="btn-image" href="${esc(LIENS.academie)}" target="_blank" rel="noopener" aria-label="Accéder à la plateforme BMT Green Academy"><img src="img/bouton-plateforme.webp" width="640" height="260" alt="Accéder à la plateforme BMT Green Academy"></a><a class="lien-formations" href="formations.html">Voir tous les titres des formations</a></div>`
  : `<div class="acces-formations"><p class="acces-txt"><strong>Pôle formation de BMT Green Academy</strong> : l'accès s'ouvrira très bientôt, quand les deux plateformes seront reliées.</p>
  <span class="btn-image ferme" role="img" aria-label="Accéder à la plateforme BMT Green Academy : accès bientôt ouvert"><img src="img/bouton-plateforme.webp" width="640" height="260" alt=""></span><p class="bientot">Accès bientôt ouvert</p><a class="lien-formations" href="formations.html">Voir tous les titres des formations</a></div>`;
const EXPLICATION_ASYNCHRONE = `<div class="asynchrone"><h3>Une formation <em>asynchrone</em></h3>
  <p>Pas de cours à heure fixe : tu reçois les supports dès ton inscription et tu avances à ton rythme, quand tu veux, depuis ton téléphone. Les corrigés s'affichent tout de suite. L'examen de chaque axe s'ouvre dès que ses modules sont validés (75 %).</p></div>`;
/* « Mes badges » : les deux sensibilisations ; gagné = l'image du badge à télécharger, sinon le chemin vers l'examen. */
function blocBadges() {
  const carte = n => examenReussi(n) ? carteBadge(n)
    : `<figure class="badge-prix a-gagner"><img src="${BADGES[n].img}.webp" width="720" height="720" alt="" loading="lazy">
      <figcaption><b>${BADGES[n].nom}</b><span>Réussis son examen final pour le gagner.</span><a class="btn or petit" href="examen.html?axe=${n}">Voir l'examen</a></figcaption></figure>`;
  return `<h2 class="sec">Mes badges</h2><div class="badges-prix">${carte(3)}${carte(4)}</div>`;
}
function renderEspace() {
  const p = profil();
  if (!p) { location.replace("commencer.html"); return; }
  document.title = "Mon espace — La Noblesse du Cœur";
  const ac = acces(p), B = bilanQuiz(), E = etapes(), F = store.get("ndc_examen_fait", {}) || {}, eleve = p.type === "eleve";
  const idu = p.numero ? `<span class="idu">Matricule : ${esc(p.numero)}</span>` : "";
  const ident = eleve ? `${esc(p.etab)} · ${esc(p.classe)}` : esc([p.ville, p.structure].filter(Boolean).join(" · ") || "Participant(e)");
  const axe = (id, nom, titre) => { const mods = B.mods.filter(m => m.axeId === id), faits = mods.filter(m => moduleValide(B.best, m)).length;
    return { t: `${nom} · ${titre}`, d: axeVerrouille(id) ? `Verrouillé : réussis d'abord l'examen final de l'Axe 1 (${SEUIL_EXAMEN} % minimum).` : `${mods.length} modules : pour chacun, le cours puis son auto-évaluation (${SEUIL_QUIZ} % pour passer au suivant). ${faits} module${faits > 1 ? "s" : ""} validé${faits > 1 ? "s" : ""} sur ${mods.length}.`, fait: mods.length > 0 && faits === mods.length, href: "parcours.html?a=" + id, axe: true }; };
  const EP1 = axeProgres("axe1"), EP2 = axeProgres("axe2"), tous = examensReussis();
  const examenEtape = (n, EP) => { const f = examenFait(n), ok = examenReussi(n);
    return { t: `Examen final · Axe ${n}`, d: `${NB_QUESTIONS_EXAMEN} questions sur l'Axe ${n}, ${SEUIL_EXAMEN} % pour réussir. Tu peux le repasser autant de fois que tu veux : la meilleure note est gardée. ${ok ? "Réussi (" + virgule(f.pct) + " %)." : f ? "Pas encore réussi : tente à nouveau." : EP.pret ? "Il est ouvert : à toi de jouer." : "Il s'ouvre quand les modules de l'Axe " + n + " sont validés (" + EP.restants.length + " restant" + (EP.restants.length > 1 ? "s" : "") + ")."}`, fait: ok, href: "examen.html?axe=" + n }; };
  const parcours = [
    { t: "Inscription", d: "Ton profil et ton matricule sont enregistrés.", fait: true },
    ...(eleve ? [{ t: "Évaluation initiale", d: "7 affirmations sur ton comportement : le point de départ.", fait: !!E.eval_avant, href: "form.html?f=eval&phase=avant&moi=1" }] : []),
    axe("axe1", "Axe 1", "L'art de la paix"),
    ...(ac.examen ? [examenEtape(1, EP1)] : []),
    axe("axe2", "Axe 2", "L'art de l'impact"),
    ...(ac.examen ? [examenEtape(2, EP2),
      ...(eleve ? [{ t: "Évaluation finale", d: "Les mêmes 7 affirmations : on mesure ta progression.", fait: !!E.eval_apres, href: "form.html?f=eval&phase=apres&moi=1", apres: tous }] : []),
      { t: "Mon certificat", d: "Quand tu as réussi les deux examens finaux (70 % minimum chacun), télécharge ton certificat d'Ambassadeur en PDF, avec ton nom et ton matricule.", fait: !!E.certificat, href: "certificat.html?moi=1", apres: tous }] : []),
  ];
  const actuelle = parcours.findIndex(e => !e.fait);
  const etapeHtml = (e, n) => { const etat = e.fait ? "fait" : n === actuelle ? "en-cours" : "a-venir", ouvert = e.href && (e.apres === undefined || e.apres);
    return `<li class="etat-${etat}" style="--k:${n}"><span class="pastille">${e.fait ? "✓" : n + 1}</span><div><b>${e.t}</b><span>${e.d}</span></div>${ouvert && n > 0 ? `<a class="btn ${e.fait ? "sec" : "or"} petit" href="${e.href}">${e.fait ? "Revoir" : n === actuelle ? "Continuer" : "Ouvrir"}</a>` : e.apres === false ? "<span class=\"verrou\">Après les deux examens</span>" : ""}</li>`; };
  /* « Mes insignes » : chaque insigne ne se débloque que par une vraie réussite (modules validés à 75 %, axes terminés, excellence). */
  const ECO = ecoProgres(), excellent = B.mods.concat(modulesEco()).some(m => (B.best[m.id] || 0) >= SEUIL_EXCELLENCE);
  const INS = [
    ["Premier pas", "Valide ton premier module.", ensemble0 => ensemble0 >= 1],
    ["Écocitoyen(ne)", "Valide un module de la formation écocitoyenne.", () => ECO.mods.some(m => moduleValide(B.best, m))],
    ["Excellence", "Obtiens " + SEUIL_EXCELLENCE + " % ou plus à une auto-évaluation.", () => excellent],
    ["Racines", "Termine tous les modules de l'Axe 1.", () => EP1.pret],
    ["Protecteur(trice)", "Valide le module « Préserver sa vie ».", () => (B.best.a1m5 || 0) >= SEUIL_QUIZ],
    ["Solidaire", "Termine tous les modules de l'Axe 2.", () => EP2.pret],
    ["En marche", "Valide 5 modules.", n => n >= 5],
    ["Progression", "Fais l'évaluation initiale puis l'évaluation finale.", () => !!(E.eval_avant && E.eval_apres)],
    ["Éco-champion", "Valide les 5 modules de la formation écocitoyenne.", () => ECO.pret],
    ["Examen Axe 1", "Réussis l'examen final de l'Axe 1.", () => examenReussi(1)],
    ["Ambassadeur", "Réussis les deux examens finaux.", () => examenReussi(1) && examenReussi(2)],
    ["Diplômé(e)", "Obtiens ton certificat d'Ambassadeur.", () => !!E.certificat],
    ["Union", "Inscris-toi : tu rejoins le programme.", () => true],
    ["Discipline", "Valide 3 modules.", n => n >= 3],
    ["Travail", "Valide 8 modules.", n => n >= 8]
  ];
  const gagnesIdx = INS.map((i, k) => i[2](B.mods.filter(m => moduleValide(B.best, m)).length) ? k : -1).filter(k => k >= 0);
  const vusIns = store.get("ndc_ins_vus", []) || [], neufs = gagnesIdx.filter(k => !vusIns.includes(k));
  if (neufs.length) store.set("ndc_ins_vus", gagnesIdx);
  const dessins = (window.UI && window.UI.insignes) || [];
  const nbModulesValides = B.mods.filter(m => moduleValide(B.best, m)).length;
  const gagnes = INS.filter(i => i[2](nbModulesValides)).length;
  const insignes = dessins.length === INS.length ? `<h2 class="sec">Mes insignes <small class="compte-ins">${gagnes} sur ${INS.length}</small></h2><p class="devise-ci">Union · Discipline · Travail : la devise de la Côte d'Ivoire, au cœur du programme.</p><ul class="insignes">${INS.map((i, k) => { const ok = i[2](nbModulesValides);
    return `<li class="insigne ${ok ? "gagne" : "verrou"}" style="--k:${k}"><span class="ins-dessin" aria-hidden="true">${dessins[k]}</span><b>${i[0]}</b><span>${ok ? "Gagné" : i[1]}</span><span class="sr-seul">${ok ? "insigne gagné" : "insigne à débloquer"}</span></li>`; }).join("")}</ul>` : "";
  const cible = actuelle >= 0 ? parcours[actuelle] : null;
  const suite = cible && cible.href && cible.apres !== false ? `<a class="continuer" href="${cible.href}"><span class="cont-eyebrow">Prochaine étape</span><b>${cible.t}</b><span>${cible.d}</span><i aria-hidden="true">→</i></a>` : "";
  const ensemble = B.mods.filter(m => moduleValide(B.best, m)).length;
  app().innerHTML = header() + `
  <section class="qtete"><div class="wrap qtete-in"><div class="qtete-txt"><span class="eyebrow">Mon espace</span><h1>Bonjour, <em>${esc(prenomDe(p))}</em></h1><p>${ident}</p>${idu}</div>
    <div class="qtete-anneau">${anneau(B.total ? ensemble / B.total : 0, ensemble + " / " + B.total, "petit")}<small>modules validés</small></div></div></section>
  <main class="wrap" id="contenu" tabindex="-1">
    ${suite}
    ${insignes}
    ${ac.examen ? blocBadges() : ""}
    <h2 class="sec">Ton parcours</h2><ol class="etapes-esp">${parcours.map(etapeHtml).join("")}</ol>
    <h2 class="sec">Support pédagogique</h2><div class="liste"><a class="item" href="bibliotheque.html"><span class="vignette pdf" aria-hidden="true"><b>PDF</b></span><span class="txt"><b>Bibliothèque</b><span>Les cours, le guide, le manuel, les fiches pratiques et les carnets de suivi.</span></span><span class="chev" aria-hidden="true"></span></a></div>
    ${EXPLICATION_ASYNCHRONE}
    <section class="plateforme-fin" aria-labelledby="pf-t"><h2 id="pf-t">Va plus <em>loin</em></h2>${BOUTON_FORMATIONS()}</section>
    <div class="actions" style="margin-top:22px">${INSTALLER}<button type="button" class="btn sec" id="autre">Ce n'est pas moi</button></div>
    <p class="help">Astuce : pour garder le site sur ton téléphone, ouvre le menu du navigateur et choisis « Ajouter à l'écran d'accueil ».</p></main>` + FOOT;
  $("#autre").onclick = () => { effacerProgression(); try { localStorage.removeItem("ndc_profil"); } catch (e) {} location.href = "commencer.html"; };
  brancherInstaller(); allumerAnneaux();
  if (window.UI && UI.celebrer && dessins.length === INS.length) {
    if (neufs.length) setTimeout(() => UI.celebrer(neufs.map(k => [k, INS[k][0], INS[k][1]])), 1100);   // nouveaux insignes : célébration, un par un
    document.querySelectorAll(".insigne.gagne").forEach((li, n) => {                               // un clic rejoue la célébration d'un insigne déjà gagné
      const k = [...document.querySelectorAll(".insigne")].indexOf(li);
      li.tabIndex = 0; li.setAttribute("role", "button"); li.setAttribute("aria-label", INS[k][0] + " : rejouer la célébration");
      const rejouer = () => UI.celebrer([[k, INS[k][0], INS[k][1]]], true);
      li.addEventListener("click", rejouer); li.addEventListener("keydown", ev => { if (ev.key === "Enter" || ev.key === " ") { ev.preventDefault(); rejouer(); } });
    });
  }
  UIok();
}


/* ---------------- ONG Lueur d'Espoir : page dans l'application (logo de l'ONG, présentation, contact, presse) ---------------- */
function renderOng() {
  document.title = "ONG Lueur d'Espoir — La Noblesse du Cœur";
  const tel = "+225 01 01 73 68 12", presse = typeof PRESSE !== "undefined" ? PRESSE : [];
  const image = (f, w, h, alt) => `<figure class="ong-img"><a href="img/${f}.webp" target="_blank" rel="noopener"><img src="img/${f}.webp" width="${w}" height="${h}" loading="lazy" alt="${esc(alt)}"></a></figure>`;
  const don = "https://wa.me/2250101736812?text=" + encodeURIComponent("Bonjour, je souhaite faire un don à l'ONG Lueur d'Espoir.");
  app().innerHTML = header("ong") + `
  <section class="ong-tete"><div class="wrap ong-in"><img class="ong-logo" src="img/logo_lueur-480.webp" width="480" height="480" alt="Logo de l'ONG Lueur d'Espoir">
    <div class="ong-txt"><span class="eyebrow">ONG partenaire</span><h1>ONG Lueur <em>d'Espoir</em></h1>
      <p class="devise-ong">Redonner espoir, révéler les potentiels, transformer durablement les communautés.</p>
      <ul class="valeurs-ong"><li>Dignité humaine</li><li>Inclusion sociale</li><li>Paix et vivre-ensemble</li><li>Leadership positif</li><li>Engagement citoyen</li></ul>
      <div class="actions"><a class="btn or" href="tel:+2250101736812">Appeler le ${tel}</a><a class="btn" href="${don}" target="_blank" rel="noopener">Faire un don</a></div></div></div></section>
  <main class="wrap" id="contenu" tabindex="-1">
    <div class="ong-galerie">${image("ong-affiche", 720, 1080, "Affiche de l'ONG Lueur d'Espoir : redonner espoir, révéler les potentiels, transformer durablement les communautés")}
      ${image("ong-presentation", 906, 1080, "Présentation de l'ONG Lueur d'Espoir : qui sommes-nous, vision, mission, valeurs et engagement")}
      ${image("ong-partenariats", 906, 1080, "Partenariats, engagement et devise de l'ONG Lueur d'Espoir")}</div>
    ${presse.length ? `<h2 class="sec">Dans la presse</h2><div class="liste">${presse.map(x => `<a class="item" href="${esc(x.u)}" target="_blank" rel="noopener"><span class="vignette pdf" aria-hidden="true"><b>WEB</b></span><span class="txt"><b>${esc(x.t)}</b><span>${esc(x.s || "")}</span></span><span class="chev" aria-hidden="true"></span></a>`).join("")}</div>` : ""}
    <section class="don-ong" aria-labelledby="don-t"><h2 id="don-t" class="sr-seul">Faire un don</h2>
      <a class="don-visuel" href="${don}" target="_blank" rel="noopener" aria-label="Faire un don à l'ONG Lueur d'Espoir, sur WhatsApp"><img src="img/ong-don.webp" width="1280" height="853" loading="lazy" alt="Faire un don : soutenir la dignité, financer l'éducation, agir avec humanité. Donner à Lueur d'Espoir, c'est transformer la solidarité en action durable."></a>
      <p>Écris-nous sur WhatsApp : l'ONG te répond.</p><a class="btn or" href="${don}" target="_blank" rel="noopener">Faire un don sur WhatsApp</a></section>
    <div class="actions" style="margin-top:26px"><a class="btn sec" href="index.html">Retour à La Noblesse du Cœur</a></div></main>` + FOOT_ONG;
  UIok();
}

/* ---------------- Formations de BMT Green Academy : la bibliothèque des titres (l'accès à la plateforme reste fermé tant que LIENS.academie est vide) ---------------- */
const POLES = [
  ["I", "Thérapies naturelles & énergétiques", "Aromathérapie, sylvothérapie, lithothérapie, chromothérapie, feng shui…"],
  ["II", "Psychologie & sciences humaines", "Psychogénéalogie, constellations familiales, psychologie de l'enfant…"],
  ["III", "Coaching & développement personnel", "Coach santé et bien-être, intelligence émotionnelle, coach de vie…"],
  ["IV", "Éducation, créativité & art-thérapie", "Musicothérapie, pédagogie créative, co-art thérapie contemporaine…"],
  ["V", "Environnement & numérique responsable", "Coach green life, leadership développement durable, bien-être numérique…"],
  ["VI", "Langues, cultures & patrimoines ivoiriens", "Langues ethniques ivoiriennes, contes et symbolisme africains."],
  ["VII", "Éthique, citoyenneté & humanisme africain", "Protection contre les abus et promotion de la dignité humaine."],
  ["VIII", "Sport, handicap & performance", "Avec la Fédération Ivoirienne de Roll Ball : l'inclusion par le sport."],
  ["IX", "Leadership & gouvernance durable", "17 Objectifs de développement durable : leadership climatique, paix, justice, institutions éthiques."],
];
function renderFormations() {
  document.title = "Nos formations — BMT Green Academy";
  const ouvert = !!LIENS.academie;
  const carte = ([n, t, d], i) => { const corps = `<span class="pole-n">${n}</span><div><h3>${esc(t)}</h3><p>${esc(d)}</p></div>`;
    return ouvert ? `<a class="pole" href="${esc(LIENS.academie)}" target="_blank" rel="noopener" style="--k:${i}">${corps}</a>` : `<div class="pole" style="--k:${i}">${corps}</div>`; };
  app().innerHTML = header() + `
  <section class="qtete"><div class="wrap qtete-in"><div class="qtete-txt"><span class="eyebrow">BMT Green Academy</span><h1>Nos <em>formations</em></h1>
    <p>Après La Noblesse du Cœur, découvre les 9 pôles de formation de BMT Green Academy. ${ouvert ? "Touche un pôle pour ouvrir la plateforme éducative." : "L'accès à la plateforme éducative s'ouvrira très bientôt : tu pourras alors t'inscrire toi-même aux formations."}</p></div></div></section>
  <main class="wrap" id="contenu" tabindex="-1">
    <div class="poles">${POLES.map(carte).join("")}</div>
    <section class="plateforme-fin" aria-labelledby="pf-t"><h2 id="pf-t" class="sr-seul">Accéder aux formations</h2>${BOUTON_FORMATIONS().replace(/<a class="lien-formations"[^>]*>[^<]*<\/a>/, "")}</section>
    <div class="actions" style="margin-top:22px"><a class="btn sec" href="${profil() ? "espace.html" : "index.html"}">${profil() ? "Retour à mon espace" : "Retour à l'accueil"}</a></div></main>` + FOOT;
  UIok();
}
