# MacroFlow v34 — Stabilisation essentielle

## Objectif

Réduire les risques avant les changements UX de la v35. Cette version traite les priorités 1 à 4 de l’audit v33.

## Corrections

### 1. Identité installée
- Nouvelle icône MacroFlow en 192 px, 512 px et 180 px pour iOS.
- L’ancienne icône intégrée en base64 a été supprimée.

### 2. Navigation synchronisée
- Toute navigation, y compris les retours automatiques après un scan, émet maintenant `macroflow:view-change`.
- Le titre, le sous-titre, l’onglet actif et l’animation suivent la vue réellement affichée.

### 3. Démarrage allégé
- Le moteur IA de plus de 12 Mo a été déplacé de `index.html` vers `ai-engine.html`.
- `index.html` passe d’environ 12,5 Mo à environ 0,21 Mo.
- Le moteur IA est chargé seulement à l’ouverture du scanner.
- Le modèle TFLite de 21 Mo n’est plus préchargé pendant l’installation du service worker; il est téléchargé et mis en cache au premier usage du scanner.

### 4. Validation réelle du scanner
- Lorsqu’une estimation est corrigée avec une balance puis vérifiée, MacroFlow conserve automatiquement l’estimation initiale et le poids réel.
- Réglages affiche le nombre de portions testées, l’erreur moyenne et un état prudent.
- Les résultats peuvent être exportés en CSV.
- La cible de bêta est 20 portions réelles; aucune note de précision finale n’est affirmée avant ces données.

## Compatibilité
- Les repas, entraînements, références vérifiées et sauvegardes v33 restent compatibles.
- Aucun moteur nutritionnel ou d’entraînement n’a été changé.

## Validation
- 18 suites de tests.
- Syntaxe de tous les fichiers JavaScript et scripts HTML validée.
- Ressources de cache et liens locaux vérifiés.
