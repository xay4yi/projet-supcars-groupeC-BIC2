export const labels = {
  fr: {
    home: "Accueil",
    catalogue: "Catalogue",
    about: "À propos",
    contact: "Contact",
    eyebrow: "Informations",
    rentalConditions: "Conditions de location",
    terms: "Conditions générales",
    fees: "Frais et pénalités",
    faq: "FAQ",
    privacy: "Politique de confidentialité",
    termsOfUse: "Conditions d'utilisation",
    tagline: "Le luxe à votre portée",
    intro:
      "Consultez les informations SupCars. Les documents marqués comme modèles ne remplacent pas des conditions juridiques vérifiées.",
    notFound: "Cette page d'information n'existe pas.",
    chooseLanguage: "Choisir la langue",
    mainNavigation: "Navigation principale",
    documentNavigation: "Pages d'information",
  },
  en: {
    home: "Home",
    catalogue: "Catalogue",
    about: "About us",
    contact: "Contact",
    eyebrow: "Information",
    rentalConditions: "Rental conditions",
    terms: "Terms and conditions",
    fees: "Fees and penalties",
    faq: "FAQ",
    privacy: "Privacy policy",
    termsOfUse: "Terms of use",
    tagline: "Luxury within reach",
    intro:
      "SupCars information. Documents marked as templates are not a substitute for reviewed legal terms.",
    notFound: "This information page does not exist.",
    chooseLanguage: "Select language",
    mainNavigation: "Main navigation",
    documentNavigation: "Information pages",
  },
};

