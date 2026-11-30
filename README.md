<p align="center"><img src="images/icon.png" width="96"/></p>

# BC XLF Studio v4 — Free AI Translator for Business Central

Traduction des fichiers **XLF/XLIFF** des extensions AL **Microsoft Dynamics 365 Business Central**, avec des **modèles IA 100 % gratuits** (free tiers permanents, pas d'essai, pas de carte bancaire), la **terminologie officielle Microsoft** et une **mémoire qui apprend de vos corrections**.

> **Créé par [Safwene Laajimi](https://www.linkedin.com/in/laajimisafwene)**

## ✨ Ce qui change en v4

| v3 | v4 |
|---|---|
| Modèles codés en dur, dont plusieurs **retirés** (Mixtral 8x7B, Gemma2 9B, Gemini 1.5) → chaque lot essayait jusqu'à 16 combinaisons en échec avant de tomber sur MyMemory | **Découverte automatique** des modèles (`/models`) + classement → toujours les modèles actuels |
| Lots traités **un par un** + seconde passe de « review » sur **tout** | **Requêtes en parallèle** sur tous les fournisseurs configurés + correction **ciblée** des seules unités invalides |
| IDs BC complets envoyés au modèle (beaucoup de tokens) | Clés courtes `1,2,3…` + contexte compact → nettement moins de tokens par lot |
| Cache en RAM perdu au redémarrage, TM seulement dans le webview | **Mémoire persistante** (toutes les commandes), réutilisation exacte = 0 token |
| Glossaire FR figé (~145 termes, parfois contradictoires) | **Terminologie officielle apprise depuis `.alpackages`** (Base/System Application) pour **toutes les langues**, injectée par lot |
| Pas d'apprentissage | Chaque correction est **apprise** (priorité max) et réinjectée comme exemple ; partage d'équipe via `.bcxlf/memory.<lang>.json` |
| Contexte BC ignoré | Caption / ToolTip / OptionCaption / Label / MaxLength lus depuis les notes du compilateur AL et appliqués (règles + validation) |
| **Clés API partagées embarquées dans le VSIX** | **Aucune clé embarquée** — vos propres clés gratuites, chiffrées dans VS Code SecretStorage (les anciennes clés intégrées sont effacées à la migration) |

## 🆓 Fournisseurs gratuits supportés

| Fournisseur | Ce qui est gratuit | Créer la clé |
|---|---|---|
| **Groq** | Free plan permanent, sans carte, très rapide | <https://console.groq.com/keys> |
| **Google Gemini (AI Studio)** | Free tier permanent (Flash / Flash-Lite / Gemma) | <https://aistudio.google.com/apikey> |
| **GitHub Models** | Inclus avec tout compte GitHub (token *Models: read*) | <https://github.com/settings/personal-access-tokens/new> |
| **Mistral AI** | Plan *Experiment* gratuit (vérification téléphone) | <https://console.mistral.ai/api-keys> |
| **OpenRouter** | Uniquement les modèles `:free` (≈50 req/jour) | <https://openrouter.ai/settings/keys> |
| **Ollama** | Local, hors-ligne, sans clé | <https://ollama.com/download> |
| MyMemory | Dernier recours sans clé (marqué « à revoir ») | — |

Configurez-en **au moins un** ; plusieurs = plus de débit (ils travaillent en parallèle). Cerebras n'est pas intégré : son offre est désormais un essai avec carte.
⚠️ Les free tiers Gemini et Mistral peuvent utiliser les requêtes pour l'entraînement : à éviter pour des libellés confidentiels (préférez Groq, GitHub Models ou Ollama).

## 🧠 Pipeline

1. Dédoublonnage des sources identiques
2. Glossaire projet `bcxlf-glossary.json` / glossaire intégré
3. Mémoire exacte : vos corrections ▸ traductions du projet ▸ **traductions officielles Microsoft** ▸ IA déjà validée — 0 token
4. IA en parallèle avec, pour chaque lot : **terminologie obligatoire** trouvée dans la mémoire + **exemples similaires** (few-shot) + contexte BC
5. Validation (placeholders `%1`, accélérateurs `&`, OptionCaption, MaxLength, entités XML) → **correction ciblée**
6. Tout ce qui est validé alimente la mémoire → la prochaine fois, c'est instantané

## 🚀 Démarrage

1. Installer le VSIX (`Extensions ▸ … ▸ Install from VSIX`).
2. `Ctrl+Shift+P` → **BC XLF Studio: Manage Free AI Keys** → « Créer une clé gratuite » → coller la clé.
3. `AL: Download symbols` (pour que `.alpackages` contienne `Microsoft_Base Application_*.app`).
4. **BC XLF Studio: Translate XLF** (ou **Open XLF Studio**, `Ctrl+Alt+X`) → **⚡ Translate Pending** → corriger → **Save** (vos corrections sont apprises).
5. Committez `.bcxlf/memory.<lang>.json` pour que toute l'équipe profite des corrections.

## ⚙️ Paramètres principaux

`bcXlfStudio.defaultLanguage`, `bcXlfStudio.providers.order`, `bcXlfStudio.providers.models` (forcer un modèle), `bcXlfStudio.maxParallelRequests` (8), `bcXlfStudio.autoRepair`, `bcXlfStudio.learning.fewShotExamples`, `bcXlfStudio.alpackagesFolders`, `bcXlfStudio.providers.ollama.enabled`.

## 🛠 Développement

```bash
npm install
npm test        # 15 tests (dont un pipeline complet contre une API simulée)
npm run build   # esbuild → dist/
npm run package # VSIX dans release/
```

## 📄 Licence

MIT — © Safwene Laajimi
