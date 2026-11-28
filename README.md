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
   - **Cas 1 — Examen du livre *3W, UN BITCOIN*** : 30 questions (`quiz-certificat-livre.json`), gratuit et recommençable, corrigé côté serveur ; bouton « Établir le certificat » uniquement à partir de **28/30** ; signature Ed25519 apprenant + signature plateforme/auteur (`AGODO Koffi Vergès`) ;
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
