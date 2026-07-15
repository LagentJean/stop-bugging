# MacroFlow v10 — adaptation nutritionnelle hebdomadaire

## Ce que la version ajoute

- une pesée quotidienne modifiable, avec une seule valeur par date;
- une courbe des 14 derniers jours;
- la moyenne des 7 jours récents et celle des 7 jours précédents;
- un bilan d'énergie, de faim, de récupération et d'adhérence;
- une recommandation calorique expliquée;
- une confirmation ou un refus obligatoire;
- un historique des bilans et ajustements;
- l'inclusion des pesées et bilans dans la sauvegarde complète existante.

## Conditions avant une recommandation

MacroFlow exige :

1. au moins quatre pesées dans chacune des deux périodes de sept jours;
2. un suivi alimentaire suffisamment complet pendant au moins cinq jours récents;
3. une adhérence déclarée élevée;
4. aucun bilan déjà réalisé durant les six derniers jours;
5. aucune recommandation précédente encore en attente.

Une journée alimentaire est considérée comme suffisamment remplie seulement si les aliments enregistrés représentent au moins 60 % de l'objectif calorique. Cette règle ne prouve pas que le journal est exact; elle empêche seulement une journée contenant un seul petit repas d'être traitée comme complète.

## Décision

Le moteur compare la variation des deux moyennes avec une zone cohérente avec l'objectif :

- prise de muscle contrôlée : hausse lente;
- perte de gras : baisse lente;
- recomposition ou maintien : poids relativement stable.

Si la tendance est déjà dans la zone, aucun changement n'est proposé. Si l'adhérence est insuffisante, l'objectif est conservé. Si une baisse calorique serait normalement proposée mais que l'énergie ou la récupération est basse, ou que la faim est élevée, MacroFlow refuse de réduire les calories cette semaine.

Une proposition modifie seulement les glucides afin de conserver les protéines et les lipides. L'utilisateur doit appuyer sur « Appliquer ». Une modification manuelle des objectifs fait expirer l'ancienne proposition.

## Protection des moins de 18 ans

- ajustement maximal de 100 kcal par bilan;
- aucun ajustement agressif;
- aucune réduction si l'énergie, la faim ou la récupération soulèvent un doute;
- formulation explicite que la croissance et la santé restent prioritaires.

Pour les adultes, le pas maximal actuel est de 150 kcal.

## Distinction science / règles de produit

La recherche soutient les changements de poids progressifs, le risque des gros surplus et le danger d'une disponibilité énergétique trop basse. Elle ne démontre pas qu'un seuil universel de quatre pesées, qu'une fenêtre exacte de 14 jours ou qu'un ajustement de 100 kcal est optimal pour tout le monde.

Ces nombres sont donc des heuristiques conservatrices de MacroFlow. Ils servent à éviter les réactions impulsives et pourront être améliorés avec les données réelles de l'utilisateur.

## Tests automatisés

- le parcours v9 complet continue de fonctionner;
- une prise de muscle trop lente chez un profil de 17 ans produit au maximum +100 kcal;
- l'application conserve protéines et lipides et ajoute les calories par les glucides;
- les objectifs de l'accueil et du plan nutritionnel restent synchronisés;
- un suivi alimentaire insuffisant produit « objectifs conservés »;
- énergie basse, faim élevée et mauvaise récupération bloquent une réduction;
- le brouillon du questionnaire et toutes les protections v9 continuent de passer.

## Sources

- Garthe et al. *Effect of two different weight-loss rates on body composition and strength and power-related performance in elite athletes* (2011): https://pubmed.ncbi.nlm.nih.gov/21558571/
- Helms et al. *Effect of Small and Large Energy Surpluses on Strength, Muscle, and Skinfold Thickness* (2023): https://pubmed.ncbi.nlm.nih.gov/37914977/
- Slater et al. *Is an Energy Surplus Required to Maximize Skeletal Muscle Hypertrophy?* (2019): https://pubmed.ncbi.nlm.nih.gov/31482093/
- Gallant et al. *Low Energy Availability and Relative Energy Deficiency in Sport* (2025): https://pubmed.ncbi.nlm.nih.gov/39485653/
- Murphy and Koehler. *Energy deficiency impairs resistance training gains in lean mass but not strength* (2022): https://pubmed.ncbi.nlm.nih.gov/34623696/
- Zheng et al. *Self-weighing in weight management: a systematic literature review* (2015): https://pubmed.ncbi.nlm.nih.gov/25521523/
