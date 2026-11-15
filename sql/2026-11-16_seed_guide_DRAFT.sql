-- Vaelora Guide: DRAFT seed. Everything here is status 'draft' / review 'pending'.
-- Nothing is public until you approve an image and publish the entry + its category.
-- Article copy is a draft written for review — please read and edit before publishing.
-- Idempotent: ON CONFLICT DO NOTHING means re-running never overwrites edits.

INSERT INTO guide_categories (module, slug, title, summary, sort_order) VALUES ('watch-guide', 'bracelets', 'Bracelets', 'Link patterns you will see on steel watch bracelets, and how to tell them apart.', 0) ON CONFLICT (module, slug) DO NOTHING;
INSERT INTO guide_categories (module, slug, title, summary, sort_order) VALUES ('watch-guide', 'bezels', 'Bezels', 'The ring around the dial — plain or scaled — and what each style is for.', 1) ON CONFLICT (module, slug) DO NOTHING;
INSERT INTO guide_categories (module, slug, title, summary, sort_order) VALUES ('watch-guide', 'dials', 'Dials', 'Dial finishes and how they catch the light.', 2) ON CONFLICT (module, slug) DO NOTHING;
INSERT INTO guide_categories (module, slug, title, summary, sort_order) VALUES ('watch-guide', 'hands', 'Hands', 'The shapes of the hour and minute hands.', 3) ON CONFLICT (module, slug) DO NOTHING;
INSERT INTO guide_categories (module, slug, title, summary, sort_order) VALUES ('perfume-guide', 'families', 'Fragrance families', 'Broad scent profiles. Families overlap, so treat them as a starting point.', 0) ON CONFLICT (module, slug) DO NOTHING;
INSERT INTO guide_categories (module, slug, title, summary, sort_order) VALUES ('perfume-guide', 'notes', 'Notes', 'Common scent impressions, described in plain words.', 1) ON CONFLICT (module, slug) DO NOTHING;
INSERT INTO guide_categories (module, slug, title, summary, sort_order) VALUES ('perfume-guide', 'concentrations', 'Concentrations', 'EDC, EDT, EDP and Parfum — what the labels usually mean.', 2) ON CONFLICT (module, slug) DO NOTHING;
INSERT INTO guide_categories (module, slug, title, summary, sort_order) VALUES ('perfume-guide', 'diagrams', 'How a fragrance develops', 'The top, heart and base idea, simplified.', 3) ON CONFLICT (module, slug) DO NOTHING;
INSERT INTO guide_categories (module, slug, title, summary, sort_order) VALUES ('perfume-guide', 'care', 'Application & care', 'How to wear a fragrance and keep the bottle in good shape.', 4) ON CONFLICT (module, slug) DO NOTHING;
INSERT INTO guide_categories (module, slug, title, summary, sort_order) VALUES ('perfume-guide', 'occasions', 'Occasions', 'Gentle suggestions for where each style tends to fit — not rules.', 5) ON CONFLICT (module, slug) DO NOTHING;

