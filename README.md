# 🎓 ExamCalc — Bac & Brevet 2026

Calculateur de moyenne + analyse IA · Sécurisé via Netlify Functions

---

## 🚀 Déploiement sur Netlify (étape par étape)

### 1. Prépare ton repo GitHub
```bash
git init
git add .
git commit -m "init examcalc"
# Crée un repo sur github.com puis :
git remote add origin https://github.com/TON_USERNAME/examcalc.git
git push -u origin main
```

### 2. Connecte Netlify à GitHub
- Va sur app.netlify.com → "Add new site" → "Import from Git"
- Sélectionne ton repo
- Build command : `npm run build`
- Publish directory : `dist`
- Clique Deploy

### 3. Ajoute ta clé API (⚠️ étape critique)
Dans Netlify → ton site → **Site configuration → Environment variables** :
```
ANTHROPIC_API_KEY = sk-ant-ta-vraie-clé-ici
ALLOWED_ORIGIN    = https://ton-site.netlify.app
```
> ⚠️ Ne mets JAMAIS ta clé dans le code ou sur GitHub.

### 4. Redéploie
Netlify → Deploys → "Trigger deploy" → Done ✅

---

## 🔒 Pourquoi c'est sécurisé

```
Utilisateur → ton site Netlify → /api/analyse (Netlify Function) → Anthropic
                                        ↑
                              clé API stockée ici uniquement
                              jamais visible côté navigateur
```

## 💻 Dev local
```bash
npm install
npm install -g netlify-cli
netlify dev   # Lance le site + les functions en local sur :8888
```
