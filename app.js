// Fuseau horaire du mariage : les dates et heures s'affichent toujours à l'heure française,
// même pour un invité qui consulte le site depuis l'étranger.
const FUSEAU = "Europe/Paris";

function auMoinsDeuxChiffres(n) {
  return String(n).padStart(2, "0");
}

function formatJourFrancais(iso) {
  return new Date(iso).toLocaleDateString("fr-FR", {
    weekday: "long", day: "numeric", month: "long", year: "numeric", timeZone: FUSEAU
  });
}

// Ex. « Samedi 12 juin 2027 » (majuscule initiale, sans l'heure).
function formatDateAffichee(iso) {
  const jour = formatJourFrancais(iso);
  return jour.charAt(0).toUpperCase() + jour.slice(1);
}

function formatHorodatageGoogle(d) {
  return d.toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";
}

// Crée un élément avec une classe et un texte (le texte n'est jamais interprété comme du HTML).
// « de Adèle » → « d'Adèle » : élision devant une voyelle ou un h.
function de(texte) {
  return (/^[aeiouyhàâäéèêëîïôöùûü]/i.test(texte) ? "d'" : "de ") + texte;
}

function creer(balise, classe, texte) {
  const el = document.createElement(balise);
  if (classe) el.className = classe;
  if (texte !== undefined && texte !== null) el.textContent = texte;
  return el;
}

// Le site a plusieurs pages : on n'agit que sur les éléments présents sur la page courante.
function siPresent(id, action) {
  const element = document.getElementById(id);
  if (element) action(element);
  return element;
}

// Titre dont un mot ouvre un lien au clic, sans rien qui le distingue du reste du texte :
// pas de balise <a> (donc ni curseur main, ni adresse affichée au survol, ni menu « ouvrir le lien »).
function titreAvecLienCache(partie) {
  const titre = creer("h4");
  const cache = partie.lienCache;
  const position = cache ? partie.titre.indexOf(cache.mot) : -1;
  if (position < 0) {
    titre.textContent = partie.titre;
    return titre;
  }
  const mot = creer("span", "mot-cache", cache.mot);
  mot.addEventListener("click", function () {
    window.open(cache.url, "_blank", "noopener");
  });
  titre.append(partie.titre.slice(0, position), mot, partie.titre.slice(position + cache.mot.length));
  // Le petit vélo cliquable (modèle dans index.html) se place juste après le titre.
  const modele = document.getElementById("modele-velo");
  if (modele) titre.append(" ", modele.content.cloneNode(true));
  return titre;
}

function creerLienExterne(href, texte) {
  const a = creer("a", null, texte);
  a.href = href;
  a.target = "_blank";
  a.rel = "noopener";
  return a;
}

