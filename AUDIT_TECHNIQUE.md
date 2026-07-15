# Audit réel des versions MacroFlow

Audit effectué le 12 juillet 2026 à partir des quatre ZIPs retrouvés.

## `MacroFlow-local-v1.zip`

Ce qui est réellement présent :

- application Expo / React Native;
- Supabase retiré du code inspecté;
- base locale avec `expo-sqlite`;
- ajout manuel d'un aliment et objectifs locaux;
- composants de scores, progression, quêtes, succès et animations.

Limites :

- dépend d'Expo, de Node.js et d'une compilation;
- aucun scanner photo fonctionnel dans cette version;
- ne peut donc pas être utilisée directement sur le Dell scolaire ou comme site GitHub Pages.

## `MacroFlow-local-scan-v2.zip`

Ce qui est réellement présent :

- caméra et galerie avec `expo-image-picker`;
- interface de résultats multiples et choix de l'aliment;
- moteur LiteRT/WebAssembly, étiquettes alimentaires et estimation par portion;
- base SQLite locale.

Ce qui avait été présenté trop fortement :

- le modèle alimentaire de 20 Mo n'était **pas inclus** dans le ZIP;
- le code essayait de le télécharger depuis GitHub, puis Google;
- le chargement du moteur LiteRT contenait une erreur de chemin et échouait au test réel;
- le modèle classe surtout un plat principal; il ne sépare pas de façon fiable tous les aliments d'une assiette;
- les macros proviennent d'une petite table de règles. Si aucun mot-clé ne correspond, l'app utilise une estimation générique de 170 kcal, 8 g de protéines, 20 g de glucides et 7 g de lipides pour 100 g.

Le scanner n'était donc ni complètement hors ligne, ni suffisamment testé pour être déclaré fonctionnel.

## `MacroFlow-Dell-v3.zip`

Cette version reprend presque tout le code de `local-scan-v2`, mais passe à Expo SDK 57 et ajoute des fichiers `.bat`.

- Le dossier annoncé pour Node portable ne contient pas l'exécutable Node.
- Le ZIP dépend toujours d'Expo et de Node.
- Cette version ne résout pas le blocage administratif du Dell.

## `MacroFlow-iPhone-v1.zip`

Cette version contient déjà une adaptation Web dans un seul fichier HTML. C'était la meilleure base Web récupérable.

Fonctions réellement présentes :

- design sombre MacroFlow conservé;
- suivi calories, protéines, glucides et lipides;
- ajout et suppression de repas;
- objectifs personnalisables;
- score quotidien, XP, statistiques sur sept jours;
- export et import JSON;
- journal d'entraînement très simple : exercice, poids et répétitions;
- caméra et galerie dans Safari.

Limites avant correction :

- stockage en `localStorage`, pas IndexedDB;
- aucun manifeste PWA;
- aucun service worker;
- modèle alimentaire encore distant;
- même erreur de démarrage LiteRT que la version Expo;
- section entraînement loin du programme complet demandé.

## Corrections de cette PWA

- Expo, React Native, SQLite Expo et Supabase ne sont plus nécessaires à l'exécution.
- Les données principales sont stockées dans IndexedDB.
- Le manifeste et le service worker rendent l'app installable et préparent les fichiers pour le hors ligne.
- Le modèle AIY Food V1 de 20 Mo est inclus dans le projet.
- Le mauvais chemin de chargement du moteur LiteRT a été réparé.
- Le scanner complet a été testé dans un navigateur : image chargée, modèle exécuté localement, cinq prédictions affichées, résultat sélectionné et estimation de macros proposée.
- Si les cinq prédictions sont mauvaises, une recherche locale donne accès aux 2023 plats du modèle et à une sélection d’aliments courants en français avec leurs macros.
- L'ajout manuel d'un repas a été testé, puis la page a été rechargée pour confirmer la persistance locale.

## Nouveau scanner avancé local

Le nouveau mode n'utilise pas le modèle de langage visuel de 236 Mo envisagé au départ : son chargement Web a réussi, mais sa compilation est restée trop lente pour constituer une solution réaliste sur iPhone. Il a été remplacé par une architecture plus légère :

- **FoodSeg103 / YOLOv8 ONNX** (~15 Mo) : détecte et segmente jusqu'à 103 catégories d'aliments;
- **Depth Anything V2 Small q4f16** (~19 Mo) : produit une carte de profondeur sur les appareils WebGPU compatibles;
- diamètre réel de l'assiette et cercle ajustable : transforment les pixels en surface approximative en cm²;
- volume estimé à partir de la surface, de la hauteur, d'un facteur de forme et d'une densité locale;
- conversion volume → grammes → calories, protéines, glucides et lipides;
- seconde photo à 45° optionnelle;
- chaque ingrédient, quantité et macro reste modifiable avant l'enregistrement.
- section « Mes assiettes » avec profils ronds, ovales, rectangulaires ou bols;
- mesures et empreintes visuelles stockées dans IndexedDB; la photo de référence n'est pas conservée;
- proposition locale des trois assiettes les plus ressemblantes, avec confirmation obligatoire.

