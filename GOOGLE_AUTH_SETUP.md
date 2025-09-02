# Configuration de l'Authentification Google avec Supabase

## 🚨 RÉSOLUTION ERREUR : redirect_uri_mismatch

**Si vous voyez l'erreur "Erreur 400 : redirect_uri_mismatch", suivez ces étapes :**

### Solution Rapide :

1. **Identifiez votre URL Supabase** :
   - Dans votre dashboard Supabase, notez l'URL : `https://VOTRE-PROJECT.supabase.co`
   - L'URL de callback sera : `https://VOTRE-PROJECT.supabase.co/auth/v1/callback`

2. **Mettez à jour Google Cloud Console** :
   - Allez sur [Google Cloud Console](https://console.cloud.google.com)
   - Sélectionnez votre projet
   - `APIs & Services` > `Credentials`
   - Cliquez sur votre **Client ID OAuth 2.0**
   - Dans **"Authorized redirect URIs"**, ajoutez :
     ```
     https://VOTRE-PROJECT.supabase.co/auth/v1/callback
     ```
   - **Sauvegardez** les modifications

3. **Attendez 5-10 minutes** pour la propagation des changements

4. **Testez à nouveau** la connexion

⚠️ **IMPORTANT** : N'utilisez PAS l'URL de votre app Next.js (`localhost:3002/auth/callback`), mais bien l'URL Supabase !

---

## 📋 Étapes de Configuration Complète

### 1. Configuration Supabase

1. **Créer un projet Supabase** (si pas déjà fait)
   - Allez sur [supabase.com](https://supabase.com)
   - Créez un nouveau projet
   - Notez l'URL et les clés API

2. **Configurer l'authentification Google**
   - Dans votre dashboard Supabase, allez dans `Authentication > Providers`
   - Activez le provider Google
   - Configurez les URLs de redirection autorisées :
     - `http://localhost:3001/auth/callback` (développement)
     - `https://votre-domaine.com/auth/callback` (production)

### 2. Configuration Google OAuth

1. **Créer un projet Google Cloud**
   - Allez sur [Google Cloud Console](https://console.cloud.google.com)
   - Créez un nouveau projet ou sélectionnez un existant

2. **Configurer OAuth 2.0**
   - Activez l'API Google+ 
   - Allez dans `APIs & Services > Credentials`
   - Créez des identifiants OAuth 2.0
   - Ajoutez les URLs de redirection autorisées :
     - `https://your-project.supabase.co/auth/v1/callback`

3. **Récupérer les clés**
   - Client ID
   - Client Secret

### 3. Configuration des Variables d'Environnement

1. **Créer le fichier `.env.local`**
   ```bash
   cp .env.local.template .env.local
   ```

2. **Remplir les variables**
   ```env
   # Supabase Configuration
   NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key_here
   SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key_here

   # API Configuration
   NEXT_PUBLIC_API_URL=http://localhost:8000

   # Environment
   NODE_ENV=development
   ```

### 4. Configuration Supabase (suite)

1. **Ajouter les clés Google dans Supabase**
   - Dans `Authentication > Providers > Google`
   - Ajoutez votre Client ID Google
   - Ajoutez votre Client Secret Google
   - Sauvegardez

2. **Configurer les URLs de redirection**
   - Site URL: `http://localhost:3001` (développement)
   - Redirect URLs: `http://localhost:3001/auth/callback`

### 5. Test de l'Authentification

1. **Démarrer l'application**
   ```bash
   npm run dev
   ```

2. **Tester la connexion**
   - Allez sur `http://localhost:3001`
   - Cliquez sur "Se connecter"
   - Testez la connexion Google

## 🔧 Fonctionnalités Implémentées

### ✅ Authentification
- **Connexion Google OAuth** via Supabase
- **Gestion d'état** avec React Context
- **Redirection automatique** après connexion
- **Déconnexion sécurisée**

### ✅ Interface Utilisateur
- **Navigation adaptative** selon l'état d'authentification
- **Menu utilisateur** avec avatar et informations
- **Boutons de connexion/déconnexion**
- **États de chargement** pendant l'authentification

### ✅ Sécurité
- **Vérification d'authentification** avant génération de projets
- **Gestion des sessions** automatique
- **Redirection sécurisée** vers les pages protégées

## 🚀 Utilisation

1. **Utilisateur non connecté** :
   - Voit le bouton "Se connecter"
   - Redirigé vers la page de connexion si tentative de génération

2. **Utilisateur connecté** :
   - Voit son avatar et nom dans la navigation
   - Peut générer des projets
   - Accès au dashboard via le menu utilisateur
   - Peut se déconnecter

## 🔍 Débogage

### Problèmes courants :

1. **Erreur de redirection** :
   - Vérifiez les URLs dans Supabase et Google Cloud Console
   - Assurez-vous que les domaines correspondent exactement

2. **Clés manquantes** :
   - Vérifiez que toutes les variables d'environnement sont définies
   - Redémarrez le serveur après modification du `.env.local`

3. **Erreur CORS** :
   - Vérifiez la configuration des domaines autorisés dans Supabase

### Logs utiles :
- Console du navigateur pour les erreurs côté client
- Terminal Next.js pour les erreurs côté serveur
- Dashboard Supabase pour les logs d'authentification

## 📚 Documentation

- [Supabase Auth Documentation](https://supabase.com/docs/guides/auth)
- [Google OAuth 2.0 Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Next.js Authentication](https://nextjs.org/docs/authentication)
