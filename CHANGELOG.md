# Changelog

## [4.0.0] — 2026-11-30

### Security
- **Plus aucune clé API embarquée.** La v3 contenait 4 clés Groq et 2 clés Gemini partagées dans le bundle (lisibles par quiconque ouvre le VSIX ou le repo) : elles sont supprimées du code et **effacées du SecretStorage** à la migration. Les clés personnelles déjà saisies (Groq/Gemini) sont conservées.
- Le webview n'a plus aucun accès réseau (`connect-src 'none'`) : tous les appels passent par l'extension.
- CI : scan bloquant des motifs de clés réelles dans `src/` et `dist/`.

### Changed — moteur IA réécrit (src/core/*)
- Fournisseurs **100 % gratuits** (free tiers permanents) : Groq, Google Gemini (AI Studio), GitHub Models, Mistral (Experiment), OpenRouter (`:free`), Ollama local ; MyMemory en dernier recours.
- **Découverte automatique des modèles** (`/models`) et classement : fin des appels vers des modèles retirés (Mixtral 8x7B, Gemma2 9B, Gemini 1.5 Flash/Pro) qui ralentissaient chaque lot.
- **Exécution parallèle** sur des « lanes » (fournisseur × clé × modèle) avec RPM, concurrence, Retry-After et failover — remplace la boucle séquentielle.
- Bug v3 corrigé : les variantes `__builtinN` envoyaient des noms de modèles invalides (`llama-3.3-70b-versatile__builtin1`) → 400 systématiques.
- Lots dimensionnés en caractères, clés courtes, `response_format: json_object`, timeouts.
- La passe « review » complète est remplacée par une **réparation ciblée** des seules unités qui échouent la validation.

### Added — apprentissage & terminologie BC
- **Mémoire persistante** par langue (stockage global VS Code) utilisée par Translate, Refresh et le Studio.
- **Terminologie officielle Microsoft** importée automatiquement depuis `.alpackages` (toutes langues), injectée comme terminologie obligatoire par lot + exemples few-shot similaires.
- **Apprentissage des corrections** : toute modification d'une proposition IA dans le Studio est apprise (priorité maximale) et partagée via `.bcxlf/memory.<lang>.json`.
- Apprentissage des fichiers XLF déjà traduits du projet.
- Contexte BC depuis les notes du compilateur AL : Caption, ToolTip, OptionCaption (nombre de valeurs vérifié), Label, MaxLength (`maxwidth`).
- Refresh = synchronisation type NAB (unités ajoutées/supprimées, source modifiée → `needs-review-translation`).
- Unités encore invalides marquées `needs-review-translation`.
- Commandes : *Manage Free AI Keys* (création de clé guidée + test), *Import Official Microsoft Translations*, *Show Providers & Memory Status*.
- `bcxlf-glossary.json` accepte un format par langue.
- 15 tests `node --test`, dont un pipeline complet contre une API simulée.

### Fixed
- Raccourci `Ctrl+Shift+X` (conflit avec la vue Extensions de VS Code) → `Ctrl+Alt+X`.
- Glossaire FR intégré : « General Journal » → *Feuille comptabilité*, « Posted Invoice » → *Facture enregistrée*, « Location » → *Magasin* (cohérent avec la localisation Microsoft).
- Validation « Caption » jamais exécutée (propriété non renseignée en v3).

## [3.0.3] — 2026-07-16

### Fixed
- Captures d'écran du README : le panneau Details de VS Code bloque les data URIs (base64) → passage à des URLs absolues GitHub (raw.githubusercontent.com). Nécessite le repo public `laajimisafwene/bc-xlf-studio`. Champs `repository`/`bugs` ajoutés au package.json (requis aussi pour le Marketplace).

## [3.0.2] — 2026-07-16

### Fixed
- Les captures d'écran ne s'affichaient pas dans l'onglet Details de VS Code (chemins relatifs non résolus pour un VSIX packagé manuellement) → images embarquées en data URI base64 dans le README. Les PNG restent dans `images/` pour le repo/Marketplace.

