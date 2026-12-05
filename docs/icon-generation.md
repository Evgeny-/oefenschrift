# Generating Oefenschrift icons

The selected style is a small soft-enamel pin with a narrow antique brass rim. The art sits on the site's existing coloured tile.

## Adding a service or list

Attach an existing pin such as [the reading book](../assets/images/card-icons/reading.webp) or [the listening radio](../assets/images/card-icons/listening.webp) as a style reference in ImageGen. Use the companion prompt below and substitute the new motifs. For a single icon, ask for a square image with one centred object. For several, specify their position in the sheet.

Use one recognisable silhouette per icon. Find the bounds of the visible artwork from its alpha channel and centre those bounds on a transparent square. Leave even margins around the silhouette and check it at its on-screen size in both themes. Export with alpha as WebP at 256px for subject cards and 128px for word lists and feature headings. Store the files in `assets/images/card-icons/` or `assets/images/word-list-icons/`. Add the filename stem to the corresponding tile or list component.

## Exact ImageGen prompts

### Subject cards

```text
Create ONE landscape image sprite sheet of exactly FIVE small illustrations for the cards of Oefenschrift, an adult Dutch language practice website. Transparent background, with actual alpha and generous blank transparent gutters. Layout: exactly THREE equal columns by TWO equal rows. Cell center x positions 16.7%, 50%, 83.3%; y positions 25%, 75%. Top row left to right: OPEN POCKET BOOK with page ribbon; RETRO PORTABLE RADIO with short antenna; FOUNTAIN PEN with one flowing stroke. Bottom row left to right: TWO SPEECH BALLOONS with one dash in each; TWO DUTCH CANAL HOUSES with identifiable stepped roof and one short stroke for water; the bottom right cell is BLANK and transparent. Each motif alone, contained within its cell, optically centered, occupy 72–78% of the shorter cell dimension, with similar apparent weight. Art will be shown at 44 to 64 pixels over muted blue, coral, green, pink and lavender tiles respectively, so use confident high-contrast shapes. Allow muted blue for the book, warm coral for the radio, leaf green for the pen, plum/pink for the balloons, violet for the houses. Charcoal and cream are available as neutral inks/materials. No text, letters, labels, watermarks, sparkles, tile backgrounds, grid lines, ground planes, shadows cast outside each object, borders around cells, or objects beyond these five. Do not draw the website or surrounding UI.
Art direction: collectable SOFT ENAMEL LAPEL PINS, photographed from directly above. Dark antiqued metal dividers and distinct flat colored enamel wells. Outer outline follows shape of each motif, paint is rich and semi-matte, realistic restrained fine highlights only on the short metal edge. Keep graphics compact and legible, flat silhouettes with strong joins, no sticker backing, no safety pin, no floating reflection, no bevel-heavy digital 3D.
```

### Vocabulary and teacher cards

```text
Extend the exact soft-enamel lapel pin collection in the reference image with a companion sprite sheet of SIX new designs. The attached sheet is a style/material reference only. Replace its motifs with the six designs below. Match the reference’s thin antiqued brass rims, near-black dividers, warm ivory enamel wells, muted colored enamel, subtle short metal highlights, top-down orientation, apparent scale and very slight texture. These are illustrated navigation icons at 44 to 104 pixels in an adult Dutch language practice website. Make the symbols compact and plainly legible.

Return one landscape 3:2 sheet, exactly THREE columns by TWO rows. The cell centers are horizontally 16.7%, 50%, 83.3%, vertically 25%, 75%. Center each complete pin design in its square with generous and even transparent gutters. The backdrop and all gaps must be genuinely transparent, with alpha. Do not add a scene, tile, plinth, background color, drop shadows, text, letters, grid lines, watermarks or display card.

Top left: two fanned vocabulary flashcards, pale ivory front and muted rose backing, with just two short raised dark ink bars on the front. Top middle: a closed periwinkle pocket dictionary in slight planar tilt, with an ivory page block along the bottom and one visible side tab. It should look distinct from the open reading book in the reference. Top right: two overlapping index file folders, jade front and cream back, with clearly offset folder tabs.
Bottom left: a short rectangular classroom chalkboard with dark teal enamel, cream outline and two cream chalk strokes, resting on two small feet. Bottom middle: an ivory sheet with one broad lilac bookmark ribbon and a couple of modest dark ink marks below. Bottom right: a pair of ivory and coral flashcards with a thick left-facing dark return arrow printed inside the front card.

These are six cohesive enamel pins in the supplied reference style. Leave any decorative marks within the physical outlines. No lettering, no cast shadows, clean alpha.
```

