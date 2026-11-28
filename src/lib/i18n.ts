import type { Language } from "@/components/AppPreferences";

const en: Record<string, string> = {
  Orientation: "Career paths",
  "Livre 3W": "3W Book",
  "Leçons DeFi": "DeFi lessons",
  Certificats: "Certificates",
  Entreprises: "Businesses",
  Vérifier: "Verify",
  "Orientation Web3 • 3W, UN BITCOIN • Certificats Solana":
    "Web3 careers • 3W, UN BITCOIN • Solana certificates",
  "Apprenant": "Learner",
  "Formateur d'école": "School trainer",
  "Formateur d’une école": "School trainer",
  "Actualiser le solde Devnet": "Refresh Devnet balance",
  "1 SOL Devnet crédité !": "1 Devnet SOL credited!",
  "Faucet RPC limité : utilisez faucet.solana.com pour recevoir des SOL Devnet.":
    "RPC faucet is rate-limited. Use faucet.solana.com to receive Devnet SOL.",
  "Airdrop 1 SOL (Devnet)": "Airdrop 1 SOL (Devnet)",
  "Plateforme d’orientation Web3 & Certificats Solana — Autour de « 3W, UN BITCOIN » (AGODO Koffi Vergès)":
    "Web3 Career Guidance & Solana Certificates — Based on “3W, UN BITCOIN” (AGODO Koffi Vergès)",
  "Contenu éducatif uniquement — pas un conseil en investissement. Les certificats Solana ne sont pas des diplômes d’État ; leur authenticité se vérifie sur":
    "Educational content only — not investment advice. Solana certificates are not state diplomas; verify their authenticity at",
  "Vérifier un certificat": "Verify a certificate",
  "Consultation entreprises": "Business consultation",
  "3W Plateforme Édu": "3W Education Platform",
  "Changer la langue": "Change language",
  "Passer en anglais": "Switch to English",
  "Passer en français": "Switch to French",
  "Passer en mode clair": "Switch to light mode",
  "Passer en mode sombre": "Switch to dark mode",
  "Mode clair": "Light mode",
  "Mode sombre": "Dark mode",
  "l'orientation métier Web3": "Web3 career guidance",
  "la lecture de 3W, UN BITCOIN": "reading 3W, UN BITCOIN",
  "la formation finance décentralisée": "decentralized finance training",
  "Lecture seule intégrée • Aucun téléchargement ni impression":
    "Embedded read-only access • No downloads or printing",
  "Progression lecture": "Reading progress",
  "blocs": "sections",
  "Passer l’examen du livre (30 questions)": "Take the book exam (30 questions)",
  "Passer l'examen du livre (30 questions)": "Take the book exam (30 questions)",
  "Parcourez les 7 blocs du livre pour débloquer l'examen officiel (30 questions, 28/30 requis).":
    "Read all 7 sections to unlock the official exam (30 questions; 28/30 required).",
  "Chapitres pour les bases": "Chapters covering the essentials",
  "Acheter l'ouvrage complet sur 3wunbitcoin.com":
    "Buy the complete book at 3wunbitcoin.com",
  "LECTURE SEULE • ©": "READ ONLY • ©",
  "Chapitre précédent": "Previous chapter",
  "Chapitre suivant": "Next chapter",
  "Confirmer la fin de lecture": "Confirm reading completion",
  "Après le livre : les 5 leçons « Aller plus loin en finance décentralisée »":
    "After the book: 5 lessons in “Going Further in Decentralized Finance”",
  "Tokenisation & RWA, tokenomics, stablecoins, risques DeFi et DAO — avec cours vérifiés du catalogue.":
    "Tokenization & RWA, tokenomics, stablecoins, DeFi risks, and DAOs—with courses verified in the catalogue.",
  "Ouvrir les 5 leçons DeFi": "Open the 5 DeFi lessons",
  "Page publique de vérification (/verifier)": "Public verification page (/verifier)",
  "Vérifier l'authenticité d'un certificat Solana":
    "Verify the authenticity of a Solana certificate",
  "Vérifier l’authenticité d’un certificat Solana":
    "Verify the authenticity of a Solana certificate",
  "Un PDF seul peut être imité. Collez ici l'identifiant public (ex. CERT-2026-XXXXXX) pour relire le registre, contrôler les deux signatures numériques (formateur + apprenant) et ouvrir la transaction Solana.":
    "A PDF can be forged. Enter the public ID here (e.g. CERT-2026-XXXXXX) to check the registry, verify both digital signatures (trainer + learner), and open the Solana transaction.",
  "Collez l'identifiant du certificat (ex. CERT-2026-A1B2C3)":
    "Enter the certificate ID (e.g. CERT-2026-A1B2C3)",
  "Derniers certificats émis :": "Recently issued certificates:",
  "CERTIFICAT RÉVOQUÉ — Le": "CERTIFICATE REVOKED — On",
  "Motif :": "Reason:",
  "Annulé par l'organisme émetteur.": "Revoked by the issuing organization.",
  "Certificat authentique et vérifié on-chain":
    "Authentic certificate verified on-chain",
  "Identifiant": "ID",
  "Non-transférable (Soulbound) • Ce n'est pas un diplôme d'État.":
    "Non-transferable (Soulbound) • This is not a state diploma.",
  "Télécharger PDF": "Download PDF",
  "Informations inscrites au registre": "Registry information",
  "Titre du document": "Document title",
  "Nom de l'apprenant": "Learner name",
  "Entrée par wallet Solana • Aucune phrase secrète demandée":
    "Sign in with a Solana wallet • Your recovery phrase is never requested",
  "Entrer sur la plateforme": "Enter the platform",
  "Choisissez votre rôle": "Choose your role",
  "Continuer avec un wallet": "Continue with a wallet",
  "Je n'ai pas encore de wallet": "I don't have a wallet yet",
  "Pourquoi pas une inscription par e-mail ?":
    "Why not sign up with email?",
  "Vérifier un certificat (/verifier)": "Verify a certificate (/verifier)",
  "Page publique sans connexion wallet": "Public page; no wallet connection required",
  "Paiements, trésorerie stablecoins & emprunt DeFi":
    "Payments, stablecoin treasury & DeFi borrowing",
  "Consultation entreprises • Page dédiée": "Business consultation • Dedicated page",
  "Déroulé en 4 étapes": "How it works: 4 steps",
  "Préparer votre séance entreprise": "Prepare your business session",
  "Nom de l'entreprise *": "Business name *",
  "Besoin principal *": "Main need *",
  "Ce que vend votre entreprise *": "What your business sells *",
  "E-mail de contact (facultatif)": "Contact email (optional)",
  "Envoyer le brief pré-séance": "Send the pre-session brief",
  "Quel est ton domaine de formation ou d'expérience principal?":
    "What is your main field of study or experience?",
  "Quelle est ta situation actuelle ?": "What is your current situation?",
  "Qu'est-ce que tu aimes faire ? (3 choix maximum)":
    "What do you enjoy doing? (Choose up to 3)",
  "Comment préfères-tu travailler ?": "How do you prefer to work?",
  "Quel est ton objectif principal ?": "What is your main goal?",
  "Combien de temps peux-tu consacrer à ta formation par semaine?":
    "How much time can you spend on training each week?",
  "Quelles langues maîtrises-tu ?": "Which languages do you speak?",
  "Écris tes compétences acquises et ce dans quoi tu es vraiment bon(ne).":
    "List your skills and what you are really good at.",
  "Quel secteur t'attire le plus ?": "Which sector interests you most?",
  "Je découvre": "I'm just getting started",
  "Entrepreneur": "Entrepreneur",
  "Freelance": "Freelancer",
  "Trouver un emploi": "Find a job",
  "Générer un revenu complémentaire": "Earn additional income",
  "Lancer mon projet": "Launch my project",
  "Devenir expert reconnu": "Become a recognized expert",
  "Moins de 3 h": "Less than 3 hours",
  "3 à 7 h": "3–7 hours",
  "8 à 15 h": "8–15 hours",
  "Plus de 15 h": "More than 15 hours",
  "Précédent": "Previous",
  "Suivant": "Next",
  "Voir mon orientation": "Show my recommendations",
  "Refaire le quiz": "Retake the quiz",
  "Cours socles recommandés pour ta langue": "Recommended core courses for your language",
  "Ouvrir le lecteur": "Open the reader",
  "Copié !": "Copied!",
  "Copier le prompt": "Copy prompt",
  "S'exercer sur un sujet précis avec une IA": "Practice a specific topic with AI",
  "Aucun cours spécialisé court en français pour ce métier dans le catalogue vérifié. Commence par le livre 3W, UN BITCOIN, les cours socles ci-dessus et l'assistant IA ci-dessous.":
    "No short, specialized English-language courses for this career are listed in the verified catalogue. Start with the 3W, UN BITCOIN book, the core courses above, and the AI assistant below.",
  "Après le livre 3W, UN BITCOIN": "After the 3W, UN BITCOIN book",
  "Revoir les bases dans 3W, UN BITCOIN": "Review the basics in 3W, UN BITCOIN",
  "Modules": "Modules",
  "Prérequis :": "Prerequisites:",
  "mots": "words",
  "Leçon précédente": "Previous lesson",
  "Leçon suivante →": "Next lesson →",
  "cours vérifiés": "verified courses",
  "Cours externes sélectionnés dans le catalogue vérifié (la plateforme n'héberge pas ces cours ; ils sont en anglais, avec leçons gratuites ou audit Coursera).":
    "External courses selected from the verified catalogue (these courses are hosted elsewhere and are in English, with free lessons or Coursera audit access).",
  "5 leçons courtes • Après le livre 3W, UN BITCOIN":
    "5 short lessons • After the 3W, UN BITCOIN book",
  "Chapitres 1 à 3": "Chapters 1–3",
  "Chapitre 4": "Chapter 4",
  "Chapitres 5 à 7": "Chapters 5–7",
  "Chapitre 8": "Chapter 8",
  "Chapitre 9": "Chapter 9",
  "Chapitres 10 à 12": "Chapters 10–12",
  "Chapitre 13 et feuille de route": "Chapter 13 and roadmap",
  "Pourquoi la blockchain, crypto, Bitcoin et Ethereum":
    "Why blockchain, crypto, Bitcoin, and Ethereum",
  "Comprendre sans jargon comment fonctionne un registre partagé, pourquoi on parle de chaîne de blocs, le rôle du consensus et la différence fondamentale entre Bitcoin et Ethereum.":
    "Understand how a shared ledger works without jargon, why it is called a blockchain, the role of consensus, and the fundamental difference between Bitcoin and Ethereum.",
  "Le grand livre (ledger) est un registre partagé des transactions que plusieurs participants peuvent vérifier indépendamment, sans qu'une banque unique ne puisse modifier ou effacer l'historique.":
    "A ledger is a shared transaction record that multiple participants can independently verify, without a single bank being able to change or erase its history.",
  "On parle de chaîne de blocs parce que chaque bloc est relié cryptographiquement au précédent : tenter de modifier un ancien bloc casse la suite de la chaîne.":
    "It is called a blockchain because each block is cryptographically linked to the previous one: changing an old block breaks the rest of the chain.",
  "Le consensus est le mécanisme qui permet aux participants du réseau de s'accorder sur le même état du registre, sans autorité centrale.":
    "Consensus is the mechanism that lets network participants agree on the same ledger state without a central authority.",
  "Bitcoin est conçu avant tout comme une ancre de valeur rare et résistante à la censure ; Ethereum agit comme un ordinateur mondial programmable capable d'exécuter des applications (smart contracts).":
    "Bitcoin is designed primarily as a scarce, censorship-resistant store of value; Ethereum acts as a programmable global computer capable of running applications (smart contracts).",
  "À retenir : une blockchain n'est ni un coffre qui rend les prix stables, ni un groupe privé invisible. C'est un registre public, vérifiable et horodaté.":
    "Remember: a blockchain is neither a vault that stabilizes prices nor an invisible private group. It is a public, verifiable, timestamped ledger.",
  "Premier achat en sécurité, KYC et mobile money":
    "Making a first purchase safely: KYC and mobile money",
  "Entrer dans la crypto depuis l'Afrique francophone grâce au mobile money, comprendre la vérification d'identité (KYC) et éviter les faux intermédiaires.":
    "Get started with crypto in French-speaking Africa using mobile money, understand identity verification (KYC), and avoid fake intermediaries.",
  "Avant un premier achat sur une plateforme régulée ou connue, le KYC (Know Your Customer) sert à vérifier l'identité du client — jamais à demander votre phrase secrète.":
    "Before a first purchase on a regulated or well-known platform, KYC (Know Your Customer) verifies the customer's identity—it never requires your recovery phrase.",
  "Le mobile money est la porte d'entrée concrète : il permet de passer d'un moyen de paiement déjà utilisé au quotidien vers la crypto, via une plateforme reconnue que vous choisissez vous-même.":
    "Mobile money is a practical entry point: it lets you move from a familiar everyday payment method to crypto through a reputable platform that you choose.",
  "Le mobile money ne remplace pas un wallet personnel et ne permet jamais d'annuler une transaction blockchain une fois confirmée.":
    "Mobile money does not replace a personal wallet and can never reverse a blockchain transaction once it is confirmed.",
  "Si quelqu'un vous écrit en privé (« envoie le mobile money sur ce numéro, je t'achète le bitcoin »), il faut refuser immédiatement et passer par une plateforme choisie par vous-même.":
    "If someone privately messages you (“send mobile money to this number and I'll buy your bitcoin”), refuse immediately and use a platform you chose yourself.",
  "Réflexe sécurité : aucun support, aucun formateur, aucun partenaire de paiement ne demandera votre phrase secrète ni un virement mobile money sur un numéro personnel en message privé.":
    "Security rule: support staff, trainers, and payment partners will never ask for your recovery phrase or request a mobile-money transfer to a personal number in a private message.",
  "Wallet, clés, frais, réseaux, connexion et signature":
    "Wallets, keys, fees, networks, connections, and signatures",
  "Maîtriser la garde personnelle de ses actifs, comprendre la différence entre adresse publique, clé privée et phrase secrète, et distinguer connecter, approuver et signer.":
    "Learn how to self-custody assets, distinguish a public address from a private key and recovery phrase, and understand the difference between connecting, approving, and signing.",
  "« Pas tes clés, pas tes pièces » : si vous ne contrôlez pas vos clés privées, vous ne contrôlez pas vraiment vos crypto-actifs.":
    "“Not your keys, not your coins”: if you do not control your private keys, you do not truly control your crypto assets.",
  "Hot wallet vs Cold wallet : un hot wallet (Phantom, Solflare, Backpack) est connecté à Internet pour l'usage courant ; un cold wallet garde les clés hors ligne pour une sécurité renforcée.":
    "Hot wallet vs. cold wallet: a hot wallet (Phantom, Solflare, Backpack) is connected to the internet for everyday use; a cold wallet keeps keys offline for greater security.",
  "La phrase secrète (seed phrase de 12 ou 24 mots) permet de retrouver votre wallet et vos fonds. Elle se note hors ligne sur papier, ne se partage jamais et ne se sauvegarde ni en photo ni dans un message.":
    "Your recovery phrase (a 12- or 24-word seed phrase) restores access to your wallet and funds. Write it down on paper, keep it offline, never share it, and never save it in a photo or message.",
  "Pour recevoir des fonds, on partage uniquement son adresse publique — jamais la clé privée ni la phrase secrète.":
    "To receive funds, share only your public address—never your private key or recovery phrase.",
  "Le réseau fait partie du paiement : envoyer vers la bonne adresse mais sur le mauvais réseau peut bloquer ou faire perdre les fonds définitivement.":
    "The network is part of the payment: sending to the right address on the wrong network can lock or permanently lose your funds.",
  "Les frais de réseau (gas) paient l'inscription de la transaction sur la blockchain. Une transaction confirmée est irréversible : aucun support ne peut annuler une erreur d'adresse.":
    "Network fees (gas) pay to record a transaction on the blockchain. A confirmed transaction is irreversible: support cannot undo an address error.",
  "Connecter son wallet à une application montre simplement votre adresse (sans autoriser de dépense). Signer un message prouve votre identité. Approuver (allowance) autorise un programme à prélever des jetons, parfois sans plafond clair : toujours vérifier avant d'accepter.":
    "Connecting your wallet to an app only reveals your address; it does not authorize spending. Signing a message proves your identity. Approving an allowance lets a program take tokens, sometimes without a clear limit—always review it before accepting.",
  "Pour les designers et builders : ces chapitres 5 à 7 sont indispensables pour concevoir des écrans de connexion, d'approbation et de signature clairs et honnêtes.":
    "For designers and builders: chapters 5–7 are essential for designing clear, honest connection, approval, and signing screens.",
  "Bases de la finance décentralisée (DeFi) et risques":
    "Decentralized finance (DeFi): fundamentals and risks",
  "Comprendre les stablecoins, les prêts sur-collatéralisés, la liquidation automatique et pourquoi un rendement élevé cache toujours un risque.":
    "Understand stablecoins, overcollateralized loans, automatic liquidation, and why high returns always involve risk.",
  "Un stablecoin qui vise un dollar n'est pas un billet dans votre poche : sa valeur repose sur une promesse de réserve (dollars/bons courts) ou sur un mécanisme logiciel qui peut casser (décrochage / depeg).":
    "A stablecoin targeting one dollar is not a dollar bill in your pocket: its value relies on a reserve promise (dollars/short-term bills) or software mechanisms that can fail (a depeg).",
  "En DeFi, un prêt garanti fonctionne par programme : si la valeur de la garantie baisse trop par rapport au seuil du protocole, le logiciel vend automatiquement la garantie (liquidation) sans vous appeler.":
    "In DeFi, collateralized loans are automated: if the collateral value falls below the protocol's threshold, software sells it automatically (liquidation) without contacting you.",
  "Un taux de rendement très élevé n'est jamais « plus sûr » : il rémunère des risques réels (faille de contrat, baisse de prix, oracle défaillant ou rémunération financée par de nouveaux entrants).":
    "A very high yield is never “safer”: it compensates for real risks (contract bugs, falling prices, faulty oracles, or rewards funded by new entrants).",
  "Après le livre, le parcours « Aller plus loin en finance décentralisée » (5 leçons dédiées sur la plateforme) détaille avec des chiffres la tokenisation, la tokenomics, les stablecoins, les liquidations et les DAO.":
    "After the book, the “Going Further in Decentralized Finance” path (5 lessons on this platform) explores tokenization, tokenomics, stablecoins, liquidations, and DAOs with practical figures.",
  "Web3, propriété numérique et NFT": "Web3, digital ownership, and NFTs",
  "Passer de l'Internet « lire et écrire » à l'Internet « lire, écrire et posséder », et comprendre ce qu'est vraiment un NFT.":
    "Move from an internet where you “read and write” to one where you “read, write, and own,” and understand what an NFT really is.",
  "Le passage de « lire et écrire » (Web2) à « lire, écrire et posséder » (Web3) signifie que l'utilisateur peut détenir directement un actif numérique dans son propre wallet, plutôt que de le laisser sur la plateforme d'un tiers.":
    "The shift from “read and write” (Web2) to “read, write, and own” (Web3) means users can hold digital assets directly in their own wallet instead of leaving them on a third-party platform.",
  "Un NFT est d'abord un titre de propriété ou d'attestation numérique vérifiable sur le registre — pas une promesse de revente plus chère, ni un diplôme d'État.":
    "An NFT is first and foremost a verifiable digital record of ownership or proof—not a promise of resale at a higher price or a state diploma.",
  "Pour les créateurs, écoles et organismes, un NFT non-transférable (Soulbound) permet de prouver publiquement un droit ou une réussite sans possibilité de cession frauduleuse.":
    "For creators, schools, and organizations, a non-transferable NFT (Soulbound) can publicly prove a right or achievement without the possibility of fraudulent transfer.",
  "Exemple concret : le certificat délivré sur cette plateforme après réussite à l'examen (28/30) ou via une école partenaire est vérifiable publiquement sur /verifier.":
    "Example: a certificate issued on this platform after passing the exam (28/30) or through a partner school can be publicly verified at /verifier.",
  "Lire un projet, tokenomics, signaux d'alerte et arnaques":
    "Reading a project: tokenomics, warning signs, and scams",
  "Analyser l'économie d'un jeton sans céder au FOMO et reconnaître les menaces principales : phishing, drainers et rug pulls.":
    "Analyze a token's economics without giving in to FOMO and recognize key threats: phishing, drainers, and rug pulls.",
  "Avant de faire confiance à un jeton, il faut vérifier combien de jetons existent au maximum, qui les reçoit et selon quel calendrier de déblocage (vesting) ils arrivent sur le marché.":
    "Before trusting a token, check its maximum supply, who receives it, and the schedule (vesting) by which tokens enter the market.",
  "Signal d'arrêt absolu : un rendement quotidien garanti payé par les nouveaux arrivants, l'absence de plafond ou la pression d'urgence (« ça ferme ce soir »).":
    "Stop immediately if you see guaranteed daily returns paid by new arrivals, no stated cap, or pressure to act urgently (“it closes tonight”).",
  "Le FOMO (Fear Of Missing Out) est la peur de rater une hausse qui pousse à acheter sans lire les règles.":
    "FOMO (fear of missing out) is the fear of missing a price rise, pushing people to buy without reading the rules.",
  "Le phishing (faux message ou faux site volant vos accès) est la menace numéro un. Un faux site qui imite une application légitime pour vous faire approuver un transfert vidé de force est un drainer.":
    "Phishing (fake messages or websites stealing your credentials) is a major threat. A fake site that imitates a legitimate app to trick you into approving a malicious transfer is a drainer.",
  "Un rug pull survient lorsqu'un projet lève des fonds puis retire brutalement la liquidité, empêchant les détenteurs de sortir.":
    "A rug pull occurs when a project raises funds and then abruptly removes liquidity, preventing holders from exiting.",
  "Règle d'or du livre : ne jamais risquer plus que l'argent que vous pouvez vous permettre de perdre, et ne jamais emprunter pour spéculer.":
    "The book's golden rule: never risk more than you can afford to lose, and never borrow to speculate.",
  "Agir dans le Web3 et check-lists avant chaque geste":
    "Taking action in Web3: checklists before every step",
  "Transformer vos acquis en réflexes durables avant chaque transaction, chaque connexion d'application et chaque étape professionnelle.":
    "Turn what you have learned into lasting habits before every transaction, app connection, and career step.",
  "Check-list avant d'envoyer des fonds : vérifier l'adresse caractère par caractère (début et fin), vérifier le réseau sélectionné, et s'assurer que personne ne vous presse.":
    "Before sending funds: check the address character by character (especially its beginning and end), verify the selected network, and make sure no one is rushing you.",
  "Séparer ses usages : un wallet dédié au quotidien / tests et un stockage hors ligne pour les réserves importantes.":
    "Separate use cases: keep a wallet for everyday use and testing, and store significant reserves offline.",
  "Toujours relier les bases du Web3 à son métier d'origine (droit, finance, commerce, design, informatique, communication…) plutôt que de chercher un gain rapide.":
    "Build on your existing profession (law, finance, business, design, IT, communications, etc.) instead of chasing quick profits.",
  "Une fois ces 7 blocs maîtrisés, vous pouvez passer gratuitement l'examen officiel du livre (30 questions, 28 bonnes réponses requises pour débloquer l'émission du certificat à 5 $ en SOL).":
    "Once you have completed these 7 sections, you can take the official book exam for free (30 questions; 28 correct answers are required to unlock certificate issuance for $5 in SOL).",
  "Félicitations ! Une fois tous les chapitres lus, l'examen de 30 questions de « 3W, UN BITCOIN » est débloqué.":
    "Congratulations! Once you have read every chapter, the 30-question exam for “3W, UN BITCOIN” is unlocked.",
  "Quel est ton domaine de formation ou d'expérience principal ?":
    "What is your main field of study or experience?",
  "Quel est ton niveau en Web3 ?": "What is your Web3 experience level?",
  "Combien de temps peux-tu consacrer à ta formation par semaine ?":
    "How much time can you spend on training each week?",
  "Tu gardes ton métier. Tu le relies au Web3.":
    "Keep your career. Connect it to Web3.",
  "Réponds à 10 questions pour recevoir 3 métiers Web3 adaptés à ce que tu sais déjà faire, les bases dans":
    "Answer 10 questions to get 3 Web3 career recommendations tailored to your existing skills, learn the fundamentals in",
  "et des cours vérifiés.": "and explore verified courses.",
  "Ce quiz oriente, il ne délivre pas de certificat.":
    "This quiz offers guidance; it does not issue a certificate.",
  "métiers": "careers",
  "Question": "Question",
  "sur": "of",
  "choix sélectionné(s)": "selected",
  "Ex. rédiger des contrats, gérer des stocks, animer une communauté, analyser des tableaux Excel...":
    "E.g. drafting contracts, managing inventory, building a community, analyzing spreadsheets...",
  "Facultatif — sert à personnaliser ton profil et tes métiers.":
    "Optional — used to personalize your profile and career suggestions.",
  "Exemples à ajouter en un clic :": "Click an example to add it:",
  "1. Ton profil": "1. Your profile",
  "Objectif :": "Goal:",
  "Compétences détectées :": "Detected skills:",
  "Consultation entreprise recommandée pour votre objectif":
    "Business consultation recommended for your goal",
  "Paiements internationaux, réserve opérationnelle en stablecoins et emprunt garanti en DeFi face au dossier bancaire.":
    "International payments, stablecoin operating reserves, and DeFi-backed borrowing as an alternative to bank financing.",
  "Aider mon entreprise à adopter la blockchain":
    "Help my business adopt blockchain",
  "2. Tes 3 métiers recommandés": "2. Your 3 recommended careers",
  "Score": "Score",
  "Niveau": "Level",
  "Métier surprise (hors famille": "Wildcard career (outside your field:",
  "Note design :": "Design note:",
  "3. Ton parcours d'apprentissage": "3. Your learning path",
  "Étape 1 • Les bases en français (lecture seule)":
    "Step 1 • The fundamentals (read-only)",
  "Cours ciblés pour :": "Courses for:",
  "Masquer les parcours longs": "Hide extended learning paths",
  "Pour aller plus loin": "Go further",
  "Parcours longs (pour aller plus loin) :":
    "Extended learning paths (go further):",
  "4. Ton plan de visibilité": "4. Your visibility plan",
  "5. Ton profil de réputation on-chain": "5. Your on-chain reputation profile",
  "Le quiz d'orientation ne délivre": "The career guidance quiz does not issue",
  "pas de certificat": "a certificate",
  "Le certificat Solana se paie": "Solana certificates cost",
  "dans deux cas seulement :": "in just two cases:",
  "Lire le livre puis passer l'examen": "Read the book and take the exam",
  "5 leçons DeFi": "5 DeFi lessons",
  "Page /verifier": "Verification page",
  "Vous représentez une entreprise ?": "Do you represent a business?",
  "Informatique": "Information technology",
  "Communication et marketing": "Communications and marketing",
  "RH et management": "Human resources and management",
  "Commerce international, logistique et supply chain":
    "International trade, logistics, and supply chain",
  "Finance, comptabilité et gestion": "Finance, accounting, and management",
  "Design, arts et création": "Design, arts, and creative work",
  "Éducation et sciences sociales": "Education and social sciences",
  "Santé, agriculture, ONG et secteur public":
    "Healthcare, agriculture, NGOs, and the public sector",
  "Vente et entrepreneuriat": "Sales and entrepreneurship",
  "Autre ou autodidacte": "Other or self-taught",
  "En recherche d'emploi ou de reconversion":
    "Looking for work or changing careers",
  "Analyser et chercher": "Analyze and research",
  "Créer et concevoir": "Create and design",
  "Convaincre et vendre": "Persuade and sell",
  "Organiser et coordonner": "Organize and coordinate",
  "Construire techniquement": "Build technical solutions",
  "Enseigner et expliquer": "Teach and explain",
  "Protéger et vérifier": "Protect and verify",
  "1. Garder de la crypto dans la trésorerie, pour les opérations":
    "1. Keep crypto in the treasury for business operations",
  "2. Emprunter sans le dossier de la banque":
    "2. Borrow without a bank loan application",
  "Aider votre entreprise à adopter la blockchain — sans promesse irréaliste":
    "Help your business adopt blockchain—without unrealistic promises",
  "Une séance concrète pour étudier vos paiements transfrontaliers, la tenue d'une réserve opérationnelle en stablecoins ou l'emprunt garanti par des crypto-actifs face à un dossier bancaire.":
    "A practical session to explore cross-border payments, operating reserves held in stablecoins, or crypto-collateralized borrowing as an alternative to bank financing.",
  "Cadre strict:": "Important boundaries:",
  "Cadre strict :": "Important boundaries:",
  "ce n'est pas un conseil en investissement, pas une promesse de crédit sans risque, et pas une autorisation de contourner la loi du pays. Le tarif de la séance est indépendant des 5 $ en SOL (qui paient uniquement l'émission d'un certificat).":
    "This is not investment advice, a promise of risk-free credit, or permission to bypass local laws. The consultation fee is separate from the $5 in SOL, which covers certificate issuance only.",
  "Quand un client étranger paie ou qu'un fournisseur est dehors, le virement prend plusieurs jours et le mobile money s'arrête à la frontière. Une réserve de stablecoins, séparée de l'argent du quotidien en francs, sert à encaisser et payer — pas à chercher un rendement.":
    "International bank transfers can take days, while mobile money may not work across borders. A stablecoin reserve, kept separate from everyday local-currency funds, can be used to receive and make payments—not to chase yield.",
  "Ce que la séance refuse:": "What the session will not do:",
  "Ce que la séance refuse :": "What the session will not do:",
  "placer la trésorerie pour un pourcentage promis, ou mélanger l'argent des opérations et un pari.":
    "Invest treasury funds for a promised return or mix operating funds with a speculative bet.",
  "Une entreprise qui détient déjà des crypto-actifs peut les déposer en garantie sur une application de finance décentralisée pour recevoir des stablecoins, sans comité de crédit.":
    "A business that already holds crypto assets may deposit them as collateral in a decentralized finance application to receive stablecoins, without a credit committee.",
  "Ce n'est pas un crédit sans garantie": "This is not an unsecured loan",
  "Si la valeur du dépôt baisse trop, le programme vend automatiquement la garantie (liquidation) pour se rembourser — même si votre activité réelle tourne bien.":
    "If the collateral value falls too far, the program automatically sells it (liquidation) to recover the loan—even if your business is doing well.",
  "La séance vérifie si vous avez réellement de quoi déposer, si vous pouvez supporter une vente automatique, et si le stablecoin emprunté couvre un besoin réel (fournisseur, stock, délai client) — jamais pour spéculer sur un autre jeton.":
    "The session checks whether you have assets to pledge, can withstand an automatic sale, and whether the borrowed stablecoins cover a real need (supplier, inventory, customer payment delay)—never to speculate on another token.",
  "Le papier ne disparaît pas : il faut fixer qui signe, comment le comptable enregistre dépôt et emprunt, et ce que le droit local autorise. S'il faut un juriste ou un comptable, le compte rendu le dit clairement.":
    "Paperwork still matters: decide who signs, how the accountant records collateral and borrowing, and what local law allows. The report will clearly state if you need legal or accounting advice.",
  "On refuse toujours : quel jeton acheter pour gagner, quel rendement viser, comment lever de l'argent auprès du public.":
    "We will not recommend tokens to buy, target returns, or ways to raise money from the public.",
  "Étape 1 du déroulé : décrivez votre activité, qui paie et le besoin principal.":
    "Step 1: describe your business, who pays you, and your primary need.",
  "Brief pré-séance enregistré": "Pre-session brief saved",
  "Brief pré-séance enregistré ({submittedId}) !":
    "Pre-session brief saved ({submittedId})!",
  "Votre dossier est prêt pour préparer le compte rendu d'une page (ce qu'on teste en petit, ce qui reste à la banque, et le premier geste).":
    "Your brief is ready for a one-page report (what to test on a small scale, what stays with the bank, and the first step).",
  "Qui paie (clients locaux / étrangers, fournisseurs, devises) *":
    "Who pays (local/foreign customers, suppliers, currencies) *",
  "Contexte complémentaire (preuve sur lot/facture, contraintes comptables ou juridiques)":
    "Additional context (proof of shipment/invoice, accounting or legal constraints)",
  "Encaisser / payer un client ou fournisseur étranger":
    "Receive payment from / pay an international customer or supplier",
  "Garder une réserve opérationnelle en stablecoins":
    "Hold an operating reserve in stablecoins",
  "Étudier un emprunt garanti en DeFi (vs banque)":
    "Explore DeFi-collateralized borrowing (vs. a bank loan)",
  "Plusieurs besoins (paiement + preuve / réserve)":
    "Multiple needs (payments + proof / reserve)",
  "1. L'entreprise écrit, avant la séance, ce qu'elle vend, qui paie, et si le besoin est un paiement, une réserve ou un emprunt.":
    "1. Before the session, the business describes what it sells, who pays, and whether it needs payments, a reserve, or a loan.",
  "2. La séance part des leçons : stablecoin comme moyen de payer, trésorerie avec des règles de signature, emprunt seulement avec une garantie qu'on peut perdre.":
    "2. The session builds on the lessons: stablecoins as a payment method, treasury controls with signing rules, and borrowing only against collateral you can afford to lose.",
  "3. Le compte rendu tient sur une page : ce qu'on peut essayer en petit, ce qui reste à la banque, et le premier geste. Pas une refonte.":
    "3. The one-page report outlines what to test on a small scale, what stays with the bank, and the first step—not a complete overhaul.",
  "4. Pas de jeton créé au nom de l'entreprise. Pas de certificat d'expert. Le certificat de la plateforme est uniquement celui du livre ou celui d'une école.":
    "4. No token is created on behalf of the business, and no expert certificate is issued. This platform only issues book or school certificates.",
  "Combien": "How much",
  "Une somme dont l'entreprise peut se passer le temps d'un transfert, pas toute la trésorerie.":
    "Only an amount the business can do without during a transfer—not the entire treasury.",
  "Quel jeton, sur quel réseau": "Which token, on which network",
  "Le même nom peut cacher une copie. Le réseau fait partie du paiement.":
    "A token with the same name could be a counterfeit. The network is part of the payment.",
  "Qui tient les clés": "Who holds the keys",
  "Deux responsables au minimum pour déplacer la réserve. Une seule phrase secrète dans un téléphone n'est pas une trésorerie.":
    "At least two people should authorize reserve transfers. One recovery phrase stored on a phone is not a treasury.",
  "Qui a le droit de payer": "Who is authorized to pay",
  "Un plafond par paiement, et un nom pour chaque sortie.":
    "Set a limit for each payment and assign an owner to every outgoing transfer.",
  "Comment ça revient en francs": "How it is converted back to local currency",
  "La plateforme de change et le mobile money, avec leurs frais et leurs règles.":
    "Account for the exchange platform and mobile-money provider, including their fees and rules.",
  "Comment c'est écrit dans les comptes": "How it is recorded in the books",
  "Le comptable doit pouvoir suivre les entrées et les sorties, sans parier sur un jeton.":
    "The accountant must be able to track inflows and outflows without speculating on a token.",
  "Faites le pont entre la formation que vous avez déjà et les métiers Web3 accessibles.":
    "Connect your existing training and experience to accessible Web3 careers.",
  "Aller plus loin en finance décentralisée":
    "Going further in decentralized finance",
  "Leçons éducatives. Pas un conseil en investissement.":
    "Educational lessons. Not investment advice.",
  "Oui pour débuter. 3W, UN BITCOIN, en lecture seule, permet de comprendre le Web3 et la finance décentralisée, et de se protéger. Il ne suffit pas pour la tokenisation, les actifs réels ni la lecture chiffrée d'une tokenomics. Ce plan commence après le livre.":
    "Yes, for getting started. The read-only 3W, UN BITCOIN book introduces Web3, decentralized finance, and security. It does not cover tokenization, real-world assets, or detailed tokenomics. This learning path starts after the book.",
  "Référence de formation sur la plateforme, en français, pour tous les profils. C'est le parcours à ouvrir quand aucun cours spécialisé du métier n'existe, et aussi le socle sécurité pour ceux qui débutent.":
    "The platform's French-language learning resource for every career path. Use it when no specialized course is available, and as a security foundation for beginners.",
  "Les bases sans jargon : crypto, blockchain, Bitcoin, Ethereum.":
    "The basics, without jargon: crypto, blockchain, Bitcoin, and Ethereum.",
  "La sécurité réelle : clés, phrase secrète, frais, bon réseau, signature, phishing, drainers, rug pulls.":
    "Practical security: keys, recovery phrases, fees, networks, signatures, phishing, drainers, and rug pulls.",
  "La finance décentralisée et ses risques, expliqués avant l'usage.":
    "An introduction to decentralized finance and its risks before you use it.",
  "Le passage du mobile money vers la crypto, ancré en Afrique francophone.":
    "A path from mobile money to crypto grounded in French-speaking Africa.",
  "Une feuille de route et des check-lists avant d'investir, de créer un wallet, de transférer ou d'ouvrir une application.":
    "A roadmap and checklists for investing, creating a wallet, transferring funds, or opening an app.",
  "l'émission de certificats Solana": "issuing Solana certificates",
  "Certificats sur Solana • Metaplex Core Soulbound + Irys/Arweave":
    "Solana certificates • Metaplex Core Soulbound + Irys/Arweave",
  "Établir un certificat vérifiable (5 $ en SOL)":
    "Create a verifiable certificate ($5 in SOL)",
  "Le quiz d'orientation ne délivre pas de certificat. Deux émissions seulement : examen du livre (28/30 minimum) ou école du numérique (double signature formateur + apprenant). Ce n'est pas un diplôme d'État : la preuve publique reste la page":
    "The career guidance quiz does not issue certificates. Certificates are issued only after passing the book exam (at least 28/30) or through a digital school (trainer and learner co-sign). This is not a state diploma; the public proof is available at",
  "Tarif émission (cours live)": "Issuance fee (live quote)",
  "Calcul en cours...": "Calculating...",
  "Cas 1 : Examen du livre (30 questions)": "Case 1: Book exam (30 questions)",
  "Cas 2 : École du numérique (double signature)":
    "Case 2: Digital school (co-signed)",
  "Mes certificats": "My certificates",
  "Certificat émis et vérifiable sur Solana Devnet !":
    "Certificate issued and verifiable on Solana Devnet!",
  "Certificat": "Certificate",
  "Télécharger PDF (CV / LinkedIn)": "Download PDF (CV / LinkedIn)",
  "Ouvrir la page /verifier": "Open the verification page",
  "Solana Explorer (Tx)": "Solana Explorer (transaction)",
  "L'examen du livre s'ouvre après la lecture de":
    "The book exam unlocks after reading",
  "Conformément aux règles de la plateforme, l'examen de 30 questions n'est proposé qu'après avoir parcouru les 7 blocs du livre en lecture seule (jamais après le quiz d'orientation).":
    "In accordance with platform rules, the 30-question exam is available only after reading all 7 sections of the book (not after the career guidance quiz).",
  "Lire 3W, UN BITCOIN (lecture seule)": "Read 3W, UN BITCOIN (read-only)",
  "questions à choix unique": "multiple-choice questions",
  "Réussite :": "Passing score:",
  "Examen gratuit et recommençable.": "Free exam; you can retake it.",
  "répondues": "answered",
  "Progression :": "Progress:",
  "questions — Aucun paiement requis pour soumettre l'examen.":
    "questions — No payment required to submit the exam.",
  "Corriger mes 30 réponses": "Grade my 30 answers",
  "Examen réussi ! Seuil atteint": "Exam passed! Passing score achieved",
  "minimum": "minimum",
  "Échec — Il faut au moins": "Not passed — You need at least",
  "bonnes réponses sur": "correct answers out of",
  "Score :": "Score:",
  "Recommencer l'examen": "Retake the exam",
  "Vous pouvez relire librement": "You can reread",
  "et retenter l'examen autant de fois que nécessaire sans aucun frais.":
    "and retake the exam as many times as needed at no cost.",
  "Relire le livre": "Read the book again",
  "Établir le certificat — Lecture et examen de 3W, UN BITCOIN":
    "Issue certificate — 3W, UN BITCOIN reading and exam",
  "Organisme :": "Organization:",
  "Formateur / Auteur :": "Trainer / Author:",
  "Prix :": "Price:",
  "Votre wallet signera le résumé, puis enverra le paiement et l'émission en une transaction.":
    "Your wallet will sign the certificate summary, then submit payment and issue the certificate in a single transaction.",
  "Nom complet de l'apprenant *": "Learner's full name *",
  "E-mail (facultatif — jamais affiché en entier)":
    "Email (optional — never displayed in full)",
  "Établir le certificat (Signer + Payer 5 $ en SOL)":
    "Issue certificate (sign + pay $5 in SOL)",
  "1. Formateur d'école : créer & signer":
    "1. School trainer: create & sign",
  "signera en tant que formateur. L'apprenant devra ensuite contresigner avec son propre wallet avant le paiement des 5 $ en SOL et l'émission.":
    "will sign as the trainer. The learner must then co-sign with their own wallet before the $5 SOL payment and issuance.",
  "Nom de l'école / organisme *": "School / organization name *",
  "Nom du formateur *": "Trainer name *",
  "Intitulé de la formation *": "Course title *",
  "Une école ne peut pas émettre le certificat du livre « 3W, UN BITCOIN » à la place de l'examen.":
    "A school cannot issue the 3W, UN BITCOIN book certificate in place of the exam.",
  "Date de début *": "Start date *",
  "Date de fin *": "End date *",
  "Qui paie les 5 $ en SOL ? *": "Who pays the $5 in SOL? *",
  "Wallet de l'apprenant (5 $ en SOL)": "Learner's wallet ($5 in SOL)",
  "Wallet de l'école / formateur (5 $ en SOL)":
    "School / trainer wallet ($5 in SOL)",
  "Adresse wallet Solana de l'apprenant *": "Learner's Solana wallet address *",
  "Utiliser mon wallet actuel (mode démo rapide)":
    "Use my current wallet (quick demo)",
  "Mon wallet": "My wallet",
  "E-mail de contact de l'école (facultatif)":
    "School contact email (optional)",
  "Signer en tant que formateur & créer le dossier":
    "Sign as trainer & create the record",
  "2. Contresignature apprenant & émission (5 $ en SOL)":
    "2. Learner co-signature & issuance ($5 in SOL)",
  "Collez l'identifiant d'un dossier transmis par votre école, ou sélectionnez un certificat en attente lié à votre wallet.":
    "Enter the record ID provided by your school, or select a pending certificate linked to your wallet.",
  "Charger": "Load",
  "Aucun certificat d'école en attente pour ce wallet. Créez un dossier à gauche ou collez un identifiant":
    "No pending school certificates found for this wallet. Create a record on the left or enter an ID",
  "2/2 signatures prêtes": "2/2 signatures ready",
  "1/2 Attente apprenant": "1/2 Awaiting learner",
  "Formateur :": "Trainer:",
  "Apprenant :": "Learner:",
  "Signé": "Signed",
  "En attente de signature": "Awaiting signature",
  "Paiement (5 $ en SOL) à la charge de :": "Payment ($5 in SOL) paid by:",
  "L'école (wallet formateur)": "The school (trainer wallet)",
  "L'apprenant (wallet apprenant)": "The learner (learner wallet)",
  "Lien copié !": "Link copied!",
  "Copier lien apprenant": "Copy learner link",
  "Signer en tant qu'apprenant": "Sign as learner",
  "Partagez le lien ci-dessus à l'apprenant pour qu'il connecte son wallet":
    "Share the link above with the learner so they can connect their wallet",
  "et signe le résumé.": "and sign the summary.",
  "Payer 5 $ en SOL": "Pay $5 in SOL",
  "& émettre le certificat": "& issue the certificate",
  "Les deux signatures sont validées ! En attente du paiement de 5 $ en SOL par":
    "Both signatures are valid! Waiting for the $5 SOL payment from",
  "le wallet de l'école": "the school's wallet",
  "le wallet de l'apprenant": "the learner's wallet",
  "Aucun certificat émis associé à votre wallet pour le moment.":
    "No certificates are currently associated with your wallet.",
  "RÉVOQUÉ": "REVOKED",
  "VALIDE": "VALID",
  "Révoquer": "Revoke",
  "Signer le résumé du certificat dans votre wallet...":
    "Sign the certificate summary in your wallet...",
  "Erreur réseau lors de la vérification.":
    "Network error while verifying the certificate.",
  "Certificat introuvable dans le registre.":
    "Certificate not found in the registry.",
  "Intitulé": "Course",
  "Organisme": "Organization",
  "Date(s)": "Date(s)",
  "Formateur": "Trainer",
  "Score examen du livre": "Book exam score",
  "Identifiant public": "Public ID",
  "QR de vérification publique": "Public verification QR code",
  "Copier le lien /verifier": "Copy verification link",
  "Signature numérique du formateur": "Trainer's digital signature",
  "Signature numérique de l'apprenant": "Learner's digital signature",
  "Wallet :": "Wallet:",
  "Preuve blockchain Solana (paiement 5 $ en SOL & émission NFT)":
    "Solana blockchain proof ($5 SOL payment & NFT issuance)",
  "Transaction :": "Transaction:",
  "Asset Metaplex Core :": "Metaplex Core asset:",
  "Voir la transaction sur Solana Explorer":
    "View transaction on Solana Explorer",
  "Metaplex Core Explorer": "Metaplex Core Explorer",
  "Métadonnées JSON (Irys / Arweave)": "JSON metadata (Irys / Arweave)",
  "3W, UN BITCOIN": "3W, UN BITCOIN",
  "Double guide pour comprendre le Web3 et la finance décentralisée":
    "A dual guide to understanding Web3 and decentralized finance",
  "Le livre est en vente. Sur la plateforme, l'utilisateur lit dans le lecteur. Il ne reçoit pas le fichier.":
    "The book is sold separately. On this platform, readers use the built-in reader and do not receive a copy of the file.",
  "Ouvrage éducatif. Ce n'est pas un conseil en investissement ni une recommandation d'achat. IZICHANGE est le partenaire de lancement (achat et vente via le mobile money), pas l'auteur.":
    "Educational material only. Not investment advice or a recommendation to buy. IZICHANGE is the launch partner (buying and selling via mobile money), not the author.",
  "Le livre reste la porte d'entrée.": "The book remains the starting point.",
  "tokenisation_rwa": "Tokenization and real-world assets (RWA)",
  "Tokenisation et actifs du monde réel (RWA)":
    "Tokenization and real-world assets (RWA)",
  "Tokenomics : l'économie d'un jeton": "Tokenomics: the economics of a token",
  "Les stablecoins": "Stablecoins",
  "Les risques de la finance décentralisée":
    "Decentralized finance risks",
  "Les DAO : décider à plusieurs": "DAOs: making decisions together",
  "Livre 3W, UN BITCOIN : wallet, transaction, frais.":
    "3W, UN BITCOIN book: wallets, transactions, and fees.",
  "La leçon tokenisation, et le chapitre du livre sur le whitepaper et les signaux d'alerte.":
    "The tokenization lesson and the book chapter on white papers and warning signs.",
  "Aucun cours du catalogue ne s'appelle tokenomics. Les liens ci-dessous couvrent les morceaux : émission, gouvernance, risques, modèle économique.":
    "No course in the catalogue is specifically about tokenomics. The links below cover its components: issuance, governance, risks, and business models.",
  "Livre : mobile money, wallet, réseau.": "Book: mobile money, wallets, and networks.",
  "Leçon stablecoins, et le livre sur l'approbation du wallet.":
    "Stablecoins lesson and the book's section on wallet approvals.",
  "Leçon tokenomics.": "Tokenomics lesson.",
  "Cours vérifiés": "Verified courses",
  "Leçon": "Lesson",
  "courses vérifiés": "verified courses",
  "Pour accéder": "To access",
  ", connectez un wallet Solana (Phantom, Solflare, Backpack ou autre wallet détecté). C'est votre compte : il servira aussi à signer votre certificat et à régler les 5 $ en SOL uniquement si vous demandez une émission.":
    ", connect a Solana wallet (Phantom, Solflare, Backpack, or another detected wallet). It is your account and will also be used to sign your certificate and pay $5 in SOL if you request issuance.",
  "au quiz d'orientation, au livre en lecture seule, aux leçons DeFi et aux certificats":
    "the career quiz, read-only book, DeFi lessons, and certificates",
  "Orientation métier, lecture de": "Career guidance, read",
  "leçons DeFi, examen (28/30) et signature de vos certificats.":
    "the DeFi lessons, take the exam (28/30), and sign your certificates.",
  "Certifiez vos apprenants en fin de formation (double signature formateur + apprenant, 5 $ en SOL par certificat).":
    "Issue certificates to your learners at the end of training (trainer and learner co-sign; $5 in SOL per certificate).",
  "Phantom • Solflare • Backpack • Wallets Solana compatibles":
    "Phantom • Solflare • Backpack • Compatible Solana wallets",
  "La plateforme demande seulement de connecter et, plus tard, de signer. Elle ne demande jamais votre phrase secrète. Un e-mail reste facultatif après connexion (pour recevoir un lien ou un contact école), mais n'ouvre pas la plateforme à lui seul.":
    "The platform only asks you to connect and, later, to sign. It will never ask for your recovery phrase. Email is optional after connecting (for a link or school contact), but it does not grant access on its own.",
  "Créer votre premier wallet Solana en 3 minutes (extrait de":
    "Create your first Solana wallet in 3 minutes (excerpt from",
  "Installez l'extension ou l'application officielle":
    "Install the official extension or app for",
  "Créez un nouveau wallet et": "Create a new wallet and",
  ". Ne faites pas de capture d'écran et ne la partagez avec personne (ni avec un formateur, ni avec cette plateforme).":
    ". Do not take a screenshot or share it with anyone—not even a trainer or this platform.",
  "Pour la démo sur Solana Devnet, activez le mode":
    "For the Solana Devnet demo, enable",
  "développeur du wallet, puis revenez cliquer sur":
    "in the wallet's developer settings, then return and click",
  "Erreur inconnue.": "Unknown error.",
  "Erreur lors de l'envoi.": "Error sending the request.",
  "Erreur lors de la vérification.": "Error while verifying the certificate.",
  "Pour accéder à": "To access",
  "Pour accéder au quiz d'orientation, au livre en lecture seule, aux leçons DeFi et aux certificats":
    "To access the career quiz, read-only book, DeFi lessons, and certificates",
  "Formateur d'une école": "School trainer",
  "min": "min",
  "duree_estimee_minutes": "estimated minutes",
  "Ressources humaines": "Human resources",
  "Accessible sans bagage technique": "Accessible without a technical background",
  "Demande une formation ciblée": "Requires focused training",
  "Exigeant, parcours long": "Advanced; requires a longer learning path",
  "Formation ciblée": "Focused training",
  "Analyse": "Analysis",
  "Création": "Creative",
  "Relationnel": "Interpersonal",
  "Organisation": "Organization",
  "Technique": "Technical",
  "Pédagogie": "Teaching",
  "Sécurité & conformité": "Security & compliance",
  "Sert à filtrer les cours : la plupart des cours Coursera et Udemy sont en anglais.":
    "Used to filter courses: most Coursera and Udemy courses are in English.",
  "Français uniquement": "French only",
  "Français + anglais de base": "French + basic English",
  "Français + anglais courant": "French + fluent English",
  "Droit": "Law",
  "Lettres et langues": "Arts and languages",
  "Étudiant": "Student",
  "Salarié": "Employee",
  "J'ai un wallet et j'ai déjà fait quelques transactions":
    "I have a wallet and have made a few transactions",
  "J'utilise la DeFi ou je trade": "I use DeFi or trade",
  "Je construis ou je travaille déjà dans le secteur":
    "I build or already work in the industry",
  "Seul et en profondeur": "Independently, in depth",
  "En petite équipe": "In a small team",
  "En contact avec beaucoup de monde": "In contact with many people",
  "Sur le terrain avec des entreprises ou des institutions":
    "Working directly with businesses or institutions",
  "Ex. rédiger des contrats": "E.g. drafting contracts",
  "rédiger des contrats": "drafting contracts",
  "gérer des stocks": "managing inventory",
  "animer une communauté": "building a community",
  "maîtriser Excel": "using Excel",
  "parler en public": "public speaking",
  "Paiements et transferts d'argent": "Payments and money transfers",
  "Commerce et logistique": "Trade and logistics",
  "Art, jeux et divertissement": "Art, gaming, and entertainment",
  "Éducation": "Education",
  "Institutions et ONG": "Institutions and NGOs",
  "Investissement et DeFi": "Investment and DeFi",
  "Sécurité et conformité": "Security and compliance",
  "Profil personnalisé généré à partir de Q9 (ou profil par défaut selon la famille Q1).":
    "A personalized profile generated from Q9 (or a default profile based on the Q1 field).",
  "Apprends un module, puis publie ce que tu as appris sur LinkedIn et X.":
    "Learn a module, then share what you learned on LinkedIn and X.",
  "Réalise un mini-projet, puis documente-le (thread, article, étude de cas).":
    "Build a small project, then document it (thread, article, or case study).",
  "Le certificat ne vient pas de ce quiz. Il se paie 5 dollars en SOL, après l'examen du livre (28/30) ou via une école. Voir certificat-solana.md.":
    "This quiz does not issue a certificate. A certificate costs $5 in SOL after passing the book exam (28/30) or through a school. See certificat-solana.md.",
  "Rejoins 2 communautés et contribue.": "Join 2 communities and contribute.",
  "Ton domaine": "Your field",
  "FR + EN": "FR + EN",
  "Quiz d'orientation Web3 : Trouve ta voie":
    "Web3 career quiz: Find your path",
  "Pour un sujet précis après les bases, ou quand le cours du catalogue est trop long pour commencer.":
    "For a specific topic after learning the basics, or when a catalogue course is too long to start with.",
  "L'IA sert à comprendre et à s'exercer. Elle ne remplace pas le livre ni un cours vérifié. Les faits importants se recoupent avec le livre ou avec un cours de ce catalogue.":
    "AI is a tool for understanding and practice. It does not replace the book or a verified course. Check important facts against the book or a course in this catalogue.",
  "Créer ou animer une DAO": "Creating or running a DAO",
  "Tokeniser un actif ou un service": "Tokenizing an asset or service",
  "Lire le risque d'un protocole de finance décentralisée":
    "Assessing the risk of a decentralized finance protocol",
  "Relier la comptabilité déjà connue à un wallet et à des stablecoins":
    "Connecting existing accounting knowledge to wallets and stablecoins",
  "Concevoir l'écran de signature d'un wallet":
    "Designing a wallet signature screen",
  "Expliquer la blockchain à une entreprise, une ONG ou une administration de son pays":
    "Explaining blockchain to a business, NGO, or public agency in your country",
  "Je vise le métier [nom]. J'ai déjà ces compétences : [Q9]. Explique [sujet] sans jargon, en 5 leçons courtes, avec un exercice à chaque fois. Indique quel chapitre de 3W, UN BITCOIN ou quel cours du catalogue permet de vérifier ce que tu affirmes.":
    "I am aiming for the career [nom]. I already have these skills: [Q9]. Explain [sujet] without jargon in 5 short lessons, with one exercise each. Point me to the chapter in 3W, UN BITCOIN or a course in the catalogue that can verify your claims.",
  "Examen du livre 3W, UN BITCOIN": "3W, UN BITCOIN book exam",
  "28 bonnes réponses sur 30": "28 correct answers out of 30",
  "5 dollars en SOL, seulement après la réussite, pour établir le certificat":
    "$5 in SOL, payable only after passing, to issue the certificate",
  "gratuit, recommençable": "free; can be retaken",
  "Le quiz d'orientation ne mène pas à cet examen.":
    "The career guidance quiz does not grant access to this exam.",
  "blockchain": "Blockchain",
  "bitcoin_ethereum": "Bitcoin and Ethereum",
  "achat": "Purchases",
  "wallet": "Wallets",
  "transaction": "Transactions",
  "dapp": "dApps",
  "defi": "DeFi",
  "web3": "Web3",
  "tokenomics": "Tokenomics",
  "risque": "Risks",
  "arnaques": "Scams",
  "reflexe": "Safety checks",
  "Aucun paiement requis pour soumettre l'examen.":
    "No payment is required to submit the exam.",
  "Ne risquez jamais plus que l'argent que vous pouvez vous permettre de perdre.":
    "Never risk more than you can afford to lose.",
  "Ex. Coopérative Cacao Sud": "E.g. South Cocoa Cooperative",
  "Ex. Export de lots agricoles, prestation numérique, négoce import-export...":
    "E.g. agricultural exports, digital services, import/export trading...",
  "Ex. Acheteurs en Europe en EUR/USD, paiements locaux en FCFA / mobile money":
    "E.g. buyers in Europe paying in EUR/USD, local payments in CFA francs / mobile money",
  "Décrivez brièvement vos délais bancaires, vos volumes mensuels ou vos questions.":
    "Briefly describe your bank transfer delays, monthly volumes, or questions.",
  "Lire la leçon chiffrée « Les risques de la finance décentralisée »":
    "Read the practical lesson “Risks of decentralized finance”",
  "L'entreprise écrit, avant la séance, ce qu'elle vend, qui paie, et si le besoin est un paiement, une réserve ou un emprunt.":
    "Before the session, the business describes what it sells, who pays, and whether the need is a payment, reserve, or loan.",
  "La séance part des leçons : stablecoin comme moyen de payer, trésorerie avec des règles de signature, emprunt seulement avec une garantie qu'on peut perdre.":
    "The session applies the lessons: stablecoins as a payment method, a treasury with signing rules, and borrowing only against collateral you can afford to lose.",
  "Le compte rendu tient sur une page : ce qu'on peut essayer en petit, ce qui reste à la banque, et le premier geste. Pas une refonte.":
    "The one-page summary outlines what to test on a small scale, what should remain with the bank, and the first practical step—not a complete overhaul.",
  "Pas de jeton créé au nom de l'entreprise. Pas de certificat d'expert. Le certificat de la plateforme est uniquement celui du livre ou celui d'une école.":
    "No token will be created for the business and no expert certificate will be issued. The platform only issues certificates for the book exam or a school course.",
  "Tarif de la séance :": "Session fee:",
  "direction@entreprise.com": "management@business.com",
  "communiqué lors de la prise de contact selon la taille du dossier (indépendant des 5 $ en SOL du certificat).":
    "provided when you get in touch, depending on the scope of the request (separate from the $5 SOL certificate fee).",
  "Votre wallet connecté": "Your connected wallet",
};

export function translate(text: string, language: Language): string {
  return language === "en" ? en[text] ?? text : text;
}