function renseignerTextes() {
  const noms = CONFIG.prenom1 + " & " + CONFIG.prenom2;
  siPresent("noms-couple", function (titre) {
    titre.textContent = "";
    titre.append(CONFIG.prenom1 + " ", creer("span", "et", "&"), " " + CONFIG.prenom2);
    document.title = noms + " se marient";
  });
  siPresent("date-affichee", function (e) { e.textContent = formatDateAffichee(CONFIG.date); });
  siPresent("lieu-affiche", function (e) { e.textContent = CONFIG.lieu; });
  siPresent("date-limite", function (e) { e.textContent = CONFIG.dateLimiteRsvp; });
  siPresent("se-deplacer", function (seDeplacer) {
    (CONFIG.seDeplacer || []).forEach(function (partie) {
      const bloc = creer("div", "trajet");
      bloc.append(titreAvecLienCache(partie), creer("p", null, partie.texte));
      seDeplacer.appendChild(bloc);
    });
  });
  siPresent("texte-organisateurs", function (e) { e.textContent = CONFIG.organisateurs; });
  siPresent("pied-noms", function (e) { e.textContent = "Le mariage " + de(noms); });

  const emailAffiche = CONFIG.emailAffiche || CONFIG.emailsRsvp.join(", ");
  siPresent("lien-email", function (lienEmail) {
    lienEmail.textContent = emailAffiche;
    lienEmail.href = "mailto:" + (CONFIG.emailAffiche || CONFIG.emailsRsvp.join(","));
  });

  preparerTelephones();

  siPresent("aide-rsvp", function (e) {
    e.textContent = "Votre réponse est envoyée directement par e-mail à " + emailAffiche +
      ". En cas de problème, écrivez-nous à cette adresse.";
  });

  siPresent("lien-plan", function (e) {
    e.href = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(CONFIG.lieu);
  });

  // Menu « Ajouter à mon agenda » : liens Google, Outlook et Microsoft 365 construits depuis CONFIG ;
  // Apple et « Autre agenda » téléchargent assets/mariage-adele-et-thibault.ics (à régénérer si la date change).
  siPresent("menu-agenda", function (menu) {
    const debut = new Date(CONFIG.date);
    const fin = new Date(debut.getTime() + 8 * 3600 * 1000);
    const titre = "Mariage " + de(noms);
    const details = "Cérémonie puis réception. Merci de confirmer votre présence sur le site du mariage.";
    document.getElementById("agenda-google").href = "https://calendar.google.com/calendar/render?" + new URLSearchParams({
      action: "TEMPLATE",
      text: titre,
      dates: formatHorodatageGoogle(debut) + "/" + formatHorodatageGoogle(fin),
      details: details,
      location: CONFIG.lieu
    }).toString();
    const outlook = new URLSearchParams({
      path: "/calendar/action/compose",
      rru: "addevent",
      subject: titre,
      startdt: debut.toISOString(),
      enddt: fin.toISOString(),
      body: details,
      location: CONFIG.lieu
    }).toString();
    document.getElementById("agenda-outlook").href = "https://outlook.live.com/calendar/0/deeplink/compose?" + outlook;
    document.getElementById("agenda-office").href = "https://outlook.office.com/calendar/0/deeplink/compose?" + outlook;

    const bouton = document.getElementById("bouton-agenda");
    const liste = document.getElementById("choix-agenda");
    function ouvrir(oui) {
      liste.hidden = !oui;
      bouton.setAttribute("aria-expanded", oui ? "true" : "false");
      menu.classList.toggle("ouvert", oui);
    }
    bouton.addEventListener("click", function () { ouvrir(liste.hidden); });
    liste.addEventListener("click", function (e) { if (e.target.closest("a")) ouvrir(false); });
    document.addEventListener("click", function (e) { if (!menu.contains(e.target)) ouvrir(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !liste.hidden) { ouvrir(false); bouton.focus(); }
    });
  });
}

// Les numéros ne sont insérés dans la page qu'au clic sur le bouton (protection contre les robots).
function preparerTelephones() {
  const bloc = document.getElementById("bloc-telephones");
  const bouton = document.getElementById("bouton-telephones");
  const liste = document.getElementById("liste-telephones");
  if (!bloc) return;
  const telephones = CONFIG.telephones || [];
  if (!telephones.length) {
    bloc.hidden = true;
    return;
  }
  bouton.addEventListener("click", function () {
    telephones.forEach(function (t) {
      const numero = t.numero.join(" ");
      const lien = creer("a", null, numero);
      lien.href = "tel:" + t.numero.join("");
      const ligne = creer("span", "ligne-telephone");
      ligne.append(t.nom + " : ", lien);
      liste.appendChild(ligne);
    });
    bouton.hidden = true;
    liste.hidden = false;
    liste.querySelector("a").focus();
  });
}

function remplirProgramme() {
  const liste = document.getElementById("liste-programme");
  if (!liste) return;
  // Blocs du week-end (cérémonie, brunch…) : ils remplacent le programme et l'encadré « en construction ».
  if (CONFIG.weekEnd && CONFIG.weekEnd.journees && CONFIG.weekEnd.journees.length) {
    liste.hidden = true;
    document.getElementById("intro-programme").textContent = CONFIG.weekEnd.intro;
    // Timeline : un point par jour, reliés par une ligne verticale à gauche.
    const conteneur = document.getElementById("journees");
    CONFIG.weekEnd.journees.forEach(function (jour) {
      const etape = creer("li", "journee");
      etape.append(creer("p", "journee-date", jour.date), creer("h3", null, jour.titre), creer("p", null, jour.texte));
      conteneur.appendChild(etape);
    });
    document.getElementById("bloc-programme").hidden = false;
    if (CONFIG.weekEnd.conseil) {
      const conseil = document.getElementById("conseil-programme");
      conseil.textContent = CONFIG.weekEnd.conseil;
      conseil.hidden = false;
    }
    return;
  }
  if (CONFIG.programmeEnConstruction) {
    liste.hidden = true;
    document.getElementById("intro-programme").hidden = true;
    document.getElementById("programme-en-construction").hidden = false;
    return;
  }
  CONFIG.programme.forEach(function (etape) {
    const li = creer("li", "etape");
    const contenu = creer("div", "contenu");
    contenu.append(
      creer("h3", null, etape.titre),
      creer("span", "lieu-etape", etape.lieu),
      creer("p", "detail", etape.detail)
    );
    li.append(creer("div", "heure", etape.heure), contenu);
    liste.appendChild(li);
  });
}

