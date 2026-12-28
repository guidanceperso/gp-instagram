# GP Instagram : publication automatique

Chaque jour, ce projet génère et publie sur Instagram :
- **2 publications « Lune du jour »** (fond marine), de 6 signes chacune : Bélier → Vierge, puis Balance → Poissons ;
- **le lundi**, 2 publications « Énergie de la semaine » (fond or) ;
- **le 1er du mois**, 2 publications « Énergie du mois » (fond or).

Tout est calculé à partir du vrai ciel. Aucune IA n'invente de prédiction.

## Mise en place (une seule fois)

1. Sur github.com, créez un dépôt **public** nommé `gp-instagram` (« New repository », cochez *Public*).
   Il ne contient aucun secret : les clés vont dans le coffre de l'étape 3.
2. Cliquez sur **« uploading an existing file »**, glissez-y **tout le contenu du dossier dézippé** (y compris le dossier caché `.github`), puis **Commit changes**.
3. Dans le dépôt : **Settings → Secrets and variables → Actions → New repository secret**. Créez :
   - `IG_ACCESS_TOKEN` : le jeton généré sur developers.facebook.com
   - `IG_USER_ID` : l'identifiant du compte Instagram (voir ci-dessous)
4. Onglet **Actions** → activez les workflows si GitHub le demande.

### Trouver IG_USER_ID
Après avoir créé `IG_ACCESS_TOKEN` : **Actions → « Trouver mon identifiant Instagram » → Run workflow**.
Ouvrez l'exécution : le journal affiche l'identifiant à côté de `guidance_perso`. Créez le secret `IG_USER_ID` avec ce numéro.

### Premier test
**Actions → « Publier sur Instagram » → Run workflow.** Vérifiez ensuite sur Instagram.
Ensuite, tout se fait tout seul, chaque jour vers 7 h.

## Réglages
`config.json` permet de couper la semaine ou le mois (`false`). Les textes sont dans `src/content.mjs`.

## Si ça ne publie plus
GitHub vous envoie un e-mail en cas d'échec. La cause la plus probable est un jeton expiré : regénérez-le dans l'app Meta et remplacez le secret `IG_ACCESS_TOKEN`.

## Sécurité
Ne mettez jamais le jeton dans un fichier ni dans un message : uniquement dans les Secrets GitHub.
