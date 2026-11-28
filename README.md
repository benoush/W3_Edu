# 3W Plateforme Édu — Orientation Web3, *3W, UN BITCOIN* & Certificats Solana

Plateforme francophone d'orientation métier Web3 et de certification vérifiable sur **Solana Devnet**, construite à partir du cahier des charges et des contenus de `3W-plateforme-equipe/`.

## Parcours intégrés

1. **Entrée wallet-first (`connexion.md`)** :
   - Connexion par wallet Solana (Phantom, Solflare, Backpack ou autre wallet compatible Wallet Standard) — aucune phrase secrète demandée ;
   - Choix du rôle : **Apprenant** ou **Formateur d'une école** ;
   - Guide « Je n'ai pas encore de wallet » tiré du livre ;
   - E-mail strictement facultatif après connexion.
2. **Quiz d'orientation Web3 (`/`)** :
   - 10 questions issues directement de `3W-plateforme-equipe/quiz_orientation_web3.json` (90 métiers, 12 familles) ;
   - Algorithme de scoring exact (famille Q1, goûts Q4, style Q5, secteur Q10, compétences libres Q9, accessibilité Q3/Q7, métier surprise) ;
   - Filtrage du catalogue vérifié (`catalogue_cours.json`) par langue Q8 et temps disponible Q7, exclusion des cours `hackathon_demo=false`, séparation cours courts / « pour aller plus loin », et prompt IA personnalisé (`aide_ia`) ;
   - Aucun certificat délivré par le quiz d'orientation.
3. **Lecteur *3W, UN BITCOIN* en lecture seule (`/livre`)** :
   - 7 blocs de chapitres structurés en lecture seule (aucun bouton Télécharger, impression masquée, sélection protégée) ;
   - Débloque l'examen officiel du livre une fois la lecture terminée.
4. **Formation DeFi — 5 leçons (`/formation-defi`)** :
   - Charge directement les 5 fichiers Markdown et `plan.json` de `3W-plateforme-equipe/plan-formation-defi/` (Tokenisation & RWA, Tokenomics, Stablecoins, Risques DeFi, DAO) ;
   - Bouton **« Aller plus loin »** ouvrant les cours externes vérifiés du catalogue.
5. **Certificats sur Solana (`/certificats`) — 5 $ en SOL** :
   - **Cas 1 — Examen du livre *3W, UN BITCOIN*** : 10 questions (les 10 premières de `quiz-certificat-livre.json`), gratuit et recommençable, corrigé côté serveur ; bouton « Établir le certificat » uniquement à partir de **9/10** ; signature Ed25519 apprenant + signature plateforme/auteur (`AGODO Koffi Vergès`) ;
   - **Cas 2 — École du numérique** : double signature Ed25519 obligatoire (**formateur** + **apprenant**), choix transparent du payeur (école ou apprenant), blocage de toute tentative d'émettre le certificat du livre depuis une école ;
   - **Transaction Solana atomique (`@solana/web3.js` + Metaplex Core)** : transfert obligatoire de **5 $ en SOL** au cours du moment + mint NFT **Soulbound** (`PermanentFreezeDelegate`, `ImmutableMetadata`, `Attributes`) + upload SVG (avec **QR code** `/verifier`) & JSON sur **Irys / Arweave Devnet** ;
   - Export **PDF imprimable** pour CV / LinkedIn et possibilité de **révocation** par l'émetteur.
6. **Vérification publique (`/verifier`)** :
   - Accessible sans wallet : collez un identifiant `CERT-...` ou scannez le QR code pour vérifier la validité (ou le statut **RÉVOQUÉ** avec date), les deux signatures Ed25519 et la transaction Solana.
7. **Consultation entreprises (`/entreprises`)** :
   - Page dédiée (`consultation-entreprises.md`) : réserve opérationnelle en stablecoins (6 points), emprunt garanti en DeFi face au dossier bancaire, cadre strict et formulaire de préparation pré-séance.

## Démarrage rapide

```bash
npm install
cp .env.example .env.local
npm run dev
```

