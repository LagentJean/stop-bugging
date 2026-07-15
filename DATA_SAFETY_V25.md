# MacroFlow v25 — Protection des données

## Les trois niveaux

1. **Points de récupération automatiques locaux** : jusqu’à cinq instantanés complets conservés dans IndexedDB. Un point est créé au premier lancement de la version, puis au maximum une fois par jour. Un point supplémentaire est créé avant une restauration ou un effacement.
2. **Export manuel** : création d’un fichier `MacroFlow-AAAA-MM-JJ.mflow` contenant la nutrition, les objectifs, les pesées, les bilans, les entraînements, le programme, les séances et les profils d’assiettes. Le fichier inclut une empreinte SHA-256 lorsque Web Crypto est disponible.
3. **Import et restauration sécurisés** : validation stricte, aperçu avant confirmation, prise en charge des sauvegardes complètes v2 et des anciens exports nutritionnels, restauration transactionnelle et retour automatique aux données précédentes si une écriture échoue.

## Limite importante

Les points automatiques restent dans le stockage local de Safari. Ils protègent contre une mauvaise modification ou un effacement dans l’app, mais pas contre la suppression complète des données Safari ou la perte du téléphone. Le fichier `.mflow` exporté dans iCloud Drive ou un autre emplacement est donc la protection externe durable.

## Tests

- `test-data-safety-v25.mjs`
- Les neuf suites de régression v19 à v24 restent valides.
