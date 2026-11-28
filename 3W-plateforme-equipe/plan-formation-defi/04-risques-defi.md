# Les risques de la finance décentralisée

Ce texte est une leçon de la plateforme. Il montre comment un prêt sur une application décentralisée peut se fermer tout seul. Ce n'est pas une invitation à prêter ou à emprunter.

Le livre présente déjà les trois piliers de la DeFi, le yield, et les risques qu'on tait souvent. Ici, on prend un seul mécanisme, avec des chiffres fictifs, pour que tu voies ce qui t'attend derrière le mot « rendement ».

## Le prêt, sans banquier au guichet

Dans une banque, tu déposes, la banque prête, un comité suit le dossier. Sur une application de finance décentralisée, le logiciel fait l'intermédiaire. Tu déposes un actif en garantie. Quelqu'un d'autre emprunte. Le taux bouge selon l'offre et la demande. Le contrat est un programme. Il applique les règles même le dimanche, même si tu n'as pas lu le message.

Personne ne te téléphone avant de fermer ta position. C'est le point à retenir.

## Un exemple chiffré

Awa dépose pour 1 000 dollars de garantie. Le protocole l'autorise à emprunter jusqu'à 600 dollars de stablecoins. Elle emprunte 500. Il lui reste une marge. Elle pense utiliser les 500 pour un besoin court, puis rembourser.

Le prix de sa garantie baisse de 40 %. Sa garantie ne vaut plus que 600. La règle du protocole dit qu'en dessous d'un seuil, la position est trop risquée. Le programme vend sa garantie pour rembourser le prêt. C'est une liquidation. Awa ne récupère pas « un peu moins ». Elle récupère ce qui reste après la vente, les frais, et parfois une pénalité. Elle n'a pas signé un nouveau contrat ce jour-là. Elle avait déjà autorisé le programme à le faire.

Si elle avait emprunté 200 au lieu de 500, la même baisse ne suffisait pas à déclencher la vente. Le risque n'était pas « la DeFi ». C'était la marge trop fine.

## Les quatre façons de perdre, sans que le prix soit le seul coupable

**Le prix.** La garantie baisse, ou le stablecoin emprunté décroche. Les deux bougent la marge.

**Le contrat.** Le programme peut avoir une faille. Quelqu'un l'exploite, et les dépôts partent. Un joli site ne prouve pas que le code a été relu. Un audit, quand il existe, est un rapport à une date. Il n'est pas une assurance.

**L'information.** Le protocole regarde un prix qui vient d'ailleurs, souvent appelé oracle. Si ce prix est faux, même une minute, les liquidations partent sur un mauvais chiffre. Ou bien personne n'est liquidé alors qu'il aurait dû l'être, et les prêteurs encaissent le trou.

**Les clés d'administration.** Beaucoup d'applications « décentralisées » ont encore une équipe qui peut changer les règles, geler un marché, ou mettre à jour le contrat. Ce n'est pas toujours mal : une faille doit pouvoir être arrêtée. C'est un pouvoir. Tu dois savoir qui le détient, et si un délai existe avant qu'un changement s'applique.

Le rendement annoncé paie ces risques. Un taux très au-dessus de ce qu'une activité réelle peut gagner, sans expliquer d'où vient l'argent, est payé par les nouveaux entrants ou par une émission de jetons. La leçon sur la tokenomics a déjà décrit cette file d'attente.

## Ce que tu fais avant d'approuver quoi que ce soit

Le livre sépare « connecter le wallet », « approuver une dépense », et « signer un envoi ». Ici, ça devient concret. Approuver, c'est autoriser un programme à prendre un jeton jusqu'à un plafond, parfois illimité. Tu peux croire que tu as seulement « regardé » une application. Tu lui as donné un droit.

Avant d'approuver : quel programme, quel plafond, est-ce que tu peux révoquer cette autorisation ensuite. Si la page te presse, tu fermes. Une application sérieuse sera encore là dans une heure.

Tu n'envoies pas, pour essayer, de l'argent dont tu as besoin pour le loyer. Le livre le dit pour l'investissement. C'est la même règle pour un dépôt qui peut être liquidé.

## Ce que tu sais faire après cette page

Tu racontes l'histoire d'Awa avec les chiffres : 1 000 de garantie, 500 empruntés, une baisse, une vente automatique. Tu cites les quatre pertes : prix, contrat, oracle, clés d'administration. Tu sais qu'un bouton « approuver » n'est pas un bouton « voir ». Tu ne promets à personne un taux. Si ton métier est d'accompagner une entreprise, tu commences par le paiement et la preuve, pas par le rendement.

## Aller plus loin

- **Decentralized Finance (DeFi) Essentials & Foundations** (Coursera) : les mécanismes, sur un réseau de test. https://www.coursera.org/learn/decentralized-finance-defi-essentials-foundations
- **Certified Digital Assets Professional** (IDFE) : évaluer le risque d'un protocole. https://idfe.global/en/learn/da
- **Smart Contract Security** (Cyfrin Updraft), gratuit, seulement si tu codes déjà : relire un contrat et chercher les failles. https://updraft.cyfrin.io/courses/security
