# MacroFlow v11 — adaptation du programme Training

## Objectif

La v11 utilise les séances réellement enregistrées pour distinguer :

- progression normale;
- données insuffisantes;
- effort ou RIR mal calibré;
- adhérence trop faible;
- stagnation avec volume modéré;
- fatigue accumulée probable;
- douleur qui interdit une adaptation automatique.

MacroFlow ne prétend pas diagnostiquer la fatigue ni garantir la cause d'un plateau. Il classe seulement les données disponibles et choisit l'action la moins agressive compatible avec celles-ci.

## Données utilisées

- séries, répétitions, charges et RIR;
- quatre expositions comparables par exercice;
- proportion de séries prévues réellement enregistrées;
- couverture du RIR;
- récupération, courbatures, motivation et sommeil;
- présence d'une douleur gérée ou inexpliquée.

Les exercices sans charge externe mesurable ne sont pas utilisés dans la comparaison de performance de cette version. Une future version devra enregistrer la difficulté des variantes au poids du corps.

## Comparaison des performances

Pour chaque exercice, MacroFlow construit un score pratique à partir de la charge, des répétitions et du RIR. Les deux expositions récentes sont comparées aux deux précédentes.

Ce score et les seuils de +1,5 % ou -2 % sont des heuristiques de produit, pas un test scientifique validé de plateau. Ils servent à réduire le risque qu'une seule séance inhabituelle déclenche une modification.

## Ordre des décisions

1. Douleur inexpliquée : adaptation bloquée.
2. Douleur déjà gérée : programme conservé.
3. Moins de données que le minimum : aucune modification.
4. Moins de 75 % des séries enregistrées : aucune modification.
5. RIR présent sur moins de 60 % des séries : aucune modification.
6. RIR moyen supérieur à 3,2 : effort calibré avant d'ajouter du volume.
7. Plusieurs signaux de fatigue avec performance stable ou en baisse : semaine légère proposée.
8. Plusieurs exercices en progrès : programme conservé.
9. Stagnation, bonne récupération et moins d'environ 10 séries hebdomadaires pour le muscle : une seule série hebdomadaire supplémentaire proposée.
10. Données contradictoires ou volume déjà suffisant : programme conservé.

## Semaine légère

Après confirmation :

- les séries sont temporairement ramenées à environ 60 %;
- le RIR cible augmente de 1, jusqu'à un maximum de 4;
- la durée estimée est recalculée;
- la période dure le nombre de séances prévues dans une semaine normale;
- le programme original est restauré automatiquement après la dernière séance légère.

La recherche sur les deloads planifiés demeure limitée. Un essai de 2024 portant sur une semaine d'arrêt complet au milieu d'un programme n'a pas montré d'avantage et a même défavorisé certains gains de force. MacroFlow ne planifie donc pas automatiquement un arrêt complet; sa semaine légère est une heuristique réactive et confirmée par l'utilisateur.

## Petite augmentation de volume

MacroFlow n'ajoute jamais plusieurs séries d'un coup. Lorsque les conditions sont remplies, il propose +1 série sur un seul exercice du muscle concerné et limite toujours l'exercice à quatre séries.

La relation dose-réponse du volume soutient l'idée que davantage de séries peut produire davantage d'adaptation en moyenne, avec des rendements décroissants. Elle ne prouve pas qu'une série supplémentaire réglera le plateau d'une personne. L'ajout est donc traité comme un test conservateur.

## Tests automatisés

- progression mesurée : aucun changement;
- stagnation avec volume bas : exactement +1 série proposée et appliquée;
- fatigue + stagnation : semaine légère proposée;
- réduction temporaire des séries et hausse du RIR;
- restauration exacte du programme après toutes les séances légères;
- douleur inexpliquée : adaptation bloquée;
- RIR absent : volume inchangé;
- toutes les fonctions des v9 et v10 continuent de passer.

## Sources

- ACSM. *Resistance Training Prescription for Muscle Function, Hypertrophy, and Physical Performance in Healthy Adults* (2026): https://pmc.ncbi.nlm.nih.gov/articles/PMC12965823/
- Pelland et al. *The Resistance Training Dose Response* (2025): https://pubmed.ncbi.nlm.nih.gov/41343037/
- Robinson et al. *Proximity to Failure and Skeletal Muscle Hypertrophy* (2024): https://pubmed.ncbi.nlm.nih.gov/38970765/
- Morán-Navarro et al. *Time Course of Recovery Following Resistance Training Leading or Not to Failure* (2017): https://pubmed.ncbi.nlm.nih.gov/28965198/
- Helms et al. *Application of the Repetitions in Reserve-Based Rating of Perceived Exertion Scale for Resistance Training* (2016): https://pubmed.ncbi.nlm.nih.gov/27531969/
- Coleman et al. *Gaining more from doing less? Effects of a one-week deload period* (2024): https://pubmed.ncbi.nlm.nih.gov/38274324/