function remplirHebergement() {
  const conteneur = document.getElementById("liste-hebergement");
  if (!conteneur) return;
  CONFIG.hebergement.forEach(function (h) {
    const carte = creer("article", "carte");
    const titre = creer("h3");
    titre.appendChild(h.lien ? creerLienExterne(h.lien, h.nom) : document.createTextNode(h.nom));
    carte.append(titre, creer("p", null, h.adresse), creer("p", null, h.info));
    conteneur.appendChild(carte);
  });
}

function remplirVenirSurIle() {
  const conteneur = document.getElementById("venir-sur-ile");
  const v = CONFIG.venirSurIle;
  if (!conteneur || !v) return;

  function sousPartie(titre, traversee) {
    const bloc = creer("div", "trajet");
    bloc.append(creer("h4", null, titre), creer("p", "traversee", traversee));
    conteneur.appendChild(bloc);
    return bloc;
  }

  const f = sousPartie(v.fouras.titre, v.fouras.traversee);
  const infos = creer("ul", "liste-trajet");
  v.fouras.infos.forEach(function (texte) { infos.appendChild(creer("li", null, texte)); });
  f.appendChild(infos);
  if (v.fouras.lien) {
    const p = creer("p");
    p.appendChild(creerLienExterne(v.fouras.lien.url, v.fouras.lien.texte));
    f.appendChild(p);
  }

  const r = sousPartie(v.laRochelle.titre, v.laRochelle.traversee);
  const compagnies = creer("ul", "liste-trajet");
  v.laRochelle.compagnies.forEach(function (c) {
    const li = creer("li");
    li.appendChild(creerLienExterne(c.url, c.nom));
    compagnies.appendChild(li);
  });
  r.appendChild(compagnies);
}

function lancerCompteARebours() {
  const cible = new Date(CONFIG.date).getTime();
  const el = {
    jours: document.getElementById("cb-jours"),
    heures: document.getElementById("cb-heures"),
    minutes: document.getElementById("cb-minutes"),
    secondes: document.getElementById("cb-secondes")
  };
  if (!el.jours) return;
  let minuterie = null;
  function tick() {
    const reste = Math.max(0, cible - Date.now());
    el.jours.textContent = Math.floor(reste / 86400000);
    el.heures.textContent = auMoinsDeuxChiffres(Math.floor(reste / 3600000) % 24);
    el.minutes.textContent = auMoinsDeuxChiffres(Math.floor(reste / 60000) % 60);
    el.secondes.textContent = auMoinsDeuxChiffres(Math.floor(reste / 1000) % 60);
    if (reste === 0 && minuterie !== null) {
      clearInterval(minuterie);
    }
  }
  tick();
  if (cible > Date.now()) {
    minuterie = setInterval(tick, 1000);
  }
}

function ouvrirClientMail(sujet, lignes) {
  window.location.href = "mailto:" + CONFIG.emailsRsvp.join(",") +
    "?subject=" + encodeURIComponent(sujet) +
    "&body=" + encodeURIComponent(lignes.join("\n"));
}

// Une section « Personne N » par personne du groupe : nom prénom, case « Présent(e) » et restrictions alimentaires.
// Les valeurs déjà saisies sont conservées quand on change le nombre de personnes.
const NOMBRE_MAX_PERSONNES = 10;

function creerChamp(id, libelle, element) {
  const champ = creer("div", "champ");
  const label = creer("label", null, libelle);
  label.htmlFor = id;
  element.id = id;
  champ.append(label, element);
  return champ;
}

function reponseGroupe(formulaire) {
  return (formulaire.querySelector('input[name="presence"]:checked') || {}).value || "";
}

// Les restrictions alimentaires ne sont demandées que pour les personnes cochées « Présent(e) ».
function majRestrictions() {
  document.querySelectorAll("#personnes-rsvp .personne").forEach(function (bloc) {
    const present = bloc.querySelector(".case-presence input").checked;
    bloc.querySelector(".champ-restrictions").hidden = !present;
  });
}

