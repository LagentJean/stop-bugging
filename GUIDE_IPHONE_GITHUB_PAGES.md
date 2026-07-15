# Publier MacroFlow gratuitement depuis un iPhone

Tu n'as besoin ni de Node.js, ni de VS Code, ni d'Expo Go.

## 1. Décompresser le ZIP

1. Télécharge le ZIP dans l'app **Fichiers**.
2. Appuie une fois sur le ZIP pour le décompresser.
3. Ouvre le dossier obtenu. Garde les sous-dossiers `models` et `vendor` : ils sont indispensables au scanner avancé.

## 2. Créer le dépôt GitHub

1. Dans Safari, ouvre [github.com](https://github.com) et connecte-toi.
2. Crée un nouveau dépôt, par exemple `macroflow`.
3. Choisis **Public**. GitHub Pages est gratuit avec GitHub Free pour un dépôt public.
4. Crée le dépôt sans ajouter d'autres fichiers.

Important : le code de l'app et le modèle alimentaire seront publics. Tes repas, objectifs et entraînements ne seront pas envoyés dans le dépôt; ils resteront dans le stockage local de Safari sur ton iPhone.

## 3. Envoyer les fichiers

1. Dans le dépôt, appuie sur **Add file**, puis **Upload files**.
2. Envoie d'abord les fichiers de la racine, dont `index.html`, `smart-scanner.js`, `food-model.tflite`, `manifest.webmanifest` et `sw.js`.
3. Recrée ensuite les dossiers `vendor`, `models` et `models/depth-anything/onnx` avec **Add file → Create new file**. GitHub accepte un chemin complet comme `models/depth-anything/onnx/.keep` dans le champ du nom. Valide le fichier vide, puis ouvre le dossier créé.
4. Dans chaque dossier, choisis **Add file → Upload files** et sélectionne les fichiers correspondants depuis l'app Fichiers.
5. Vérifie en particulier la présence de `models/foodseg103.onnx`, `models/depth-anything/onnx/model_q4f16.onnx`, `vendor/ort.min.js`, `vendor/transformers.min.js` et du fichier WASM dans `vendor`.
6. Appuie sur **Commit changes** après chaque groupe.

Tous les fichiers sont sous la limite de 25 Mio de l'envoi Web GitHub. Les dossiers rendent l'opération un peu longue sur iPhone, mais elle ne nécessite ni Node, ni VS Code, ni service à crédits. Si GitHub refuse plusieurs fichiers à la fois, envoie-les un par un.

Si un bouton n'apparaît pas dans Safari, touche `aA` dans la barre d'adresse, puis **Version pour ordinateur**.

## 4. Activer GitHub Pages

1. Dans le dépôt, ouvre **Settings**.
2. Ouvre **Pages**.
3. Sous **Build and deployment**, choisis **Deploy from a branch**.
4. Sélectionne la branche **main** et le dossier **/(root)**, puis enregistre.
5. Attends quelques minutes. GitHub affichera ton adresse, normalement sous la forme `https://tonnom.github.io/macroflow/`.

## 5. Installer MacroFlow comme une app

1. Ouvre l'adresse GitHub Pages dans **Safari**.
2. Pour la première ouverture, reste connecté à Internet : le scanner classique prépare environ 20 Mo. Le scanner avancé télécharge environ 55 Mo supplémentaires lors de sa première utilisation, puis les conserve dans le cache de Safari.
3. Appuie sur le bouton **Partager** de Safari.
4. Choisis **Ajouter à l'écran d'accueil**.
5. Appuie sur **Ajouter**.

Tu peux ensuite ouvrir MacroFlow depuis son icône. La caméra, la galerie, les repas, les objectifs et le journal d'entraînement fonctionnent sans Expo Go.

Avant le premier scan, ouvre **Scanner → Mes assiettes → Gérer**. Enregistre les dimensions de tes assiettes habituelles. Pour la reconnaissance automatique, photographie chaque assiette vide du dessus, bien centrée et avec son rebord visible. MacroFlow conserve seulement son empreinte visuelle locale, pas la photo.

Dans **Training**, complète les dix petites étapes : profil, mesures et unités, expérience réelle, objectifs, horaire, autres activités, équipement, préférences, récupération/sécurité et vérification. Le sélecteur permet de rechercher tes exercices favoris en français ou en anglais dans un grand catalogue. Touche ensuite **Créer mon plan complet**. Chaque série est sauvegardée localement dès que tu appuies sur `＋`; tu peux donc reprendre après avoir fermé l'app.

## Sauvegarder tes données

Les données sont enregistrées dans **IndexedDB sur ton iPhone**. Elles ne sont pas synchronisées ailleurs.

- Dans MacroFlow, ouvre **Réglages**, puis **Exporter mes données**.
- Garde le fichier JSON dans iCloud Drive.
- Utilise **Exporter une sauvegarde complète** régulièrement. Le fichier contient les repas, objectifs, XP, profil Training, programme, séance active, historique avancé et profils d’assiettes.
- Utilise **Importer une sauvegarde complète** pour voir un aperçu du contenu, puis confirme avant de remplacer les données locales. Les anciennes sauvegardes nutritionnelles restent acceptées sans effacer le Training ni les assiettes.

Effacer les données de Safari, supprimer certaines données de sites ou changer l'adresse GitHub Pages peut supprimer l'accès aux données locales. Garde donc une sauvegarde complète récente dans l’app Fichiers ou dans iCloud Drive.

## Les vraies limites gratuites de GitHub Pages

GitHub Pages n'est pas littéralement illimité :

- dépôt source recommandé sous 1 Go;
- site publié limité à 1 Go;
- limite souple de 100 Go de bande passante par mois;
- limite souple de 10 constructions par heure avec le système Pages normal.

MacroFlow fait moins de 100 Mo et son usage personnel reste très loin de ces limites. GitHub ne facture pas automatiquement un dépassement : il peut plutôt limiter le service ou demander de réduire l'utilisation.
