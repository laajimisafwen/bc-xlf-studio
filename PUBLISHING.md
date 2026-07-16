# Publication Marketplace
1. Éditeur `SafweneLaajimi` sur https://marketplace.visualstudio.com/manage
2. PAT Azure DevOps (scope Marketplace → Manage) → `vsce login SafweneLaajimi`
3. Checklist : `npm test` ✓, version bumpée (jamais 2 builds sous le même numéro), CHANGELOG, test manuel (Open XLF, Import TM auto, Translate Pending, Export)
4. `npm run package` puis `vsce publish --packagePath release/bc-xlf-studio-X.Y.Z.vsix`
Conseil : première version publique avec `"preview": true`.

## Note images README
Le VSIX packagé manuellement (zip) embarque les captures en base64 dans README.md
(sinon l'onglet Details ne les affiche pas). Avec `vsce package`, garder les chemins
relatifs `images/*.png` — vsce les gère, et le Marketplace exige des PNG (pas de SVG).
