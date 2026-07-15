# MacroFlow v9 — onboarding unifié

## Résultat

La première ouverture crée maintenant un plan personnel complet, et non seulement un programme Training. Le questionnaire relie les mensurations, l'objectif physique, l'expérience, l'horaire, les préférences, les autres activités et la récupération.

À la confirmation finale, MacroFlow enregistre ensemble :

- le profil local;
- le programme d'entraînement;
- les jours et la durée des séances;
- les objectifs de calories, protéines, glucides et lipides;
- les explications utilisées pour ces décisions.

## Les 10 écrans

1. Bienvenue et prénom ou pseudo.
2. Âge, donnée utilisée par l'équation, taille, poids, tendance du poids et mouvement quotidien.
3. Expérience totale, régularité récente et maîtrise technique.
4. Objectif physique, objectif d'entraînement, muscles et mouvements prioritaires.
5. Nombre de séances, jours disponibles, durée et jours consécutifs maximum.
6. Autres activités et fatigue associée.
7. Équipement et incrément de charge disponible.
8. Style, variété et exercices aimés ou refusés.
9. Récupération, sommeil, stress et mouvements à éviter.
10. Résumé conjoint du programme et des macros avant confirmation.

Les types d'activités apparaissent seulement si une activité est déclarée. Les mouvements à éviter apparaissent seulement lorsqu'une douleur gérée impose des exclusions. Une douleur inexpliquée bloque toujours la génération au lieu de laisser l'application deviner.

## Nutrition

L'objectif calorique est un point de départ :

- prise de muscle : petit surplus contrôlé;
- recomposition : près du maintien;
- perte de gras : déficit prudent;
- maintien : estimation du maintien.

Le calcul combine les mensurations, le mouvement quotidien, le volume d'entraînement et les autres activités. Les protéines se situent entre 1,4 et 1,8 g/kg selon le but, les lipides gardent un plancher et les glucides reçoivent le reste. Pour les moins de 18 ans, les changements caloriques sont volontairement plus petits.

L'application indique clairement que l'équation ne mesure pas le métabolisme réel. La moyenne du poids sur deux à trois semaines devra servir au futur système d'ajustement.

## Sauvegarde et reprise

Chaque modification du questionnaire crée un brouillon local. Si Safari ou la PWA ferme, MacroFlow reprend à l'étape enregistrée avec les réponses déjà remplies. Le brouillon est supprimé seulement lorsque le plan complet est confirmé.

Les nouveaux champs font partie de la sauvegarde complète existante. Les anciennes données v8 restent lisibles; les nouvelles mensurations seront simplement demandées lors de la prochaine modification du profil.

## Vérifications effectuées

- validation syntaxique de `training.js`;
- absence d'identifiants HTML dupliqués;
- création complète d'un profil de 17 ans visant une prise de muscle contrôlée;
- quatre séances générées sous la limite choisie de 60 minutes;
- mêmes macros enregistrées dans Training, l'accueil et les réglages;
- persistance après réouverture;
- reprise exacte d'un questionnaire interrompu;
- déficit adolescent plafonné à une valeur prudente;
- estimation énergétique plus élevée pour un profil plus actif;
- cache PWA mis à jour vers `macroflow-pwa-v17`.

## Limite à conserver

MacroFlow ne doit jamais présenter les calories calculées comme exactes ni promettre simultanément une perte de gras et un gain musculaire. Le premier résultat est une hypothèse sérieuse qui devra être recalibrée par les données réelles.
