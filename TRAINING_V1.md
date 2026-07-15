# MacroFlow Training v2 — questionnaire et générateur personnalisé

La section entraînement fonctionne entièrement dans le navigateur et conserve son profil, son programme, ses séances et son historique dans IndexedDB.

## Première ouverture

Un questionnaire en neuf étapes courtes demande :

- prénom ou pseudo local et groupe d'âge;
- expérience totale, régularité des huit dernières semaines et aisance technique;
- objectif, deux muscles prioritaires et deux mouvements prioritaires facultatifs;
- séances par semaine, jours disponibles, durée et jours consécutifs maximum;
- fatigue des autres sports ou du travail physique et types d’activités;
- équipement exact et plus petite augmentation de charge disponible;
- préférence poids libres, machines, mélange ou poids du corps, stabilité du programme, exercices aimés et refusés;
- récupération, sommeil, stress, douleur déclarée et mouvements à éviter;
- résumé complet avant génération.

Le profil n'est pas un compte en ligne. Il n'utilise ni courriel, ni serveur, ni abonnement.

## Générateur de programme

- 2 ou 3 jours : Full Body;
- 4 jours : Upper / Lower;
- 5 jours : Upper / Lower + Push / Pull / Legs;
- 6 jours : Push / Pull / Legs deux fois;
- répartition sur les vrais jours disponibles;
- exercices filtrés selon l'équipement et les mouvements exclus;
- volume de départ adapté à l'expérience réelle, à la régularité récente, à l'objectif, au sommeil, au stress, aux autres activités et aux priorités;
- exercices aimés et mouvements prioritaires favorisés, puis placés tôt dans la séance lorsqu’ils sont compatibles;
- départ prudent lors d’une reprise, même après plusieurs années d’expérience;
- durée estimée et réduction des accessoires si la séance dépasse la limite;
- explication visible de chaque grande décision.

## Pendant une séance

- exercices, séries, fourchettes de répétitions et cible RIR;
- récupération de la performance précédente;
- poids proposé selon une double progression locale;
- minuterie de repos automatique : jusqu'à 3 minutes pour la force sur les mouvements composés, environ 90 secondes pour les isolations;
- sauvegarde immédiate de chaque série;
- reprise d'une séance active après rechargement.

RIR signifie « répétitions en réserve » : une estimation du nombre de répétitions supplémentaires encore possibles avec une technique correcte. L'application commence généralement à 2–3 RIR et n'impose pas l'échec musculaire.

## Règles de charge

- haut de la fourchette atteint sur les séries avec au moins 1 RIR : petite augmentation proposée;
- performance dans la fourchette : même poids et ajout progressif de répétitions;
- performance nettement sous le minimum ou série forcée à 0 RIR : petite diminution proposée;
- quatre expositions sans amélioration : progression à vérifier, sans déclarer automatiquement un plateau définitif.

Les incréments dépendent de l'exercice et restent modifiables. Ce sont des suggestions, jamais des obligations.

## Historique

- séances terminées, durée et volume total;
- records personnels avec estimation de 1RM pour les séries de 15 répétitions ou moins;
- semaine plus légère évoquée seulement lorsque plusieurs exercices stagnent, avec rappel de vérifier d'abord sommeil, technique, effort et fatigue.

La base scientifique détaillée et ses limites se trouvent dans `TRAINING_SCIENCE.md` à la racine du projet.
