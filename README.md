# Notre calendrier de l'Avent

Site privé pour deux personnes, hébergé sur Netlify avec Supabase.

## Déploiement
1. Envoyer tous les fichiers de ce projet dans le dépôt GitHub.
2. Sur Netlify, choisir **Add new site > Import an existing project** et connecter ce dépôt.
3. Build command : `npm run build`; Publish directory : `public`.
4. Dans Netlify > Site configuration > Environment variables, ajouter :
   - `SUPABASE_URL` : URL du projet Supabase
   - `SUPABASE_SERVICE_ROLE_KEY` : clé secrète service_role du projet Supabase (ne jamais la publier)
   - `AVENT_PASSWORD` : mot de passe commun du calendrier
   - `ADMIN_PASSWORD` : mot de passe différent pour l'espace d'administration
   - `SESSION_SECRET` : chaîne aléatoire longue (au moins 32 caractères)
5. Redéployer le site.

## Important
- Ne jamais mettre les clés Supabase dans `public/`.
- Garder le dépôt GitHub privé si possible, même si les secrets Netlify ne sont pas dans le dépôt.
- La table `advent_days` doit être créée avec le SQL fourni dans le guide.
- Les médias doivent être chargés dans le bucket privé `avent-media`. Renseigner leur chemin exact dans le champ « Chemin du média privé Supabase » de l'administration.
- Les fonctions Netlify signent les URL temporaires des médias déverrouillés.
- Vérification des dates de déblocage côté serveur.