function afficherPersonnes() {
  const formulaire = document.getElementById("formulaire-rsvp");
  const conteneur = document.getElementById("personnes-rsvp");
  if (!formulaire || !conteneur) return;
  const nombre = Math.min(NOMBRE_MAX_PERSONNES, Math.max(1, parseInt(formulaire.nombre.value, 10) || 1));
  // Une nouvelle personne est cochée si le groupe a répondu « Oui ».
  const cocheParDefaut = reponseGroupe(formulaire) === "oui";

  const anciennes = {};
  conteneur.querySelectorAll("input, textarea").forEach(function (champ) {
    anciennes[champ.id] = champ.type === "checkbox" ? champ.checked : champ.value;
  });
  conteneur.textContent = "";

  for (let n = 1; n <= nombre; n++) {
    const bloc = creer("fieldset", "personne");
    bloc.appendChild(creer("legend", null, "Personne " + n));

    const nomPrenom = creer("input");
    nomPrenom.type = "text"; nomPrenom.name = "nom-prenom-" + n; nomPrenom.required = true;
    if (n === 1) nomPrenom.autocomplete = "name";
    const champNom = creerChamp("nom-prenom-" + n, "Nom prénom *", nomPrenom);

    const presente = creer("input");
    presente.type = "checkbox"; presente.name = "present-" + n; presente.id = "present-" + n;
    presente.checked = anciennes[presente.id] !== undefined ? anciennes[presente.id] : cocheParDefaut;
    presente.addEventListener("change", majRestrictions);
    const casePresence = creer("label", "radio case-presence");
    casePresence.append(presente, " Présent(e)");

    const restrictions = creer("textarea");
    restrictions.name = "restrictions-" + n;
    restrictions.rows = 2;
    restrictions.placeholder = "Allergies, régimes, etc...";
    const champRestrictions = creerChamp("restrictions-" + n, "Restrictions alimentaires", restrictions);
    champRestrictions.classList.add("champ-restrictions");

    // La case « Présent(e) » se place sur la ligne du libellé « Nom prénom », à droite.
    const ligneNom = creer("div", "ligne-nom");
    ligneNom.append(champNom.querySelector("label"), casePresence);
    champNom.prepend(ligneNom);
    bloc.append(champNom, champRestrictions);
    conteneur.appendChild(bloc);
    [nomPrenom, restrictions].forEach(function (champ) {
      if (anciennes[champ.id] !== undefined) champ.value = anciennes[champ.id];
    });
  }
  majRestrictions();
}

function gererPersonnes() {
  const formulaire = document.getElementById("formulaire-rsvp");
  if (!formulaire) return;
  afficherPersonnes();
  formulaire.nombre.addEventListener("input", afficherPersonnes);
  // Réponse du groupe : « Oui » coche tout le monde, « Non » décoche tout le monde ;
  // chaque case peut ensuite être changée individuellement.
  formulaire.querySelectorAll('input[name="presence"]').forEach(function (radio) {
    radio.addEventListener("change", function () {
      const oui = reponseGroupe(formulaire) === "oui";
      formulaire.querySelectorAll("#personnes-rsvp .case-presence input").forEach(function (c) { c.checked = oui; });
      majRestrictions();
    });
  });
  formulaire.addEventListener("reset", function () {
    setTimeout(function () {
      document.getElementById("personnes-rsvp").textContent = "";
      afficherPersonnes();
    }, 0);
  });
}

// Liste des personnes saisies : [{ nom, present, restrictions }]
function lirePersonnes(formulaire) {
  const nombre = formulaire.querySelectorAll("#personnes-rsvp .personne").length;
  const personnes = [];
  for (let n = 1; n <= nombre; n++) {
    const present = formulaire["present-" + n].checked;
    personnes.push({
      nom: formulaire["nom-prenom-" + n].value.trim(),
      present: present,
      restrictions: present ? formulaire["restrictions-" + n].value.trim() : ""
    });
  }
  return personnes;
}

let dernierSujet = "";
let dernieresLignes = [];

function afficherSecoursMailto() {
  const lien = document.getElementById("lien-mailto-secours");
  if (lien) {
    lien.hidden = false;
  }
}

