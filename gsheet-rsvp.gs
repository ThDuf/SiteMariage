/**
 * Réponses RSVP du site du mariage → Google Sheet + e-mail récapitulatif.
 *
 * À coller dans la feuille « Réponses RSVP — Mariage Adèle & Thibault » :
 * Extensions > Apps Script, remplacer tout le contenu par ce fichier, enregistrer,
 * puis Déployer > Nouveau déploiement > Application web
 * (Exécuter en tant que : moi ; Qui a accès : tout le monde).
 * L'URL du déploiement va dans config.js (gsheetEndpoint).
 *
 * Onglet « Réponses » (créé s'il n'existe pas) : une ligne par personne.
 * Les personnes d'un même envoi partagent le même « N° réponse », l'e-mail,
 * l'adresse postale et le message.
 */

// Doit être identique à gsheetSecret dans config.js.
const TOKEN = "rsvp-653e2614ac78149602911bb8";

// Adresses qui reçoivent l'e-mail récapitulatif de chaque réponse.
const DESTINATAIRES = "dufresne.thibault@gmail.com,adele.et.thibault@gmail.com";

const ENTETES = ["N° réponse", "Date", "Nom prénom", "Présent(e)", "Restrictions alimentaires", "E-mail", "Adresse postale", "Message"];

function doPost(e) {
  const p = (e && e.parameter) || {};
  if (p.token !== TOKEN) return json_({ success: false, message: "jeton invalide" });
  if (p._honey) return json_({ success: true }); // robot : on ignore sans rien enregistrer

  const verrou = LockService.getScriptLock();
  verrou.waitLock(15000);
  try {
    const classeur = SpreadsheetApp.getActiveSpreadsheet();
    const feuille = onglet_(classeur, "Réponses", ENTETES);
    const date = new Date();
    const numero = numeroSuivant_(feuille);

    let personnes = [];
    try { personnes = JSON.parse(p.personnes_json || "[]"); } catch (erreur) { personnes = []; }
    if (!personnes.length) {
      personnes = [{ nom: p.nom || "", present: p.presence === "oui", restrictions: p.allergies_regimes || "" }];
    }

    const lignes = personnes.map(function (personne) {
      return [
        numero, date, texte_(personne.nom), personne.present ? "Oui" : "Non",
        texte_(personne.restrictions || ""), texte_(p.email), texte_(p.adresse_postale), texte_(p.message)
      ];
    });
    feuille.getRange(feuille.getLastRow() + 1, 1, lignes.length, ENTETES.length).setValues(lignes);

    const options = {
      to: DESTINATAIRES,
      subject: p.sujet || "RSVP mariage",
      body: (p.texte || "") + "\n\n— Réponse n° " + numero + ", enregistrée dans la feuille « " + classeur.getName() + " »."
    };
    if (/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(p.email || "")) options.replyTo = p.email;
    MailApp.sendEmail(options);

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
  // Écrit (ou remet à jour) la ligne d'en-tête.
  feuille.getRange(1, 1, 1, entetes.length).setValues([entetes]).setFontWeight("bold");
  const colonnes = feuille.getLastColumn();
  if (colonnes > entetes.length) feuille.getRange(1, entetes.length + 1, 1, colonnes - entetes.length).clearContent();
  feuille.setFrozenRows(1);
  return feuille;
}

// Numéro de réponse = plus grand numéro déjà présent en colonne A + 1.
function numeroSuivant_(feuille) {
  const derniere = feuille.getLastRow();
  if (derniere < 2) return 1;
  const valeurs = feuille.getRange(2, 1, derniere - 1, 1).getValues();
  let max = 0;
  valeurs.forEach(function (ligne) { const n = Number(ligne[0]); if (n > max) max = n; });
  return max + 1;
}

// Empêche qu'un texte commençant par =, +, - ou @ soit interprété comme une formule.
function texte_(valeur) {
  const t = String(valeur == null ? "" : valeur);
  return /^[=+\-@]/.test(t) ? "'" + t : t;
}

function json_(objet) {
  return ContentService.createTextOutput(JSON.stringify(objet)).setMimeType(ContentService.MimeType.JSON);
}
