# Portfolio de Hamza

Ouvrir `index.html` en double-clic. Pas d'installation, pas de compilation.

Quatre mondes 3D s'enchaînent au défilement : Hamza (chrome noir), DoodleMe (pays à colorier), FIDOU (café), MYNOUR (palais la nuit). Un liquide fait passer de l'un à l'autre.

## Ajouter un projet

1. **Son texte.** Dans `index.html`, après la section `m-mynour` :
   ```html
   <section class="monde" id="m-nouveau" data-nom="Nouveau" data-ancre="nouveau">
     <div class="dit" data-de="1" data-a="1.75"><h2>Nouveau</h2><p>…</p></div>
     <div class="gestes" data-de="1" data-a="2.85"><button>…</button></div>
   </section>
   ```
   `data-de` et `data-a` : quand le bloc apparaît et disparaît, en hauteurs d'écran depuis l'entrée dans le monde. Pour MYNOUR, qui ne sera plus le dernier, remplacer ses `data-a="9"` par `2.85`.
2. **Son décor.** Créer `js/monde-nouveau.js` (partir de `monde-fidou.js`) et le charger avant `theatre.js`. Il ajoute un objet à `MONDES`, dans le même ordre que les sections :
   `{ scene, cam, taille(l, h), image(temps, delta, s, souris), clic(rayon), survol(rayon) }`
3. **Ses coulisses.** Copier une `<section class="bande">` et changer textes et images.

Le menu, la longueur du défilement et la transition se calculent tout seuls.

## Fichiers

| Fichier | Rôle |
|---|---|
| `js/theatre.js` | Le moteur : affiche les mondes, transitions liquides, souris |
| `js/voyage.js` | Défilement adouci, apparition des textes, menu |
| `js/atelier.js` | Formes, matières et personnages communs |
| `js/monde-*.js` | Un fichier par monde |
| `js/coloriage.js` | Le remplissage de la feuille sur le chevalet |
| `js/images.js` | Images intégrées en base64 |
| `js/three.min.js` | three.js 0.180.0, réduit aux modules utilisés |