function envoyerRsvp(evenement) {
  evenement.preventDefault();
  const formulaire = evenement.target;
  if (!formulaire.checkValidity()) {
    formulaire.reportValidity();
    return;
  }
  const statut = document.getElementById("statut-rsvp");
  const bouton = document.getElementById("bouton-envoyer");

  // Pot de miel anti-robots : un humain ne voit pas ce champ et le laisse vide.
  if (formulaire._honey && formulaire._honey.value) {
    statut.textContent = "Merci ! Votre réponse a bien été envoyée.";
    formulaire.reset();
    return;
  }

  const presence = formulaire.querySelector('input[name="presence"]:checked').value;
  const personnes = lirePersonnes(formulaire);
  const presents = personnes.filter(function (p) { return p.present; });
  const nomsComplets = personnes.map(function (p) { return p.nom; });
  const restrictions = presents
    .filter(function (p) { return p.restrictions; })
    .map(function (p) { return p.nom + " : " + p.restrictions; });
  const champs = {
    nom: nomsComplets.join(", "),
    email: formulaire.email.value.trim(),
    adresse_postale: formulaire.adresse.value.trim() || "—",
    nombre_personnes: String(presents.length),
    presence: presence,
    allergies_regimes: restrictions.join(" ; ") || "—",
    message: formulaire.message.value.trim() || "—"
  };
  function decrire(p) {
    return p.nom + (p.present ? " — présent(e) — restrictions : " + (p.restrictions || "aucune") : " — absent(e)");
  }
  // Une ligne par personne dans l'e-mail (FormSubmit affiche chaque champ dans son tableau).
  personnes.forEach(function (p, index) {
    champs["personne_" + (index + 1)] = decrire(p);
  });
  const lignes = [
    "E-mail du groupe : " + champs.email,
    "Adresse postale : " + champs.adresse_postale,
    "Présence : " + champs.presence,
    "Nombre de personnes présentes : " + presents.length + " sur " + personnes.length
  ].concat(personnes.map(function (p, index) {
    return "Personne " + (index + 1) + " : " + decrire(p);
  }), ["Message : " + champs.message]);
  const sujet = "RSVP mariage " + de(CONFIG.prenom1 + " & " + CONFIG.prenom2) + " – " + nomsComplets[0] +
    (personnes.length > 1 ? " (+" + (personnes.length - 1) + ")" : "");

  dernierSujet = sujet;
  dernieresLignes = lignes;

  function succes() {
    compterEvenement("rsvp-envoye-" + (presence === "non" ? "non" : "oui"), "RSVP envoyé (" + (presence === "non" ? "non" : "oui") + ")");
    statut.textContent = presence === "non"
      ? "Merci pour votre réponse, vous nous manquerez !"
      : "Merci ! Votre réponse a bien été envoyée. À très vite le " + formatJourFrancais(CONFIG.date) + " !";
    formulaire.reset();
  }
  function echec(raison) {
    compterEvenement("rsvp-echec", "RSVP : échec de l'envoi");
    statut.textContent = raison
      ? "Échec de l'envoi direct : " + raison + ". Votre réponse n'a pas été envoyée, utilisez le lien ci-dessous."
      : "Envoi direct indisponible (problème réseau ou blocage du navigateur). Votre réponse n'a pas été envoyée, utilisez le lien ci-dessous.";
    afficherSecoursMailto();
  }
  // Lit la réponse JSON du service d'envoi : { ok, status, data }.
  function lireReponse(reponse) {
    return reponse.text().then(function (texte) {
      let data = null;
      try { data = JSON.parse(texte); } catch (erreur) { data = null; }
      return { ok: reponse.ok, status: reponse.status, data: data || {} };
    });
  }
  function traiter(resultat) {
    const data = resultat.data;
    if (resultat.ok && (data.success === true || data.success === "true")) succes();
    else echec(data.message || data.error || ("HTTP " + resultat.status));
  }

  let envoi;
  if (CONFIG.gsheetEndpoint) {
    // Google Sheet (programme gsheet-rsvp.gs) : enregistre la réponse et envoie l'e-mail récapitulatif.
    const params = new URLSearchParams({ token: CONFIG.gsheetSecret || "", sujet: sujet, texte: lignes.join("\n") });
    Object.keys(champs).forEach(function (cle) { params.append(cle, champs[cle]); });
    params.append("personnes_json", JSON.stringify(personnes));
    envoi = function () { return fetch(CONFIG.gsheetEndpoint, { method: "POST", body: params }); };
  } else if (CONFIG.rsvpDirect && CONFIG.rsvpDirect.actif) {
    const donnees = new FormData();
    Object.keys(champs).forEach(function (cle) { donnees.append(cle, champs[cle]); });
    donnees.append("_subject", sujet);
    donnees.append("_template", "table");
    donnees.append("_captcha", "false"); // le captcha n'est pas disponible en envoi AJAX
    donnees.append("_honey", "");
    donnees.append("_replyto", champs.email);
    if (CONFIG.rsvpDirect.copie) donnees.append("_cc", CONFIG.rsvpDirect.copie);
    envoi = function () {
      return fetch(CONFIG.rsvpDirect.endpoint, { method: "POST", body: donnees, headers: { "Accept": "application/json" } });
    };
  } else {
    ouvrirClientMail(sujet, lignes);
    return;
  }

  bouton.disabled = true;
  statut.textContent = "Envoi de votre réponse en cours…";
  document.getElementById("lien-mailto-secours").hidden = true;

  envoi().then(lireReponse).then(traiter).catch(function () {
    echec("");
  }).finally(function () {
    bouton.disabled = false;
  });
}

