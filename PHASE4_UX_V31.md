# MacroFlow v31 — Phase 4 UX immersive

Phase 4 finalise l'expérience sans modifier les moteurs verrouillés du scanner, de l'entraînement, de la nutrition ou des sauvegardes.

## Ajouts
- Écran d'accueil premium affiché une seule fois.
- Cercle vivant des macros sur l'accueil : calories au centre et quatre arcs pour calories, protéines, glucides et lipides.
- Mise à jour automatique après chaque rendu de l'accueil.
- Célébration discrète lorsque le score journalier franchit 90.
- Uniformisation des pressions, cartes, boutons, onglets et entrées de repas.
- Éclairage ambiant léger, reflets et transitions cohérentes.
- Accessibilité : focus visible, rôles de groupes et respect de `prefers-reduced-motion`.
- Cache PWA v31 comprenant tous les nouveaux fichiers.

## Sécurité de régression
Les moteurs métier existants ne sont pas modifiés. La Phase 4 repose sur une couche CSS/JS isolée et progressive. Si elle ne charge pas, les fonctions historiques restent utilisables.

## Validation
16 suites de tests passent, dont scanner, nutrition, entraînement, récupération, coach, sauvegarde, progression et la suite UX v31.
