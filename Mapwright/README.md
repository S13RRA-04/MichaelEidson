# Mapwright

A fantasy map editor that runs in the browser. Paint land, water and biomes, draw rivers, stamp markers, letter names, generate whole worlds from a seed, and export a finished PNG. It also makes city maps: roads, walls and gates, plazas and fields, and buildings that fill in along the streets, either by hand or from a seed.

It is a static site. There is no server, no account and no network calls apart from loading Google Fonts. Maps live in your browser (autosave) and in `.json` files you save.

## Desktop app (Windows)

`desktop/build-desktop.sh` builds `release/Mapwright.exe`: one 3.7 MB file that carries the app page inside it, with the Mapwright compass-rose icon on the file, the window and the taskbar.
- **Launch.** Double-click it from anywhere. It opens Mapwright in its own window, using Microsoft Edge WebView2, which ships with Windows 10 and 11. If WebView2 is missing, it offers to open Mapwright in your browser instead.
- **Start menu.** On first launch it adds a *Mapwright* entry, so you can start it from the Start menu or search. Moving the exe updates the entry on the next launch.
- **Data.** Autosaves and settings live in `%LOCALAPPDATA%\Mapwright` and survive updates. Replace the exe to upgrade.
- **Build.** The script needs Node, Go 1.24 and `rsrc` (`go install github.com/akavel/rsrc@v0.10.2`). It cross-compiles from Linux or macOS. Go dependencies are vendored in `desktop/vendor`, so no module downloads are needed. The exe is unsigned, so Windows SmartScreen may ask once: choose *More info → Run anyway*.

## Run it without installing anything

`npm run build:standalone` produces `release/Mapwright.html`, one self-contained file. Double-click it to open it in Chrome, Edge, Firefox or Safari; there's no server and no install. Copy it anywhere, including to another computer.

Maps autosave in that browser. Use **Save** to keep `.json` files you can open anywhere. Lettering uses Google Fonts when you're online and falls back to standard serif faces when you're offline.

## Develop it

Requires Node.js 20 or newer.

```bash
npm install
npm run dev        # http://localhost:5173
```

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with hot reload |
| `npm test` | Unit tests (Vitest) |
| `npm run test:e2e` | Browser tests (Playwright) against the production build |
| `npm run typecheck` | TypeScript for app, unit tests and browser tests |
| `npm run build` | Typecheck, then build static files into `dist/` |
| `npm run build:standalone` | Build the single-file `release/Mapwright.html` |
| `npm run preview` | Serve the built `dist/` locally |

To host it, upload `dist/` to any static host (Cloudflare Pages, Netlify, GitHub Pages, S3). No environment variables are needed.

## Using it

### Atlases: world, town, site and battle maps together

Mapwright keeps a book's maps together in an **atlas**: a world map, its town plans, site maps and battle maps, saved as one .json file.