function chargerCarte() {
  const iframe = document.getElementById("iframe-carte");
  if (iframe && CONFIG.lienCarte) {
    iframe.src = CONFIG.lienCarte;
  }
}

function genererQrCode() {
  const cible = document.getElementById("qrcode");
  if (typeof QRCode === "undefined" || !cible || !/^https?:$/.test(window.location.protocol)) {
    const bloc = cible && cible.closest(".qrcode-bloc");
    if (bloc) bloc.hidden = true;
    return;
  }
  new QRCode(cible, {
    text: window.location.origin + window.location.pathname,
    width: 140,
    height: 140,
    colorDark: "#2a1e18",
    colorLight: "#ffffff"
  });
}

function activerMenuMobile() {
  const bouton = document.getElementById("bouton-menu");
  const liens = document.getElementById("liens");
  if (!bouton || !liens) return;
  function fermer() {
    liens.classList.remove("ouvert");
    bouton.setAttribute("aria-expanded", "false");
  }
  bouton.addEventListener("click", function () {
    const ouvert = liens.classList.toggle("ouvert");
    bouton.setAttribute("aria-expanded", ouvert ? "true" : "false");
  });
  liens.addEventListener("click", function (e) {
    if (e.target.tagName === "A") fermer();
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") fermer();
  });
}

renseignerTextes();
remplirProgramme();
remplirHebergement();
remplirVenirSurIle();
chargerCarte();
genererQrCode();
lancerCompteARebours();
activerMenuMobile();
gererPersonnes();
siPresent("formulaire-rsvp", function (formulaire) {
  formulaire.addEventListener("submit", envoyerRsvp);
});
siPresent("lien-mailto-secours", function (lien) {
  lien.addEventListener("click", function (e) {
    e.preventDefault();
    ouvrirClientMail(dernierSujet, dernieresLignes);
  });
});

// Statistiques de visites GoatCounter (pages vues, provenance, appareil ; aucun cookie).
// Uniquement sur le vrai site, pas en ouvrant le fichier en local.
(function () {
  if (!CONFIG.goatcounter || !/^https?:$/.test(location.protocol) || /^(localhost|127\.)/.test(location.hostname)) return;
  const script = document.createElement("script");
  script.async = true;
  script.src = "https://gc.zgo.at/count.js";
  script.setAttribute("data-goatcounter", "https://" + CONFIG.goatcounter + ".goatcounter.com/count");
  document.head.appendChild(script);
})();

// Comptage de clics dans GoatCounter (apparaissent comme « événements » dans le tableau de bord).
function compterEvenement(chemin, titre) {
  if (window.goatcounter && typeof window.goatcounter.count === "function") {
    window.goatcounter.count({ path: chemin, title: titre, event: true });
  }
}
document.addEventListener("click", function (e) {
  const cible = e.target.closest ? e.target.closest("a, button") : null;
  if (!cible) return;
  if (cible.matches('.hero a[href="#rsvp"]')) compterEvenement("clic-confirmer-presence", "Clic : Confirmer ma présence");
  else if (cible.id === "bouton-agenda") compterEvenement("clic-agenda", "Clic : Ajouter à mon agenda");
  else if (cible.dataset && cible.dataset.agenda) compterEvenement("clic-agenda-" + cible.dataset.agenda, "Agenda : " + cible.textContent.trim());
  else if (cible.id === "bouton-telephones") compterEvenement("clic-numeros", "Clic : Afficher nos numéros");
  else if (cible.closest("#liste-hebergement") && cible.tagName === "A") compterEvenement("clic-logement-" + cible.textContent.trim().toLowerCase().replace(/[^a-z0-9à-ÿ]+/g, "-").replace(/^-|-$/g, ""), "Logement : " + cible.textContent.trim());
});
