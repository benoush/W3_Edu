---
target: tout le design
total_score: 21
max_score: 40
na_heuristics: 
p0_count: 0
p1_count: 3
target_identity: "file:/home/joan/Projects/W3_Edu/src/app/page.tsx"
target_fingerprint: "sha256:b2db83834a68ab7aa2309bd339a013292c97e7f906067472a04ab3730406201b"
target_path: /home/joan/Projects/W3_Edu/src/app/page.tsx
timestamp: 2026-11-28T10-56-56Z
slug: src-app-page-tsx
---
⚠️ DEGRADED: single-context (l'agent du détecteur s'est arrêté sans réponse ; le détecteur a été lancé ensuite dans ce contexte et n'a rien signalé. Aucun surlignage n'a été injecté dans la page.)

## Design Health Score

| # | Heuristic | Score | Key Issue |
|---|-----------|-------|-----------|
| 1 | Visibility of System Status | 2 | « Lu » n'apparaît qu'après le bas de page, et le mode livre retire la barre. |
| 2 | Match System / Real World | 2 | Le français est clair, mais « blocs lus » et le cadenas demandent encore une traduction. |
| 3 | User Control and Freedom | 2 | Retour et Quitter existent. L'examen n'a pas de question précédente. |
| 4 | Consistency and Standards | 2 | Sauge pour entrer, ambre pour payer. L'accueil connecté remplace le livre par le quiz. |
| 5 | Error Prevention | 2 | 28/30 et la confirmation précèdent le paiement. L'examen se soumet sans relecture. |
| 6 | Recognition Rather Than Recall | 2 | Le sommaire est visible. La vérification demande un identifiant sans exemple. |
| 7 | Flexibility and Efficiency | 1 | Un seul chemin. Pas de recherche, pas de raccourci. |
| 8 | Aesthetic and Minimalist Design | 3 | L'accueil fermé et la vérification sont sobres. La colonne d'idées répète le chapitre. |
| 9 | Error Recovery | 3 | Wallet absent, certificat introuvable et paiement refusé disent la suite. |
| 10 | Help and Documentation | 2 | Le guide wallet existe. Le lecteur et la vérification n'ont pas d'aide de contexte. |
| **Total** | | **21/40** | **Acceptable** |

## Design Specificity Verdict

Le texte est à ce produit : « Le livre se lit ici. », le seuil 28/30, les 5 dollars en SOL, la lecture qui reste sur la plateforme. La coquille, pilule, bouton sauge, papier, Manrope et Inter, pourrait habiller un autre service sobre.

Le détecteur sur `src/components` et `src/app` a renvoyé une liste vide (code de sortie 0). Il n'a rien vu que la lecture humaine ait manqué, et il n'a pas non plus contredit les problèmes de parcours. Aucun surlignage n'est visible dans le navigateur : l'injection n'a pas eu lieu.

## Overall Impression

L'arrivée est juste. Elle promet le livre, puis le livre est un cadenas, et le wallet ouvre un quiz. Le plus grand écart est là.

## What's Working

- L'accueil sans wallet tient une phrase, un bouton sauge, et le prix du certificat dans le texte.
- L'ambre reste le geste d'argent. Le refus de paiement dit qu'aucun certificat n'est établi.
- `/verifier` est une tâche : un champ, un bouton, puis valide, introuvable ou révoqué.

## Priority Issues

1. **[P1] La promesse s'arrête sur un cadenas.** Pourquoi : « Le livre » et « Les leçons » mènent à « Entrer », sans une ligne à lire. Correctif : laisser voir le premier bloc, et ne demander le wallet qu'au moment de marquer la lecture ou de passer l'examen. Commande : `/impeccable onboard`
2. **[P1] Le quiz prend la place du livre.** Pourquoi : une fois connecté, le héros devient « Vous ne savez pas par où commencer ? ». Correctif : garder le livre comme action principale après la connexion, et le quiz comme second geste. Commande : `/impeccable layout`
3. **[P1] L'examen est un couloir.** Pourquoi : 30 questions, Suivant seulement, et le certificat dépend du 28/30. Correctif : ajouter Précédent, comme sur le quiz, et un récapitulatif avant l'envoi. Commande : `/impeccable harden`
4. **[P2] La vérification ne donne pas de prise.** Pourquoi : aucun exemple d'identifiant, et « Mentions » ouvre la page entreprises. Correctif : montrer un identifiant d'exemple, et nommer le lien pour ce qu'il ouvre. Commande : `/impeccable clarify`
5. **[P2] Le paiement demande deux gestes, et l'ambre fuit.** Pourquoi : la modale cache le nom et le score, et l'encadré du livre est déjà ambre. Correctif : laisser le récapitulatif visible pendant la signature, et réserver l'ambre au seul bouton de paiement. Commande : `/impeccable colorize`

## Persona Red Flags

**Jordan, sans wallet.** Il lit « Le livre se lit ici », clique Le livre, et obtient un cadenas. Le guide parle de phrase secrète avant toute lecture. Il ne voit jamais les trois colonnes.

**Alex, qui vérifie un certificat.** `/verifier` se soumet sans compte, puis un nom partiel. Rien ne montre à quoi ressemble `CERT-…`. « Mentions » le dépose sur une page commerciale.

**Le formateur.** `/ecole` demande son wallet, un long formulaire, et le wallet de l'apprenant tapé à la main. Le bouton Établir n'apparaît que si les deux signatures sont là et que son wallet est le payeur.

## Minor Observations

- La colonne « Idées clés » raccourcit des phrases déjà lues au centre.
- « Vérifier un certificat » apparaît dans la page, dans la pilule et dans le pied.
- `select-none` interdit de copier tout le chapitre, y compris une phrase à relire.
- Le bouton Vérifier désactivé passe à 40 % d'opacité.

## Questions to Consider

- Quelle première page un visiteur sans wallet peut-il lire avant qu'on lui parle d'une phrase secrète ?
- Au moment des 5 dollars, quel écran unique doit rester visible : le nom, le score, le montant ?