### Word list icons

Attach the same subject sheet as the style reference. Each generation used the following block, followed by a blank line and one of the four layouts.

```text
Create a companion atlas for the illustrated Oefenschrift word list. Use the supplied soft-enamel pin sheet strictly as the material and style reference; draw the new symbols specified below. Match the reference’s thin antiqued brass edge, warm ivory, muted color-filled enamel wells, near-black dividers, very short restrained highlights on the metal and direct front-on view. The new icons are SMALL: each is seen at about 30 to 34 pixels inside a pastel 40px square, so give each a bold silhouette and only one or two large interior details. Keep metal edge thin but clear. Use one dominant spot color per pin where possible. Maintain varied distinct silhouettes. Each symbol is a separate pin, no lozenge backing or extra frame unless explicitly requested.

One 3:2 landscape sheet with exactly THREE equal columns and TWO equal rows. Each motif alone in the middle of its own cell with generous transparent gutters, roughly 75–80 percent of cell width or height. Cell centers at x = 16.7%, 50%, 83.3% and y = 25%, 75%. Preserve true alpha around the motifs and in gutters. No painted backdrop, shadows, outlines around cells, words, decorative sparks, watermarks or scene. Punctuation explicitly listed below is a visual symbol. Make the ordered row layout exact.
```

#### Word kinds, first sheet

```text
Top row left to right: two broad cobalt-blue arrows forming a rounded repeat loop; two broad coral arrows crossing, with the upper and lower paths visually separated like a shuffle symbol; a moss-green parcel cube seen from a slight angle with the top picked out in cream.
Bottom row left to right: a warm ivory painter's palette, with exactly three large enamel paint dabs in muted rose, blue and green; one lavender semicircular speed gauge with a bold needle and at most two tick marks; one honey-yellow rounded speech balloon with three large simple dark dots in a row.
```

#### Word kinds, second sheet

```text
Top row left to right: one cobalt map marker with a cream circular hole; one pair of bold overlapping coral chain links, like a simple link symbol; one teal head-and-shoulders person silhouette with a round head separated from the shoulders.
Bottom row left to right: one prominent ivory question mark set inside a dark plum enamel disk; one cobalt enamel hash symbol (#), four thick clean bars, the enamel pin follows the shape of the symbol; one round ivory clock face on a warm ochre rim, with dark hands at 3:00 and only the four main hour dashes.
```

#### Greetings and the first themes

```text
Top row left to right: one friendly waving open palm in warm golden enamel, a simplified mitten-like hand silhouette with a short thumb and four rounded fingertips; one small house with a cobalt pitched roof and an ivory facade with a single door; one dark terracotta briefcase with a strong handle and two small cream clasps.
Bottom row left to right: a coral-red heart with a small centered ivory plus; a lilac town hall facade with a triangular pediment and two thick pillars; a teal shopping basket with a strong arched handle and two broad ivory vertical slots.
```

#### Remaining themes

```text
Top row left to right: a cobalt city tram seen straight from the front with one broad cream windshield and two headlights; a navy-and-cream graduation cap with one short ochre tassel; two overlapping distinct head-and-shoulder silhouettes, one muted teal and one plum, representing family and people.
Bottom row left to right: a clear enameled fork and spoon side by side, with dark teal handles and ivory heads; an ochre-yellow sun with a round centre and six wide short rays; the last cell is blank transparent.
```