INSERT INTO guide_assets (object_key, media_type, width, height, alt_text, sha256) VALUES
  ('watch-guide/bracelets/oyster-style.webp', 'image/webp', 1254, 1254, 'Three broad brushed steel link rows', '7b8d861f34f4b1639408ed3d4d9688406efdf9e5b6eabeb3ce1ab3ce8b289fad'),
  ('watch-guide/bracelets/jubilee-style.webp', 'image/webp', 1254, 1254, 'Five-row steel bracelet with narrow polished center links', 'ad675a8f32e60027eb9a3455d9fa5fb1590a62a4210b85e31f2d3aaadeefe6bc'),
  ('watch-guide/bracelets/president-style.webp', 'image/webp', 1254, 1254, 'Gold-tone bracelet with rounded three-piece links', '0e441009ceb1942d72d6df86a50b4fa95722100c1e8cc84ff4777d91852e3b1c'),
  ('watch-guide/bracelets/beads-of-rice.webp', 'image/webp', 1254, 1254, 'Steel bracelet with rounded rice-like center links', 'fe02bd4990ff184d08b6a2d4118f32b79e5bb7731cf6b5866b40cef4b7ef9e7c'),
  ('watch-guide/bracelets/milanese-mesh.webp', 'image/webp', 1254, 1254, 'Fine woven metal watch bracelet', '6ea6d95cac53597be21caed1c61b68aa85151324dfd894751ceedbb6b4eeaa29'),
  ('watch-guide/bezels/smooth.webp', 'image/webp', 1254, 1254, 'Unmarked smooth polished metal watch bezel', 'c9374d0366375bf1b94dc694fbb670a5727b68db11e1c2c8bb2a93fa6d9732d0'),
  ('watch-guide/bezels/dive.svg', 'image/svg+xml', 1200, 1200, 'Black elapsed-minute bezel with zero triangle and 10 to 50 markings', '661ffad32841a75eb348bf5ea5ef8ce38d1da9df99eee8eb59ddbe663849be90'),
  ('watch-guide/dials/sunburst.svg', 'image/svg+xml', 1200, 1200, 'Unbranded sunburst dial with simple hour markers', 'cbc47ade2d465b26c23bc7a2ea92fa453834fbceb5cb2926f5340e330f9868af'),
  ('watch-guide/dials/matte.svg', 'image/svg+xml', 1200, 1200, 'Unbranded matte dial with simple hour markers', 'b5ce7be0d536a7b75ddccec63fded18efc2c13e699f0e478e4252cbea57bc002'),
  ('watch-guide/hands/baton.svg', 'image/svg+xml', 1200, 1200, 'Two straight rectangular watch hands with square ends', 'a1e39fe4e91599ddf593b3d024bb5d585ba1b34111a24df32a3f483010a6ec76'),
  ('perfume-guide/families/floral.webp', 'image/webp', 506, 506, 'Rose and jasmine flowers', '84590a1d996af94715de3379392e15012e773f8a485d635c7a27f538f534d0d6'),
  ('perfume-guide/families/woody.webp', 'image/webp', 506, 506, 'Wood chips, logs and roots', '01a46b3af3984c41aad15944d9f0391b07969b881f1661d240a377a7011bca21'),
  ('perfume-guide/families/fresh.webp', 'image/webp', 506, 506, 'Citrus fruits and mint leaves', '54a6785dbe322a1370f121566d65e74975c5abbcc38d6b9e6934d755c5160a71'),
  ('perfume-guide/families/amber.webp', 'image/webp', 506, 506, 'Amber-colored resin, vanilla and spices', 'bfbb4434ad0c57aaea9f7d32ec491281b1af322e6d98c1db4f6ae155e23ea488'),
  ('perfume-guide/families/gourmand.webp', 'image/webp', 506, 506, 'Chocolate, caramel and coffee beans', '4d9aafafa207ca3da0b3afef6b92cefb1891f7f153f97946e3124579f8151bc1'),
  ('perfume-guide/families/aromatic.webp', 'image/webp', 506, 506, 'Lavender, rosemary and sage', 'cb9ff653f3c5bfb0637f4efed15e22b7de931b8a7f183bf8679139dd6b574229'),
  ('perfume-guide/banners/hero.webp', 'image/webp', 1536, 768, 'Editorial triptych of flowers, wood and amber accords', '603070ded8d89e085056d827f56ae7844a03f84454301e61dd5193db6278ed0a'),
  ('perfume-guide/notes/rose.webp', 'image/webp', 364, 364, 'Rose illustrative ingredient detail', 'b48963158d426ccc1dd489643c7e1ea518d9024ebfc3535b69fad02d26affc9e'),
  ('perfume-guide/notes/jasmine.webp', 'image/webp', 268, 268, 'Jasmine illustrative ingredient detail', '34fb8ee7ea83f564fd868e386de7476118fb4a8e8e4ca3451ad64ae01570a9c9'),
  ('perfume-guide/notes/sandalwood.webp', 'image/webp', 358, 358, 'Sandalwood-style wood illustrative ingredient detail', '7b933f64bff6d9b467e4d88054478b3e367a3bc406ce62c7b3f060fef8cf9b64'),
  ('perfume-guide/notes/vetiver.webp', 'image/webp', 227, 227, 'Vetiver-style roots illustrative ingredient detail', '4ba76cfd025c6e625fa13d90d18e59d4e6eba57281ed1c265282aa1b79b799d8'),
  ('perfume-guide/notes/bergamot.webp', 'image/webp', 267, 267, 'Bergamot-style citrus illustrative ingredient detail', 'da9a07e4bbecbce51867cc2bf774f08cf8bf14cb6da4140dd2ba4624078412ea'),
  ('perfume-guide/notes/lemon.webp', 'image/webp', 209, 209, 'Lemon illustrative ingredient detail', '5230226c5842b398c7cbe44f4dd97a332892ee2ae866db1308320e8a01d86690'),
  ('perfume-guide/notes/mint.webp', 'image/webp', 205, 205, 'Mint illustrative ingredient detail', '565f06c012edfb91bd179dc93b38724b90730a68e904e7a150c1af7204a2d720'),
  ('perfume-guide/notes/vanilla.webp', 'image/webp', 280, 280, 'Vanilla illustrative ingredient detail', 'dd05664f3fb7d582289d1e99f23c6b02c0e68fefb82f3fa470290de2cb3f3591'),
  ('perfume-guide/notes/cinnamon.webp', 'image/webp', 228, 228, 'Cinnamon illustrative ingredient detail', 'fa9de8d56c372f89097edbf13df9b5628348848b695f7250ddc2226db365ce81'),
  ('perfume-guide/notes/coffee.webp', 'image/webp', 199, 199, 'Coffee illustrative ingredient detail', '603c678154ccdf8555253425cec638d1050ae8058afbfb56caa8956ff21ff643'),
  ('perfume-guide/notes/chocolate.webp', 'image/webp', 315, 315, 'Chocolate illustrative ingredient detail', '4b288d49e267243b84e4d0ff38304cc0b6b0eba7f81e3636409b934462cf7ba3'),
  ('perfume-guide/notes/lavender.webp', 'image/webp', 304, 304, 'Lavender illustrative ingredient detail', 'e341352945f6fede5b84a9d45f50038d251d559b4181b662a4da3624b4c8fba1'),
  ('perfume-guide/concentrations/edc.svg', 'image/svg+xml', 1200, 1200, 'Eau de Cologne — typical concentration 2–5%', '6d3e5e2fc989c2283ee0ac7f699495e07a3be9a8359b08807352328a4d75d2b4'),
  ('perfume-guide/concentrations/edt.svg', 'image/svg+xml', 1200, 1200, 'Eau de Toilette — typical concentration 5–15%', '33b5a5e21226f74a4771772e77aa2f1922af2c9ba322e7b29716de1c6456c109'),
  ('perfume-guide/concentrations/edp.svg', 'image/svg+xml', 1200, 1200, 'Eau de Parfum — typical concentration 15–20%', '018b59f8ffa2b98f000c64575113c855023ae79f1d20b3437f63632fd3a0a286'),
  ('perfume-guide/concentrations/parfum.svg', 'image/svg+xml', 1200, 1200, 'Parfum / Extrait — typical concentration 20–40%', 'f2dd9af212a7408aa31cb276bf8d823765b404b87fa5e1f92bd8215dae7d0446'),
  ('perfume-guide/diagrams/fragrance-pyramid.svg', 'image/svg+xml', 1200, 1200, 'Three levels: top notes, heart notes and base notes', '72ddd7f2f63aae2396cf15335ec44ec29b67c06e00000b314344fc04a3d73c99'),
  ('perfume-guide/care/application.svg', 'image/svg+xml', 1200, 1200, 'Apply lightly. Start with a small number of sprays.', 'd7d2aea88cd1492816a9177b34387913b34c560adc22b89e0b850cfb06672782'),
  ('perfume-guide/care/storage.svg', 'image/svg+xml', 1200, 1200, 'Store in a cool, dark place. Avoid direct light and temperature swings.', 'dbe34cd066c45ce430726e8d73c05cc296100f97d2405e9071d49ef12bc3f9db'),
  ('perfume-guide/care/avoid-heat.svg', 'image/svg+xml', 1200, 1200, 'Avoid heat and sunlight. Keep bottles away from hot cars and windows.', '760a2571a628c838d0abd25fa06c31ea070ff8fed624cbb3c4147113a370b403'),
  ('perfume-guide/care/cap-and-care.svg', 'image/svg+xml', 1200, 1200, 'Keep the bottle closed. Protect the atomizer and store upright.', '4092acffa6f4d3ba5305b238854cfca4f65f4dcacec416333511cfa0086ca087'),
  ('perfume-guide/occasions/office.svg', 'image/svg+xml', 1200, 1200, 'Office. Choose a restrained scent.', '8fd1221b3b1e219216a4dbd3e32440167975c2dd8a724f6bf4c7e88aad5f86e5'),
  ('perfume-guide/occasions/date-night.svg', 'image/svg+xml', 1200, 1200, 'Date night. Explore warm or soft floral accords.', '89faf0357d8caa0de71db22d559833a429a705c12a0809dbc742c3846fccdcbc'),
  ('perfume-guide/occasions/formal.svg', 'image/svg+xml', 1200, 1200, 'Formal occasion. Choose a balanced, refined fragrance.', '84f26c7641ae6206c996efa3f1618ed57379735718048947ea81cc07b30775e6'),
  ('perfume-guide/occasions/hot-weather.svg', 'image/svg+xml', 1200, 1200, 'Warm weather. Fresh scents and light application.', '402b8033b0e4b6d89557cee9856cea294432aef6ffde073b1a8aed5077498982')