Ouvrez [http://localhost:3000](http://localhost:3000).

## Déploiement

### Ce qui est hébergé où

| Partie | Emplacement |
| --- | --- |
| Interface Next.js, examens, examens passes, API | Vercel (`vercel.json`, projet `w3-edu`) |
| Smart contract `w3-cert` | Compilé en `w3_cert.so`, déployé sur **Solana Devnet** à `CCNysRQDCJR3fCs67Y5emPcNDvsic3Zo282MVgLpHs4D` |
| Code source Rust | Dépôt Git, dossier `programs/w3-cert/` (Vercel ne le compile pas) |
| SVG et métadonnées des certificats | Irys / Arweave Devnet |
| Clés de déploiement du programme | Uniquement sur la machine qui déploie (`programs/w3-cert/*keypair.json`, non versionnées) |
| Registre local `.data/` | Fichiers de la machine de développement ; **non persistants sur Vercel** |

### Vercel

Le projet est lié à Vercel via `.vercel/project.json`. Variables à définir dans le projet
(`vercel env add <nom> production,preview`) :

- `NEXT_PUBLIC_SOLANA_RPC_URL` — RPC Devnet ;
- `NEXT_PUBLIC_W3_CERT_PROGRAM_ID` — identifiant du programme ;
- `NEXT_PUBLIC_TREASURY_WALLET` — adresse qui reçoit les 5 $ en SOL ;
- `NEXT_PUBLIC_APP_URL` — URL publique, utilisée dans les QR codes et metadata ;
- `PLATFORM_SIGNER_PRIVATE_KEY` — clé Ed25519 serveur de la plateforme (tableau JSON de 64 octets). **Indispensable** : sans elle, Vercel génère une nouvelle clé à chaque instance ;
- `ADMIN_SECRET` — mot de passe de `/admin` ;
- `IRYS_SOLANA_PRIVATE_KEY` — clé de paiement/upload Irys (optionnelle, mais recommandée) ;
- `FALLBACK_SOL_USD_PRICE` — prix de repli en USD si les oracles sont indisponibles.

`.vercelignore` exclut les secrets, `.data/`, le dossier Rust et les outils locaux du build.

```bash
vercel env pull .env.local
npm run build
vercel --prod
```

### Redéploiement automatique (GitHub Actions)

`.github/workflows/vercel-deploy.yml` déploie en production à chaque push sur `main`.
Les secrets `VERCEL_ORG_ID` et `VERCEL_PROJECT_ID` sont déjà posés sur le dépôt.
Il reste à créer un **Personal Access Token** Vercel (Vercel → Settings → Tokens →
Create, avec accès à l’équipe/projet), puis à l’ajouter au dépôt :

```bash
gh secret set VERCEL_TOKEN -R benoush/W3_Edu
# colle le token, puis Entrée
```

Sans `VERCEL_TOKEN`, le workflow affiche un avertissement et ignore le déploiement.
Avec le token, chaque push sur `main` produit une nouvelle version de l’interface.

### Smart contract

Le binaire est déjà sur Devnet. Pour recompiler et redéployer plus tard :

```bash
solana airdrop 2 "$(solana-keygen pubkey programs/w3-cert/devnet-deployer.json)" --url devnet
npm run cert:build
npm run cert:deploy
```

Le script refuse explicitement le mainnet. Le compte de configuration du programme est créé
une seule fois, soit au premier certificat, soit depuis `/admin` avec le bouton
« Créer la configuration ». L’autorité et le trésorier doivent avoir un peu de SOL Devnet
pour payer les frais et la rente.

L’examen du livre compte désormais **10 questions** et demande **9 bonnes réponses**.
Le score minimum est stocké dans la configuration on-chain (octet 73). Pour le modifier
sans recréer le compte :

```bash
node scripts/set-w3-min-score.js 9
```

Cette instruction (tag 7) est réservée à l’autorité de la configuration.

### Administration

`/admin` s’ouvre sans navbar ni footer : une sidebar donne accès à six panneaux
(Vue d’ensemble, Configuration, Prix, Certificats, Livre, Session). La lecture
de l’état de la chaîne et du registre est publique ; **toute écriture** exige un
mot de passe serveur unique, `ADMIN_SECRET`, qui pose un cookie HMAC `httpOnly`
valable 12 heures. Il n’existe pas de comptes individuels ni de connexion par
wallet. Une fois connecté :

- lecture de l’état du programme, de l’autorité, du trésorier et du prix ;
- création de la configuration on-chain si elle n’existe pas ;
- écriture du prix (en lamports) via l’autorité du programme ;
- liste des certificats du registre local, confrontés à leur compte on-chain ;
- révocation d’un certificat émis, avec signature serveur par l’autorité ;
- import du PDF du livre, qui active le lecteur payant sur `/livre`.

### Livre payant

Dès qu’un PDF est importé depuis le panneau « Livre », `/livre` affiche un
paywall : 5 USD en SOL sur Devnet. Le wallet signe un nonce, la transaction
vérifie le montant reçu par la trésorerie et le mémo `3W-BOOK:<wallet>:<nonce>`,
puis le serveur pose un cookie signé `w3_book` (30 jours). Les pages sont servies
en PNG filigranés par `/api/book/page/[page]` : **le PDF brut n’est jamais
exposé**. Le filigrane identifie le wallet en cas de fuite ; aucun lecteur web
ne peut empêcher une capture d’écran externe.

Si le cookie est perdu après un paiement réussi, le bouton « J’ai déjà payé »
recherche la transaction sur Devnet et rétablit l’accès avec le même wallet,
sans nouveau paiement.

`BOOK_ACCESS_SECRET` permet d’utiliser une clé distincte de `ADMIN_SECRET` pour
les jetons du livre. En son absence, `ADMIN_SECRET` est utilisé.

#### Stockage du PDF

Le PDF est stocké dans un **namespace Cloudflare Workers KV** dès que
`CF_ACCOUNT_ID`, `CF_KV_NAMESPACE_ID` et `CF_API_TOKEN` sont définis. Aucune URL
publique ne pointe vers lui : les routes `/api/book/*` le lisent côté serveur via
l’API Cloudflare et ne renvoient que des pages PNG filigranées. Le panneau « Livre »
affiche le backend actif (`Cloudflare KV (durable)`, `Cloudflare R2 (durable)` ou
`Local (.data, temporaire)`).

Création du namespace et du jeton (une seule fois) :

```bash
cf auth login
cf kv namespaces create --title w3-edu-book
# Dashboard Cloudflare > My Profile > API Tokens > Create Token
# Permission « Workers KV Storage Edit » sur le compte.
```

Puis définir les trois variables dans Vercel (`CF_API_TOKEN` comme secret) et
redéployer. KV est cohérent à terme : après un import, le nouveau PDF peut mettre
jusqu’à 60 secondes à apparaître selon la région. `R2_ACCOUNT_ID`, `R2_BUCKET`,
`R2_ACCESS_KEY_ID` et `R2_SECRET_ACCESS_KEY` restent une alternative si un compte
R2 est activé ; KV est utilisé en priorité. Sans ces services, le repli reste
`.data/book` en local et `/tmp/w3-edu-data/book` sur Vercel
(`src/lib/storage-paths.ts`) : ce dossier est
inscriptible mais **éphémère et propre à chaque instance**. Le même avertissement
vaut pour les passes d’examen, brouillons d’école et révocations locales, qui
peuvent disparaître ou ne pas être visibles d’une requête à l’autre. La vérité des
certificats émis reste sur Devnet. Pour un usage public durable, brancher aussi une
base (Postgres/Neon par exemple) sur `certificates-store.ts`.

Solana ne remplace pas cette base : il conserve les certificats émis (identifiant,
score, statut, URI des métadonnées), pas les passes d’examen ni les brouillons.

⚠️ `IRYS_SOLANA_PRIVATE_KEY` doit correspondre à une adresse Irys financée sur
Devnet pour que l’upload persistant fonctionne. Sinon le code retombe sur les
routes locales `/api/certificates/...`, elles aussi non persistantes sur Vercel.
