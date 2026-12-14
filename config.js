const CONFIG = {
  prenom1: "Adèle",
  prenom2: "Thibault",
  date: "2027-06-12T16:00:00+02:00",
  // Si la date change, mettre aussi à jour assets/mariage-adele-et-thibault.ics (bouton « Ajouter à mon agenda », Apple et autres).
  lieu: "Île-d'Aix, 17123 Charente-Maritime",
  // Statistiques de visites (GoatCounter, sans cookie) : mettre ici le code choisi
  // à l'inscription sur goatcounter.com (ex. "mariage-adele-thibault"). Vide = pas de suivi.
  goatcounter: "duf",
  emailsRsvp: ["dufresne.thibault@gmail.com", "adele.et.thibault@gmail.com"],
  // Seule adresse affichée sur le site (section Contact et texte sous le formulaire RSVP).
  // Les réponses RSVP partent quand même vers toutes les adresses de emailsRsvp.
  emailAffiche: "adele.et.thibault@gmail.com",
  rsvpDirect: {
    actif: true,
    endpoint: "https://formsubmit.co/ajax/dufresne.thibault@gmail.com",
    copie: "adele.et.thibault@gmail.com"
  },
  // Google Sheet (optionnel) : voir README, section « Enregistrer chaque RSVP dans une Google Sheet ».
  // Envoi des réponses RSVP vers la Google Sheet « Réponses RSVP — Mariage Adèle & Thibault »
  // (programme gsheet-rsvp.gs). Si gsheetEndpoint est renseigné, il remplace FormSubmit.
  gsheetEndpoint: "https://script.google.com/macros/s/AKfycbwBfCNaXx-33xaKr601c7v-BaCBkmrNAB_F9a7E2Z4H08fxcBkvxKfuaP9enuoRIriXHw/exec",
  gsheetSecret: "rsvp-653e2614ac78149602911bb8",
  // Numéros de la section Contact, affichés seulement après un clic sur « Afficher nos numéros ».
  // Découpés en morceaux pour ne pas être repérés par les robots qui collectent les numéros.
  // Liste vide = aucun bouton ni numéro.
  telephones: [
    { nom: "Adèle", numero: ["+33", "6", "72", "92", "14", "96"] },
    { nom: "Thibault", numero: ["+33", "6", "06", "84", "26", "38"] }
  ],
  dateLimiteRsvp: "31 janvier 2027",
  // true : le programme ci-dessous est conservé mais pas affiché ; un message « en construction » le remplace.
  // Passez à false pour afficher le programme.
  programmeEnConstruction: true,
  // Section Organisation : un bloc par jour du week-end. Ces blocs remplacent l'encadré
  // « Programme en construction » ; le programme détaillé ci-dessous reste gardé en mémoire.
  weekEnd: {
    intro: "Nous avons hâte de partager ce week-end avec vous\u00a0!",
    // Phrase affichée sous le bloc du programme.
    conseil: "L'organisation précise vous sera communiquée avec le faire-part. Nous vous conseillons d'arriver dès le vendredi soir pour profiter pleinement de l'île\u00a0!",
    journees: [
      {
        titre: "La cérémonie",
        date: "Samedi 12 juin 2027",
        texte: "La cérémonie aura lieu dans la journée puis la soirée se poursuivra jusqu'au bout de la nuit !"
      },
      {
        titre: "Le brunch",
        date: "Dimanche 13 juin 2027",
        texte: "Le lendemain, on brunch."
      }
    ]
  },
  // Lieux à préciser : remplacez "lieu" et "detail" par les informations définitives.
  programme: [
    { heure: "15:30", titre: "Accueil des invités", lieu: "Île-d'Aix — lieu précisé prochainement", detail: "Merci d'arriver 30 minutes avant le début de la cérémonie. Pensez à l'horaire du bateau depuis Fouras." },
    { heure: "16:00", titre: "Cérémonie civile", lieu: "Lieu précisé prochainement", detail: "Merci de vous munir d'une pièce d'identité." },
    { heure: "17:30", titre: "Cocktail de bienvenue", lieu: "Lieu précisé prochainement", detail: "Vin d'honneur et photos de groupe." },
    { heure: "20:00", titre: "Dîner de fête", lieu: "Lieu précisé prochainement", detail: "Menu servi à table, avec options végétariennes sur demande." },
    { heure: "23:00", titre: "Soirée dansante", lieu: "Lieu précisé prochainement", detail: "Jusqu'au bout de la nuit, avec gâteau de minuit." }
  ],
  hebergement: [
    { nom: "La maison familiale", adresse: "Place d'Austerlitz", info: "Chambres disponibles pour une nuit seulement (sdb communes).", lien: "https://iledaix.fr/la-maison-familiale" },
    { nom: "Hôtel Napoléon", adresse: "Rue Gourgaud", info: "18 chambres au cœur du village", lien: "https://hotel-ile-aix.com/" },
    { nom: "Logements Chaudet", adresse: "Un peu partout sur l'ile", info: "Logements meublés réservés pour les invités du mariage.", lien: "https://www.locations-saisonnieres-iledaix.com/" },
    { nom: "Pierre & Vacances — Le Fort de la Rade", adresse: "Proche du port", info: "Appartements dans l'enceinte fortifiée. Il y a aussi le camping pour les braves...", lien: "https://www.pierreetvacances.com/fr-fr/fp_IXF_location-residence-le-fort-de-la-rade" },
    { nom: "Location de logements", adresse: "Un peu partout sur l'ile", info:"Vous pouvez aussi trouver d'autres logements sur Airbnb ou d'autres sites de location", lien: "https://www.airbnb.fr" } 
  ],
  // Bloc « Se déplacer » : une sous-partie par mode de déplacement (titre en rouge).
  seDeplacer: [
    {
      titre: "À pied",
      texte: "L'île d'Aix est entièrement piétonne\u00a0: aucun véhicule motorisé n'y est autorisé. Vous pourrez garer votre voiture au parking du port de Fouras, puis prendre le bateau."
    },
    {
      titre: "À vélo",
      // Le mot « vélo » du titre ouvre ce lien au clic, sans aucun signe visible de lien.
      lienCache: { mot: "vélo", url: "https://flamme-rouge-7ncf.onrender.com/?secret=fete-iledaix0627" },
      texte: "Il y a possiblité de louer des vélos mais l'ile fait 3km de long, c'est faisable à pied !"
    }
  ],
  // Bloc « Venir sur l'île » (section Organisation).
  venirSurIle: {
    fouras: {
      titre: "Depuis Fouras (pointe de la Fumée)",
      traversee: "traversée d'environ 20 minutes.",
      infos: [
        "Vendredi soir : dernier départ de Fouras à 18:45.",
        "Samedi matin : Premier départ 08:15 puis 10:15, 11:30, 14:45."
      ],
      lien: { texte: "Horaires et réservation du bateau Fouras – Île d'Aix", url: "https://www.liaison-maritime-fouras-aix.com/horaires/" }
    },
    laRochelle: {
      titre: "Depuis La Rochelle (Vieux-Port)",
      traversee: "Traversée d'environ 1 heure (avec passage par le fort Boyard ! ):",
      compagnies: [
        { nom: "Inter-Îles", url: "https://www.inter-iles.com/" },
        { nom: "Navipromer", url: "https://www.navipromer.com/" }
      ]
    }
  },
  // Petit Google Maps : vue satellite sans libellés (t=k), centrée sur le milieu de l'île (ll), zoom 13.
  lienCarte: "https://www.google.com/maps?ll=46.0174,-1.1665&z=13&t=k&output=embed",
  organisateurs: "Pour toute question, écrivez-nous ou appelez-nous, nous vous répondrons avec plaisir."
};
