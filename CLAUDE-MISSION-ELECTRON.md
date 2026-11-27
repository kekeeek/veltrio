# Mission Claude — Veltrio Windows portable (.exe)

Tu es ingénieur senior Electron. Travaille directement sur le projet React/Vite fourni dans ce dossier.
Objectif : livrer une application Windows x64 portable `Veltrio.exe` (pas d'installateur obligatoire), fiable et sécurisée.

## Règles absolues
- Commence par lire tout `README.md`, `src/App.jsx`, `src/PremiumFeatures.jsx`, `src/firebase.js`, `src/styles.css`, `firestore.rules` et les notes `CORRECTIFS-*.txt`.
- Ne réécris pas l'application et ne change pas son identité visuelle, ses pages, données, règles Firebase, fonctionnalités Premium, console admin ni le parcours d'activation des codes.
- Préserve le fonctionnement web existant : `npm run dev` et `npm run build` doivent continuer à marcher.
- N'ajoute aucun secret Firebase Admin / service account dans le client.
- N'ouvre pas `nodeIntegration`. Electron doit utiliser `contextIsolation: true`, `nodeIntegration: false`, `sandbox: true` si compatible, et un preload minimal.
- Ne désactive pas la sécurité TLS, les protections Chromium, ni les vérifications de certificats.
- Ne prétends pas avoir compilé/testé si tu ne l'as pas réellement fait.

## Travail demandé
1. Ajouter une couche Electron séparée (ex. `electron/main.cjs`, `electron/preload.cjs`) et la configuration `electron-builder`.
2. Charger le build local `dist/index.html` en production, et Vite en mode développement. Gérer correctement les chemins `file://` et les routes SPA sans casser la route admin secrète existante.
3. Ajouter un script `npm run electron:dev`, puis `npm run electron:build:win` qui produit une cible Windows x64 `portable` dans un dossier de sortie clair.
4. Fenêtre : taille initiale adaptée (ex. 1440x900), min 1000x650, redimensionnable, icône si une vraie icône est fournie (ne pas inventer de chemin manquant).
5. Gérer les liens externes : ouvrir uniquement `https:` et `mailto:` via le navigateur système; empêcher les fenêtres pop-up arbitraires. Vérifier les liens externes utilisés par Google/Firebase Auth et proposer une stratégie compatible.
6. Auth Firebase : l'application utilise actuellement `signInWithPopup` pour Google. Tester ce flux dans Electron. Si popup non compatible, implémenter une solution OAuth Electron sécurisée (system browser + deep link / custom protocol) sans exposer de jetons, ou désactiver uniquement Google avec un message clair en gardant email/mot de passe. Ne jamais prétendre que Google marche sans test.
7. Audio d'alerte : vérifier le comportement Chromium/Electron et ne pas jouer automatiquement sans interaction utilisateur si la politique audio l'interdit.
8. Stockage local : garder les préférences non sensibles; ne jamais stocker de mot de passe ou jeton brut dans localStorage.
9. Ajouter gestion des mises à jour uniquement si elle peut être faite proprement; sinon ne pas ajouter de système factice.

## Vérifications obligatoires
- `npm install`
- `npm run build`
- lancer Electron en dev
- construire le `.exe` portable Windows x64
- vérifier démarrage, fermeture, redimensionnement, navigation, scroll fluide, alertes, son après interaction, login email, Google si annoncé, Premium/code, export et liens externes.
- vérifier que le build portable fonctionne sur un compte Windows standard sans Node.js installé.
- rapport final : fichiers changés, commandes, chemin exact du `.exe`, tests réellement passés, limites connues.

Si l'environnement n'est pas Windows, indique clairement que la génération/test Windows doit être faite sur Windows ou via un runner Windows. Ne remplace pas le livrable par un simple raccourci vers le site.


---

# ADDENDUM PRIORITAIRE — Décisions confirmées par le propriétaire

## Décision obligatoire concernant Google Auth et les signatures

Ces informations remplacent toute ambiguïté éventuelle du cahier des charges.

### État des identifiants fournis
- Aucun fichier `google-services.json` n'a été fourni dans ce pack.
- Aucun fichier `GoogleService-Info.plist` n'a été fourni dans ce pack.
- Aucun keystore Android, mot de passe de keystore, alias ou mot de passe de clé n'a été fourni.
- Aucun certificat/provisioning profile Apple, Team ID ou identité de signature n'a été fourni.
- N'invente aucun de ces fichiers, identifiants ou secrets. Ne réutilise pas de faux fichiers de configuration.

### Comportement Google Auth demandé
- La connexion email/mot de passe Firebase doit rester disponible et fonctionnelle.
- Ne lance pas `signInWithPopup` dans un WebView ou une fenêtre Electron si ce flux n'a pas été réellement validé sur la plateforme.
- Tant que l'authentification Google native/système n'est pas entièrement configurée et testée, masque ou désactive uniquement le bouton Google dans la version native/desktop et affiche un texte clair : « Connexion Google temporairement indisponible dans cette version. Utilise ton adresse e-mail et ton mot de passe. »
- Ne supprime pas la connexion Google de la version web et ne modifie pas son comportement web.
- N'affiche le bouton Google dans une version distribuable que si le flux OAuth correspondant a été correctement configuré avec les vrais identifiants de cette application et testé de bout en bout.
- Si une configuration native Google est nécessaire, laisse des instructions précises sur les fichiers et valeurs que le propriétaire devra fournir/ajouter. Ne bloque pas la génération du build de test email/mot de passe.

### Android — règle de livraison
- Génère obligatoirement un APK **debug** installable sans keystore fourni, si Android SDK/Gradle sont disponibles.
- Un APK debug signé automatiquement par la clé de debug Android n'est pas un APK release.
- Ne tente pas de fabriquer un keystore release et ne prétends pas qu'un APK release est signé.
- Si aucun keystore release n'est fourni, livre l'APK debug et indique clairement que la signature release reste à faire par le propriétaire avec son keystore.
- Ne demande pas le keystore pour pouvoir produire l'APK debug.

### iOS / Windows
- Pour iOS, prépare le projet Xcode et teste le simulateur si possible; un IPA distribuable signé nécessite les identifiants Apple valides du propriétaire.
- Pour Windows, livre le `.exe` portable si la machine/runner Windows permet de le compiler; aucune clé de signature code-signing n'a été fournie, donc ne prétends pas que l'exécutable est signé.

### Décision Electron spécifique
- Dans Electron, garde email/mot de passe comme méthode garantie.
- Le bouton Google doit être masqué/désactivé dans l'application Electron tant qu'un flux OAuth externe sécurisé avec retour vers l'application (deep link/protocole personnalisé) n'est pas réellement implémenté et testé.
- Ne laisse pas une popup Firebase bloquée qui semble fonctionner mais échoue silencieusement.
