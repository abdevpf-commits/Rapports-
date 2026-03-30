# 🚀 Guide Déploiement Netlify + Supabase

Ce guide explique comment déployer votre application sur Netlify avec Supabase pour la base de données.

## 📋 Table des matières

1. [Prérequis](#prérequis)
2. [Configuration côté Supabase](#configuration-côté-supabase)
3. [Configuration côté Netlify](#configuration-côté-netlify)
4. [Processus de déploiement](#processus-de-déploiement)
5. [Vérification après déploiement](#vérification-après-déploiement)
6. [Dépannage](#dépannage)

---

## 📋 Prérequis

Avant de commencer, assurez-vous d'avoir :

- ✅ Un compte [Netlify](https://netlify.com) (gratuit)
- ✅ Un compte [Supabase](https://supabase.com) (gratuit)
- ✅ Un dépôt GitHub/GitLab avec ce projet
- ✅ Les clés Supabase (URL + Clés)

---

## 🔐 Configuration côté Supabase

### Étape 1 : Créer un projet Supabase

1. Allez sur [app.supabase.com](https://app.supabase.com)
2. Cliquez sur "New project"
3. Remplissez les informations :
   - **Name** : Nom de votre projet
   - **Database Password** : Mot de passe fort
   - **Region** : Sélectionnez la région la plus proche
4. Cliquez "Create new project" et attendez que le projet soit créé

### Étape 2 : Récupérer les clés API

1. Allez dans **Settings → API** (en bas à gauche)
2. Vous verrez ces informations :
   - **Project URL** : `https://xxxxx.supabase.co`
   - **Project API keys** :
     - `anon public` key (pour le client)
     - `service_role` key (pour le serveur)

### Étape 3 : Copier les clés en sécurité

**⚠️ IMPORTANT :** 
- La clé `anon` peut être exposée au navigateur
- La clé `service_role` doit RESTER SECRÈTE

Copiez-les quelque part temporairement pour l'étape suivante (Netlify).

### Étape 4 : Créer les tables (optionnel mais recommandé)

Si votre app utilise les tables `reports` et `sessions` :

1. Allez dans **SQL Editor**
2. Exécutez ce script SQL :

```sql
-- Create reports table
CREATE TABLE reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  title TEXT NOT NULL,
  content TEXT,
  pdf_url TEXT,
  created_at TIMESTAMP DEFAULT now()
);

-- Create sessions table
CREATE TABLE sessions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid,
  data TEXT,
  created_at TIMESTAMP DEFAULT now()
);

-- Enable RLS (Row Level Security)
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE sessions ENABLE ROW LEVEL SECURITY;

-- Create storage bucket for files
INSERT INTO storage.buckets (id, name, public)
VALUES ('reports', 'reports', true)
ON CONFLICT DO NOTHING;

INSERT INTO storage.buckets (id, name, public)
VALUES ('session-data', 'session-data', true)
ON CONFLICT DO NOTHING;
```

---

## 🌐 Configuration côté Netlify

### Étape 1 : Connecter votre dépôt

1. Allez sur [app.netlify.com](https://app.netlify.com)
2. Cliquez "Import an existing project"
3. Sélectionnez votre provider (GitHub, GitLab, Bitbucket)
4. Sélectionnez le dépôt avec ce projet
5. Cliquez "Import"

### Étape 2 : Configurer les paramètres de build

Netlify devrait détecter automatiquement :
- **Build command** : `npm run build`
- **Publish directory** : `dist/spa`
- **Node version** : `20`

**Si pas de détection automatique** :
1. Cliquez "Edit settings"
2. Entrez les valeurs ci-dessus

### Étape 3 : Ajouter les variables d'environnement

C'est l'étape CRUCIALE ⚠️

1. Allez dans **Site Settings → Build & Deploy → Environment**
2. Cliquez "Edit variables"
3. Ajoutez ces 3 variables (depuis votre compte Supabase) :

| Nom | Valeur | Type |
|-----|--------|------|
| `VITE_SUPABASE_URL` | `https://xxxxx.supabase.co` | Public |
| `VITE_SUPABASE_ANON_KEY` | Votre clé `anon` | Public |
| `SUPABASE_SERVICE_ROLE_KEY` | Votre clé `service_role` | Secret |

#### ⚠️ Variables optionnelles :
- `GROQ_API_KEY` : Si vous utilisez l'IA pour générer des rapports

4. Cliquez "Save"

### Étape 4 : Déclencher le déploiement

1. Cliquez "Deploy site"
2. Attendez le build (2-5 minutes)
3. Une fois finalisé, vous recevrez une URL : `https://xxxx.netlify.app`

---

## ✅ Processus de déploiement

### Chaque fois que vous pushez du code :

```bash
# En local, faites vos changements
git add .
git commit -m "votre message"
git push origin main  # ou votre branche
```

**Netlify redéploiera automatiquement** quand il détectera un push.

### Pour déclencher un redéploiement manuel :

1. Dans **Deploys** sur Netlify
2. Cliquez "Trigger deploy → Deploy site"

---

## 🔍 Vérification après déploiement

### 1️⃣ Vérifier le site est en ligne

- Ouvrez l'URL de votre site Netlify
- Vérifiez qu'il charge sans erreurs

### 2️⃣ Vérifier les variables d'environnement

Ouvrez la console du navigateur (F12) et tapez :

```javascript
// Pour vérifier que Supabase est initié
console.log(import.meta.env.VITE_SUPABASE_URL)
```

Vous devez voir l'URL Supabase (pas vide).

### 3️⃣ Vérifier les API

Testez une API route :

```bash
curl https://YOUR-NETLIFY-SITE.netlify.app/api/ping
```

Vous devez recevoir :
```json
{"message":"ping pong"}
```

### 4️⃣ Vérifier la connexion Supabase

Si votre app a un formulaire :
- Essayez de créer/soumettre des données
- Vérifiez dans **Supabase → Table Editor** que les données arrivent

---

## 🐛 Dépannage

### ❌ "Build failed"

**Cause** : Erreur de compilation

**Solution** :
1. Vérifiez les logs : **Deploys → View deploy log**
2. Cherchez les erreurs TypeScript/compilation
3. Fixez localement : `npm run build`
4. Pushez à nouveau

### ❌ "Supabase misconfigured"

**Cause** : Variables d'environnement manquantes

**Solution** :
1. Vérifiez dans Netlify : **Site Settings → Build & Deploy → Environment**
2. Assurez-vous que les 3 variables sont présentes
3. Redéployez : **Deploys → Trigger deploy**

### ❌ "API calls fail / Cannot write to database"

**Cause** : Service Role Key manquante ou incorrecte

**Solution** :
1. Vérifiez la clé dans Netlify (doit être marquée comme Secret)
2. Allez dans Supabase → Settings → API
3. Copiez la bonne clé `service_role`
4. Mettez à jour dans Netlify
5. Redéployez

### ❌ "POST /api/* returns 404"

**Cause** : Fonctions Netlify non buildées

**Solution** :
1. Vérifiez que `netlify/functions/api.ts` existe
2. Vérifiez `netlify.toml` a `functions = "netlify/functions"`
3. Localement : `npm run build` devrait créer `netlify/functions/api.ts`
4. Si pas d'erreur locale, vérifiez les logs de build Netlify

### ❌ "CORS errors"

**Cause** : Requêtes cross-origin bloquées

**Solution** :
1. Les requêtes vers `/api/*` doivent être relatives, pas absolues
2. Ne faites pas : `fetch('https://other-domain.com')`
3. Faites : `fetch('/api/endpoint')`

---

## 🎯 Résumé des étapes essentielles

### Côté Supabase :
1. ✅ Créer un projet
2. ✅ Récupérer URL + clés (anon + service_role)
3. ✅ (Optionnel) Créer les tables `reports` et `sessions`

### Côté Netlify :
1. ✅ Connecter le dépôt GitHub
2. ✅ Configurer les 3 variables d'environnement
3. ✅ Déclencher le déploiement
4. ✅ Vérifier que le site fonctionne

### Chaque push :
```bash
git push origin main  # → Netlify redéploie automatiquement
```

---

## 📚 Ressources utiles

- [Docs Netlify](https://docs.netlify.com)
- [Docs Supabase](https://supabase.com/docs)
- [Netlify Functions](https://docs.netlify.com/functions/overview/)
- [Supabase Auth](https://supabase.com/docs/guides/auth)

---

## ❓ Questions?

- Vérifiez les logs : **Netlify → Deploys → View deploy log**
- Testez localement : `npm run dev` puis `npm run build`
- Consultez `.env.example` pour la structure des variables
