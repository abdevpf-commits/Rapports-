# ✅ Checklist Déploiement Netlify + Supabase

Checklist rapide pour déployer votre app. Voir `DEPLOYMENT.md` pour le guide complet.

---

## 🔐 CÔTÉ SUPABASE (5 min)

- [ ] Créer un compte à [supabase.com](https://supabase.com)
- [ ] Créer un nouveau projet
- [ ] Aller dans **Settings → API**
- [ ] Copier **Project URL** (ressemble à `https://xxxxx.supabase.co`)
- [ ] Copier la clé **anon public**
- [ ] Copier la clé **service_role** (gardez secrète!)
- [ ] (Optionnel) Créer les tables `reports` et `sessions` via SQL Editor

**Variables obtenues :**
```
VITE_SUPABASE_URL = https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY = eyJ...
SUPABASE_SERVICE_ROLE_KEY = eyJ...
```

---

## 🌐 CÔTÉ NETLIFY (10 min)

### 1. Connecter le dépôt

- [ ] Aller à [netlify.com](https://netlify.com)
- [ ] Cliquer "Import an existing project"
- [ ] Sélectionner votre dépôt GitHub/GitLab

### 2. Configurer les variables d'environnement

⚠️ **CRUCIAL** - sans cette étape, ça ne marchera pas

- [ ] Aller dans **Site Settings → Build & Deploy → Environment**
- [ ] Cliquer "Edit variables"
- [ ] Ajouter 3 variables :

| Variable | Valeur | Marquer comme |
|----------|--------|---------------|
| `VITE_SUPABASE_URL` | `https://xxxxx.supabase.co` | Public |
| `VITE_SUPABASE_ANON_KEY` | Votre clé anon | Public |
| `SUPABASE_SERVICE_ROLE_KEY` | Votre clé service_role | Secret |

- [ ] Cliquer "Save"

### 3. Déclencher le build

- [ ] Cliquer "Trigger deploy → Deploy site"
- [ ] Attendre 2-5 minutes
- [ ] Voir l'URL finale : `https://xxxxx.netlify.app`

---

## ✅ VÉRIFICATION POST-DÉPLOIEMENT (5 min)

- [ ] Site charge sans erreurs
- [ ] Console (F12) : pas d'erreurs Supabase
- [ ] Tester une API : `curl https://YOUR-SITE.netlify.app/api/ping`
- [ ] Réponse : `{"message":"ping pong"}`
- [ ] (Si applicable) Tester un formulaire → vérifier données dans Supabase

---

## 🔄 CHAQUE FOIS QUE VOUS FAITES UN CHANGEMENT

```bash
git add .
git commit -m "votre message"
git push origin main
```

**Netlify redéploiera automatiquement** ✨

---

## 🚨 SI QUELQUE CHOSE ÉCHOUE

| Problème | Vérifier |
|----------|----------|
| Build failed | **Deploys → View deploy log** (erreur TypeScript?) |
| Supabase misconfigured | **Site Settings → Environment** (variables présentes?) |
| API retourne 404 | Vérifier `netlify.toml` et `netlify/functions/api.ts` |
| Pas de données en DB | Vérifier la clé `SUPABASE_SERVICE_ROLE_KEY` |
| CORS errors | Les appels API utilisent chemins relatifs? (`/api/...` pas `https://...`) |

---

## 📚 Pour plus de détails

Consultez **DEPLOYMENT.md** pour le guide complet avec explications détaillées.

---

**Vous êtes prêt! 🚀**
