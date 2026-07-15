# Scanner avancé MacroFlow

## Chemin réel d'une photo

1. L'utilisateur choisit une assiette déjà enregistrée ou utilise la mesure manuelle.
2. Il photographie l'assiette du dessus et ajuste le contour vert sur le bord.
3. FoodSeg103 redimensionne la photo en 768×768, détecte les catégories et produit un masque par ingrédient.
4. La surface de chaque masque est comparée à la surface connue de l'assiette.
5. Sur WebGPU, Depth Anything V2 estime le relief relatif. Sinon, MacroFlow utilise une épaisseur typique et baisse la confiance.
6. MacroFlow estime le volume : `surface × hauteur × facteur de forme`.
7. Il estime les grammes : `volume × densité de l'aliment`.
8. Une table nutritionnelle locale calcule calories, protéines, glucides et lipides pour cette quantité.
9. L'utilisateur corrige les ingrédients ou grammes douteux, puis enregistre toutes les lignes dans IndexedDB.

## Pour obtenir les meilleurs résultats

- garder toute l'assiette visible;
- photographier presque verticalement;
- utiliser une lumière uniforme sans ombre forte;
- mesurer le diamètre de l'assiette, sans compter son rebord décoratif;
- ajouter la vue à 45° pour un aliment épais ou empilé;
- corriger séparément huile, vinaigrette, beurre et sauce lorsqu'ils sont peu visibles.

## Signification de la confiance

La confiance combine le score visuel du modèle, la qualité du masque, la présence d'une profondeur et l'existence d'une correspondance nutritionnelle. Ce n'est pas une garantie d'exactitude. Une ligne sous 55 % est volontairement orange et devrait être vérifiée.

## Limites impossibles à supprimer avec une simple photo

- huile absorbée et ingrédients cachés;
- recette et marque exactes;
- différence entre poids cru et poids cuit;
- densité d'un mélange ou d'une sauce maison;
- aliments qui se recouvrent complètement.

Le scanner vise donc à accélérer une estimation quotidienne réaliste, pas à remplacer une balance de cuisine. Les grammes et macros sont toujours modifiables.

## Mes assiettes

Chaque profil est enregistré localement dans IndexedDB avec un nom, une forme et ses dimensions : diamètre pour une assiette ronde, largeur et longueur pour une forme ovale ou rectangulaire, ouverture et profondeur pour un bol.

Une photo facultative de l'assiette vide crée une petite empreinte numérique du rebord. La photo n'est pas conservée. Lors d'un repas, MacroFlow compare localement le rebord visible aux empreintes enregistrées et propose jusqu'à trois profils avec leur score. L'utilisateur confirme toujours le choix afin d'éviter de confondre deux assiettes blanches semblables.
