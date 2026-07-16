# BC XLF Studio — Architecture

Créé par Safwene Laajimi — https://www.linkedin.com/in/laajimisafwene

## Source de vérité
```
src/extension.js         ← backend VS Code (LISIBLE, buildable) — éditer ICI
src/webview/panel.html   ← UI complète (éditeur, glossaire, TM, validation)
npm run build            ← esbuild → dist/extension.js + copie du webview
npm test                 ← tests fixAccelerator
npm run package          ← build + VSIX dans release/
```
Le VSIX livré est packagé depuis un dist régénéré par `npm run build` — plus aucune
modification directe du minifié.

## Pipeline de traduction
1. Glossaire BC intégré (~145 termes fr-FR officiels, correspondance mot entier)
2. Translation Memory IndexedDB (`bcxlf-tm`) — auto-alimentée : le bouton
   « 📚 Import MS XLF → TM » scanne `.alpackages`, parse les `Microsoft_*.app`
   (ZIP: en-tête NAVX 40 octets + central directory, inflateRawSync) et importe les
   `Translations/*.xlf` de la langue courante. Repli: sélecteur de fichier manuel.
3. IA en cascade (Groq → Gemini → MyMemory) — dictionnaire officiel fr-FR dans le
   prompt, accélérateurs `&` protégés par `[AMP]`, `fixAccelerator()` au retour.

## Invariant accélérateurs
count('&' hors '&&') dans la cible == source. Vérifié à la traduction ET à la validation.

## Migration depuis Talan XLF Translator (≤2.2.0)
IDs renommés (`bcxlf.*`, `bcXlfStudio.*`, `bcxlf-glossary.json`, DB `bcxlf-tm`) :
re-saisir les clés API, re-régler defaultLanguage, ré-importer la TM (1 clic).
