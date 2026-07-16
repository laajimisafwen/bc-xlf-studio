<p align="center"><img src="images/icon.png" width="96"/></p>

# BC XLF Studio — AI Translator for Business Central

Traduction professionnelle des fichiers **XLF/XLIFF** pour **Microsoft Dynamics 365 Business Central** (AL).

> **Créé par [Safwene Laajimi](https://www.linkedin.com/in/laajimisafwene)** — [LinkedIn](https://www.linkedin.com/in/laajimisafwene)

## 📸 Aperçu

**Éditeur — pipeline glossaire / TM / IA :**

![Éditeur BC XLF Studio](https://raw.githubusercontent.com/laajimisafwene/bc-xlf-studio/main/images/screenshot-editor.png)

**Import automatique de la TM officielle Microsoft depuis `.alpackages` :**

![Import MS XLF vers TM](https://raw.githubusercontent.com/laajimisafwene/bc-xlf-studio/main/images/screenshot-import-tm.png)

**Validation (accélérateurs `&`, placeholders, entités XML) :**

![Validation](https://raw.githubusercontent.com/laajimisafwene/bc-xlf-studio/main/images/screenshot-validation.png)

## ✨ Fonctionnalités

- **📚 TM officielle Microsoft en 1 clic** : le bouton *Import MS XLF → TM* scanne `.alpackages`, extrait les traductions officielles des symboles `Microsoft_*.app` (Base/System Application) et les charge dans la Translation Memory locale (IndexedDB). ~40 000 paires fr-FR hors ligne.
- **Pipeline 3 couches** : ① glossaire BC intégré (~145 termes officiels) → ② correspondance exacte TM → ③ IA en cascade (Groq → Gemini → MyMemory) uniquement pour le reste — terminologie Microsoft verrouillée dans le prompt.
- **Accélérateurs `&` fiables** : `Get &Price` → `Obtenir le &prix`, invariant garanti (protection `[AMP]`, réparation automatique, validation).
- **Validation** : placeholders `%1/%2`, entités XML, accélérateurs, longueur des Captions.
- **Éditeur intégré** : virtual scroller (gros fichiers), recherche, filtres par état, suggestions TM, export XLF propre.
- **Marqueurs NAB** (`[NAB: NOT TRANSLATED]`) détectés et retraduits.

## 🚀 Démarrage

1. Ouvrir un projet AL contenant un dossier `translations/`.
2. `Ctrl+Shift+P` → **BC XLF Studio: Open XLF Studio**.
3. Cliquer **📚 Import MS XLF → TM** (une fois par poste).
4. **⚡ Translate Pending** → vérifier → **Export**.

## ⚙️ Configuration

`bcXlfStudio.defaultLanguage`, `bcXlfStudio.batchSize`, `bcXlfStudio.autoReview` — clés API Groq/Gemini gérées via *Manage API Keys* (stockage VS Code Secrets).

## 📄 Licence

MIT — © Safwene Laajimi
