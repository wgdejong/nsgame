# 🎄 Kerstpakket voor Martin

Een kerstbezorgspel voor de browser, gemaakt met [Phaser 3](https://phaser.io/). Het werkt op desktop en mobiel.

Rijd met de oranje bezorgtruck door een besneeuwde straat en parkeer zo precies mogelijk bij het huis van Martin. Open daarna de laadklep en breng de pallet met het kerstcadeau met de pompwagen naar de voordeur. Onderweg moet je obstakels ontwijken. Als het cadeau bezorgd is, gaat de deur open en volgt een feestje met confetti.

## Spelverloop

1. **Rijden**: geef gas en rem met eenvoudige physics: heuvels, dalen en verkeersdrempels. Ga je te hard over een drempel, dan raakt het pakket beschadigd.
2. **Parkeren**: stop in het gele vak bij het huis met het naambordje *Martin*. Hoe preciezer je parkeert, hoe hoger de bonus.
3. **Laadklep**: de klep gaat open en zakt als laadlift naar de grond. Daarna rolt de pallet met het cadeau ("Equinix – Kerstcadeau", met strik) eruit.
4. **Pompwagen**: rijd naar de voordeur en wissel van baan om een fiets, slee, sneeuwpop en kliko te ontwijken. Ga rustig over de stoeprand. Door botsingen en harde bewegingen gaat het cadeau wiebelen. Valt het om, dan kost dat punten.
5. **Feest**: na de deurbel gaat de deur open en danst Martin blij, met confetti, extra sneeuw en de tekst *"Vrolijk kerstfeest, Martin!"*. Het cadeau gaat open: er zit een 19-inch serverrack in met knipperende lampjes. Daarna volgt vuurwerk, met het Equinix-logo en "Kerstcadeau" in de lucht.
6. **Score**: je krijgt punten voor parkeren, snelheid, bezorgtijd en hoe heel het pakket nog is, plus 1 tot 3 sterren. De highscore wordt lokaal bewaard.

## Besturing

| Actie | Toetsenbord | Touch |
| --- | --- | --- |
| Gas / vooruit | `→` of `D` | knop **GAS** |
| Remmen / achteruit | `←` of `A` | knop **REM** |
| Toeteren | `H` | knop **TOET** |
| Laadklep openen | `Spatie`, `E` of `Enter` | knop op het scherm |
| Van baan wisselen (pompwagen) | `↑` / `↓` of `W` / `S` | knoppen **▲ ▼** |
| Geluid aan/uit | `M` | luidsprekericoon rechtsboven |
| Volledig scherm | – | icoon rechtsboven |

Op een telefoon speel je het best liggend. In staande stand vraagt het spel je om de telefoon te draaien.

## Lokaal spelen

Het project heeft **geen build-stap en geen afhankelijkheden**: Phaser wordt via een CDN geladen (`phaser@3.90.0`). Omdat de code ES-modules gebruikt, moet je het spel via een webserver openen. Dubbelklikken op `index.html` werkt niet.

Kies een van deze opties en open daarna <http://localhost:8080/>:

```powershell
# Windows, zonder extra software:
powershell -ExecutionPolicy Bypass -File tools/serve.ps1
```

```bash
# Met Node.js
npx serve -l 8080 .

# Met Python
python -m http.server 8080
```

Je kunt ook de extensie *Live Server* in VS Code gebruiken.

## Projectstructuur

```
nsgame/
├── index.html              # startpunt, laadt Phaser en src/main.js
├── assets/
│   └── favicon.svg
├── src/
│   ├── main.js             # Phaser-configuratie (schaalt mee met het scherm)
│   ├── config.js           # gedeelde constanten (afmetingen, kleuren)
│   ├── style.css
│   ├── scenes/
│   │   ├── BootScene.js    # maakt alle textures en start de audio
│   │   ├── MenuScene.js    # startscherm met uitleg en highscore
│   │   ├── DriveScene.js   # rijden, drempels, parkeren, laadklep
│   │   ├── DeliveryScene.js# pompwagen, obstakels, feest bij Martin
│   │   └── ScoreScene.js   # puntenoverzicht en sterren
│   ├── objects/            # truck, pallet met cadeau, serverrack, Martin
│   ├── gfx/                # met code getekende graphics, sneeuw, kerstlampjes, vuurwerk
│   ├── audio/              # muziek en geluidseffecten via Web Audio
│   ├── ui/                 # knoppen, HUD, touchbesturing, geluid/fullscreen
│   └── utils/              # hulpfuncties en puntentelling
├── tools/
│   └── serve.ps1           # mini-webserver voor Windows
└── .github/workflows/
    └── pages.yml           # publiceren via GitHub Pages
```

## Graphics en geluid

- Alle graphics worden **met code getekend** (Phaser Graphics → textures). Er worden geen afbeeldingen geladen en er worden geen officiële logobestanden gebruikt. De truck is een eigen interpretatie in oranje met blauwe accenten.
- Alle geluid wordt **live gemaakt met de Web Audio API**: motor, achteruitpiep, toeter, laadlift, deurbel, gejuich, vuurwerk en de muziek. De kerstmuziek is *Jingle Bells* (James Lord Pierpont, 1857, publiek domein).

## Publiceren met GitHub Pages

De workflow in `.github/workflows/pages.yml` publiceert het spel bij elke push naar `main`. Zet dit eenmalig aan in de repository: **Settings → Pages → Build and deployment → Source: GitHub Actions**. Het spel staat daarna op `https://<gebruikersnaam>.github.io/nsgame/`.

## Aanpassen

- **Moeilijkheid**: de constanten bovenaan `DriveScene.js` (heuvels, drempels, parkeerplek) en `DeliveryScene.js` (obstakels, snelheden, kantelgrens).
- **Puntentelling**: `src/utils/scoring.js`.
- **Teksten en namen**: zoek op `Martin` of `Equinix` in `src/`.

## Versie

Rechtsonder op het startscherm staat de versie, bijvoorbeeld `v1.2.0 · build 1a2b3c4`.

- **Versienummer**: `VERSION` in `src/config.js`. Verhoog dit bij elke wijziging.
- **Build**: de GitHub Pages-workflow vult hier automatisch de korte commit-hash in. Zo zie je meteen welke push online staat. Lokaal staat er `build dev`.
