# MacroFlow v12 · Couche de sensations

Cette version ajoute une couche d’interface indépendante. Elle ne modifie ni les calculs de macros, ni le générateur Training, ni les bases IndexedDB.

## Retours ajoutés

- Compression légère des boutons pendant la pression.
- Onde discrète sur les boutons au clic.
- Entrée progressive des vues, cartes, repas, séries et recommandations.
- Petit rebond des onglets actifs et choix sélectionnés.
- Confirmation visuelle lors d’un ajout ou d’une application réussie.
- Secousse courte des messages d’erreur.
- Retour tactile court avec `navigator.vibrate()` sur les navigateurs compatibles.

## Compatibilité et sécurité

- La vibration est une amélioration progressive : son absence ne déclenche aucune erreur et ne change aucune action.
- Safari sur iPhone n’expose actuellement pas l’API Web Vibration. L’iPhone conserve donc tous les retours visuels, sans vibration artificielle ou API non documentée.
- Les animations utilisent principalement `transform` et `opacity` et ne bloquent jamais une sauvegarde ou une navigation.
- `prefers-reduced-motion: reduce` désactive pratiquement toutes les transitions et animations.
- La couche est isolée dans `delight.css` et `delight.js`; elle peut être retirée sans toucher aux moteurs de l’application.
