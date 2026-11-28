export interface BookChapterSection {
  id: string;
  chapitres: string;
  titre: string;
  resume: string;
  pointsCles: string[];
  encadrePratique: string;
}

/**
 * Contenu structuré en lecture seule de l'ouvrage de référence
 * « 3W, UN BITCOIN — Double guide pour comprendre le Web3 et la finance décentralisée »
 * d'AGODO Koffi Vergès (ISBN 979-10-990622-1-5).
 *
 * Aucun téléchargement, aucune impression, aucune URL PDF publique :
 * le livre reste en vente sur https://www.3wunbitcoin.com.
 */
export const BOOK_CHAPTERS: BookChapterSection[] = [
  {
    id: "ch-1-3",
    chapitres: "Chapitres 1 à 3",
    titre: "Pourquoi la blockchain, crypto, Bitcoin et Ethereum",
    resume:
      "Comprendre sans jargon comment fonctionne un registre partagé, pourquoi on parle de chaîne de blocs, le rôle du consensus et la différence fondamentale entre Bitcoin et Ethereum.",
    pointsCles: [
      "Le grand livre (ledger) est un registre partagé des transactions que plusieurs participants peuvent vérifier indépendamment, sans qu'une banque unique ne puisse modifier ou effacer l'historique.",
      "On parle de chaîne de blocs parce que chaque bloc est relié cryptographiquement au précédent : tenter de modifier un ancien bloc casse la suite de la chaîne.",
      "Le consensus est le mécanisme qui permet aux participants du réseau de s'accorder sur le même état du registre, sans autorité centrale.",
      "Bitcoin est conçu avant tout comme une ancre de valeur rare et résistante à la censure ; Ethereum agit comme un ordinateur mondial programmable capable d'exécuter des applications (smart contracts).",
    ],
    encadrePratique:
      "À retenir : une blockchain n'est ni un coffre qui rend les prix stables, ni un groupe privé invisible. C'est un registre public, vérifiable et horodaté.",
  },
  {
    id: "ch-4",
    chapitres: "Chapitre 4",
    titre: "Premier achat en sécurité, KYC et mobile money",
    resume:
      "Entrer dans la crypto depuis l'Afrique francophone grâce au mobile money, comprendre la vérification d'identité (KYC) et éviter les faux intermédiaires.",
    pointsCles: [
      "Avant un premier achat sur une plateforme régulée ou connue, le KYC (Know Your Customer) sert à vérifier l'identité du client — jamais à demander votre phrase secrète.",
      "Le mobile money est la porte d'entrée concrète : il permet de passer d'un moyen de paiement déjà utilisé au quotidien vers la crypto, via une plateforme reconnue que vous choisissez vous-même.",
      "Le mobile money ne remplace pas un wallet personnel et ne permet jamais d'annuler une transaction blockchain une fois confirmée.",
      "Si quelqu'un vous écrit en privé (« envoie le mobile money sur ce numéro, je t'achète le bitcoin »), il faut refuser immédiatement et passer par une plateforme choisie par vous-même.",
    ],
    encadrePratique:
      "Réflexe sécurité : aucun support, aucun formateur, aucun partenaire de paiement ne demandera votre phrase secrète ni un virement mobile money sur un numéro personnel en message privé.",
  },
  {
    id: "ch-5-7",
    chapitres: "Chapitres 5 à 7",
    titre: "Wallet, clés, frais, réseaux, connexion et signature",
    resume:
      "Maîtriser la garde personnelle de ses actifs, comprendre la différence entre adresse publique, clé privée et phrase secrète, et distinguer connecter, approuver et signer.",
    pointsCles: [
      "« Pas tes clés, pas tes pièces » : si vous ne contrôlez pas vos clés privées, vous ne contrôlez pas vraiment vos crypto-actifs.",
      "Hot wallet vs Cold wallet : un hot wallet (Phantom, Solflare, Backpack) est connecté à Internet pour l'usage courant ; un cold wallet garde les clés hors ligne pour une sécurité renforcée.",
      "La phrase secrète (seed phrase de 12 ou 24 mots) permet de retrouver votre wallet et vos fonds. Elle se note hors ligne sur papier, ne se partage jamais et ne se sauvegarde ni en photo ni dans un message.",
      "Pour recevoir des fonds, on partage uniquement son adresse publique — jamais la clé privée ni la phrase secrète.",
      "Le réseau fait partie du paiement : envoyer vers la bonne adresse mais sur le mauvais réseau peut bloquer ou faire perdre les fonds définitivement.",
      "Les frais de réseau (gas) paient l'inscription de la transaction sur la blockchain. Une transaction confirmée est irréversible : aucun support ne peut annuler une erreur d'adresse.",
      "Connecter son wallet à une application montre simplement votre adresse (sans autoriser de dépense). Signer un message prouve votre identité. Approuver (allowance) autorise un programme à prélever des jetons, parfois sans plafond clair : toujours vérifier avant d'accepter.",
    ],
    encadrePratique:
      "Pour les designers et builders : ces chapitres 5 à 7 sont indispensables pour concevoir des écrans de connexion, d'approbation et de signature clairs et honnêtes.",
  },
  {
    id: "ch-8",
    chapitres: "Chapitre 8",
    titre: "Bases de la finance décentralisée (DeFi) et risques",
    resume:
      "Comprendre les stablecoins, les prêts sur-collatéralisés, la liquidation automatique et pourquoi un rendement élevé cache toujours un risque.",
    pointsCles: [
      "Un stablecoin qui vise un dollar n'est pas un billet dans votre poche : sa valeur repose sur une promesse de réserve (dollars/bons courts) ou sur un mécanisme logiciel qui peut casser (décrochage / depeg).",
      "En DeFi, un prêt garanti fonctionne par programme : si la valeur de la garantie baisse trop par rapport au seuil du protocole, le logiciel vend automatiquement la garantie (liquidation) sans vous appeler.",
      "Un taux de rendement très élevé n'est jamais « plus sûr » : il rémunère des risques réels (faille de contrat, baisse de prix, oracle défaillant ou rémunération financée par de nouveaux entrants).",
    ],
    encadrePratique:
      "Après le livre, le parcours « Aller plus loin en finance décentralisée » (5 leçons dédiées sur la plateforme) détaille avec des chiffres la tokenisation, la tokenomics, les stablecoins, les liquidations et les DAO.",
  },
  {
    id: "ch-9",
    chapitres: "Chapitre 9",
    titre: "Web3, propriété numérique et NFT",
    resume:
      "Passer de l'Internet « lire et écrire » à l'Internet « lire, écrire et posséder », et comprendre ce qu'est vraiment un NFT.",
    pointsCles: [
      "Le passage de « lire et écrire » (Web2) à « lire, écrire et posséder » (Web3) signifie que l'utilisateur peut détenir directement un actif numérique dans son propre wallet, plutôt que de le laisser sur la plateforme d'un tiers.",
      "Un NFT est d'abord un titre de propriété ou d'attestation numérique vérifiable sur le registre — pas une promesse de revente plus chère, ni un diplôme d'État.",
      "Pour les créateurs, écoles et organismes, un NFT non-transférable (Soulbound) permet de prouver publiquement un droit ou une réussite sans possibilité de cession frauduleuse.",
    ],
    encadrePratique:
      "Exemple concret : le certificat délivré sur cette plateforme après réussite à l'examen (28/30) ou via une école partenaire est vérifiable publiquement sur /verifier.",
  },
  {
    id: "ch-10-12",
    chapitres: "Chapitres 10 à 12",
    titre: "Lire un projet, tokenomics, signaux d'alerte et arnaques",
    resume:
      "Analyser l'économie d'un jeton sans céder au FOMO et reconnaître les menaces principales : phishing, drainers et rug pulls.",
    pointsCles: [
      "Avant de faire confiance à un jeton, il faut vérifier combien de jetons existent au maximum, qui les reçoit et selon quel calendrier de déblocage (vesting) ils arrivent sur le marché.",
      "Signal d'arrêt absolu : un rendement quotidien garanti payé par les nouveaux arrivants, l'absence de plafond ou la pression d'urgence (« ça ferme ce soir »).",
      "Le FOMO (Fear Of Missing Out) est la peur de rater une hausse qui pousse à acheter sans lire les règles.",
      "Le phishing (faux message ou faux site volant vos accès) est la menace numéro un. Un faux site qui imite une application légitime pour vous faire approuver un transfert vidé de force est un drainer.",
      "Un rug pull survient lorsqu'un projet lève des fonds puis retire brutalement la liquidité, empêchant les détenteurs de sortir.",
    ],
    encadrePratique:
      "Règle d'or du livre : ne jamais risquer plus que l'argent que vous pouvez vous permettre de perdre, et ne jamais emprunter pour spéculer.",
  },
  {
    id: "ch-13",
    chapitres: "Chapitre 13 et feuille de route",
    titre: "Agir dans le Web3 et check-lists avant chaque geste",
    resume:
      "Transformer vos acquis en réflexes durables avant chaque transaction, chaque connexion d'application et chaque étape professionnelle.",
    pointsCles: [
      "Check-list avant d'envoyer des fonds : vérifier l'adresse caractère par caractère (début et fin), vérifier le réseau sélectionné, et s'assurer que personne ne vous presse.",
      "Séparer ses usages : un wallet dédié au quotidien / tests et un stockage hors ligne pour les réserves importantes.",
      "Toujours relier les bases du Web3 à son métier d'origine (droit, finance, commerce, design, informatique, communication…) plutôt que de chercher un gain rapide.",
      "Une fois ces 7 blocs maîtrisés, vous pouvez passer gratuitement l'examen officiel du livre (30 questions, 28 bonnes réponses requises pour débloquer l'émission du certificat à 5 $ en SOL).",
    ],
    encadrePratique:
      "Félicitations ! Une fois tous les chapitres lus, l'examen de 30 questions de « 3W, UN BITCOIN » est débloqué.",
  },
];
