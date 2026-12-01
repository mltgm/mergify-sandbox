# Mergify Sandbox

Projet minimal **TypeScript + Vitest** pour tester localement et sur GitHub :
- **Merge Queue** (`.mergify.yml`, `batch_size: 2`, `max_checks_retries: 2`)
- **Stacked PRs** via `mergify-cli`
- **CI Insights / Test Engine** via un test volontairement instable (`tests/flaky.test.ts`) et export JUnit XML (`test-results/junit.xml`)

## 1. Tester en local
```bash
npm install
npm run typecheck
npm run test:stable   # 100 % déterministe
npm test              # inclut le test flaky (~50 % d'échec) + génère test-results/junit.xml
```

## 2. Connecter à GitHub & Mergify (gratuit sur repo public)
1. Crée un dépôt **public** sur GitHub (ex. `mergify-sandbox`) et pousse ce dossier :
   ```bash
   git remote add origin git@github.com:<ton-user>/mergify-sandbox.git
   git push -u origin main
   ```
2. Installe la **GitHub App Mergify** sur ce dépôt via [dashboard.mergify.com](https://dashboard.mergify.com).
3. Dans **Mergify Dashboard → Settings → Application Keys**, crée une clé (`ci` scope) et ajoute-la dans **GitHub → Settings → Secrets and variables → Actions** sous le nom `MERGIFY_TOKEN`.
4. Installe le CLI en local :
   ```bash
   brew install mergifyio/tap/mergify-cli
   mergify auth login
   ```

## 3. Scénario de démo (10 min)
1. Crée une branche avec 2 commits empilés et pousse-les en **Stacked PRs** :
   ```bash
   git checkout -b feat/demo-stack
   # 2 petits commits...
   mergify stack push
   ```
2. Ajoute le label `ready` sur une PR et observe la **Merge Queue** (`mergify queue status`).
3. Relance 2–3 fois le job **CI / test** sur la même PR : **CI Insights** détecte automatiquement le *flaky test* sur le même SHA1 et permet sa mise en quarantaine.