### Homepage feature headings

```text
Extend the soft-enamel pin collection in the reference image with exactly three new miniature icons for feature titles on the Oefenschrift homepage. The reference is for material and style only. Preserve its thin antiqued brass rims, near-black dividers, warm ivory, muted enamel wells and restrained highlights. Use a straight-on view. The icons will display at about 19 px of visible artwork, so each needs a strong silhouette and at most two large interior details. Use warm terracotta and ivory as the main spots of color.

Output a single transparent landscape atlas with three equal columns and two equal rows. Each top-row drawing is centered inside its own square cell with broad clear margins. The entire bottom row is empty transparent space. Nothing touches a cell edge. No scene, panel, display card, cast shadow, labels, letters, words or tiny decoration.

Top left, Always free: one solid warm terracotta heart, upright and symmetric, in the pin's narrow dark brass edge. No interior mark.
Top middle, Intelligent feedback: one wide warm ivory speech balloon with a broad lower-left tail and two short horizontal enamel bars inside, one charcoal and one terracotta. Keep the two bars easy to distinguish separately.
Top right, Tasks at your level: one compact upright warm ivory exam sheet with a simple folded corner. A single clearly visible terracotta check mark is the prominent interior detail. Keep the folded corner small and use no handwriting or ruled lines.

Use true alpha outside the artwork, and keep the three motifs cohesive in edge weight and apparent size.
```

### Earlier sidebar badge study

```text
Create two very small enamel word badges for the sidebar of Oefenschrift, based on the material of the attached enamel icon set. They will sit just after a navigation word and display at only 15 or 16 pixels high. Use crisp, upright, heavy small-cap sans-serif lettering with very open spaces between the strokes. Two languages, and spelling must be exact.

Return a single genuinely transparent image atlas, two equal columns by two equal rows. Put one badge in each top-row square. Leave the entire lower row completely empty and transparent. Both badges are horizontal, straight front-facing, flat and the same height. Center each in its own square with generous alpha padding. Left badge has exactly the word “NEW”. Right badge has exactly the word “NIEUW”, spelled N I E U W. The Dutch badge is wider to give its letters the same weight and room. Put only that one word on each badge. No icon before or after the letters.

Make the silhouette a short flat cream enamel tab, with subtly rounded left corners and very slightly clipped right corners, like a small label pin. Keep an extremely narrow quiet antiqued brass rim. The enamel is warm ivory and the letters are a strong readable dark burnt orange (#973c1c or similar). Match the reference’s thin metal edging and restrained enamel finish. Keep the letter height very prominent, at least 60 percent of each badge's height, with compact but generous side margins. Muted, legible and tidy at 16 pixels. No pill shape, tab hole, shine across text, shadow, sticker, grid lines, swatches, logos or background.
```

### Word practice levels

```text
Generate four matching soft-enamel level pins for the Oefenschrift Dutch vocabulary practice screen. The attached enamel artwork is a style/material reference. Match its very thin antiqued brass rim, deep enamel fill, restrained reflections and clean front view. Each pin will occupy a 40px pastel UI tile with about 30px of visible artwork. It must read clearly at that size.

Use one square 2-by-2 atlas. Center each pin in its own equal square cell at x = 25%, 75%, y = 25%, 75%, with generous transparent gutters, at least 12% of the cell width on each side. All four pins have the same shape and scale: a compact nearly square enamel pin with mildly clipped corners and a narrow, quiet antique brass outline. No extra graphic or side tag. One oversized line of bold upright ivory sans-serif lettering in the center. Letters and digits should be equally clear and occupy at least 48% of the pin's height. No outlines around letters, second lines, shadows cast onto the background, light across the lettering, watermark or fixtures. True transparent backdrop.

Top left: exact text “A1”, muted strong cobalt-blue enamel.
Top right: exact text “A2”, burnt terracotta orange enamel.
Bottom left: exact text “B1”, deep evergreen enamel.
Bottom right: exact text “B2”, muted violet enamel.

Use consistent lettering, white space and outlines. Check the exact A1, A2, B1 and B2 wording and placements.
```

