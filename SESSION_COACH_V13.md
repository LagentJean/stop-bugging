# MacroFlow v13 · Coach de séance

Cette version ferme la boucle entre le programme initial, l’exécution réelle et les bilans hebdomadaires. Elle ne change jamais le programme ni une charge enregistrée sans action de l’utilisateur.

## Séance du jour

- L’accueil montre la séance planifiée la plus proche selon les jours choisis.
- Une séance active peut être reprise sans perdre son chronomètre ni ses séries.
- La carte indique la durée estimée, le nombre de séries, les principaux muscles et le nombre de progressions proposées.

## Proposition de performance

La proposition est calculée une fois au démarrage de la séance et conservée avec celle-ci.

1. Sans historique, MacroFlow demande une première charge ou variante compatible avec la plage de répétitions et le RIR cible.
2. La charge reste identique tant que toutes les séries comparables n’atteignent pas le haut de la plage.
3. Une augmentation exige toutes les séries prescrites au haut de la plage, avec un RIR saisi sur chacune et au moins égal à la cible.
4. L’augmentation proposée correspond au plus petit incrément déclaré comme disponible.
5. Pour un exercice au poids du corps, MacroFlow propose une variante plus difficile seulement après la même validation.
6. Une séance difficile isolée conserve la charge. Elle ne provoque aucune baisse automatique.

La progression par charge et la progression par répétitions peuvent toutes deux produire des adaptations. La règle précise de double progression ci-dessus est une heuristique prudente de produit, et non une loi universelle.

## Bilan de fin

- durée;
- séries réalisées et prévues;
- volume externe enregistré;
- exercices en progrès;
- records de 1RM estimé;
- état exercice par exercice.

Le 1RM estimé utilise une approximation de type Epley pour les séries de 15 répétitions ou moins. Il n’est jamais présenté comme un véritable test maximal.

## Limites et sécurité

- Le RIR est subjectif et sa précision varie. Une proposition de hausse exige donc des données complètes et reste modifiable.
- Une progression ou un record est détecté avec une marge interne de 0,5 %. Ce seuil sert à éviter le bruit d’arrondi; ce n’est pas un seuil scientifique universel.
- Le coach de séance ne remplace pas le bilan hebdomadaire de fatigue, de douleur et d’adhérence.
- La douleur inexpliquée continue de bloquer les adaptations hebdomadaires.

## Sources principales

- Chaves et al. (2024), progression de surcharge par charge ou répétitions : https://pubmed.ncbi.nlm.nih.gov/38286426/
- Plotkin et al. (2022), progression sans augmentation systématique de charge : https://pubmed.ncbi.nlm.nih.gov/36199287/
- Zourdos et al. (2016), échelle RPE fondée sur les répétitions en réserve : https://pubmed.ncbi.nlm.nih.gov/26049792/
- Refalo et al. (2024), précision des prédictions de RIR : https://pubmed.ncbi.nlm.nih.gov/37967832/