- **Make a map from a place.** With the Select tool, click a settlement, castle, temple, ruin, cave, landmark, station or battle site. A menu pops up beside it listing the maps already made of that place, and offering new ones. The same choices are in the *Maps of this place* panel.
  - **Village, town or city plan** (settlements, castles, temples). The plan suiting the marker is offered first, and any size can be chosen. It is generated to suit the place: walls for capitals, cities and castles, plus a river or coast when one is nearby.
  - **Site map** (places of interest that are not settlements: ruins, caves, temples, castles, towers, landmarks, stations). It enlarges the ground around the place ten times, keeping the place itself at the centre, with a compass and scale bar.
  - **Battle map** (any place). It enlarges the ground around the place six times, carrying over the coast, biomes, rivers, roads, borders, settlements and landforms at a matching scale, with a compass and legend ready for units and arrows.
  - **Region map** (a realm's name). Click a realm name on a world map, such as *Cognitia*, to make a region map: that part of the world enlarged 1.75 times around the name. It carries over the coast, biomes, rivers, roads, borders, places, landforms and the neighbouring realms' names, and adds a compass and scale bar. Its locator inset outlines the area it covers on the world.
  - Every new map is named after the place, styled in the parent map's period, placed on it, and opened. Escape or a click elsewhere dismisses the menu.
- **Move between maps.**
  - A place with maps shows a small badge in the editor (never in exports). Double-click it to open its map.
  - The back trail beside the map name shows the maps this one sits on; click one to return, or press **Alt+↑**.
  - *Maps of this place* lists, opens and unlinks a place's maps. It can also place any other map there, which is how you connect maps made separately.
- **The library** (*Maps* in the top bar) lists every map with a thumbnail, grouped World & regions / Towns & cities / Sites & places of interest / Battles. From there you can rename a map, change its kind, open, duplicate or delete it, or save one map on its own. Delete asks for a second click. Maps that sat on a deleted map keep their content and stand on their own.
- **Locator inset.** A placed town or battle map can show a small copy of its parent map in a corner, with its spot marked. A battle map's ground is outlined when it is large enough to see. Turn it on and choose its corner and size under *In the atlas*. It prints in exports, and names keep clear of it.
- **Files.**
  - *Save* writes the whole atlas. The first Save asks where; every later Save (Ctrl+S, even while typing in a field) writes over that same file, and the Save button names it. *Save as…* (in Maps, Shift-click Save, or Ctrl+Shift+S) asks for a new file. An atlas opened with *Open* saves back to the file it came from. The file is remembered between sessions; after a restart, the first Save may ask once for permission to write to it. This works in Chrome, Edge and the Windows app; Firefox and Safari can't write to a chosen file, so there each Save downloads a copy.
  - Autosaves are kept in the browser's IndexedDB, which holds large atlases (pictures make them big); browsers without it fall back to localStorage.
  - *Open* with an atlas file replaces the current atlas, which is kept aside: *Restore the previous atlas* in the library brings it back.
  - *Open* with a single map file adds it to the current atlas, so maps saved before atlases can be gathered into one.
  - Each map keeps its own undo history while it is open; opening another map starts fresh.

### Pictures of places

Attach sketches, paintings or reference images to any town, city, castle, ruin, landmark or other place (not to units or the compass, scale and key).

- Click a place with Select: its menu shows its pictures and *Add pictures…*. The inspector's *Pictures* panel does the same.
- PNG, JPEG, WebP, GIF, BMP and AVIF files can be added, up to 12 per place. Each is scaled down so its longest side is at most 1600 px and saved as a JPEG (or a PNG if it has transparency), so atlases stay a sensible size. A file that isn't an image is refused with a message.
- Click a thumbnail to view it large: add a caption, step through the pictures with ← and →, move one earlier or later, save it back out as a file, or remove it (Undo brings it back).
- A place with pictures shows a small picture badge in the editor. Pictures never print on the map or in exports; they travel in the atlas file.

### The workspace

- **Tool rail (left).** Every tool is listed by name and shortcut key, grouped by what it makes: *Land & sea*, *Routes*, *Towns*, *Places*, *Realms*, *Battles* and *Lettering*. *Places*, *Mountains*, *Units* and *Compass & key* all place markers, each opening on its own group of signs.
- **Options bar (above the map).** It shows the current tool's name, a one-line description of how to use it, and its settings in a row: kinds as one-click chips, brushes, sizes and pickers. *How it works* unfolds the longer explanation.
  - With *Select*, clicking anything on the map shows what it is here, with *Duplicate*, *Delete* and *Done*.
- **Side panel (right), in tabs.**
  - *Selected* opens by itself when you click something, with all its settings.
  - *Style* holds the era presets and fine-tuning.
  - *Map & page* holds the subtitle, scale, legend, tidy labels, page size and export, and the reference image.
  - *Atlas* shows where this map sits, with a shortcut to the library.
- **New map (top bar).** Choose a generated world or region, a blank world (open sea), a generated town or city plan (size, walls, river, coast), or a blank town plan (open ground). Give it a name and a seed. It's added to the atlas as a new map, or can replace the open one, and it takes the open map's period look.
- **Escape** steps back: it closes a menu, then clears the selection, then returns to *Select*.
- **Hover.** With *Select*, whatever a click would pick is outlined and named beside the pointer ("Thalamor (City)", "Country road"), and the pointer becomes a hand.
- **Keyboard shortcuts.** Press **?** or the keyboard button in the top bar for the full sheet.
- **Find a place** (top bar, **Ctrl+F**). Type part of a name; the list shows matches as you type. Enter (or a click) brings the name to the middle of the view and selects it.
- **Layers** (bottom left of the map). Hide names, places, mountains and trees, roads, rivers, town detail, borders and territories, units and movements, or the compass, scale and key, so you can work on one thing. The button says how many layers are hidden. Hidden things can't be clicked or erased. Hiding isn't saved, and saving and exports always include everything.

### Smarter town and battle maps

- **Guided town builder** (*New map → Town or city plan*). Choose a layout:
  - *Organic*: winding streets and a ring street.
  - *Planned grid*: right-angled streets in a square with a square wall.
  - *River crossing*: the high street bridges the river.
  - *Port*: fronting a harbour.
  - *Hill fort*: a castle in the middle, rings of streets round it.
  - *Crossroads*: a village strung along two roads.

  Then the size, walls, river and coast, and which **districts** it has. Each district grows from where it belongs (the market at the centre, the noble quarter by the castle, the docks on the water, the poor quarter by a gate) and builds in its own manner. A town plan made from a place picks its layout from the place: a port's harbour, a castle's hill fort, a village's crossroads.
- **Battle from a brief** (*New map → Battle from a brief*). Choose the kind of fight:
  - *Pitched battle*, *River crossing* (a bridge and a ford), *Holding a ridge*, *Siege* (a walled town, the besiegers' trench and batteries), *Ambush* (a column on a road through woods), or *Fight for a village*.

  Add any extra ground (a wood, farmland and hedges, a road, a village). Name the two sides, give their colours and how many infantry, cavalry and guns each has, the unit size and the field's width. You get a first draft: the ground laid out to suit, the defenders holding the top of the map, the attackers below, and two phases (*Opening positions* and *The attack*, with the attackers' advance and its arrows). Mapwright is offline, so the brief is a short form rather than free text.
- **Battle phases.** On a battle map (or any map with units), the strip over the map shows its phases.
  - *+ Add phases* or *+ Next phase* starts a new phase from where the units stand now: move them on and draw that phase's movements.
  - Click a phase to open it, rename the open one in place, or remove it with ×. Each phase keeps its own units and arrows, and everything else is shared.
  - The phase's name prints under the title. *Export every phase* saves one PNG per phase.
- **Forces.** A force's name (set in the Formations tool) is keyed in the legend by its colour.

### Tools

| Tool | Key | Notes |
| --- | --- | --- |
| Select & move | V | Click to select, drag to move, Delete/Backspace removes. Drag empty space to pan. Drag any part of a selected river, road, wall or border to bend it. |
| Paint land | B | `[` and `]` change brush size. |
| Paint water | E | Carves seas, bays, lakes. |
| Shape coastline | C | Paint over a shore to make it a smooth beach, gentle, rugged, or fjords & cliffs. Map default follows the map-wide roughness. Changes only how the edge is drawn, never which cells are land. |
| Paint biomes | G | Grassland, woodland, desert, snow or marsh; shows on land only. **Opacity** sets how strongly each stroke tints the ground, so biomes can blend (a 40% woodland wash over grassland, say). Going over a spot again in the same stroke doesn't darken it; a new stroke builds on the last. *Plain land* fades biomes away. |
| Draw river | R | Drag from the source to the mouth; rivers widen as they flow. Where a river reaches a sea or lake it widens into an estuary and its water blends into the shallows, with no ink line across the mouth. A river that ends near another river is carried into it, sweeping downstream, and the two merge with no ink inside the water. A river that crosses a lake flows in one side and out the other. |
| Roads | O | Country road, highway or track. Your stroke is cleaned as you lift: evenly resampled, smoothed of hand tremor, and simplified, and its ends join any road within reach, so junctions meet exactly. Roads drawn over a river read as bridges. Drag a selected road to bend it. |
| Lay railway | L | Click each stop; the corners between them become circular curves of the chosen radius (gentle, standard or tight), as track is really laid. Double-click or Enter finishes, Backspace takes back a stop, Esc abandons. Single or double track; a station at each end (optional, never doubled). Ends join an existing line within reach. One undo step. |
| Streets | S | Main street, street or lane, for town plans. **Fill in side streets and buildings**: draw a few main streets, press it, and side streets, lanes and buildings fill the town between them (inside a closed town wall if there is one), each district in its own manner. One undo step. Buildings fill in along both sides as you let go (one undo step); turn *Buildings along both sides* off for a bare street. A street starting or ending near another joins it. |
| Districts | D | Drag round part of a town to make it a district: market quarter, houses, noble quarter, poor quarter, temple quarter, docks and warehouses, or crafts quarter. Its buildings are pulled down and rebuilt along its streets in that district's manner: big frontages in the market, a few large houses in the noble quarter, crowded rows three deep in the poor quarter, long warehouses at the docks. The Buildings brush and new streets inside it follow the district too. It's shown as a faint wash with a dashed edge, named on the plan (optional), and listed in the legend. One undo step. |
| Walls | W | Draw the wall straight across the streets: a **gate** opens wherever a road passes through, with a tower either side. Buildings under the wall are cleared. Finish near the start to close the ring; *Suburbs along roads outside* then grows buildings along the roads leading out. Each option can be turned off. One undo step. |
| Buildings | U | A brush for touching up: **Add buildings** fills plots along nearby streets, up to two rows deep; **Demolish** clears buildings under the brush. |
| Squares | A | Outline a market square, park or field. Fields get furrows; plazas and parks stay clear of buildings. |
| Draw border | P | Political borders: dash & dot (realm), dashed (province), dotted (disputed) or solid, at a chosen width. Drawn in ink over a soft paper underline. With *Snap to coasts, borders and neighbouring territories* on (the default), ends that run out to sea are trimmed to the shore, ends that stop just short of it reach it, and ends near another border join it; switch it off to draw exactly where you drag. Drag a selected border to bend it. |
| Draw territory | N | Drag around a realm; the outline closes itself. Its land, and only its land, is washed with a tint (sixteen colours: crimson, gold, green, azure, violet, umber, teal, orange, indigo, olive, rose, slate, rust, sky, plum and charcoal), deepest just inside the edge, the way old atlases coloured realms. Each new territory takes the next colour. With snapping on, where the outline runs beside a border or another territory it takes that line exactly, so neighbours share one edge with no gap or overlap, and where it runs just inside a coast it reaches the shore. Select one by clicking near its outline. Line art shows territories by their borders only. |
| Contested ground | N twice | The Territory tool's *Contested* mode (its own entry on the rail): drag around disputed land and it is striped in both claimants' colours (pick the first and second claimant). It snaps like any territory, so it can straddle a border cleanly. A selected territory can be made contested, or held, under *Contested ground*. The legend lists it as "Contested · Crimson and azure" unless you name it. Line art shows it by ink hatching. |
| Draw movement arrow | K | Drag along a line of march; the head goes where you stop. Choose Advance or Withdrawal (dashed), the force colour and width first, or change them on a selected arrow. Name arrows for the legend. |
| Formations | Y | Choose the force (its colour and its name for the legend), the formation (line of battle, column of march, wedge, square), how many infantry, cavalry, artillery, armour, medical and headquarters units, and their size. Then drag along the front: the units take up the formation, previewed as you drag. The side facing the nearest enemy unit (or, with no enemy yet, the middle of the map) is the front: cavalry go on the flanks, guns and headquarters behind. Units are numbered on from the force's own (1st, 2nd…). One undo step. |
| Battlefield | Z | Draw a stone wall, hedgerow, palisade, trench, earth rampart or ridge crest (hachured both ways), or outline a wood or an earthwork (a redoubt). Each kind appears in the legend. Fords are a Places marker. |
| Places · Mountains · Units · Compass & key | M · F · I · J | Markers, in four groups: places (settlements, castles, temples, ruins, caves, stations, battles, landmarks), mountains, hills, trees and ships, military units, and map furniture. Mountains, hills, pines and trees each come in several shapes (mountains: classic, twin peaks, crag, massif, worn dome, mesa, volcano; hills: rolling, mound, downs, knolls; pines: classic, spire, broad fir, windswept, pair; trees: round, oak, poplar, copse, dead tree). Choose one under **Shape**, or **Mixed** for a random shape per stamp; volcanoes and dead trees are never picked at random. Scatter mode paints ranges and forests as you drag. **Size** is a range: each marker gets a random size between Smallest and Largest (set both the same for one fixed size), so dragged mountain ranges and forests vary naturally. **Opacity** sets how faint new markers are. Select a placed marker to change its size or opacity. |
| Add text | T | Realm, place, water and note styles; size, rotation and arc curve. **Drag** instead of clicking to lay the name along the line you draw, e.g. along a mountain range. A selected river's **Name along river** sets its name beside the water. Path labels never read upside down; drag their letters to move them, a round handle to bend the line, or **Straighten** to turn one back into a normal label. |
| Eraser | X | Brush over anything to remove it: *Everything*, or only *Places & signs*, *Names*, *Roads, rivers & walls*, *Buildings & squares* or *Borders & territories*. Squares and territories go only when the brush touches their edge. One undo step per stroke; a stroke that removes nothing leaves no undo step. Land, water and biomes are painted, not erased. |
| Measure | Q | Click along a route; double-click or Enter finishes. A click near a town or other place lands on it, and with *Follow roads* a leg between two stops near the road network runs along the roads (the shortest way; railways aren't walked). The bar shows the length in the map's units (from *Map width*), what share of it crosses rough ground, and the travel time at each pace. *Miles a day* sets the map's own paces (foot 20, horseback 30, wagon 15, sail 100, train 250 by default), saved with the map. With *Rough ground is slower*, mountains count ×2; hills, marsh and snow ×1.5; woodland and desert ×1.25. Roads are always full pace, and sailing and trains ignore the ground. Backspace takes back a point; Esc clears. |
| Pan | H | Or hold Space with any tool. Scroll or pinch to zoom; `0` fits the page. |

Ctrl/⌘+Z undo, Ctrl/⌘+Shift+Z or Ctrl+Y redo, Ctrl/⌘+S save.

**Town & site symbols.** *Era & style → Town & site symbols* chooses how settlements and sites are drawn:
- **Pictures**: the illustrated towns and castles of fantasy and Renaissance maps.
- **Engraved signs** (1700s–1800s): concentric circles by size, a castle sign, a church with a cross.
- **Survey signs** (1919–1960s): squares and solid dots, a church with a tower or spire.
- **Modern icons**: a star in a ring for capitals, plain dots and pictograms.

Each era picks its own set. Mountains, forests and ships stay pictorial in every set.

**Legend and scale bar.** *Map & page → Add legend* puts a key in the corner least crowded by the compass and scale bar. It lists only what the map uses:
- each territory by name (select a territory to name it) or by colour
- each border style with its meaning
- railways and roads
- every settlement and site symbol

It is headed in the period's manner: *Explanation* on engraved maps, *Reference* on survey sheets. It is a marker, so drag it anywhere. The scale bar is also a marker; *Map width* sets its distances.

**Battle maps.** Two tools turn any map into a battle plan:
- *Draw movement arrow* (**K**): drag along a line of march, and the head goes where you stop. Each arrow has a kind (Advance, or Withdrawal drawn dashed), a force colour (the territory colours, so a force's arrows match its positions) and a width. Arrows that share a name share one legend entry ("Valorran movements").
- *Military units*: the Marker tool's Infantry, Cavalry, Artillery, Armour, Medical and Headquarters signs follow the standard land-unit convention. A frame is filled with the force's colour, the branch is marked inside it, the unit's size is marked above it (•• section, ••• platoon, I company, battery or troop, II battalion, III regiment, X brigade, XX division) and its designation is written beside it. They draw the same in every period and in black-and-white line art. The legend lists each branch used.

Name the territories you use for each force's positions ("Maritaran positions"). Territories sharing a name share one legend entry, so a force can hold several positions and still appear once.

**Label placement.** *Map & page → Tidy labels* moves names off each other and off settlement symbols, the compass, scale bar, legend and title block, keeping each name beside its own town and inside the frame. It runs automatically when *New map* generates a map, and by hand it is one undo step. Realm names keep their place unless furniture is in the way. Names along lines never move, but other names are steered off them. *Name along river* sets a river's name on the less crowded bank. *Paper halo behind letters* (on any selected label) knocks back the map behind the name; water names have it off by default.

**Reference images.** In the panel, *Reference image → Load image…* shows a sketch or an existing map over the sheet for tracing by hand. *Trace land & biomes* turns it into a coastline in one step. Blue-grey areas become water and everything else becomes land, and biomes are guessed from colour: dark green woodland, olive grassland, tan desert, white snow, grey marsh. Rivers, markers and labels are kept, and the trace is undoable. Reference images exist only in the current session; they are never saved in map files, autosave or exports.

**Art style.** *Style → Line work* switches the whole map between **Illustrated** (bold outlines and flat shading) and **Detailed**, an engraved, atlas-like look. In Detailed:
- lines are about half the weight
- shaded faces are hatched with fine lines that follow the slope
- mountains and pines have broken, rocky outlines, and mountains gain spur ridges and ledges
- leafy crowns have many small scallops
- the coastline is finer, and six fine wave lines follow the shore
- river banks are finer

The style is saved with the map and applies to exports.

**Old atlas palette.** *Style → Colouring → Old atlas* is a muted palette made to pair with Detailed: sepia ink, desaturated land and a grey-green sea, with foxing stains and browned edges on the paper. Each palette has an `aging` amount (0–1) that sets how strongly the paper is stained; only Old atlas and, faintly, Parchment use it.

**Relief shading.** *Style → Relief shading* (0 = off) adds soft hill-shading across land, lit from the north-west as on printed maps, so terrain has form between the icons. Mapwright stores no elevation, so one is inferred (`terrain/relief.ts`):
- land rises gently away from the coast, and meets the water gradually so lake shores don't get hard shadows;
- low ridged noise adds ridges and valleys everywhere;
- each mountain and hill marker raises the ground around it, so ranges cast shadows to the south-east.

Deep shadows are eased off rather than clipped. When markers change, only the ground around them is repainted. New maps start at 0.5; older files open with relief off, so they look as they did.

**Line art.** *Style → Colouring → Ink* draws one-colour line art for printed books, so you see the result while you edit:
- black ink on white paper, with no tints, relief, grain or stains
- shading on mountains and trees is hatched rather than filled grey, in either art style
- only the strongest wave lines are kept

*Page & print → Export colour* offers *Full colour*, *Greyscale*, or *Pure ink*, which pushes the image to pure white paper and solid black ink while keeping smooth edges. Pure ink works with any style, but Ink with Detailed at 600 DPI gives the cleanest result.

**Hand-drawn look.** Coastlines are drawn through layered noise, so bays, coves and rocky points come out ragged. *Map & page → Coastline roughness* runs from smooth to rugged. Mountains standing on snowfields get snow caps. Glyphs are inked with a wobbling pen, and each marker stores a `variant` so it always redraws the same way; *Redraw* on a selected marker gives it a fresh variation. Rivers are drawn as one tapered ribbon.

**City maps.** In *New map*, choose *Town or city plan*, pick a size (village, town or city), toggle walls, a river and a coastline, then press *Create map*. You get:
- a central market square, main roads out through the gates, a ring street, and branching streets and lanes
- a keep and a temple on cleared ground
- buildings densely inside the walls and thinning along the roads outside
- farm fields and trees in the countryside, and names for the town, river and districts

Everything stays editable with the tools above.

**Eras.** *Era & style* restyles the whole map in the manner of a period, in one undoable step. Period authenticity comes from cartographic conventions more than colour, so each era sets what most dates a printed map: how relief is shown, how land, sea and realms are coloured, the lettering, and the frame, title, compass and scale.

| Era | Years | Look |
| --- | --- | --- |
| Fantasy illustrated | — | Storybook pictorial mountains and trees, parchment, chequered border |
| Renaissance | 1550–1650 | Copper-engraved profile mountains, aged paper, many-lined seas, Fell types |
| Age of Enlightenment | 1700–1790 | Fine engraving, realms hand-coloured along their borders, graduated border, graticule |
| Early nineteenth century | 1800–1840 | Hachured hills, hand-coloured borders, engraved Didone lettering, graticule |
| Victorian | 1850–1900 | Colour-printed atlas plate: soft flat tints, hachures, Didone capitals over a Victorian roman |
| Between the wars | 1919–1939 | Survey lithograph: hachures over light relief, double neat line, north arrow |
| Mid-century | 1945–1975 | Shaded relief, flat water, sans realm names over a classic roman |
| Modern | Today | Clean shaded relief, flat blue water, sans throughout, hairline frame, two-unit scale |

Applying an era re-letters existing labels in the era's faces, and new labels and generated maps follow it. It converts the map's width to the era's usual unit (leagues, miles or kilometres) while keeping the distance the same, and adds a scale bar if the map has none (fantasy maps excepted). Everything an era sets can then be changed under *Fine-tune*:
- **Colouring**: the palettes, including *Engraved · hand-coloured*, *Lithograph*, *Mid-century* and *Modern*. Each palette also decides how many wave lines follow the shore (modern water is flat) and whether territories are tinted flat or, as on 1750–1850 maps, only in a band along their borders.
- **Terrain**:
  - *Pictorial*: little profile mountains and trees.
  - *Hachures*: strokes running straight downhill, heavier on steeper ground (Lehmann's rule). Ranges come out as "caterpillars" and lone hills as radial bursts, while lowlands stay clear, because hachures are drawn only from the ground that mountain and hill markers raise.
  - *Shaded relief*: with small ▲ peak marks.

  Markers the style wouldn't draw (mountains on a hachured map, trees on a modern one) stay in the map as elevation or woodland and remain selectable.
- **Line work**: Illustrated or Detailed.
- **Frame, title & scale**:
  - *Fantasy*: chequered border, boxed title.
  - *Engraved*: graduated border of alternating blocks, each a sixth of a degree, and a ruled cartouche with corner diamonds and a swelled rule.
  - *Survey*: double neat line, plain ruled title, north arrow, a scale bar whose first division is split into fifths.
  - *Modern*: hairline frame, plain title panel, slim north arrow, scale bars in both kilometres and miles.

The **subtitle** (*Map & page → Subtitle*) prints under the title: "From the latest surveys, 1806".

**Scale bar and graticule.** *Map & page → Scale & graticule* sets the distance across the map (*Map width* in miles, kilometres or leagues). The **scale bar** is a marker, placed or moved with the Markers tool, and its length is always a round number. *Latitude & longitude lines* draws a graticule centred on a chosen latitude and longitude in a gentle conic projection: parallels arc around the pole and meridians converge toward it. Degree figures sit in the margin of engraved, survey and modern frames, and the engraved border's blocks match the graticule. Page changes keep the scale true, so cropping halves the width shown and fitting keeps it.

**Roads and railways in period.** Roads are drawn the way each period printed them, following *Era & style → Map furniture*:
- **Fantasy:** ochre highways with an ink casing, and sepia country roads.
- **Engraved** (1750–1850): double-ruled highways with paper between the rules, and single ink roads.
- **Survey** (1870–1940): red highways and yellow cased roads, with the chequered black-and-white railway bar.
- **Modern:** amber highways and pale yellow roads with grey casings, and grey railways with ticks.

Every casing is drawn before any fill, so crossings and junctions merge into one surface instead of stacking. Line-art maps keep roads in ink and paper. Engraved and fantasy railways are a ruled line with sleepers, and double track draws two rails. Tracks are dashed. Buildings line only town streets.

**Lettering is bundled.** All eleven faces ship with the app as woff2 files (Latin subset, SIL Open Font License, via `@fontsource`). Maps letter identically offline, exports never fall back to a system font, and the app makes no third-party requests. The faces are IM Fell, Cinzel, Uncial Antiqua and Alegreya Sans, plus three period faces:
- Playfair Display: an engraver's Didone of about 1800
- Old Standard TT: c. 1900
- Source Sans 3: modern

**Page & print.** Every map is made for a page, and the canvas takes the page's shape. *Page & print → Page size* offers:
- book pages (6 × 9, 5.5 × 8.5, 5 × 8, 5.25 × 8 in)
- two-page spreads (12 × 9 and 11 × 8.5 in)
- A5, A4, A3, US Letter and Tabloid
- posters (18 × 24 and 24 × 36 in)
- screen shapes (16:10, 16:9, 3:2, 4:3, square)
- a custom size in inches

Each comes in portrait or landscape. *Canvas detail* sets how much working room the page gets: *More room* and *Most room* give a larger canvas, so icons and text sit smaller on the printed page.

Page changes are drafted and applied with *Apply page*, as one undo step. *Existing map* decides what happens to what's already drawn:
- *Scale to fit* shrinks or grows everything so the whole old map fits, with sea around it.
- *Scale to fill* covers the page and crops the overflow.
- *Keep size* crops or adds sea at the edges, with terrain copied exactly.

Terrain is resampled, and markers, labels, rivers and roads scale with it. Items left off the page are dropped, and paths are cut at its edge.

**Export resolution.** *Screen 1×/2×*, or *Print* at 150, 300 or 600 DPI, which sizes the image to the page (a 6 × 9 in page at 300 DPI is 1800 × 2700 px). Terrain is re-shaded at the export resolution rather than upscaled, and painted in bands so large exports don't need a second full-size buffer. Every PNG records its DPI (a `pHYs` chunk, `io/png.ts`), so layout and print software opens it at the page size. Exports above 40 million pixels (e.g. 24 × 36 in at 600 DPI) are refused with a message rather than crashing the tab.

## Project layout

```
src/
  config/      constants, palettes, eras, terrain and furniture styles, biomes, fonts, label styles, marker catalogue
  lib/         generic math, geometry, polylines, polygons, cartography (scale bars, graticule) and seeded random helpers
  model/       MapDocument types, map size, page resize, cloning/lookup, undo history, ids
  terrain/     grid brush, blur fields, connected components, raster painter, relief (inferred elevation and hill-shading), image tracing
  generator/   seeded world generation: coastline, rivers, biomes, settlements, names
  city/        building plots along roads, seeded city generation
  render/      canvas drawing: glyphs, label layout (straight, arced, along a path), map layers, hachures, map furniture, borders and territories, export tone, editor overlay
  editor/      Editor state + events, actions (all map mutations), pointer, keyboard, viewport, tools
  io/          .json file format and validation, autosave, downloads, export plans, PNG DPI
  atlas/       the atlas model (maps, kinds, places, back trail) and maps made from a place (town plans, site maps, battle maps)
  ui/          DOM helpers, inspector panel, tool rail, toast, map library, place menu, place, rail and locator panels
  app/         atlas controller (switching, making, saving, opening), map pictures (thumbnails, locator), export, reference image layer
desktop/       Windows launcher (Go + WebView2): embeds the built page, icon and manifest; build-desktop.sh
e2e/           Playwright browser tests
  main.ts      wires everything together
tests/         Vitest unit tests for the pure modules
```

### How data flows

0. `AtlasController` owns the atlas and puts one of its maps in the editor. A town or battle map records the spot on its parent that it shows (its anchor). That one fact drives the parent's place links, the back trail and the locator inset, so nothing has to be kept in sync. The controller writes the editor's document back into the atlas before reading it as a whole, because undo replaces the document object.
1. `Editor` owns the open `MapDocument` and emits typed events (`edit`, `terrain`, `document`, `selection`, `tool`, `history`, `settings`).
2. Every change to map content goes through `editor/actions.ts`. One-shot actions record their own undo step. Continuous gestures (brush strokes, scatter, drags) record one step when the gesture starts.
3. `main.ts` subscribes views to events: the canvas redraws, the terrain raster repaints only the changed area, the inspector rebuilds, and autosave is debounced.
4. `render/layers.ts#drawMap` draws the map for both the screen and PNG export, so they cannot drift apart. The editor overlay (selection, brush ring, marker preview) is drawn separately and never exported.

### Rivers meeting water

`render/rivers.ts` draws all rivers together:
- **Shore crossing:** it resamples each river finely, then splits it wherever the painted terrain is water, using the same coastline calculation the terrain painter uses (`waterProbe` in `terrain/raster.ts`). Each stretch therefore ends exactly on the drawn shoreline, however rough the coast is.
- **Mouths:** they widen into an estuary, and the river's water shifts to the shallows colour and fades out just past the shore.
- **Confluences:** a river that ends within reach of another is carried onto its centre line along a curve that meets it slightly downstream. The curve narrows to fit inside the other river.
- **Drawing order:** every river's banks are inked before any river's water is filled, so ink between joined rivers is covered and confluences read as one body of water.

### Terrain rendering

Each map carries its own `size` (`model/mapSize.ts`): the canvas in map pixels, between 400 and 4000 px a side and at most 240,000 grid cells. Land/water and biomes are stored as grids of one cell per 5×5 px (400×250 on the original 2000×1250 canvas). Every module that walks the grid takes the size from the document; working buffers are rebuilt when the size changes (`terrain/scratch.ts`). The raster painter blurs the land grid twice, at two radii. The light blur gives a smooth coastline with an inked outline. The heavy blur gives the shallows, three wave rings and inland shading. Biome colours are blurred too, so their edges blend. Brush strokes repaint only the affected rectangle.

## File format

*Save* writes an atlas, which wraps ordinary map files:

```json
{
  "app": "mapwright-atlas", "version": 1, "name": "The Ruin of Nations", "activeId": "world",
  "maps": [
    { "id": "world", "kind": "world", "map": { "app": "mapwright", "version": 3, … } },
    { "id": "western-crossing", "kind": "battle", "anchor": { "parentId": "world", "x": 1046, "y": 900 }, "map": { … } }
  ]
}
```

- `kind` is `world`, `town` or `battle`.
- `anchor` places a map on its parent, in the parent's map pixels. An anchor naming a missing map, or one that would make a map its own ancestor, is dropped on load, and the map simply stands alone. Positions are clamped onto the parent.
- Ids are short and plain (`A–Z a–z 0–9 _ -`) and unique. An atlas holds up to 40 maps.
- A plain map file opens as an atlas of one.
- A map's optional `locator` (`{ "corner": "top-right", "size": 0.22 }`) shows the locator inset.
- A marker's optional `images` lists its pictures: `{ "name", "caption", "src", "width", "height" }`, where `src` must be a base64 PNG, JPEG or WebP data URL. Anything else (a link, SVG, a script) is dropped on load, as is any picture past 12 per place; units never carry pictures.
- A territory's optional `contested` names the other claimant's colour; contested ground is striped in both.

Each map inside is a map file, JSON version 3:

```json
{
  "app": "mapwright", "version": 3, "width": 1290, "height": 1935, "cell": 5,
  "page": { "preset": "book-6x9", "width": 6, "height": 9, "detail": "standard" },
  "name": "…", "subtitle": "…", "era": "regency", "palette": "copperplate", "frame": true, "showTitle": true, "artStyle": "detailed", "roughness": 0.6, "relief": 0,
  "terrainStyle": "hachure", "furniture": "engraved", "symbols": "engraved", "mapScale": { "unit": "miles", "span": 600 }, "graticule": { "show": true, "lat": 48, "lon": -4 },
  "terrain": [value, count, value, count, …],
  "biomeWeights": { "forest": [value, count, …], "snow": [...], … },
  "coast":   [value, count, …],
  "rivers":  [{ "points": [[x, y], …], "width": 7 }],
  "walls":   [{ "points": [[x, y], …], "closed": false, "towers": false, "style": "hedge" }],   // style: town (default), stone, hedge, palisade, trench, rampart, ridge
  "areas":   [{ "points": [[x, y], …], "kind": "noble" }],   // also wood, earthwork, and districts: market, homes, noble, poor, temple, docks, crafts
  "forces":  [{ "tint": "azure", "name": "Valorran Guard" }],   // optional
  "phases":  [{ "name": "Opening positions", "markers": […units], "arrows": […] }, …], "phase": 1,   // optional; the open phase's units are also the map's own
  "travel":  { "paces": { "foot": 20, "horse": 30, "wagon": 15, "sail": 100, "train": 250 }, "rough": true },   // optional; miles a day
  "roads":   [{ "points": [[x, y], …], "kind": "street", "width": 9 }],   // kind: road, highway, track, main, street, lane, railway, mainline
  "walls":   [{ "points": [[x, y], …], "closed": true, "towers": true }],
  "buildings": [{ "points": [[x, y], …], "kind": "house" }],
  "areas":   [{ "points": [[x, y], …], "kind": "field" }],
  "borders": [{ "points": [[x, y], …], "style": "dash-dot", "width": 2.5 }],
  "arrows": [{ "points": [[x, y], …], "name": "Valorran movements", "kind": "advance", "tint": "azure", "width": 9 }],
  "regions": [{ "points": [[x, y], …], "name": "Kingdom of Vael", "tint": "crimson", "strength": 0.7 }],
  "markers": [{ "type": "city", "x": 0, "y": 0, "scale": 1, "variant": 1234, "opacity": 1, "shape": "crag" }],
  "labels":  [{ "text": "…", "x": 0, "y": 0, "style": "place", "font": "fell", "size": 24, "rotation": 0, "curve": 0, "path": [[x, y], …], "halo": false }]
}
```

Grids are run-length encoded. `biomeWeights` holds one 0–255 strength grid per biome, keyed by name (`grass`, `forest`, `desert`, `snow`, `swamp`); at each cell they add up to at most 255, and loading scales down any cell that exceeds it. Earlier files stored one biome id per cell in `biomes` (0 plain, 1 grassland, 2 woodland, 3 desert, 4 snow, 5 marsh); they still open, as full-strength biomes. Marker `opacity` runs from 0.05 to 1 and defaults to 1. A marker's optional `shape` names one of its type's shapes (keys are stable; see `MARKER_SHAPES` in `config/markers.ts`). When it is missing or unknown, the marker is Mixed: its shape is chosen from its `variant`, so it stays the same until you press *Redraw*. Coastline style ids are stable too: 0 is the map default, and 1–11 map to roughness (id − 1) / 10. The brush offers 1 smooth beach, 4 gentle, 8 rugged and 11 fjords & cliffs. `era`, `subtitle`, `terrainStyle`, `furniture`, `mapScale` and `graticule` are optional; older files open as fantasy-styled maps without an era. Unknown values fall back to defaults and numbers are clamped. The scale bar is a marker of type `scale` and the legend one of type `legend`. A military unit marker (`infantry`, `cavalry`, `artillery`, `armour`, `medical`, `headquarters`) also carries `"unit": { "tint": "crimson", "echelon": "battalion", "designation": "14" }`; anything missing or unknown there falls back to a default. `arrows` is optional and defaults to none. `symbols` (`pictorial`, `engraved`, `survey` or `modern`) is optional and defaults to `pictorial`. A territory's `name` is optional and defaults to empty (the legend then names it by colour). A label's `halo` is written only when it overrides its style's default. A label's optional `path` lays its text along that line (`x`/`y` is then the line's midpoint, and `rotation`/`curve` are ignored). `borders` and `regions` are optional; files without them have none. Unknown border styles and territory tints fall back to defaults. `width` and `height` are the canvas in map pixels (whole multiples of `cell`), and every grid has width/5 × height/5 cells. `page` is the trim size in inches. Version 2 files had a fixed 2000 × 1250 canvas and a `sheet` shape: they open on a canvas cropped to that sheet with the matching page, so they look as they exported. Version 1 files (no biomes, alternating-run terrain) still open. Files without `roughness` or marker `variant` get a default roughness and a variant derived from each marker's position.

Opened files and autosave data are treated as untrusted. `io/mapFile.ts` rebuilds every object field by field. It validates the canvas size, clamps positions to the canvas and other numbers to sensible ranges (`ITEM_RANGES` in `config/constants.ts`, shared with page resizing), caps list sizes and text lengths, skips unknown marker types, and drops unknown properties. Ids are regenerated on load.

## Testing

Browser tests need a browser once: `npx playwright install chromium`, or point `PLAYWRIGHT_CHROMIUM_PATH` at an installed Chrome/Chromium. They cover:
- the example world on first load
- painting and undo
- label editing with a save → reopen round trip
- rejecting a non-map file
- 2× export dimensions
- a portrait book page: fitting the map, 300 DPI export size and DPI metadata, undo
- a custom page size, and cancelling a page draft
- names along a dragged line (straighten and undo) and along a river
- borders and territories (colours alternate, undo)
- pure black-and-white line-art export
- restyling for a period (fields, lettering, units, scale bar) with undo
- laying a curved railway stop by stop, with stations, Backspace, Escape and undo
- the place menu: town plans and battle maps from a town, a site map from ruins
- reference tracing
- river bending with undo

`npm test` covers:
- the file format: round trip, validation, limits, legacy files
- run-length encoding
- geometry
- blur, brush and terrain shading
- undo history
- label layout and hit testing
- world generation: determinism, land share, water border, biomes on land only, rivers ending in water, unique ids and names
- editor actions with undo
- the viewport
- autosave failure handling
- colour tracing and river bending
- 2× shading matching 1×
- map sizes and page shapes, page presets, resizing (keep / fit / fill), path clipping, version 2 sheet migration, export plans
- PNG DPI metadata (CRC, replacing an existing resolution, rejecting non-PNG data)
- line art: the export tones, one-colour terrain, glyphs filled only with paper or ink, hatching instead of grey, fewer wave lines
- path labels: polyline maths, upright text along curves, stroke smoothing, river name lines, moving, hit testing, files, page changes
- borders and territories: polygon clipping, tools, alternating tints, selecting by outline, files, cropping at the page edge
- roads and railways: stroke cleaning (smoothing, simplifying, joining ends onto the same network only), curve radii (kept, and tightened only on short legs), stations without duplicates, one undo step, period styling, casings before fills, stations in every symbol set and the legend
- site maps and plan sizes: which places get which maps, the landmark kept at the centre, atlas round trip
- periods: scale-bar lengths, graticule spacing, the conic projection (north up, converging meridians), degree figures, depiction per terrain style, hachures (only on raised ground, downhill, heavier when steeper), wave lines per palette, era presets (re-lettering, unit conversion, scale bar, undo, generated maps), frame insets, scale-bar hit testing, scale through page changes, files, railways and building lots
- painting non-default canvas sizes, and band rendering matching whole-image rendering

Canvas drawing and DOM wiring are exercised by running the app.