export const documents = {
  "conditions-location": {
    key: "rentalConditions",
    fr: {
      intro:
        "Projet de conditions de location. Les conditions définitives doivent être communiquées au client avant toute réservation confirmée.",
      sections: [
        {
          heading: "Conducteurs autorisés",
          body: "Seuls les conducteurs inscrits au contrat peuvent conduire. Le contenu actuel du site indique un âge minimum de 21 ans et un permis détenu depuis au moins 2 ans. Les éventuelles restrictions propres à un véhicule sont à compléter.",
        },
        {
          heading: "Réservation et documents",
          body: "La demande en ligne ne vaut pas confirmation. La réservation est confirmée selon les modalités communiquées par SupCars. Les documents à présenter, les délais et les moyens de paiement sont à compléter avant publication.",
        },
        {
          heading: "Prix, dépôt et assurance",
          body: "Le tarif, le dépôt de garantie, le kilométrage inclus, la franchise et les options applicables doivent être indiqués sur la fiche du véhicule et dans le contrat. Les montants et modalités définitifs sont à compléter.",
        },
        {
          heading: "Remise et retour du véhicule",
          body: "Les lieux, horaires, état des lieux, niveau de carburant ou de charge et procédure de restitution sont à préciser dans le contrat de location.",
        },
        {
          heading: "Annulation, dommages et retards",
          body: "Les règles d'annulation, de retard, de dommages et de restitution du dépôt doivent être complétées et acceptées avant confirmation de la réservation.",
        },
      ],
    },
    en: {
      intro:
        "Draft rental conditions. Final terms must be provided to the customer before any booking is confirmed.",
      sections: [
        {
          heading: "Authorized drivers",
          body: "Only drivers named in the rental agreement may drive. The current website states a minimum age of 21 and a driving licence held for at least 2 years. Any vehicle-specific restrictions must be added.",
        },
        {
          heading: "Booking and documents",
          body: "An online request is not a confirmed booking. Confirmation follows the process communicated by SupCars. Required documents, deadlines and payment methods must be completed before publication.",
        },
        {
          heading: "Price, deposit and insurance",
          body: "The applicable rate, security deposit, included mileage, deductible and options must appear on the vehicle page and in the rental agreement. Final amounts and terms remain to be completed.",
        },
        {
          heading: "Vehicle handover and return",
          body: "Pickup and return locations, times, condition reports, fuel or charge levels and return procedures must be specified in the rental agreement.",
        },
        {
          heading: "Cancellation, damage and delays",
          body: "Cancellation, delay, damage and deposit-return rules must be completed and accepted before a booking is confirmed.",
        },
      ],
    },
  },
  "conditions-generales": {
    key: "terms",
    fr: {
      intro:
        "Modèle de conditions générales pour le site et les demandes de location.",
      sections: [
        {
          heading: "Éditeur",
          body: "L'identité juridique de l'exploitant, l'adresse légale, le registre compétent et les coordonnées officielles doivent être renseignés et validés avant publication.",
        },
        {
          heading: "Demandes de réservation",
          body: "Les informations affichées sur le site ne constituent pas une confirmation de disponibilité. Le contrat de location et la confirmation écrite préciseront le véhicule, les dates, le prix et les conditions applicables.",
        },
        {
          heading: "Paiement et dépôt",
          body: "Les moyens de paiement, échéances, devise, règles de remboursement et conditions de dépôt sont à compléter dans le contrat et les informations précontractuelles.",
        },
        {
          heading: "Responsabilité et réclamations",
          body: "Les règles de responsabilité, de traitement des réclamations et de résolution des litiges doivent être rédigées et vérifiées selon le droit applicable.",
        },
        {
          heading: "Droit applicable",
          body: "Juridiction et droit applicable : à compléter après validation juridique.",
        },
      ],
    },
    en: {
      intro:
        "Template terms and conditions for the website and rental requests.",
      sections: [
        {
          heading: "Publisher",
          body: "The operator's legal identity, registered address, competent registry and official contact details must be completed and validated before publication.",
        },
        {
          heading: "Booking requests",
          body: "Information on the website does not confirm availability. The rental agreement and written confirmation will specify the vehicle, dates, price and applicable terms.",
        },
        {
          heading: "Payment and deposit",
          body: "Payment methods, due dates, currency, refund rules and deposit terms must be completed in the agreement and pre-contract information.",
        },
        {
          heading: "Liability and complaints",
          body: "Liability, complaint-handling and dispute-resolution rules must be drafted and reviewed under the applicable law.",
        },
        {
          heading: "Applicable law",
          body: "Jurisdiction and governing law: to be completed after legal review.",
        },
      ],
    },
  },
  "frais-penalites": {
    key: "fees",
    fr: {
      intro:
        "Les montants ci-dessous sont des champs à compléter. Ne publiez pas cette page tant que les tarifs ne correspondent pas au contrat et à la grille de prix.",
      sections: [
        {
          heading: "Kilométrage supplémentaire",
          body: "Tarif par kilomètre au-delà du forfait inclus : à compléter par véhicule ou catégorie.",
        },
        {
          heading: "Retard de restitution",
          body: "Délai de tolérance, mode de calcul et frais éventuels : à compléter.",
        },
        {
          heading: "Dommages, nettoyage et perte de clés",
          body: "Procédure d'évaluation, justificatifs et frais applicables : à compléter.",
        },
        {
          heading: "Amendes, péages et frais administratifs",
          body: "Traitement des amendes et péages, frais administratifs et délais de notification : à compléter.",
        },
        {
          heading: "Annulation et modification",
          body: "Délais et éventuels frais selon la date d'annulation ou de modification : à compléter.",
        },
      ],
    },
    en: {
      intro:
        "The amounts below are placeholders. Do not publish this page until the fees match the agreement and price list.",
      sections: [
        {
          heading: "Additional mileage",
          body: "Rate per kilometre above the included allowance: to be completed by vehicle or category.",
        },
        {
          heading: "Late return",
          body: "Grace period, calculation method and any applicable fee: to be completed.",
        },
        {
          heading: "Damage, cleaning and lost keys",
          body: "Assessment process, supporting documents and applicable fees: to be completed.",
        },
        {
          heading: "Fines, tolls and administration",
          body: "Handling of fines and tolls, administration fees and notification deadlines: to be completed.",
        },
        {
          heading: "Cancellation and changes",
          body: "Deadlines and any fees based on the cancellation or change date: to be completed.",
        },
      ],
    },
  },
  faq: {
    key: "faq",
    fr: {
      intro:
        "Réponses générales. Les informations propres à une voiture et au contrat signé prévalent.",
      sections: [
        {
          heading: "Qui peut conduire ?",
          body: "Les conducteurs doivent être autorisés par le contrat. Le contenu actuel du site indique au moins 21 ans et un permis détenu depuis au moins 2 ans; confirmez les restrictions propres au véhicule.",
        },
        {
          heading: "Quel dépôt de garantie prévoir ?",
          body: "Le montant dépend du véhicule et doit figurer sur sa fiche et dans la confirmation de réservation.",
        },
        {
          heading: "Le kilométrage et l'assurance sont-ils inclus ?",
          body: "Le forfait kilométrique, l'assurance, la franchise et les options varient selon l'offre; vérifiez les montants affichés et le contrat.",
        },
        {
          heading: "Quand ma réservation est-elle confirmée ?",
          body: "Une demande est confirmée lorsque SupCars vous envoie une confirmation écrite. Les délais de réponse sont à préciser.",
        },
      ],
    },
    en: {
      intro:
        "General answers. Vehicle-specific information and the signed rental agreement take precedence.",
      sections: [
        {
          heading: "Who may drive?",
          body: "Drivers must be authorized under the agreement. The current website states a minimum age of 21 and a licence held for at least 2 years; confirm vehicle-specific restrictions.",
        },
        {
          heading: "What security deposit applies?",
          body: "The amount depends on the vehicle and must be shown on its page and in the booking confirmation.",
        },
        {
          heading: "Are mileage and insurance included?",
          body: "Mileage allowance, insurance, deductible and options vary by offer; check the displayed amounts and the agreement.",
        },
        {
          heading: "When is my booking confirmed?",
          body: "A request is confirmed when SupCars sends written confirmation. Response times remain to be specified.",
        },
      ],
    },
  },
  confidentialite: {
    key: "privacy",
    fr: {
      intro:
        "Modèle de politique de confidentialité. Complétez et validez les informations de traitement avant publication.",
      sections: [
        {
          heading: "Responsable du traitement",
          body: "Identité du responsable du traitement, adresse et contact dédiés à la protection des données : à compléter et à valider avant publication.",
        },
        {
          heading: "Données et finalités",
          body: "Le site peut traiter les coordonnées fournies dans les formulaires, les données de compte, les demandes de location et les informations techniques nécessaires au fonctionnement. Finalités et bases légales : à confirmer pour chaque traitement.",
        },
        {
          heading: "Cookies et services tiers",
          body: "Le cookie de session permet de rester connecté ; il expire à la déconnexion ou après la durée configurée (7 jours par défaut). Le navigateur conserve aussi la langue, la devise et une indication pour la navigation administrateur. Aucun outil de statistiques ou de publicité n'est actuellement configuré. Les services tiers, notamment l'hébergement, la messagerie, le service de taux de change et le catalogue de véhicules, ainsi que leurs transferts éventuels, sont à préciser avant publication.",
        },
        {
          heading: "Durées de conservation",
          body: "Durée applicable à chaque catégorie de données : à compléter selon les obligations légales et les besoins documentés.",
        },
        {
          heading: "Vos droits",
          body: "Les demandes d'accès, de rectification, d'effacement, de limitation ou d'opposition peuvent être adressées au contact de protection des données à compléter. Autorité de contrôle compétente : à préciser.",
        },
      ],
    },
    en: {
      intro:
        "Privacy policy template. Complete and review the processing information before publication.",
      sections: [
        {
          heading: "Controller",
          body: "Data controller identity, address and dedicated data-protection contact: to be completed and validated before publication.",
        },
        {
          heading: "Data and purposes",
          body: "The website may process contact details submitted in forms, account data, rental requests and technical information needed to operate the service. Purposes and legal bases must be confirmed for each activity.",
        },
        {
          heading: "Cookies and third parties",
          body: "The session cookie keeps users signed in; it expires on logout or after the configured period (7 days by default). The browser also stores the language, currency and an indicator for administrator navigation. No analytics or advertising tools are currently configured. Third-party services, including hosting, email, the exchange-rate service and the vehicle catalogue, and any data transfers must be specified before publication.",
        },
        {
          heading: "Retention periods",
          body: "Retention period for each data category: to be completed based on legal obligations and documented needs.",
        },
        {
          heading: "Your rights",
          body: "Requests for access, correction, deletion, restriction or objection may be sent to the data-protection contact to be completed. Competent supervisory authority: to be specified.",
        },
      ],
    },
  },
  "conditions-utilisation": {
    key: "termsOfUse",
    fr: {
      intro:
        "Règles provisoires applicables à la consultation du site. Les champs juridiques restent à valider.",
      sections: [
        {
          heading: "Utilisation du site",
          body: "L'utilisateur s'engage à fournir des informations exactes et à ne pas perturber le fonctionnement du site ni tenter d'accéder à des espaces non autorisés.",
        },
        {
          heading: "Contenus et propriété intellectuelle",
          body: "Les droits sur les textes, marques, images et éléments graphiques doivent être confirmés par leur titulaire. Toute réutilisation non autorisée est interdite.",
        },
        {
          heading: "Disponibilité et liens externes",
          body: "Les véhicules, prix et disponibilités doivent être confirmés avant réservation. Les conditions relatives aux interruptions et aux liens externes sont à compléter.",
        },
        {
          heading: "Modifications et droit applicable",
          body: "Date d'entrée en vigueur, modalités de modification, droit applicable et juridiction : à compléter après validation juridique.",
        },
      ],
    },
    en: {
      intro:
        "Provisional rules for using the website. Legal fields remain subject to review.",
      sections: [
        {
          heading: "Using the website",
          body: "Users must provide accurate information, must not disrupt the website and must not attempt to access unauthorized areas.",
        },
        {
          heading: "Content and intellectual property",
          body: "Rights to text, trademarks, images and graphics must be confirmed by their owner. Unauthorized reuse is prohibited.",
        },
        {
          heading: "Availability and external links",
          body: "Vehicles, prices and availability must be confirmed before booking. Terms regarding outages and external links remain to be completed.",
        },
        {
          heading: "Changes and governing law",
          body: "Effective date, change process, governing law and jurisdiction: to be completed after legal review.",
        },
      ],
    },
  },
};
