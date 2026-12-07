/**
 * Réponses RSVP du site du mariage → Google Sheet + e-mail récapitulatif.
 *
 * À coller dans la feuille « Réponses RSVP — Mariage Adèle & Thibault » :
 * Extensions > Apps Script, remplacer tout le contenu par ce fichier, enregistrer,
 * puis Déployer > Nouveau déploiement > Application web
 * (Exécuter en tant que : moi ; Qui a accès : tout le monde).
 * L'URL du déploiement va dans config.js (gsheetEndpoint).
 *
 * Onglets remplis automatiquement (créés s'ils n'existent pas) :
 *  - « Réponses » : une ligne par groupe ;
 *  - « Invités »  : une ligne par personne (présent(e) ou non, restrictions alimentaires).
 */

// Doit être identique à gsheetSecret dans config.js.
const TOKEN = "rsvp-653e2614ac78149602911bb8";

// Adresses qui reçoivent l'e-mail récapitulatif de chaque réponse.
const DESTINATAIRES = "dufresne.thibault@gmail.com,adele.et.thibault@gmail.com";

const ENTETES_REPONSES = ["N°", "Date", "E-mail", "Adresse postale", "Réponse du groupe", "Présents", "Personnes", "Noms", "Restrictions alimentaires", "Message"];
const ENTETES_INVITES = ["N° réponse", "Date", "Nom prénom", "Présent(e)", "Restrictions alimentaires", "E-mail du groupe"];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.token !== TOKEN) return json_({ success: false, message: "jeton invalide" });
  if (p._honey) return json_({ success: true }); // robot : on ignore sans rien enregistrer

  const verrou = LockService.getScriptLock();
  verrou.waitLock(15000);
  try {
    const classeur = SpreadsheetApp.getActiveSpreadsheet();
    const reponses = onglet_(classeur, "Réponses", ENTETES_REPONSES);
    const invites = onglet_(classeur, "Invités", ENTETES_INVITES);
    const date = new Date();
    const numero = reponses.getLastRow(); // la ligne 1 est l'en-tête : première réponse = n° 1

    let personnes = [];
    try { personnes = JSON.parse(p.personnes_json || "[]"); } catch (erreur) { personnes = []; }

    reponses.appendRow([
      numero, date, texte_(p.email), texte_(p.adresse_postale), texte_(p.presence),
      Number(p.nombre_personnes) || 0, personnes.length, texte_(p.nom),
      texte_(p.allergies_regimes), texte_(p.message)
    ]);
    personnes.forEach(function (personne) {
      invites.appendRow([
        numero, date, texte_(personne.nom), personne.present ? "Oui" : "Non",
        texte_(personne.restrictions || ""), texte_(p.email)
      ]);
    });

    // Un e-mail séparé par destinataire (un seul e-mail adressé aux deux n'arrivait pas chez le second).
    const corps = (p.texte || "") + "\n\n— Réponse n° " + numero + ", enregistrée dans la feuille « " + classeur.getName() + " ».";
    DESTINATAIRES.split(",").forEach(function (adresse) {
      const options = { to: adresse.trim(), subject: p.sujet || "RSVP mariage", body: corps };
      if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.email || "")) options.replyTo = p.email;
      MailApp.sendEmail(options);
    });

    return json_({ success: true, numero: numero });
  } catch (erreur) {
    return json_({ success: false, message: String(erreur) });
  } finally {
    verrou.releaseLock();
  }
}

function onglet_(classeur, nom, entetes) {
  let feuille = classeur.getSheetByName(nom);
  if (!feuille) {
    feuille = classeur.getSheets().length === 1 && classeur.getSheets()[0].getLastRow() === 0
      ? classeur.getSheets()[0].setName(nom)
      : classeur.insertSheet(nom);
  }
  if (feuille.getLastRow() === 0) {
    feuille.appendRow(entetes);
    feuille.getRange(1, 1, 1, entetes.length).setFontWeight("bold");
    feuille.setFrozenRows(1);
  }
  return feuille;
}

// Empêche qu'un texte commençant par =, +, - ou @ soit interprété comme une formule.
function texte_(valeur) {
  const t = String(valeur == null ? "" : valeur);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function json_(objet) {
  return ContentService.createTextOutput(JSON.stringify(objet)).setMimeType(ContentService.MimeType.JSON);
}