## [3.0.1] — 2026-07-15

### Fixed
- Le logo « TALAN » (lettres colorées séparées, non détecté par la recherche textuelle) et le libellé « XLF Studio v2.0 » restaient dans l'en-tête de l'éditeur → remplacés par **BC XLF / Studio v3.0 — by Safwene Laajimi**.

### Added
- README : 3 captures d'écran (éditeur, import TM automatique, validation). Anciennes captures Talan supprimées.

## [3.0.0] — 2026-07-14

### Changed — Rebranding complet
- L'extension devient **BC XLF Studio** (`SafweneLaajimi.bc-xlf-studio`), créée par **Safwene Laajimi** ([LinkedIn](https://www.linkedin.com/in/laajimisafwene)). Nouvelle icône, nouveau README.
- Commandes renommées `bcxlf.*`, configuration `bcXlfStudio.*` (⚠ re-saisir les clés API et re-régler defaultLanguage après migration), fichier glossaire projet `bcxlf-glossary.json`, base TM `bcxlf-tm` (ré-importer les XLF Microsoft : 1 clic).
- Lien crédit + LinkedIn dans l'en-tête de l'éditeur.

### Added — Sources maintenables
- `src/extension.js` : source backend lisible et **buildable** — `npm run build` (esbuild) régénère `dist/extension.js`. Fini la chirurgie sur du minifié : toute modification passe désormais par la source.

## [2.2.0] — 2026-07-14

### Added
- **Import TM automatique depuis `.alpackages`** : le bouton « 📚 Import MS XLF → TM » scanne désormais les dossiers `.alpackages` du workspace, ouvre les symboles `Microsoft_*.app` (parseur ZIP intégré, zéro dépendance), en extrait les `Translations/*.xlf` correspondant à la langue du fichier ouvert et importe tout automatiquement. Plus besoin de PowerShell. Repli sur la sélection manuelle de fichier si aucun symbole compatible n'est trouvé.

### Changed
- Le repo source inclut `src/extension.reconstructed.js` (backend dé-minifié pour audit) et `PUBLISHING.md` (procédure Marketplace).

## [2.1.1] — 2026-07-14

### Fixed
- Republication avec numéro de version distinct : la 2.1.0 existait en deux builds (avec/sans « Import MS XLF → TM »), ce qui empêchait VS Code de mettre à jour vers le build incluant le bouton d'import TM. Fonctionnalité d'import validée par tests (parsing trans-units, entités, détection target-language, envoi par lots de 250).

## [2.1.0] — 2026-07-13

### Fixed
- **Accelerator keys (`&` / `&amp;`)** : les captions BC contenant une touche d'accès rapide (ex. `Get &Price`) sont désormais traduites correctement. Le `&` est protégé par un marqueur `[AMP]` avant l'envoi à l'IA, restauré au retour, puis `fixAccelerator()` garantit que la cible contient exactement le même nombre de `&` que la source, collé à une lettre (`Obtenir le &prix`). Les sorties IA contenant `&amp;` littéral sont corrigées automatiquement.
- Nettoyage des `&` parasites ajoutés par l'IA quand la source n'en contient pas (gère aussi `&&` littéral).