### Sidebar concept

The generated sheet was a visual study. The app's [sidebar glyphs](../app/components/sidebarGlyphs.tsx) are drawn as inline SVG paths with a 24-unit view box for the 16px slot.

```text
Design eight crisp, graphic navigation icons for the desktop sidebar of Oefenschrift, an adult language-learning website. Design them as if they were a purpose-drawn 16-pixel UI icon set. Output one transparent sprite atlas for export, not a mockup: FOUR equal columns by TWO equal rows, centers at x 12.5%, 37.5%, 62.5%, 87.5% and y 25%, 75%. Center each icon within its cell with generous empty space between icons. The background and gaps must be true transparent alpha.

The graphic language is clean, planar and optically bold. Use solid flat color shapes with hard clean edges, a consistent thick midnight-blue outer contour and large cutouts. Interior marks must be big enough to remain plainly visible at 16px. Each motif has a single cool saturated color, midnight navy outline (#172644), and pure cool near-white (#F4FAFF) if needed. No gradient, metal edge, gold, brass, brown, cream, beige, photo treatment, grain, shadow, sticker, decoration, text, grain or shading. The colour should carry the silhouette. Make the symbols look good both on a white field and on a charcoal field. Avoid hairline strokes and little window-like details. Confident simple screen-printed shapes, almost like wayfinding symbols in miniature.

Top row from left to right:
1. Reading: a cobalt open book, two bold white open page areas with a navy center fold. No stroke marks on the pages.
2. Listening: chunky electric-blue over-ear headphones, with the arc and both cups reading clearly as one simple silhouette and a large open gap.
3. Writing: an emerald diagonal pen with one big near-white pointed nib. A single bold lengthwise form; no thin pen line.
4. Speaking: a violet upright microphone with a short flat foot. A mostly solid colored capsule, one short simple white slot.

Bottom row from left to right:
5. KNM: a Dutch windmill silhouette in periwinkle with four thick pale diagonal sail blades and a solid small tower. No ground or windows.
6. Words: one dark-bordered cyan word card with a white face and two big cyan dash marks. No letters.
7. Practise words: two overlapping turquoise flashcards with a thick navy check on a bright front card.
8. Progress: a cool blue three-step bar chart with three solid wide bars touching a single dark baseline. No axis tick marks.

Exactly eight equally legible icons, in the specified order. True transparency; render each symbol as pure flat-color artwork.
```

### Language and theme icon previews

The language and theme switches use the five flat 64px WebP crops in `assets/images/settings-icons/flat/`. The graphite-rim set is stored beside them.

Use the following prompt and append one of the two art directions.

```text
Create a transparent sprite atlas for the language and theme controls of a Dutch learning web app. Each drawing will display at 14 to 18 CSS pixels and must read immediately at that size. The input image is a visual style reference only. Create the five new motifs below.

The atlas has exactly THREE equal columns and TWO equal rows. X centres are 16.7%, 50%, and 83.3% of the width, y centres 25% and 75% of the height. Reserve a wide transparent margin inside each cell and keep every motif isolated. Real alpha around every icon, not a backdrop. No words, logo, label or extra object. The last cell is empty and transparent.

Top left: a round Netherlands flag icon, three solid horizontal bands red, pure white, cobalt-blue. Top middle: a round United Kingdom Union Jack icon, accurate dark blue, white cross and white diagonals with red inset stripes. Keep its central red cross clear at thumbnail size. Both flags are the same circular size.
Top right: one warm yellow-orange sun from the front, solid circle with 8 short chunky separated rays. Bottom left: a single lavender crescent moon, without stars. Bottom middle: one blue desktop monitor, a simple rounded rectangle with one short central foot and a broad blue screen. No details inside the screen and no backing button. All three theme designs have the same apparent size.
```

