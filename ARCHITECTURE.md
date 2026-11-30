# BC XLF Studio v4 — Architecture

Créé par Safwene Laajimi — https://www.linkedin.com/in/laajimisafwene

```
src/extension.js        VS Code: commandes, Studio (webview), clés (SecretStorage), migration v3
src/core/xliff.js       lecture/écriture XLIFF 1.2/2.0 sans dépendance, synchronize (type NAB)
src/core/bcContext.js   contexte BC depuis id + note "Xliff Generator" (Caption, ToolTip, OptionCaption, Label…)
src/core/text.js        accélérateurs &, placeholders, entités, validation
src/core/providers.js   fournisseurs gratuits OpenAI-compatibles, découverte + classement des modèles
src/core/router.js      "lanes" (fournisseur × clé × modèle) : RPM, concurrence, cooldown 429, failover
src/core/engine.js      pipeline : dédup → glossaire → mémoire → IA parallèle (terminologie + few-shot) → réparation → MyMemory
src/core/memory.js      mémoire persistante par langue, index IDF, terminologie apprise, corrections d'équipe
src/core/alpackages.js  lecture des Microsoft_*.app (en-tête NAVX + ZIP) → paires officielles
src/core/glossary.js    glossaire intégré + bcxlf-glossary.json (plat ou par langue)
src/webview/panel.html  éditeur (virtual scroller, validation, suggestions mémoire, fournisseurs)
test/*.test.js          node --test (API IA simulée, aucune clé nécessaire)
```

## Apprentissage
- Origines et priorités : `user` (corrections) > `project` > `ms` (officiel) > `ai`.
- Une sauvegarde dans le Studio compare chaque cible à la proposition IA : toute différence = correction apprise.
- Les corrections sont aussi écrites dans `<workspace>/.bcxlf/memory.<lang>.json` (à committer).
- La terminologie (sources ≤ 5 mots) est extraite de la mémoire et injectée comme « MANDATORY TERMINOLOGY » ;
  les paires similaires (score IDF) deviennent des exemples few-shot.

## Invariants
- Nombre de `&` (hors `&&`) cible == source. OptionCaption : même nombre de virgules.
- Aucune clé API dans le code ou le VSIX (scan CI).
