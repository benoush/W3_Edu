# Certificats sur Solana

Le quiz d'orientation ne délivre pas de certificat. Il dit à la personne vers quel métier se tourner. Le certificat est un autre geste, payant, dans deux cas seulement.

Ce n'est pas un diplôme d'État. Une page publique permet de vérifier que le fichier n'a pas été fabriqué.

Prix, dans les deux cas : **5 dollars, payés en SOL**, au moment de l'émission. Le montant de SOL est celui qui vaut 5 dollars au cours du moment. Sans ce paiement, la plateforme n'émet rien.

## Cas 1. Le lecteur du livre

La personne a lu *3W, UN BITCOIN* sur la plateforme, en lecture seule. À la fin, elle passe un quiz de **30 questions** sur la sécurité, la finance décentralisée et le Web3.

- Une seule bonne réponse par question.
- Réussite : **au moins 28 bonnes réponses sur 30**. En dessous, c'est un échec.
- Elle peut relire le livre et repasser l'examen. Le paiement n'est demandé qu'après la réussite, pour établir le certificat, pas pour tenter l'examen.
- Le certificat indique le score, la date, et l'intitulé : lecture et examen de *3W, UN BITCOIN*.

Le fichier des questions est `quiz-certificat-livre.json`.

## Cas 2. Une école du numérique

Une école qui forme au numérique ou aux métiers du digital utilise la plateforme pour certifier ses apprenants en fin de formation.

- L'école décrit la formation : intitulé, dates, nom du formateur.
- Chaque apprenant coûte **5 dollars en SOL**.
- Le formateur signe avec son wallet. L'apprenant signe avec le sien. Les deux signatures figurent sur le certificat.
- L'apprenant télécharge le fichier pour son CV ou LinkedIn.
- L'école ne peut pas émettre le certificat du livre à la place de l'examen. Ce sont deux documents différents.

## Ce qui figure sur le certificat

- Le titre du document.
- Le nom de l'apprenant.
- L'intitulé : examen du livre, ou nom de la formation de l'école.
- Le nom de l'organisme : la plateforme pour le livre, le nom de l'école pour une formation.
- Les dates de la formation, ou la date de l'examen.
- Le score, seulement pour l'examen du livre.
- Le nom du formateur. Pour le livre, le formateur est l'auteur du parcours, AGODO Koffi Vergès, sauf si une école émet son propre document.
- L'identifiant public.
- Le lien et le QR de la page de vérification.
- La signature numérique du formateur.
- La signature numérique de l'apprenant.
- La transaction Solana du paiement et de l'émission.

Le fichier ne contient pas la phrase secrète, pas la clé privée, pas l'e-mail en entier.

## Télécharger et vérifier

L'apprenant télécharge un PDF pour son CV ou LinkedIn. Le PDF montre les informations ci-dessus et les deux signatures.

La page `/verifier` reste la preuve. On y colle l'identifiant. Elle affiche les mêmes informations et la transaction. Un PDF seul peut être imité. La page, elle, relit le registre. Si le certificat est annulé, la page dit « révoqué » et garde la date.

## Ce que les devs branchent

1. L'examen du livre n'est proposé qu'après la lecture, pas après le quiz d'orientation.
2. Le score est calculé sur 30. Le bouton « Établir le certificat » n'apparaît qu'à partir de 28 bonnes réponses.
3. Ce bouton ouvre le paiement de 5 dollars en SOL, depuis le wallet déjà connecté.
4. L'apprenant signe le résumé du certificat avec ce wallet. Pour une école, le formateur signe aussi, avec son wallet.
5. Ensuite seulement, la transaction est envoyée et le PDF devient téléchargeable.