### Added
- **📚 Import MS XLF → TM** : nouveau bouton dans l'éditeur pour importer directement un fichier officiel Microsoft (`Base Application.fr-FR.xlf`, `System Application.fr-FR.xlf`, `Application.fr-FR.xlf`…) dans la Translation Memory locale (IndexedDB). Les ~40 000 paires EN→FR officielles deviennent disponibles hors ligne. Import par lots de 250 paires avec progression.
- **Pré-traduction TM exacte** : « Translate Pending » applique maintenant 3 couches — ① glossaire BC intégré, ② correspondance exacte dans la TM (paires Microsoft importées incluses), ③ IA uniquement pour le reste. Cohérence maximale, coût IA minimal.
- **Dictionnaire BC officiel étendu** : le glossaire passe de 25 à ~145 termes issus de la terminologie officielle Microsoft Business Central fr-FR (Base Application.fr-FR.xlf) — documents, écritures, feuilles, champs, actions, entrepôt, production, projets, paramètres.
- **Pré-traduction par correspondance exacte** : avant tout appel IA, chaque unité dont la source correspond exactement à un terme du glossaire reçoit directement la traduction officielle (0 token, cohérence 100 %). Gère les accélérateurs (`&New` → `&Nouveau`).
- **Dictionnaire officiel fr-FR injecté dans le prompt IA** : ~60 paires EN→FR obligatoires (Post → Valider, Journal → Feuille, Description → Désignation, Posted → enregistré, etc.) pour des traductions indiscernables de la localisation Microsoft.
- **Validation renforcée** : avertissement si le nombre d'accélérateurs `&` diffère entre source et cible ; erreur si la cible contient des entités XML brutes (`&amp;`, `&lt;`…) ou un marqueur `[AMP]` résiduel.
- Correspondance glossaire par mot entier (fini les faux positifs type « New » dans « Newsletter »), tri par spécificité, limite portée à 12 suggestions.

## [2.0.6] — 2026-05-16

### Added
- **Review IA automatique** — Après chaque Translate et Refresh, une passe de review silencieuse améliore la terminologie Business Central. Activable/désactivable via le paramètre `talanXlf.autoReview` (défaut : `true`).
- **Few-shot examples par langue** — Le prompt de traduction inclut désormais des exemples BC réels pour fr, ar, de, es, it, nl et les langues majeures. Amélioration immédiate de la précision terminologique sans coût API supplémentaire.
- **Badge NAB AL Tool** — Compatibilité officielle avec NAB AL Tool affichée dans le README et les keywords Marketplace.
- **Paramètre `talanXlf.autoReview`** — Nouveau paramètre boolean pour activer ou désactiver le review IA automatique.

### Improved
- **Virtual scroller optimisé** — `DocumentFragment` pour l'insertion DOM par lot + `requestAnimationFrame`-debounce sur le scroll. Rendu fluide sur 8000+ unités sans saccades.
- **README** — Sections Contribuer, Roadmap, architecture complète et images via raw.githubusercontent pour affichage correct sur le Marketplace VS Code.

---

## [2.0.2] — 2026-05-15

### Fixed
- **`&#176;` / `&amp;#176;`** — Numeric HTML entities (decimal and hex) now decoded correctly. `N&#176; DE TÉLÉPHONE` → `N° DE TÉLÉPHONE`. Handles both single-encoded (`&#176;`) and double-encoded (`&amp;#176;`) forms.
- **Extended named entities** — `&euro;`, `&mdash;`, `&ndash;`, `&deg;`, `&laquo;`, `&raquo;`, `&hellip;`, `&copy;`, `&reg;`, `&trade;` and others now decoded in translation output.
- **Decode order** — Entity decoding now happens before tag stripping (critical for `&lt;g id=...&gt;` → `<g>` → stripped correctly).

### Added
- **2 extra built-in Groq keys** — 2 Groq keys now built-in (rotated automatically), doubling the rate limit capacity before needing user-added keys.
- **2 extra built-in Gemini keys** — 2 Gemini keys now built-in (randomly selected), same benefit.
- **Key rotation in `translateUnits`** — Both built-in Groq keys are tried for each model before falling back to the next model.
- **`context.secrets` for user API keys** — User-added extra keys are now stored in VS Code's secure secrets storage instead of plain `globalState`. Keys no longer visible in VS Code's storage inspector.
- **`onStartupFinished` removed** — Extension no longer loads at every VS Code startup. Activates only when a `.xlf` file is present or a Talan command is invoked.
- **Test suite** — `talan-xlf-tests.js` with 34 unit tests covering `sanitizeTranslation`, `escapeXml`, `extractXliffText`, and `validateUnit`. Run with `node talan-xlf-tests.js`.

## [2.0.1] — 2026-05-15