ON CONFLICT (object_key) DO NOTHING;

INSERT INTO guide_entries (category_id, slug, title, summary, body_markdown, asset_key, sort_order)
SELECT c.id, v.slug, v.title, v.summary, v.body, v.asset, v.ord FROM (VALUES
  ('watch-guide', 'bracelets', 'oyster-style', 'Oyster-style', 'Broad three-link layout, usually sporty and versatile. Fit depends on the end links and case geometry.', '## What it is
A broad, three-link bracelet with a flat, sporty look. The centre link is usually the same width as the outer two, which gives it a sturdy, everyday feel.

## What to look for
- Three rows of links running the length of the bracelet
- Usually brushed on the surface, with a polished edge on some designs
- Comfortable and hard-wearing for daily use

## Good to know
This is a link pattern, not a brand or a guarantee of quality. Many watches use a three-link layout, so check the actual bracelet rather than assuming.', 'watch-guide/bracelets/oyster-style.webp', 0),
  ('watch-guide', 'bracelets', 'jubilee-style', 'Jubilee-style', 'Five-row design with narrower center links; articulation can make the bracelet feel supple.', '## What it is
A five-link bracelet made of narrow links, which gives a smoother, more dressy drape on the wrist.

## What to look for
- Five narrow link rows, with a slim centre
- Flexes and drapes closely around the wrist
- Often a little more formal than a three-link bracelet

## Good to know
More, smaller links usually means more movement and a softer feel, but also more links to keep clean.', 'watch-guide/bracelets/jubilee-style.webp', 1),
  ('watch-guide', 'bracelets', 'president-style', 'President-style', 'Rounded three-piece link pattern with a dressy, jewelry-like appearance. Gold tone does not imply solid gold.', '## What it is
A three-link bracelet where the links are rounded and semi-circular, which makes a polished, dressier look.

## What to look for
- Rounded, semi-circular links in three rows
- Smooth, flowing look when worn
- Best suited to dressier watches

## Good to know
The shiny surfaces show scratches more easily, so expect some wear over time.', 'watch-guide/bracelets/president-style.webp', 2),
  ('watch-guide', 'bracelets', 'beads-of-rice', 'Beads of Rice', 'Rounded rice-like center links create a vintage-inspired texture.', '## What it is
A bracelet made of small rounded links resembling grains of rice, usually in a few rows.

## What to look for
- Small, rounded links arranged in a pattern
- A vintage feel, flexible on the wrist
- Often found on retro-inspired watches

## Good to know
Check the fit carefully when buying: a bracelet’s end shape and lug width both matter before you swap it onto another watch.', 'watch-guide/bracelets/beads-of-rice.webp', 3),
  ('watch-guide', 'bracelets', 'milanese-mesh', 'Milanese Mesh', 'Woven metal mesh with a continuous texture; inspect clasp adjustment and end fitting.', '## What it is
A woven stainless steel mesh strap that feels soft and fluid, like fabric.

## What to look for
- Fine woven steel mesh rather than separate links
- Very flexible; often adjusts with a sliding clasp
- A clean, minimal look that suits slim watches

## Good to know
It adjusts easily but can catch fine arm hair, and it is not made for heavy knocks.', 'watch-guide/bracelets/milanese-mesh.webp', 4),
  ('watch-guide', 'bezels', 'smooth', 'Smooth bezel', 'Unmarked ring around the crystal, usually chosen for a clean appearance.', '## What it is
A plain, flat bezel with no markings, which keeps the watch looking clean and simple.

## What to look for
- No scale or numbers on the ring
- Cleaner, more classic look
- Suited to dress and everyday watches

## Good to know
A smooth bezel is a style choice only. It says nothing about how the watch performs.', 'watch-guide/bezels/smooth.webp', 0),
  ('watch-guide', 'bezels', 'dive', 'Dive bezel', 'Elapsed-minute timing scale. Align zero with the minute hand; do not infer dive certification from appearance.', '## What it is
A bezel with a minutes scale, usually turning in one direction, inspired by dive watches. It is used to track elapsed time.

## What to look for
- Minute markings around the ring
- Often a sportier, tool-watch look
- A grippy, ridged edge on many designs

## Good to know
A dive-style bezel is a design feature that tracks elapsed time. It does not prove a watch is water resistant or certified for diving, so check the watch’s own specifications.', 'watch-guide/bezels/dive.svg', 1),
  ('watch-guide', 'dials', 'sunburst', 'Sunburst dial', 'Radial brushing creates shifting highlights as light moves across the dial.', '## What it is
A dial finish where fine lines radiate from the centre, so the colour shifts as light hits it.

## What to look for
- Light bounces off in streaks, changing with the angle
- Looks richer and more lively than a flat dial
- Common on dressier watches

## Good to know
Photos can look different from the real thing, because this finish changes with the lighting.', 'watch-guide/dials/sunburst.svg', 0),
  ('watch-guide', 'dials', 'matte', 'Matte dial', 'Low-gloss finish that reduces prominent reflections; legibility also depends on contrast.', '## What it is
A dial with a flat, non-reflective finish that stays the same colour from every angle.

## What to look for
- Even colour with no glare
- Easy to read at a glance
- A clean, understated look

## Good to know
A good choice if you want a calm, easy-to-read face.', 'watch-guide/dials/matte.svg', 1),
  ('watch-guide', 'hands', 'baton', 'Baton hands', 'Straight, bar-shaped hands, often with square ends; a simple and versatile design.', '## What it is
Straight, bar-shaped hands with squared or lightly tapered ends. They are simple and easy to read.

## What to look for
- Straight edges, no curves or ornament
- A clean, modern or classic look
- Often paired with plain hour markers

## Good to know
The hand shape is easiest to judge on a close photo, so check the product photos before you decide.', 'watch-guide/hands/baton.svg', 0),
  ('perfume-guide', 'families', 'floral', 'Floral', 'Flower-inspired accords such as rose and jasmine.', '## What it is
Scents built around flowers such as rose, jasmine or peony. They can be soft and powdery or rich and full.

## What to look for
- Often smells like fresh-cut or dried flowers
- Can feel romantic, clean or elegant
- Frequently blended with fruit, musk or woods

## Good to know
Families overlap. A fragrance can sit in more than one, so use the family as a starting point rather than a rule.', 'perfume-guide/families/floral.webp', 0),
  ('perfume-guide', 'families', 'woody', 'Woody', 'Wood-like accords, often dry, creamy or earthy.', '## What it is
Scents that draw on woods, roots and dry earth. They tend to feel warm, smooth and grounded.

## What to look for
- Notes like sandalwood, cedar or vetiver
- Often dry and smooth, sometimes smoky
- Can suit evenings and cooler weather

## Good to know
How a woody scent comes across depends on the rest of the blend, so test on skin when you can.', 'perfume-guide/families/woody.webp', 1),
  ('perfume-guide', 'families', 'fresh', 'Fresh', 'Citrus, green and aquatic impressions, often bright and airy.', '## What it is
Bright, clean scents with citrus, herbs, water or crisp greens. They tend to feel light and airy.

## What to look for
- Lemon, bergamot, mint or marine impressions
- Clean and lively
- Often a good match for warm days

## Good to know
Lighter scents can fade sooner on some people. How long one lasts varies with the person and the weather.', 'perfume-guide/families/fresh.webp', 2),
  ('perfume-guide', 'families', 'amber', 'Amber', 'Warm accord often built around vanilla, resins and spices. Amber is an accord, not necessarily fossil amber.', '## What it is
Warm, rich scents often described as sweet and resinous. “Amber” here means a style of scent, not necessarily the fossil resin.

## What to look for
- Warm, soft and slightly sweet
- Often includes vanilla, resins or spices
- Tends to feel cosy and long-lasting

## Good to know
Amber in perfumery is an accord, meaning a blend that gives that impression, so don’t expect it to mean an actual ingredient.', 'perfume-guide/families/amber.webp', 3),
  ('perfume-guide', 'families', 'gourmand', 'Gourmand', 'Food-inspired accords, such as chocolate, caramel or coffee.', '## What it is
Scents that remind you of sweet, edible things such as vanilla, caramel, coffee or chocolate.

## What to look for
- Dessert-like or café-like impressions
- Warm and comforting
- Sweet notes can come across strongly

## Good to know
Try a small amount first. Sweet scents can feel heavy in hot weather.', 'perfume-guide/families/gourmand.webp', 4),
  ('perfume-guide', 'families', 'aromatic', 'Aromatic', 'Herbal accords such as lavender, sage or rosemary.', '## What it is
Scents built on herbs and spices, such as lavender, sage or rosemary. They feel crisp, green and clean.

## What to look for
- Herbal and slightly spicy
- A “barbershop” feel for some blends
- Often fresh with a warm base

## Good to know
Aromatic scents often sit beside fresh and woody ones, which is why families overlap.', 'perfume-guide/families/aromatic.webp', 5),
  ('perfume-guide', 'notes', 'rose', 'Rose', 'Rose illustrative ingredient detail', '## What it is
One of the most common floral notes. It can smell soft and powdery, fresh and dewy, or deep and jammy.

## What to look for
- Can be romantic or elegant
- Often paired with musk, wood or spice
- Appears in many styles of fragrance

## Good to know
Notes describe an impression. They don’t always mean the real ingredient was used, and the picture on this page is conceptual.', 'perfume-guide/notes/rose.webp', 0),
  ('perfume-guide', 'notes', 'jasmine', 'Jasmine', 'Jasmine illustrative ingredient detail', '## What it is
A creamy, sweet white-flower note, often rich and a little heady.

## What to look for
- Soft and slightly sweet
- Often a heart note
- Can read as warm and sensual

## Good to know
The same note can smell different in different blends, so test on skin when you can.', 'perfume-guide/notes/jasmine.webp', 1),
  ('perfume-guide', 'notes', 'sandalwood', 'Sandalwood-style wood', 'Sandalwood-style wood illustrative ingredient detail', '## What it is
A smooth, creamy, soft wood note. “Sandalwood-style” means the impression, which is often built from several materials.

## What to look for
- Soft, milky and warm
- Often a base note that lingers
- A calm, comforting feel

## Good to know
Many woody notes are recreated from different materials, so don’t treat the name as a precise ingredient.', 'perfume-guide/notes/sandalwood.webp', 2),
  ('perfume-guide', 'notes', 'vetiver', 'Vetiver-style roots', 'Vetiver-style roots illustrative ingredient detail', '## What it is
A dry, earthy, slightly grassy note taken from the roots of a plant. “Vetiver-style” describes the impression.

## What to look for
- Earthy, smoky and fresh at once
- Often a base note
- A clean, grounded character

## Good to know
It tends to feel dry and refined, which makes it a popular choice for everyday wear.', 'perfume-guide/notes/vetiver.webp', 3),
  ('perfume-guide', 'notes', 'bergamot', 'Bergamot-style citrus', 'Bergamot-style citrus illustrative ingredient detail', '## What it is
A bright citrus note with a slightly floral edge. “Bergamot-style” refers to the impression.

## What to look for
- Fresh, sparkling and slightly bitter
- Usually a top note that opens the scent
- Often found in fresh and aromatic blends

## Good to know
Citrus notes are quick to fade, which is normal. They are there to open the fragrance.', 'perfume-guide/notes/bergamot.webp', 4),
  ('perfume-guide', 'notes', 'lemon', 'Lemon', 'Lemon illustrative ingredient detail', '## What it is
A sharp, clean citrus note that feels bright and uplifting.

## What to look for
- Zesty and sparkling
- Usually a top note
- Pairs well with herbs and woods

## Good to know
It gives a fresh first impression and usually fades first.', 'perfume-guide/notes/lemon.webp', 5),
  ('perfume-guide', 'notes', 'mint', 'Mint', 'Mint illustrative ingredient detail', '## What it is
A cool, crisp note that feels clean and refreshing.

## What to look for
- Cool, green and lively
- Often a top note
- Common in fresh and aromatic scents

## Good to know
Used lightly, it adds lift. Used heavily, it can feel sharp.', 'perfume-guide/notes/mint.webp', 6),
  ('perfume-guide', 'notes', 'vanilla', 'Vanilla', 'Vanilla illustrative ingredient detail', '## What it is
A warm, sweet, creamy note. It is comforting and is used across many fragrance styles.

## What to look for
- Sweet, soft and smooth
- Usually a base note
- Found in amber and gourmand scents

## Good to know
Vanilla can read as sweet or as subtle and woody, depending on the blend.', 'perfume-guide/notes/vanilla.webp', 7),
  ('perfume-guide', 'notes', 'cinnamon', 'Cinnamon', 'Cinnamon illustrative ingredient detail', '## What it is
A warm spice note that smells sweet, slightly sharp and cosy.

## What to look for
- Spicy and warm
- Often adds energy to a blend
- Can feel festive when mixed with vanilla or amber

## Good to know
A little goes a long way in fragrance.', 'perfume-guide/notes/cinnamon.webp', 8),
  ('perfume-guide', 'notes', 'coffee', 'Coffee', 'Coffee illustrative ingredient detail', '## What it is
A roasted, slightly bitter note that adds depth and warmth. It often turns up in gourmand scents.

## What to look for
- Roasted and dark
- Rich and cosy
- Often paired with vanilla or caramel

## Good to know
It is an impression of coffee, and rarely just that one ingredient.', 'perfume-guide/notes/coffee.webp', 9),
  ('perfume-guide', 'notes', 'chocolate', 'Chocolate', 'Chocolate illustrative ingredient detail', '## What it is
A warm, sweet cocoa note that feels rich and comforting.

## What to look for
- Sweet and slightly bitter
- Soft and warm
- Often paired with vanilla, coffee or woods

## Good to know
It works best in cooler settings, since heavy sweet notes can feel strong in heat.', 'perfume-guide/notes/chocolate.webp', 10),
  ('perfume-guide', 'notes', 'lavender', 'Lavender', 'Lavender illustrative ingredient detail', '## What it is
A herbal floral note that smells clean, soft and slightly sweet.

## What to look for
- Calm, clean and fresh
- A classic in aromatic fragrances
- Often paired with woods and spice

## Good to know
A well-known comfort scent, but personal taste varies a lot.', 'perfume-guide/notes/lavender.webp', 11),
  ('perfume-guide', 'concentrations', 'edc', 'Eau de Cologne', 'Eau de Cologne — typical concentration 2–5%', '## What it is
Eau de Cologne is usually the lightest strength, with a small amount of fragrance oil. It feels fresh and fades quickly.

## What to look for
- Roughly 2–5% aromatic material (approximate)
- Light, bright and short-lived on most people
- Often reapplied through the day

## Good to know
These percentages are approximate conventions and not universal. Some products sit outside them, and strength alone doesn’t decide how long a scent lasts.', 'perfume-guide/concentrations/edc.svg', 0),
  ('perfume-guide', 'concentrations', 'edt', 'Eau de Toilette', 'Eau de Toilette — typical concentration 5–15%', '## What it is
Eau de Toilette is lighter than an Eau de Parfum and is popular for everyday wear.

## What to look for
- Roughly 5–15% aromatic material (approximate)
- Fresh, easy to wear
- Often a good pick for warm weather

## Good to know
Concentration is only a guide. How long a fragrance lasts depends on the formula, your skin and the weather.', 'perfume-guide/concentrations/edt.svg', 1),
  ('perfume-guide', 'concentrations', 'edp', 'Eau de Parfum', 'Eau de Parfum — typical concentration 15–20%', '## What it is
Eau de Parfum has a higher share of fragrance oil than an EDT, so it often feels richer and lasts longer.

## What to look for
- Roughly 15–20% aromatic material (approximate)
- Richer and usually longer-lasting
- Works for both day and evening

## Good to know
A higher concentration doesn’t guarantee a longer-lasting scent, because formulas differ.', 'perfume-guide/concentrations/edp.svg', 2),
  ('perfume-guide', 'concentrations', 'parfum', 'Parfum / Extrait', 'Parfum / Extrait — typical concentration 20–40%', '## What it is
Parfum, also called Extrait, is usually the highest strength. It tends to sit close to the skin and feel deep.

## What to look for
- Roughly 20–40% aromatic material (approximate)
- Rich and concentrated
- A little goes a long way

## Good to know
Use a small amount. Strength is not always the same as projection, so try it on skin first.', 'perfume-guide/concentrations/parfum.svg', 3),
  ('perfume-guide', 'diagrams', 'fragrance-pyramid', 'Fragrance pyramid', 'Three levels: top notes, heart notes and base notes', '## What it is
The pyramid is a simple way to explain how a fragrance changes over time: top notes first, then the heart, then the base.

## What to look for
- Top notes: the first impression, usually light and quick to fade
- Heart notes: the main character that appears as the top settles
- Base notes: the deepest, longest-lasting part

## Good to know
This is a simplified model. Not every fragrance develops in clear stages, so allow the scent to settle on your skin before judging it.', 'perfume-guide/diagrams/fragrance-pyramid.svg', 0),
  ('perfume-guide', 'care', 'application', 'Apply lightly', 'Apply lightly. Start with a small number of sprays.', '## What it is
A light hand is usually enough. Apply to clean, dry skin and let the scent settle.

## What to look for
- Pulse points such as the wrists and neck are common spots
- One to three sprays is usually plenty
- Don’t rub wrists together, which can dull the top notes

## Good to know
Go gentle in shared spaces such as offices and elevators. You can always add more, but you can’t take it back.', 'perfume-guide/care/application.svg', 0),
  ('perfume-guide', 'care', 'storage', 'Store in a cool, dark place', 'Store in a cool, dark place. Avoid direct light and temperature swings.', '## What it is
Heat, light and moisture can change a fragrance over time. A cool, dark place helps it keep its character.

## What to look for
- A drawer or cabinet works well
- Keep the box if you have it
- Avoid steamy bathrooms

## Good to know
A steady, cool spot keeps the scent closest to how it was when you bought it.', 'perfume-guide/care/storage.svg', 1),
  ('perfume-guide', 'care', 'avoid-heat', 'Avoid heat and sunlight', 'Avoid heat and sunlight. Keep bottles away from hot cars and windows.', '## What it is
Direct sunlight and heat can change the colour and smell of a fragrance.

## What to look for
- Don’t leave bottles on a sunny window or in a hot car
- Keep away from heaters and bright lights
- Heat can dull the top notes first

## Good to know
If you travel, keep the bottle out of the sun and away from hot spots.', 'perfume-guide/care/avoid-heat.svg', 2),
  ('perfume-guide', 'care', 'cap-and-care', 'Keep the bottle closed', 'Keep the bottle closed. Protect the atomizer and store upright.', '## What it is
Keeping the cap on stops evaporation and keeps dust out, so the scent stays fresher.

## What to look for
- Close the cap after every use
- Wipe the nozzle if it gets sticky
- Keep the bottle upright

## Good to know
A closed bottle in a cool place is the simplest care routine there is.', 'perfume-guide/care/cap-and-care.svg', 3),
  ('perfume-guide', 'occasions', 'office', 'Office', 'Office. Choose a restrained scent.', '## What it is
For work, many people prefer something light and clean that doesn’t fill the room.

## What to look for
- Fresh, citrus or soft woody styles are common choices
- Moderate application
- Lighter concentrations like EDT are popular

## Good to know
These are suggestions, not rules. Wear what you enjoy, and go gently in shared spaces.', 'perfume-guide/occasions/office.svg', 0),
  ('perfume-guide', 'occasions', 'date-night', 'Date night', 'Date night. Explore warm or soft floral accords.', '## What it is
Evenings often suit something warmer and a bit more personal.

## What to look for
- Amber, vanilla, woody or floral styles are common choices
- A scent that sits closer to the skin
- EDP is a popular strength

## Good to know
Personal taste matters most, so choose something you like on your own skin.', 'perfume-guide/occasions/date-night.svg', 1),
  ('perfume-guide', 'occasions', 'formal', 'Formal occasion', 'Formal occasion. Choose a balanced, refined fragrance.', '## What it is
For formal events, many people choose something refined and balanced.

## What to look for
- Smooth woods, florals and classic styles
- A moderate, polished feel
- Applied lightly so it stays elegant

## Good to know
These are only suggestions. A fragrance you feel good in is the right one.', 'perfume-guide/occasions/formal.svg', 2),
  ('perfume-guide', 'occasions', 'hot-weather', 'Warm weather', 'Warm weather. Fresh scents and light application.', '## What it is
In warm, humid weather, lighter, fresher scents often feel more comfortable.

## What to look for
- Citrus, mint, aromatic and watery styles
- Lighter strengths like EDC or EDT
- Heavy sweet notes can feel strong in heat

## Good to know
In Philippine weather, you may want to apply a little lighter and reapply as needed.', 'perfume-guide/occasions/hot-weather.svg', 3)
) AS v(module, category, slug, title, summary, body, asset, ord)
JOIN guide_categories c ON c.module = v.module AND c.slug = v.category
ON CONFLICT (category_id, slug) DO NOTHING;
