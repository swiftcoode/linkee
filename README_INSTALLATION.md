# Linkee.at — installation sur GitHub Pages

Cette mise à jour est destinée au dépôt `swiftcoode/linkee`, branche `main`, à la racine.

## Installer la nouvelle version

1. Décompresser l'archive. Ouvrir https://github.com/swiftcoode/linkee et se connecter avec le compte qui possède le dépôt.
2. Sur la branche **main**, utiliser **Add file → Upload files**. Déposer les fichiers de l'archive à la racine du dépôt (ne pas déposer le dossier parent ni l'archive ZIP elle-même). Le fichier `index.html` remplace l'ancienne page d'accueil ; les autres fichiers sont nouveaux.
3. Ne pas supprimer le fichier `CNAME`, qui contient `linkee.at`, ni le dossier existant `autres` et ses pages. L'archive est une mise à jour de la page d'accueil et de l'administration, pas une copie de ces anciennes pages.
4. Valider le commit. Dans Settings → Pages, vérifier la source : **Deploy from a branch**, **main**, **/(root)**. Si cette configuration est déjà active, ne rien modifier.
5. Attendre la publication GitHub Pages, puis ouvrir https://linkee.at/.

## Administrer les vignettes

1. Aller à https://linkee.at/admin.html (après publication).
2. Sur GitHub, créer un **fine-grained personal access token** dans Settings → Developer settings → Personal access tokens → Fine-grained tokens. Aussi accessible depuis le bouton de la page d'administration.
3. Choisir le propriétaire `swiftcoode`, **Only select repositories**, le dépôt `linkee`, et la seule permission de dépôt **Contents: Read and write** (Metadata en lecture peut être obligatoire). Choisir une expiration adaptée.
4. Copier ce jeton dans le champ de connexion de l'administration. Ne pas le partager dans une conversation, dans un e-mail, dans un fichier ou dans le dépôt. Il reste seulement en mémoire dans cet onglet jusqu'à la déconnexion ou le rechargement.
5. Ajouter/modifier une vignette, une rubrique ou une image (PNG, JPG, GIF, WebP jusqu'à 2 Mo), puis **Publier les modifications**.
6. L'éditeur crée un commit GitHub, sans écraser un changement concurrent. GitHub Pages publie ensuite la nouvelle version. L'historique Git permet de revenir à une version antérieure. Le délai de déploiement dépend de GitHub.

La page de connexion est publique comme le reste de GitHub Pages ; seuls les comptes/jetons autorisés à écrire dans le dépôt peuvent publier. Il n'y a pas de serveur ni de mot de passe dans le code. L'interface administrateur ne nécessite aucun accès par les élèves.

Les dix vignettes de la version Linkee réalisée dans ChatGPT sont conservées. Les éventuelles modifications faites après coup dans l'administration hébergée par ChatGPT ne sont pas synchronisées avec GitHub.