#### Flat artwork

```text
Art direction: the same crisp, bold, flat graphic shapes as the reference's blue and teal icons. Clean two-tone colour with a slim dark ink contour. White is cool and bright. No texture, grain, beige, metal, glare, shading or blur. Large graphic negative shapes. The circle edge of each flag can use the same thin dark outline.
```

#### Graphite-rim enamel

```text
Art direction: miniature satin soft-enamel pins with charcoal-silver edges and bright flat enamel wells. Use the reference for isolated enamel contours and a direct front view, but use a narrow cool graphite metal contour and pure white enamel, no brown, beige or gold rim. A subtle rim highlight is enough. Theme icons are stamped in their own silhouettes with few parts, no plate behind them. Colours stay clear and visible on white and charcoal sorroundings. Do not draw a stand-alone UI button.
```

### Sidebar level lettering

Generate a separate 2 × 2 atlas per style with the built-in ImageGen tool. The sidebar uses Amber for A1, Coral for A2 and Teal for B1 at 18 × 13 CSS pixels, with each level code as alt text. The crops share a cap height on centered 72 × 52 WebP canvases in `assets/images/settings-icons/levels/`. The Cobalt B2 crop is stored for future use.

Append the chosen style line to the common prompt.

```text
Use case: logo-brand. Design a coordinated miniature set of typographic icons for the level switch of a Dutch adult language-learning website. Output a square genuinely transparent RGBA PNG atlas with exactly two equal columns by two equal rows. Top left exactly “A1”, top right exactly “A2”, bottom left exactly “B1”, bottom right exactly “B2”. Each pair of two glyphs is the whole icon; upright side-by-side on one baseline, in the middle of its own quadrant, with at least twelve percent transparent margins within the quadrant and a clearly visible transparent gap between glyphs. All four have matching cap height, sturdy medium-bold strokes and large open counters. Design for a visible cap height of 10 pixels: the confident solid saturated color face should dominate and be plainly readable from a glance. Any edge treatment must be a delicate hairline, only 3–4 percent of cap height; never use a thick border or dark heavy outline. Use colour, clear shapes and small typographic details to differentiate the style. Standard Latin uppercase capitals and easily recognized numbers; respect the exact four labels. Front-on artwork with rational shapes, no cartoon bubble letters, backing badge, circle, stickers, cream or grey fill, photos, gradients, blur, shadows, background, or other objects. Transparent negative spaces and actual alpha around the letters.
```

- **Coral** Coral sign lettering. Draw in the spirit of neatly hand-painted Dutch shop numerals, a lightly softened slabless sans with a gently tapered leg of A, smoothly balanced B and a clean diagonal flag on 1. Use a single strong baked coral face (#DB5940, between orange and red) and a very fine deep burnt red keyline (#873126). Solid colour should have ample area; deliberately omit a second decorative stroke.
- **Cobalt** Cobalt wayfinding. Use a slightly condensed, evenly weighted transport-style sans with straight-cut terminals and crisply cut angles. The numeral 1 has a diagonal flag and a stable short foot. Use strong bright cobalt-blue faces (#3168CE) with a delicate darker cobalt-blue edge (#1F4798), never near-black. Blue letterforms must be light enough to read on charcoal and distinct from white.
- **Teal** Teal letterpress. Choose robust humanist sans with a slightly raised A crossbar, generous curved counters in B and true corners at the extremities. The shapes should feel crafted, modest and resilient, with almost no outlining. Saturated deep blue-green faces (#118F78) with an extremely fine darker teal edge (#176655), same hue family. Keep the faces large and smooth.
- **Amber** Amber chamfer. Signmaker's bold compact sans with one or two crisp 45 degree cuts on exposed outside corners; keep A open and B clearly recognizable. Solid deep amber faces (#D48B2C). Use the finest warm brown line (#91501C) only just inside the lower or right edges of the glyphs, like two colors of printing. Leave the top and left edges clean so the rich flat honey color takes most of the glyph.
