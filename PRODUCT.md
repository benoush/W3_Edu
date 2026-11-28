# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Next.js, React, Tailwind CSS. Portefeuille Solana via le wallet adapter. Paiement et certificats sur Solana Devnet.

## Users

Apprenant francophone qui veut relier son métier au Web3. Formateur d'une école du numérique qui certifie ses apprenants. Visiteur d'entreprise qui prépare une séance. Centre ou employeur qui vérifie un certificat sans compte.

## Product Purpose

Orienter vers trois métiers Web3, faire lire *3W, UN BITCOIN* sur la plateforme, proposer cinq leçons de finance décentralisée, puis établir un certificat Solana après l'examen du livre ou pour une formation d'école.

## Positioning

Le wallet est le compte. Le quiz oriente et ne certifie pas. Le livre se lit ici et ne se télécharge pas. Le certificat coûte 5 dollars en SOL, seulement après 9 bonnes réponses sur 10, ou pour chaque apprenant d'une école.

## Operating Context

Navigateur, wallet Solana déjà installé (Phantom, Solflare, Backpack ou autre). Lecture du livre et leçons sur la plateforme. Cours du catalogue ouverts ailleurs. Vérification publique sur `/verifier`.

## Capabilities and Constraints

- Sans wallet : quiz, livre, leçons et paiement fermés. Vérification et page entreprises ouvertes.
- Aucune phrase secrète demandée. L'e-mail ne sert pas à entrer. Il reste facultatif pour un lien de PDF.
- Examen gratuit, recommençable, proposé après la lecture.
- Sans paiement confirmé, aucun certificat.
- L'école ne délivre pas le certificat du livre à la place de l'examen.
- Deux signatures pour l'école. L'écran dit qui paie avant la transaction.
- La consultation entreprise n'est pas les 5 dollars du certificat.
- Nom public définitif, s'il diffère de 3W : non décidé.
- Tarif en francs de la séance entreprise : non décidé. Affiché à part, rempli par l'équipe.
- Pas de nouvelles leçons au-delà des cinq écrites.
- Le lecteur de démonstration montre des blocs de synthèse ; dès l'import du PDF par l'administration, `/livre` bascule sur le lecteur gratuit avec pages filigranées servies en images, sans exposition du PDF source. Une simple signature du wallet ouvre l'accès, sans transaction ni SOL. Le PDF source est conservé dans Cloudflare Workers KV (gratuit, sans carte), pas sur le disque éphémère de Vercel.
- Aucun lecteur web ne peut empêcher une capture d'écran externe ; le filigrane permet d'identifier l'origine d'une fuite.

## Brand Commitments

Nom de travail : 3W. Livre : *3W, UN BITCOIN*, AGODO Koffi Vergès. Voix : verbes à l'infinitif ou à l'impératif, peu de texte par écran, termes techniques expliqués en une ligne au premier usage. Charte imposée : fond papier clair, un accent pour l'action, boutons en pilule. Couleurs et polices figées par la charte du 28 novembre 2026 (encre, sauge, ambre, papier, pierre ; Manrope et Inter). Ni le logo, ni la police, ni les couleurs de Wise.

## Evidence on Hand

Contenus dans `3W-plateforme-equipe/` : quiz d'orientation, catalogue, cinq leçons, examen, règles du certificat. Pas de logo fourni. Pas de captures imposées.

## Product Principles

- Le wallet ouvre, la signature engage, le paiement n'arrive qu'à la fin.
- Une idée par écran, une action principale.
- Ne pas inventer de cours, de certificat, ni de promesse de rendement.
- Le document public se vérifie sans compte.

## Accessibility & Inclusion

Contraste courant au moins 4,5:1. Texte encre sur sauge et sur ambre. Focus visible. Choix en vrais boutons radio ou cases. `prefers-reduced-motion` respecté.