Tests réellement effectués :

- chargement complet dans le navigateur du moteur Web autonome et des deux modèles locaux : réussi;
- exécution ONNX réelle de FoodSeg103 avec la forme d'entrée 1×3×768×768 : réussie;
- test sur une vraie photo d'assiette : le modèle a correctement proposé le poulet, la tomate et le concombre, mais aussi de faux positifs comme le radis blanc et les pâtes; les scores étaient variables;
- validation automatique des deux sorties de segmentation et de masque : réussie;
- rendu de l'interface, navigation et contrôles de calibration : vérifiés dans un navigateur;
- création d'une assiette ovale 28 × 20 cm, sélection automatique de ses mesures et persistance après rechargement : vérifiées dans le navigateur;
- aucun appel HTTP ou API dans le code du scanner avancé;
- tous les fichiers sont sous 25 Mio afin de rester envoyables par l'interface Web de GitHub.

Ce qui n'a pas encore été prouvé :

- le flux complet avec une photo personnelle n'a pas encore été testé sur le modèle exact d'iPhone de l'utilisateur;
- les grammes estimés n'ont pas été comparés à une balance sur un jeu d'essai réel;
- FoodSeg103 a une couverture beaucoup plus large que l'ancien scanner, mais ne reconnaît pas « n'importe quel aliment » et peut confondre des ingrédients visuellement proches;
- sur un navigateur sans WebGPU, l'app utilise une hauteur typique au lieu de la carte de profondeur et abaisse la confiance.

## Ce qui reste honnêtement à faire

- scan de codes-barres;
- favoris, aliments récents et repas sauvegardés;
- duplication rapide d'un repas;
- vraie base nutritionnelle canadienne beaucoup plus vaste que la table locale actuelle;
- protocole de calibration sur plusieurs repas pesés pour corriger les biais de quantité;
- personnalisation complète des exercices et de leur ordre;
- supersets et exercices personnalisés;
- graphiques détaillés de progression par exercice.

## Training v1 ajouté

- profil local : niveau, 2 à 6 jours, objectif et récupération;
- génération Full Body, Upper / Lower ou Push / Pull / Legs;
- journal de séance avec séries, répétitions et poids;
- performance précédente et suggestion locale de la prochaine charge;
- minuterie de repos automatique;
- historique, volume, records et 1RM estimé;
- détection prudente des plateaux et suggestion de semaine plus légère;
- programme, séance active et historique conservés dans IndexedDB.

Tests effectués dans le navigateur : génération automatique d'un Upper / Lower quatre jours, démarrage de Upper A, ajout d'une série de développé couché à 60 kg × 8, déclenchement du repos, fin de séance, record estimé et persistance complète après rechargement.

## Sauvegarde unifiée v7

- export JSON versionné des trois bases locales : nutrition/XP, Training avancé et profils d’assiettes;
- séance active, programme et historique inclus;
- aperçu du nombre de repas, séances et assiettes avant restauration;
- validation du format et limite de taille avant toute écriture;
- confirmation obligatoire avant remplacement;
- copie temporaire des données actuelles et retour arrière automatique si une écriture échoue;
- compatibilité avec les anciennes sauvegardes nutritionnelles, sans effacer le Training ou les assiettes dans ce cas.
- le bouton « Effacer toutes les données » vide maintenant réellement les trois bases locales.

## Questionnaire Training v2

- neuf étapes mobiles au lieu de six;
- expérience séparée de la régularité récente et de l’aisance technique;
- muscles et mouvements prioritaires;
- autres sports, escalade, cardio ou travail physique pris en compte;
- plus petit incrément de charge disponible;
- exercices aimés, refusés et niveau de variété souhaité;
- stress ajouté au sommeil et à la récupération;
- validation des limites de sélection et des mouvements à exclure en cas de douleur gérée;
- départ prudent pour une reprise, même avec plusieurs années d’expérience;
- mouvements prioritaires placés plus tôt et exercices appréciés favorisés;
- explication visible de l’impact des autres activités et de la prudence appliquée.

La photo seule ne peut toujours pas mesurer précisément le poids, l'huile, les sauces, les ingrédients cachés ou la marque. Les valeurs affichées doivent rester modifiables avant l'enregistrement.