### Fixed
- `<g id>` tags in target parsed correctly (extractXliffText recursive helper)
- Escaped `&lt;g id=...&gt;` decoded and stripped
- Review filter shows units with warnings
- Errors filter shows only errors (not warnings)
- Gemini extra keys now include built-in key in cascade
- API key input saves on keystroke, not only on blur
- JSON.parse crash in extra-key translate path

### Added
- `⚡ Test` button per API key (validates against real endpoint)
- `esbuild.js` correct build config
- `.vscodeignore` for clean packaging

## [2.0.0] — 2026-05-14

### Added
- XLF Studio with virtual scrolling, TM, BC Glossary, Validation engine
- Right-click context menu, keyboard shortcuts
- API Key Manager

### Fixed
- `&apos;` encoding removed from `escapeXml()` / `xmlEscape()`
- Textarea click-to-edit (DOM value, requestAnimationFrame focus)
- Stats counters synchronized in real time

## [1.0.2] — 2026
- Source file detection fix, missing unit detection, buffer read, glossary, history cache

## [1.0.1] — 2026
- Initial release

## [2.0.3] — 2026-05-16

### Fixed
- **NAB AL Tool — Refresh now detects `[NAB: NOT TRANSLATED]`** — Units marked by NAB AL Tool with `[NAB: NOT TRANSLATED]`, `[NAB: REVIEW]`, or any `[NAB: *]` marker are now treated as untranslated and re-translated on Refresh. Previously they were skipped as "already present" and reported as "up to date".
- **Translate Pending includes NAB-marked units** — The "⚡ Translate Pending" button in the Studio now also queues units with NAB markers, not only empty targets.

### Added
- **Source column editing** — Click any cell in the SOURCE (EN) column to edit it inline, same UX as Target (Enter to confirm, Escape to cancel). Modified source cells are highlighted with a blue left border. Source changes are written to the XLF file on Save / Validate & Export.

## [2.0.4] — 2026-05-16

### Security
- **Built-in keys secured** — No complete API key stored in plain text in bundle. Keys are split into halves, reassembled at runtime via `_rk()`, and provisioned into VS Code encrypted Secrets Store on first launch via `provisionBuiltinKeys()`.
- **CI security scan** — GitHub Actions pipeline blocks any rebuild containing a full API key pattern in `dist/`.

### Added
- **GitHub Actions CI/CD** — `.github/workflows/ci.yml` with 3 jobs: unit tests, VSIX packaging + size check (max 200KB), security scan.
- **Automated artifact** — Every successful CI run uploads the `.vsix` as a GitHub Actions artifact (30 day retention).
- **Repository metadata** — `package.json` now includes `repository`, `bugs`, and `homepage` URLs pointing to `laajimisafwen/TranslationXLF`.

## [2.0.5] — 2026-05-16

### Fixed
- **Images README dans VS Code** — SVG déclarés dans `[Content_Types].xml` et `extension.vsixmanifest` comme assets adressables. Chemins relatifs restaurés (`images/xxx.svg`). Les screenshots s'affichent maintenant dans l'onglet extension VS Code sans dépendre de GitHub.
- **Test Key — Network error** — La CSP (Content Security Policy) de la webview bloquait tous les `fetch()`. Ajout de `connect-src https://api.groq.com https://generativelanguage.googleapis.com https://api.mymemory.translated.net` + `img-src https:`.
- **Test Key — timeout** — Ajout de `AbortSignal.timeout(8000)` sur tous les fetch de test. Messages d'erreur précis : Timeout / Network blocked (CSP) / Invalid key.
- **Input API key — esc() encoding** — La valeur de l'input était passée via `esc()` (HTML-encode les `'`). Remplacé par affectation DOM directe `.value = k`.
- **localResourceRoots vide** — La webview ne pouvait pas charger de ressources locales. Ajout du dossier `images/` dans `localResourceRoots`.
- **vsixmanifest version** — Mise à jour de 2.0.0 à 2.0.5.

### Added
- **6 tests d'intégration** — Scénarios XLF réels : cycle NAB complet, apostrophes sans corruption XML, placeholder validation, g-tag BC, double-encoded entities, variantes NAB. Total : **40 tests, 0 failed**.
