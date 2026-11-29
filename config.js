const CONFIG = {
  prenom1: "Adèle",
  prenom2: "Thibault",
  date: "2027-06-12T16:00:00+02:00",
  lieu: "Île-d'Aix, 17123 Charente-Maritime",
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
  gsheetEndpoint: "",
  gsheetSecret: "",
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
  // Lieux à préciser : remplacez "lieu" et "detail" par les informations définitives.
  programme: [
    { heure: "15 h 30", titre: "Accueil des invités", lieu: "Île-d'Aix — lieu précisé prochainement", detail: "Merci d'arriver 30 minutes avant le début de la cérémonie. Pensez à l'horaire du bateau depuis Fouras." },
    { heure: "16 h 00", titre: "Cérémonie civile", lieu: "Lieu précisé prochainement", detail: "Merci de vous munir d'une pièce d'identité." },
    { heure: "17 h 30", titre: "Cocktail de bienvenue", lieu: "Lieu précisé prochainement", detail: "Vin d'honneur et photos de groupe." },
    { heure: "20 h 00", titre: "Dîner de fête", lieu: "Lieu précisé prochainement", detail: "Menu servi à table, avec options végétariennes sur demande." },
    { heure: "23 h 00", titre: "Soirée dansante", lieu: "Lieu précisé prochainement", detail: "Jusqu'au bout de la nuit, avec gâteau de minuit." }
  ],
  hebergement: [
    { nom: "La maison familiale", adresse: "Île-d'Aix — adresse transmise avec l'invitation", info: "Chambres disponibles chez la famille d'Adèle & Thibault — écrivez-nous pour réserver la vôtre.", lien: "" },
    { nom: "Hôtel Napoléon", adresse: "Rue Gourgaud, Île-d'Aix, 17123", info: "18 chambres au cœur du village, bloc réservé au nom du mariage. Aucun véhicule sur l'île : parking réservé au port de Fouras.", lien: "https://hotel-ile-aix.com/" },
    { nom: "Logements Chaudet", adresse: "Île-d'Aix", info: "Logements meublés réservés pour les invités du mariage — lien à compléter.", lien: "" },
    { nom: "Pierre & Vacances — Le Fort de la Rade", adresse: "Île-d'Aix, à 300 m de l'embarcadère", info: "Appartements et maisons dans l'enceinte fortifiée, piscine en saison. Meilleur prix garanti sur le site officiel.", lien: "https://www.pierreetvacances.com/fr-fr/fp_IXF_location-residence-le-fort-de-la-rade" }
  ],
  transport: "L'île d'Aix est entièrement piétonne : aucun véhicule motorisé n'est autorisé sur l'île. Vous pourrez garez votre voiture au parking du port de Fouras (pointe de la Fumée), puis prendre le bateau pour la traversée (environ 25 minutes).",
  // Affiché sous le texte « Se déplacer ».
  velos: "Il y a possiblité de louer des vélos mais l'ile fait 3km de long, c'est faisable à pied !.",
  // Bloc « Venir sur l'île » (section Organisation).
  venirSurIle: {
    fouras: {
      titre: "Depuis Fouras (pointe de la Fumée)",
      traversee: "Bateau toute l'année, traversée d'environ 25 minutes.",
      infos: [
        "Vendredi soir : dernier départ de Fouras à 18 h 45.",
        // Remplacez cette ligne par les heures réelles dès la publication des horaires 2027,
        // ex. "Samedi matin : départs de Fouras à 7 h 30, 9 h 00 et 11 h 45."
        "Samedi matin : horaires de juin 2027 publiés début 2027 (ils changent chaque jour selon les marées)."
      ],
      lien: { texte: "Horaires et réservation du bateau Fouras – Île d'Aix", url: "https://www.liaison-maritime-fouras-aix.com/horaires/" }
    },
    laRochelle: {
      titre: "Depuis La Rochelle (Vieux-Port)",
      traversee: "Traversée d'environ 1 heure, en saison, avec :",
      compagnies: [
        { nom: "Inter-Îles", url: "https://www.inter-iles.com/" },
        { nom: "Navipromer", url: "https://www.navipromer.com/" }
      ]
    }
  },
  lienCarte: "https://www.google.com/maps?q=%C3%8Ele-d%27Aix%2C+17123+Charente-Maritime&z=14&output=embed",
  organisateurs: "Pour toute question, écrivez-nous ou appelez-nous, nous vous répondrons avec plaisir."
};
