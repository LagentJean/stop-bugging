# MacroFlow v14 — tableau de progression visuel

## Objectif

La v14 transforme l’historique local en tendances utiles sans ajouter de serveur, de compte, d’API payante ou de bibliothèque de graphiques. Elle ne modifie jamais le programme ou les objectifs à partir d’un graphique.

## Éléments ajoutés

- filtres de 4, 8 et 12 semaines;
- courbe par exercice avec la meilleure performance de chaque séance;
- 1RM estimé de type Epley pour les séries chargées de 15 répétitions ou moins;
- répétitions maximales pour les exercices sans charge externe;
- séries prévues par rapport aux séries réalisées, regroupées par semaine;
- adhérence aux séries des séances réellement commencées;
- volume direct et indirect par groupe musculaire;
- chronologie des séances et des nouveaux records estimés;
- tableau hebdomadaire réunissant moyenne du poids, séances, adhérence et ajustements nutritionnels appliqués;
- états vides utilisables dès la première ouverture;
- limite de calcul sur les 5 000 séances les plus récentes pour protéger les performances de l’iPhone sans supprimer les données plus anciennes.
- échantillonnage visuel à 120 points lorsqu’une seule courbe contient un historique exceptionnellement dense, sans modifier les calculs ni les données.

## Compatibilité des données

Les séances v9 à v13 restent lisibles. La v14 utilise, dans cet ordre :

1. les métadonnées musculaires enregistrées directement avec les nouvelles séries;
2. les exercices du programme actuel pour reconnaître les anciennes séries;
3. un état « non classé » lorsqu’un ancien exercice ne peut pas être identifié honnêtement.

Les nouvelles séries enregistrent le muscle principal et les muscles secondaires. Le format de sauvegarde reste `macroflow-backup`, version 2. Aucun ancien champ n’est supprimé et les anciennes sauvegardes nutritionnelles restent acceptées.

## Limites affichées honnêtement

- Une courbe ne prouve pas la cause d’une progression ou d’une baisse.
- Le 1RM affiché est une estimation, jamais un test maximal.
- Une série indirecte compte comme 0,5 série seulement comme repère pratique.
- Le volume en séries ne mesure pas parfaitement le stimulus, la technique ou la proximité de l’échec.
- L’adhérence compare les séries prévues et réalisées dans les séances commencées; elle ne diagnostique pas une semaine manquée.
- Les anciennes séances au poids du corps ne distinguent pas toujours les variantes utilisées.
- Poids, entraînement et nutrition sont alignés dans le temps sans prétendre qu’une donnée en cause une autre.
- Aucune « calorie brûlée » n’est calculée ou affichée.

## Architecture

- `progress-v14.js` : lecture des deux bases locales, modèle de progression et rendu du tableau;
- `progress-v14.css` : graphiques et interface responsive sans dépendance;
- `training.js` : métadonnées musculaires ajoutées aux nouvelles séries;
- `index.html` : point d’insertion, événements de rafraîchissement et version de sauvegarde affichée;
- `sw.js` : cache `macroflow-pwa-v22` avec les deux nouveaux fichiers et correspondance hors ligne des ressources même lorsque leur URL contient un numéro de version (`?v=`).

## Vérifications effectuées

- syntaxe de tous les scripts;
- six scripts intégrés à `index.html` compilés;
- aucun identifiant HTML dupliqué;
- toutes les références d’identifiants JavaScript résolues;
- toutes les ressources du service worker présentes;
- aucune URL externe dans les moteurs Training, progression, scanner avancé ou animations;
- historique vide;
- anciennes séries sans résumé ni métadonnées;
- séances v13 avec résumé;
- nouvelles séries v14 avec muscles directs et secondaires;
- courbes avec charge et au poids du corps;
- adhérence hebdomadaire;
- records estimés avec marge de 0,5 %;
- moyenne du poids et ajustement nutritionnel appliqué;
- historique artificiel de 6 001 séances, limité visuellement aux 5 000 plus récentes sans supprimer les autres.

Le rendu final sur GitHub Pages et l’utilisation complète sur l’iPhone 12 restent à effectuer après cette livraison, comme prévu dans la relève v13.
