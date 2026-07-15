# MacroFlow v33 — Audit technique complet de la bêta

Date : 2026-07-15

## Objectif

Passer sur les parcours principaux de MacroFlow avant la bêta personnelle, reproduire le problème de taille impériale signalé et corriger les défauts techniques réels sans modifier la logique scientifique déjà verrouillée du scanner, de la nutrition ou de l'entraînement.

## Corrections appliquées

### Questionnaire et unités

- La taille impériale accepte maintenant `6,1`, `6.1`, `6'1`, ou deux champs séparés `6` pieds et `1` pouce.
- Les messages de validation correspondent désormais à l'unité choisie : pieds/pouces en impérial, centimètres en métrique.
- Une aide visible explique comment entrer 6 pi 1 po.
- Tous les champs décimaux importants acceptent la virgule française : taille, poids, portions, macros, objectifs et charges d'entraînement.
- Les charges d'entraînement, les records, les historiques et les pesées s'affichent en livres lorsque le profil est impérial, tout en restant stockés en kilogrammes de façon cohérente en interne.

### Démarrage et erreurs JavaScript

- Le moteur nutritionnel v30 était chargé à l'intérieur d'un template inerte dans la v32. Il est maintenant chargé globalement avant le moteur d'entraînement.
- Les écritures dans le cercle de macros sont protégées lorsque certains éléments de l'accueil ne sont pas encore montés.
- La carte de récupération musculaire tolère maintenant l'absence temporaire de profil pendant le premier lancement.

### Données et fiabilité

- Les connexions IndexedDB du moteur d'entraînement et du gestionnaire d'assiettes sont fermées après chaque opération.
- L'export `.mflow` ajoute temporairement le lien de téléchargement au document avant de le déclencher, ce qui est plus fiable dans Safari et en mode PWA.
- Les sauvegardes, restaurations, anciennes sauvegardes et retours arrière restent compatibles.

### Interface, formulaires et PWA

- Tous les boutons HTML possèdent `type="button"` afin d'éviter une soumission involontaire d'un formulaire.
- Les labels de formulaire sont reliés à leurs champs et aucun identifiant HTML n'est dupliqué.
- Le questionnaire possède davantage d'espace sous les champs afin que les commandes fixes ne masquent pas la saisie.
- Le cache PWA est renouvelé sous `macroflow-beta-audit-v33`.
- La métadonnée PWA standard `mobile-web-app-capable` a été ajoutée.
- Les ressources locales et les fichiers précachés par le service worker ont tous été vérifiés.

## Parcours testés dans un navigateur mobile

- Onboarding impérial avec `6,1` et création complète du programme.
- Onboarding métrique avec valeurs décimales utilisant une virgule.
- Ajout manuel d'un repas et modification des objectifs nutritionnels.
- Ajout et suppression d'une pesée en livres.
- Ajout express d'un repas.
- Démarrage d'une séance et enregistrement d'une série en livres.
- Historique et progression des charges.
- Téléversement d'une photo dans le scanner, chargement du modèle et résultat visuel.
- Création d'un point de récupération.
- Navigation dans Accueil, Scan, Training, Progrès et Réglages.
- Affichage à 320×568, 390×844 et 430×932 sans débordement horizontal.
- Installation du service worker et rechargement hors ligne de la coque de l'application.

## Validation automatisée

- 17 suites de tests passent.
- Syntaxe vérifiée pour tous les fichiers JavaScript d'exécution, le service worker et les six scripts intégrés à `index.html`.
- Manifeste Web valide.
- Toutes les ressources annoncées dans le cache hors ligne existent.

## Limites honnêtes

- Un audit ne peut pas garantir l'absence absolue de tout bug sur chaque appareil ou chaque donnée historique possible.
- Le scanner utilise WASM lorsque WebGPU n'est pas disponible; ce repli est prévu et non une erreur.
- Une estimation visuelle inconnue demeure une estimation tant qu'elle n'a pas été vérifiée par une portion pesée ou une recette connue.
