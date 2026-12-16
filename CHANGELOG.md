# Changelog

Every push to `main` gets a version (`vMAJOR.MINOR.PATCH`), kept as a `release/vX.Y.Z` branch pointing at that version's commit.

## v1.44.1 — Phone currency matches desktop

- The currency next to EN in the phone header now shows the same currency as the desktop header (it was fixed to AED).

## v1.44.0 — Phone layout per Figma "For Review – Mobile" (1127:20844)

Add-on (`mobile2.css` + `mobile2.js`, phones only); desktop text kept, desktop unchanged.
- Header: menu + search left, logo centre, EN + AED right. New bottom bar (Home · Wishlist · Call us · WhatsApp) on home and listing.
- Footer: logo, Get in touch / Ask AI, fold-open Explore / Services / Company, newsletter, social, centred legal links.
- Home: centred sections with the phone type sizes; hero search box (question on top, mode switch and arrow under it); stat photo then About; Possibilities, Categories and Journal as swipe rows with a progress line; Burj wordmark over the photo; Communities with a boxed button and the photo under; Invest copy at the foot of the globe; gallery as a centred swipe row with its caption; Recognition with the award under the photo; Book a visit form full width with the contact strip under it.
- Listing: title with the grid / map switch beside it, tabs row with Filters at the end, larger cards per the design.
- Project page: section tabs held under the header (Overview · Gallery · Amenities · Units · Payment · Progress · Location); full-width hero, units-left pill, stacked buttons; key facts as a list; gallery counter; two-column amenities; unit cards; location and similar homes as swipe rows; enquiry bar with visit, video and Register.

## v1.43.3 — Azizi Venice slide image

- The Azizi Venice slide (home project slider, and the "Crystal lagoon" gallery tile) uses the supplied 3840 × 2160 render, unchanged and lossless.

## v1.43.2 — Lossless images

- No lossy compression on any photo: every image is now lossless webp, pixel-identical to its source.
- Each image is sized to 2x its widest on-screen width at 1920 (max 3840px, never upscaled), from the full-size Figma original where Figma has one.
- Images are heavier: about 142 MB in all (was about 16 MB); the home page loads about 47 MB of images on first view.

## v1.43.1 — Sharper images

- Every photo is re-encoded at webp quality 90 (was 82), up to 3840px wide (was 2560), so full-width images hold 2x detail on a 1920 screen.
- Ten photos rebuilt from their full-size Figma originals, aligned and colour-matched to the design: Burj Azizi (misty), Invest background, Journal feature, Azizi Vista / Rose / Leily, the fourth project slide, the golf location card, the recognition photo and the first project gallery photo.

## v1.43.0 — Real project data (Figma 634:9021)

- The four projects from the review frames replace all sample data: Azizi Venice (Dubai South), Azizi Vista (Studio City), Azizi Rose (Jebel Ali), Azizi Leily (Al Jaddaf & DHCC), all from AED 1.96M, with Figma photos.
- Azizi Venice uses its detail-page facts: Studio – 3 BR apartments, 420 – 1,640 sq ft, 60/40, Q4 2027, 46 units left, unit prices and units left per type, 12 min to the metro.
- Anything the design doesn't give reads "On request"; AI answers, filters, compare and the wishlist only use known facts. Vista, Rose and Leily project pages show the photo, title and facts, then an on-request block.
- Search list: "Latest Azizi projects" heading and subtitle, "All" tab, property type beside the price on each card.
- Home: slider shows the four projects; community filter lists only their communities; booking form lists the four projects.
- Removed every "sample data / prototype" note.

## v1.42.1 — 2026-12-11 (Hero search bar: no rise-in)
- The hero search bar no longer fades and rises in after the logo intro; it sits in its final place from the
  first frame. The logo, menu and title intro are unchanged.

## v1.42.0 — 2026-12-11 (One popup style, from the More filters drawer)
- The home details drawer, Wishlist, Ask Azizi and Register interest now share the More filters look
  (Figma 1197:13861): frosted white glass over a dark blurred backdrop, capitals headings, a plain close
  cross, a white footer bar, square black buttons, square white fields, round white chips, small-caps links.
- New popups.css, loaded on every page after the page styles; remove its <link> to go back.
- Content, behaviour and the dark search popups (home search, AI page Refine bar) are unchanged.

## v1.41.0 — 2026-12-11 (Search page: More filters per Figma 1197:13861)
- Title in capitals ("MORE FILTERS"), Medium weight.
- Square corners on property type tiles, bedrooms, the Status switch, the Handover / Payment plan dropdowns
  and Emirate; community and the "Views and nearby" / "Buying options" chips stay round, as in Figma.
- Price: Minimum / Maximum labels right under the heading, spacing to the next group as in Figma.
- Footer: "CLEAR ALL" in small capitals with a line under it, "SHOW N PROJECTS" in small capitals.
- Same drawer on phones (opened from Filters › More filters). Filtering, counts and Clear all unchanged.

## v1.40.4 — 2026-12-11 (One darker glass for every search popup)
- AI suggestions, the filter dropdowns and Advanced filters now share one look: the search bar's frosted glass
  with a deeper dark wash so the text reads over the video, a thin #5f5f5f border and square corners
  (options, chips and buttons too).
- AI results page: the bottom "Refine" bar and its suggestions use the same dark glass, square, with a deeper
  wash because that page is light.
- Switching the hero search to manual search no longer shows a dark box around the AI / search switch.

## v1.40.3 — 2026-12-11 (Filter popups match the search bar)
- The filter dropdowns and Advanced filters are now see-through frosted glass like the search bar, with the
  same thin border and square corners (popup, options, chips, close and Show homes buttons), on desktop and
  phone. A light dark wash under the glass and brighter group labels keep the text readable over the sky.
- The bar's own glass moved to a layer behind its content so the popups can frost the page as well; the bar
  looks the same.

## v1.40.2 — 2026-12-11 (Hero title fully opaque)
- The hero title is now solid white, with no fade to 57% in the middle. Size, lines and position unchanged.

## v1.40.1 — 2026-12-11 (Invest: globe ends as the section fills the window, then rolls up)
- The globe now runs while Invest comes up the screen and reaches its last frame (the Dubai close-up) the
  moment the section fills the window.
- Invest is no longer held for the gallery to slide over it: from that point the section, globe and text
  roll up together and the gallery follows as a normal section.

## v1.40.0 — 2026-12-11 (Invest: the globe follows the scroll)
- The globe no longer plays on its own. Its last six seconds (Africa through the Gulf to the lit-up Dubai
  close-up) now move with the scroll: they start as Invest comes up from the bottom of the screen and reach
  the Dubai frame just as the gallery finishes covering the section. Scrolling up runs it backwards; stopping
  holds the frame.
- Built as 145 still frames drawn on a canvas (assets/globe/, 1920 wide for desktop, 960 for phones,
  about 8.6 MB / 3.5 MB), loaded only when the section is near; the still photo shows until they arrive.
  The 29 MB globe film is removed.
- Reduced motion: the Dubai close-up as a still. Add-on: remove the globe-seq.js line to take it out.

## v1.39.2 — 2026-12-11 (Hero title: no shadow)
- Removed the drop shadow added in v1.38.2 from the hero title; the Figma gradient and the room for the
  "g" in "Living." stay.

## v1.39.1 — 2026-12-11 (Hero search bar per Figma 1127:20473)
- AI mode toggle as in Figma: a flat #d0cdca knob (38×40) in place of the shimmering gradient, no ring
  border, a soft 30px divider 11px after the knob and the search icon 6px after it. The toggle is 101px
  wide, so the typing text starts at 142px as in Figma.
- Search mode, the filters, the typing questions and the Search button are unchanged.

## v1.39.0 — 2026-12-11 (Communities section per Figma 1345:5343)
- The right half is now one full-height photo (the sunlit living room), cropped as in Figma.
- The list of 12 communities and the small photo card that changed with it are removed.
- Left side unchanged: blurred background, "Life finds its rhythm in the right places.", Azizi text,
  Explore Community. The photo drifts gently on scroll like the other background photos.
- Phones: the photo sits under the text, full width.

## v1.38.4 — 2026-12-11 (360 buttons: micro animation)
- Home, Burj "Rotate 360°": the ring draws itself round every 3.2s and the arrowhead nudges into place
  as it lands; hover still spins the icon.
- Project page 360 view, "Drag to look around": a small dot circles the ring under "360°", faint on the
  back pass and solid on the front.
- Both stop for people who ask for reduced motion.

## v1.38.3 — 2026-12-11 (Project page lands with the name, price and buttons on screen)
- The project hero now takes the height the window has left, so every project page opens with the
  breadcrumb, name, location, price, units left and both buttons in view. On a 1080-tall window it stays at
  the Figma 750; shorter windows get a shorter hero (never below 420). Phones unchanged.

## v1.38.2 — 2026-12-11 (Hero title readable over the video)
- A soft dark shadow around the hero title keeps it readable over the bright sunset frames of the video;
  the Figma gradient, size and position are unchanged.
- More room below the title so the "g" in "Living." is never cut off, whatever font the browser uses.

## v1.38.1 — 2026-12-11 (Hero title per Figma 1127:20472)
- Hero title gradient now matches Figma: white, fading to 57% white in the middle, back to white (132.29deg),
  instead of the warm cream tint. Size, lines and position unchanged (76/74 Light, 649 wide, top 575).
- The "g" in "Living." is no longer clipped at the bottom.

## v1.38.0 — 2026-12-11 (Home: background videos)
- Hero: the skyline photo is replaced by the hero banner video (sunset to night).
- Invest: the globe photo is replaced by the rotating night globe video.
- Closing "Make your home among Dubai's highest views.": the clouds photo is replaced by the footage
  transition video (clouds, Burj Azizi entrance, pool, skyline).
- All three play muted and loop, at the original upload quality; the former photo shows until each loads.
  Each video pauses while off screen. With reduced motion turned on, the still shows instead.
- The hero intro now waits for the video's first frame (at most 1.6s), as it did for the photo.

## v1.37.1 — 2026-12-11 (Gallery: text leaves when the photo shows)
- In "Moments from azizi communities", hovering a text tile fades its photo in; the caption now fades out
  at the same time instead of turning white over the photo. Phone layout unchanged.

## v1.37.0 — 2026-12-11 (Home page design per Figma 1127:19872)
- Design-only update of the home page; scroll animations, held sections, sliders and forms work as before.
- Headings change from gradient to solid brown; hero reads "Shaping the Future of Extraordinary Living."
- Burj: "Future Project" label removed, heading "The World's Second Tallest Tower."
- Communities: new heading, Figma's 12-community list and order (landmark row removed), "Explore Community".
- Categories, Invest ("Confident growth starts with Azizi", from AED 570K, list removed) and Gallery copy and
  spacing follow Figma.
- New Recognition section: six awards with up/down arrows, ticks and keyboard arrows.
- New Testimonials section over the terrace photo, with arrows and a progress bar.
- Booking: light silk background, "Here when you need us.", new card, tab order Site visit / Phone call /
  Video call, chevron on the date field. Closing clouds title, buttons and footer buttons restyled.
- Phone layouts for the new sections.

## v1.36.0 — 2026-12-11 (Venice slider: no pull when arriving)
- Scrolling into the slider (from above onto the first project, or back up from below onto the last) used
  the slow 1.2s ease-in-out meant for changing projects, so the page felt pulled into place, and the wheel
  then waited 1.4s. The landing is now a short ease-out matched to the distance left (0.22–0.42s), so it
  arrives at normal scrolling pace, and the next scroll changes the project straight away. The rest of the
  same flick is still held, so it never skips the first project.

## v1.35.0 — 2026-12-11 (Venice slider: smoother change)
- The wipe from one project to the next no longer jumps on its first frame. Its curve was an expo ease-out
  (fastest at the start, about 8% of the screen in the first frame); it now gathers pace gently and settles
  long (`cubic-bezier(.45, 0, .15, 1)`, 1.4s, at most about 4% of the screen per frame).
- The photo settles from 118% (was 125%) over 1.9s, a little behind the wipe, so the two read as one motion.
- The page glides to each project's place with a cubic ease in and out over 1.2s (was expo out, 0.9s), for the
  wheel, the arrows and the landing. The details rise in a moment later (from 380ms), once the wipe is under way.
- A new scroll counts after 1.35s (was 1.1s), so the next wipe never cuts in before this one has settled.

## v1.34.0 — 2026-12-11 (Home: one connected scroll language)
- Desktop: where a section holds while the next slides over it (hero → about, Burj → location,
  invest → gallery), the held one now dims gently (up to 45% shade) as it is covered, and comes back
  as you scroll up. Tied to the scroll, not a timer. Pure CSS (a named view timeline shared through
  `timeline-scope`), no JavaScript.
- The photos in the possibilities cards, the category tiles and the journal posts now drift slowly in their
  frames as their section passes (±3.5%), like the gallery and the lead article. They follow their section's
  timeline because their sideways scrollers would freeze a per-picture one. They rest at 108% (`--rs`,
  shared with the picture reveal) so no edge shows, and keep their reveal and hover zoom.
- Off for reduced motion, in scaled-down windows (tmode) and in browsers without scroll-driven animations.
  The covering shade is desktop only, like the hold itself; phones keep the drift.

## v1.33.0 — 2026-12-11 (Venice slider: vertical storytelling transition)
- Desktop: each scroll still moves exactly one project, but the change is now vertical, after the
  quality-standards section on joyalukkasdevelopers.com: the next project wipes up from the bottom edge
  over the last one (clip-path, 1.2s) while its photo settles from 125% towards the bottom edge (1.4s),
  and its location, name, price and Explore rise in one after another out of a soft blur. Back: the
  current project wipes down off the one before. Changing direction half-way runs the wipe back.
- The page glides to each project's place in 0.9s with an expo ease-out (was 1.5s ease in and out), and a
  new scroll counts after 1.1s, so a flick never skips a project. Same timing for the arrows and the landing.
- Unchanged: Skip, the arrows, Explore and the wishlist heart per project, the ends of the slider letting
  the page carry on, and the sideways swipe on phones and narrow windows. Reduced motion: instant change.

## v1.32.0 — 2026-12-11 (scroll-linked motion, after the pyzhevsky.estate reference)
- The full-bleed pictures (Burj Azizi, Invest, the clouds) open out to the screen edges as you scroll
  them in, settling from a slight zoom. This is tied to the scroll position, not a timer, as on the reference.
- Pictures in frames drift against the page as they pass: the Life at Azizi gallery, the lead journal
  article and the project page's wide photo (scaled 12% so the edges never show).
- Big headings now blur a little as they fade out under the nav, mirroring how they sharpen coming in.
- Parallax: the lead journal article and the booking card float a little against the text (desktop).
- Built with CSS scroll-driven animations (no JavaScript, off the main thread). Browsers without them
  (Firefox for now) show the pictures still. Off for reduced motion and in the narrow-window scaled mode.

## v1.31.0 — 2026-12-11 (smoother scrolling and reveals, after the pyzhevsky.estate reference)
- One set of motion timings for the whole site (styles.css `:root`): a long, soft ease-out
  (`--ease-out`), an ease in and out (`--ease-io`), 0.9s for text, 1.3s for pictures, 80ms between items.
  Repeated curves in every stylesheet now use them; image hover zooms settle the same way (1.2s).
- Text now comes up out of a soft blur and settles sharp. Pictures open out from the centre while
  settling from a slight zoom. Staggers stop after 5 steps, so nothing waits more than 0.4s (was up to 1s+).
- Sections that hold while the next slides over them (desktop): the hero under About, Burj Azizi under
  Location, and Invest under Life at Azizi. Pure CSS (`position: sticky`); off on phones, in the
  narrow-window scaled mode and for reduced motion. The nav still turns light as soon as About arrives.
- About: the key figure rolls up to its value (0 → 45,000) when the section first appears and on every change.
- Heavier smooth scroll: the glide settles in about 0.8s (was about 0.5s), and it no longer re-reads the
  styles of every element under the pointer on each wheel event. Now also on the search, Ask Azizi and
  project pages (still off on phones, touch screens and for reduced motion).
- New `reveal.js`: the scroll-reveal watcher, shared by the home and project pages. The project page
  sections now reveal as you scroll too.

## v1.30.0 — 2026-12-11 (project detail page rebuilt to the Figma design)
- The project page now follows the Figma "PROJECT DETAIL" frame: a full-width hero photo with Share and
  Wishlist buttons, breadcrumb, title with "From" price, units left, Book a consultation and Register interest,
  a key-facts strip with icons, a wide photo, Lifestyle (Resort living, Family life, Wellness), a gallery you
  can drag sideways, a 360 view you can drag to look around, Amenities with icons, the unit table
  (with availability), a dark Payment & investment section, Completion progress ("Watch it rise"), the
  community with its master plan and layer menu, Location highlights, More in the community, and the site footer.
- Kept every function: Register interest, Book a consultation, wishlist heart, Ask Azizi about this home,
  unit rows open that unit's payment plan, Payment plan / Investment tabs, unit and plan choices, the summary
  bar (now: Book a visit, Video call, Register interest, plus Ask about this home), Explore the area, and the
  related homes. "Payment plan" in the facts strip jumps to the plan.
- The master plan and Location highlights are Dubai South content, so they show only for Dubai South projects.
- Phones: every section restacks for the screen (swipe rows for gallery, progress and related homes).

## v1.29.4 — 2026-12-10 (typo)
- Fixed a stray full stop in the sample question "Find me a 2 bedroom near the metro under AED 1.5M"
  (it read "under. AED 1.5M") in the hero's typing prompt and Ask Azizi's default question.

## v1.29.3 — 2026-12-10 (Venice slider: every scroll moves on; slower, softer ease)
- Fixed: with a mouse wheel, scrolling steadily on the slider counted as one long scroll, so the slide moved
  once and then stayed put until you paused. Each wheel notch now counts as a new scroll once the current
  slide has finished; the fading tail of a trackpad flick still doesn't count, so nothing is skipped.
- Slower: each picture now takes 1.5s (was 1.1s); landing on Azizi Venice takes 0.8s.
- Softer: the picture and the page both use a stronger ease in and out (quint, cubic-bezier(.83, 0, .17, 1)).

## v1.29.2 — 2026-12-10 (Venice slider: lands, then one picture per scroll, slower, eased)
- Arriving on the slider, the page lands softly on Azizi Venice (0.65s, easing out) and stays there; the
  rest of that scroll can no longer restart the landing (that caused a 1px jitter). The next scroll moves
  to the next picture.
- Each picture now slides a little slower (1.1s instead of 0.8s), easing in and out, and the page moves
  to the slide's place with the same ease-in-out, in step with the picture.
- Scrolling while a landing or a slide is still running waits for it to finish, so a flick never skips
  a picture.

## v1.29.1 — 2026-12-10 (Venice slider: no wiggle, next scroll moves on)
- Fixed the wiggle on Azizi Venice and the next scroll seeming blocked. The page glides that move the slider
  one step (and land the page on the slider) took their timing from the browser's frame clock, and the first
  frame can be stamped just before the glide started; that gave a small negative step, so the page jumped back
  a few pixels before moving forward each time. The glides now never step backwards.
- The same fix is applied to the categories Skip glide and the About photo change, which used the same timing.

## v1.29.0 — 2026-12-10 (Venice slider: plain slide)
- All the slider's effects are removed: no mask reveal, no photo zoom or drift, no dimming or edge shadow,
  and no text sliding through masks. Each scroll now simply slides the pictures sideways (the new one in, the
  old one out together, 0.8s); the details switch to the new project at once.
- Still one picture per scroll, both ways; changing direction half-way slides back from where it is.
  The wait between steps is shorter (0.8s instead of 1s), so moving through the slider is quicker.
- Removed the code for the old effects.

## v1.28.2 — 2026-12-10 (Possibilities cards: no tilt)
- Removed the tilt on the Possibilities card row: the pictures no longer lean (skew) with the row's speed
  while it is dragged or scrolled sideways. The lean code is removed from motion.js and motion.css;
  the photos' slow depth drift while the page scrolls is unchanged.

## v1.28.1 — 2026-12-10 (Venice slider: no flicker on arrival)
- Fixed: the first picture flickered while the page settled onto the slider. Every slide photo was kept on its
  own graphics layer all the time, and while the page scrolled that layer could lag behind its frame for a
  moment (and dropped frames). Photos are now layered only while a change is running; scrolling is back to a
  steady 60 frames a second.
- Fixed: the first arrival of the slider now slides the project details in from the right as intended
  (the first slide set-up was cancelling it).

## v1.28.0 — 2026-12-10 (Venice slider: new right-to-left reveal)
- The old slide change is removed: the whole slide no longer pushes in from the right, and the project
  details no longer rise from below.
- New picture change: the next picture is uncovered through a mask running right to left, while its photo
  settles inside (from a little zoomed and to the right); the picture underneath drifts the other way and
  dims, with a soft shadow on the moving edge. 1 second, ease cubic-bezier(.65, 0, .35, 1).
- New details change: location, name, price and Explore each leave through their own mask toward the left,
  then the new ones slide in from the right through the same masks, one line after another.
- Going back up mirrors it (left to right), and changing direction half-way plays the movement backwards
  from where it is, so going back and forth stays smooth. When the slider first comes into view its details
  slide in from the right.
- Phones: the photos still swipe sideways; the details follow with the same masked slide in the swipe's
  direction. Reduced motion: the slide just changes.
- Removed unused code: the old wipe and its edge class, the rise-in keyframes and their swap classes, and
  the switched-off slow-zoom on the active slide.

## v1.27.0 — 2026-12-10 (phone Filters sheet, from Figma 964:6071)
- On phones, the listing page's Filters button opens the design's bottom sheet: Filters title with a close
  button, Project category (All, Communities, Best Sellers, New Launches, Ready to Move In, Investor
  Opportunities, and More, which opens Limited-time offers inline), Sort by, and View (Grid or Map).
- Choices apply together with Show projects; Reset sets them back to All, Recommended and Grid. Close, a tap
  outside, Esc or a swipe down cancels without changing the list.
- A "More filters" row in the sheet opens the full filters panel (community, type, price, bedrooms, status,
  views and nearby), as before.
- "Communities" in the sheet means every community, the same as All (there is no separate collection for it).
- Desktop is unchanged: Filters still opens the More Filters panel there.

## v1.26.0 — 2026-12-10 (phone listing, header, cards and footer, from Figma 961:6003)
- Phone header on every page: menu and EN on the left, the Azizi logo in the middle, search and wishlist on the
  right, on the design's light frosted bar. The menu, search (goes to the home search) and wishlist still do
  what they did; over the home photo the header stays white as before.
- Phone listing page: smaller title and line under it, a rounded Filters box with the design's icon and the
  grid / map switch beside it. The tabs and the Recommended sort are left out on phones (their choices are in
  Filters). Cards run full width with 32px between them; Load more has the short beige rule under it.
  Large phones and tablets (600px and wider) show two cards a row.
- Property card on phones, everywhere it is used (listing, Ask Azizi results, project page Similar homes):
  270px photo, Compare as a dark pill and the heart in a dark square, both always shown; tighter type and
  spacing; two equal buttons. The project page's Similar homes row now lines up with the page edge.
- Phone footer on every page: logo and buttons, then the newsletter with the social links centred under it,
  then Explore / Services / Company with their links running on together, then the small print, on the
  light footer background with a hairline above.
- Desktop is unchanged.

## v1.25.1 — 2026-12-10 (undo v1.25.0)
- The luxe motion layer from v1.25.0 is taken out: luxe.js, luxe.css and vendor/ (GSAP, SplitText, CustomEase,
  Lenis) are removed and the four pages no longer load them. The site is back to v1.24.0, including the
  earlier smooth scroll (smooth.js), depth motion (motion.js) and scroll reveals.

## v1.25.0 — 2026-12-10 (luxe motion layer: smooth scroll, text and picture reveals, page changes)
- A motion layer over the existing pages. No design, content, colour, type, spacing or behaviour changes:
  it animates only transform, opacity and clip-path, and every heading keeps its exact place.
- Smooth scroll (Lenis 1.3.30, lerp 0.1, driven by GSAP's frame ticker) on all four pages. The Venice slider
  still moves one slide per scroll, the categories row still holds and slides, and panels, menus, the
  wishlist and the assistant still scroll on their own.
- Home: section headings rise line by line inside masks (GSAP SplitText, 760ms, 55ms apart; gradients kept
  across lines, screen readers get the whole heading); the hero headline plays as the logo intro hands over,
  then the search bar and scroll cue; the hero photo settles from 1.1 to 1 over 2s.
- Home: paragraphs, labels, links, stats, list items and cards fade and rise 32px as they come into view
  (0.9s, staggered); large photos drift with depth (About, Possibilities cards, Communities, Investment,
  Clouds; spring-smoothed, whole pixels); the Burj Azizi photo widens from 90% to full width as it reaches
  the middle of the screen (wide screens only); gallery, category, journal and award pictures open with a
  curtain wipe (1.2s, staggered).
- Page changes: clicking a link to another page drops a dark panel with the Azizi logo (900ms); the next
  page waits for its pictures on screen, then the panel carries on down (700ms). Back/forward is never left covered.
- Replaces the older motion.js (depth, card lean), smooth.js and the main.js scroll reveals while it is loaded.
- Off for people who ask for reduced motion (everything shows at once), and with ?luxe=off.
  Removable: delete the luxe.css, luxe.js and vendor/ lines from the four pages; the older add-ons come back.
- New files: luxe.js, luxe.css, vendor/ (gsap 3.15.1 with SplitText and CustomEase, lenis 1.3.30).

## v1.24.0 — 2026-12-10 (More Filters panel on the listing page, from Figma 841:9879)
- The listing page's Filters button now opens the design's More Filters panel: it slides in from the right
  over a dark, blurred page. Sections: Community (six first, Show more), Property type (Apartments,
  Villas and townhouses, Mansions, Commercial), Price (minimum and maximum in AED; type 900K, 1.5M or a
  number), Bedrooms, Status (Any · Ready to move in · Off-plan), Handover and Payment plan, Emirate,
  and two folding groups: Views and nearby (Waterfront, Golf facing, Park facing, Metro nearby,
  Schools nearby) and Buying options (Limited units left, Freehold).
- Every choice applies at once; the black button shows the count ("Show 2 projects") and closes the
  panel; Clear all resets. Close with the cross, Esc or a click on the page behind.
- The chips under the bar, the page title line and the address all follow the new filters, so a filtered
  list can still be shared. Older addresses from the home search (?price=1.5M, ?handover=ready) still work.
- Sample data added for the new filters: every project is a Dubai freehold; golf and park views on a few
  sample projects; "Schools nearby" uses the existing family-friendly flag, "Limited units left" means
  fewer than 20 units. There are no Sharjah, mansion or commercial listings yet, so those show 0.
- The home page search bar and its own filter panel are unchanged.

## v1.23.0 — 2026-12-10 (map view from Figma 841:10025)
- One map view for the listing page and Ask Azizi results: the 3D render of the Dubai coast from the
  design, a glassy pin for each home (the chosen one in copper) and a card beside it with community,
  name, "Apartments from AED …", Register interest · Explore and the photo with its heart.
  On the listing page the map runs edge to edge, as in the design.
- Click a pin to show its home; the card flips to the other side near the edges, and on phones it sits
  under the map. Explore opens the project page; the name and photo open the project page on the listing
  and the home's detail panel in Ask Azizi, as before.
- Ask Azizi's map card had "See details" and "Show in list"; it now has the design's Register interest and
  Explore (the name and photo still open the details).
- Built once in shared.js (AZ.mapView), styled in card.css; the old drawn map and its CSS are removed.

## v1.22.0 — 2026-12-10 (property listing page and one property card, from Figma 841:9222)
- New Launches in the menu now opens the listing page (search.html?c=launch). It is a plain link on every
  page (home, listing, Ask Azizi, project) and in the phone menu.
- Listing page follows the Figma PROJECT LIST design: white page, "Latest Azizi projects" title and line,
  collection tabs (Communities, Best Sellers, New Launches, Ready to Move In, Investor Opportunities,
  More ▾ with Limited-time offers and All homes) with an underline on the open one, a Recommended ▾ sort
  menu, grid / map switch, three cards a row, Load more (nine at a time), and the home page footer.
  Filters, filter chips, sort, map, compare and the wishlist work as before; the filter button sits next
  to Recommended, and the chips show under the bar only while filters are on.
- One property card everywhere homes are listed: the listing page, Ask Azizi results and Similar homes on
  the project page. Photo with Compare (top left) and the heart (top right), shown on hover and kept once
  ticked or saved; a tag such as Just launched, Best seller or Best match (bottom right); community,
  name and "Apartments from AED …" (or the chosen bedroom price); Register interest and Explore.
  Explore opens the project page; the photo and the name do what they did before.
- The facts line and reason chips under each card are gone (not in the design).
- New card.css; the card is built once, in shared.js (AZ.homeCard).

## v1.21.0 — 2026-12-09 (latest Figma update of the home page)
- Square corners throughout, as in the updated Figma: the hero search bar and its AI / Search switch,
  Rotate 360°, View all properties, View full gallery, Chat on WhatsApp, Register interest, the booking
  card, its tabs and Request a call back, the footer buttons and the newsletter field. Round avatars,
  social icons and the newsletter arrow stay round.
- Hero search bar is wider (1242 px), as in Figma.
- Book a visit: the left column is re-spaced (heading lower, contact details closer under it).
- Footer: new columns — Explore (Communities, Properties, Retail, Best seller, New launches, Virtual tour),
  Services (Handover procedure, Online payment, Invest with Azizi, Book appointment, Broker academy,
  Partner registration) and Company (About, Delivered projects, Media, Careers, Leadership, Site map);
  newsletter text "Announce launches and release dates early."; shorter legal link names.
  Move Top is hidden, as it is in the design (its code is kept).
- Everything else on the page already matched the latest Figma.

## v1.20.0 — 2026-12-09 (home page updated to the latest Figma design)
Design only: links, search, filters, sliders, wishlist, Ask Azizi and the booking confirmation work as before.
- Hero: new photo and title "Where Dubai's Future Meets the Sky"; New Launches added to the menu.
- About: new copy (since 2007, Al Furjan, family values); heading set on three lines.
- Possibilities: new copy, "Explore Communities" link, four cards with new photos, the line icon now
  sits on the photo and the label under it.
- Venice slider: centred panel (community, name, "Starting from" price, Explore) with left / right
  arrows, new photos, a shade per photo. Logo, Register and the heart are gone from the panel. The wipe,
  one slide per scroll and the panel swap are unchanged; the arrows move one slide (and wrap round).
- Burj Azizi: full-width misty photo, Burj Azizi wordmark, "The World's Second Tallest Tower",
  new copy, "Discover Burj Azizi" and a "Rotate 360°" pill.
- Communities (was Location): eyebrow and three-line heading; the default photo is the new interior.
  The community list and the hover photos are unchanged.
- Categories: eyebrow "Discover", "View all properties" link, six new photos.
- Investment: eyebrow "Investment Opportunities".
- Gallery is now "Life at Azizi": 3 × 2 tiles; caption tiles show their photo on hover.
- "In their words" and the awards are now "Trust and Recognition / Proof in every handover":
  dark resident testimonial cards and Industry Recognition cards, each row with arrows and a progress line.
- Journal ("Insights"): one large article and a row of smaller ones with arrows and a progress line.
- Book a visit: Figma fields (project of interest, full name, country code and phone, optional email,
  date, time, consent), "Request a call back", "Chat on WhatsApp", the advisor photos. The confirmation
  message is the same, now naming the project when one is chosen. The Dubai clock is gone (not in the design).
- The dark skyline is replaced by "Your Place Above the Clouds Awaits" with a Register Interest button
  (it takes you to the booking form, as Register interest did before).
- Footer: logo, rounded buttons, rounded newsletter field with an arrow button, Move Top, new legal labels.
- Phone layouts for all of the above.
- Removed 19 picture files nothing uses any more (old awards, old gallery, old card icons, skyline,
  Venice logo) and the CSS and JavaScript for the parts that were replaced.

## v1.19.0 — 2026-12-08
- About: the photo now changes with the key figure, one photo per figure (sample photos for now):
  45,000 homes handed over (the About tower), 150,000 units under construction (a sample building),
  34,000 homes in Azizi Venice (the Venice banner), 725 M Burj Azizi (the Burj Azizi photo).
- The change is a strip transition after the reference poster: the photo is cut into 24 horizontal strips;
  each strip grows the new photo in from the left at its own moment, its edge moving in steps and
  trailing 2 to 4 blocks of the new photo at fading strength, so the edge looks ragged and pixelated
  (about 1.1s, a new random pattern every time). The old figure fades out as the strips start; the new
  figure slides in as the photo lands. Reduced motion: a plain fade.
- The brighter photos get a little more shade under the figure so it stays readable; the original
  About photo keeps its look.

## v1.18.1 — 2026-12-08 (code clean-up, no visible change)
- Removed CSS that nothing on the site uses any more: 79 rules for elements that no longer exist
  (old project-page layout, old Venice dividers and marks, old filter menus, earlier Ask Azizi parts),
  19 rules that a later rule for the same element fully replaced, and the replaced lines inside 56 more.
- Removed JavaScript that nothing calls: the old Venice "settle" move and its timers, an unused filter
  sentence builder, an unused note panel, an unused calculation in the investment section.
- Removed 11 picture files nothing refers to (old card logos, old slide-1, Venice dividers and marks).
- Tidied code comments: version labels removed (the history lives here), outdated descriptions updated.
- Checked: every page on desktop and phone looks the same as before (screenshot comparison), and the
  Venice slider, categories, Skip links, community links, search filter, wishlist, Ask Azizi, project
  page and phone swipe all still work, with no errors.

## v1.18.0 — 2026-12-07 (smooth scroll add-on)
- New, self-contained add-on `smooth.js` (one line in index.html; delete it to remove, or add
  `?smooth=off` to compare). Every mouse-wheel and trackpad scroll on the home page now glides towards
  where you scrolled and eases into place, instead of jumping in steps.
- It hands over cleanly: the Venice slider still takes one slide per scroll and catches you at its first
  and last slide, the categories row still moves with the page, Skip links still glide, and panels,
  lists and dialogs that scroll on their own are left alone. Off on phones and touch screens (they
  already glide) and for anyone whose device asks for reduced motion.

## v1.17.8 — 2026-12-07
- Flicker fixes. Gradient text (the big headings and the 45,000+ number) can blink when the browser
  puts it on its own graphics layer, so nothing puts it there any more:
  - the heading fade under the navbar is plain opacity again (no filter, no layer), and it only takes
    over once the heading has finished rising in, so the two effects never fight;
  - the categories text block that slides out with the cards no longer has its own layer;
  - the 45,000+ number in About no longer has its own layer.
- Every picture on the home page now decodes off the main thread, which removes the two short hitches
  near the top of the page (About / Possibilities) while scrolling.

## v1.17.7 — 2026-12-07
- Smoothness fixes:
  - Venice wipe rebuilt to move on the graphics chip: the slide frame slides in from the right while its
    picture moves the other way by the same amount, so the picture stays still and only the edge
    travels. Same look as before, but no repainting of the full-screen picture on every frame, and no
    jump-to-the-end in browsers that could not animate the old cut (older Safari, Firefox).
  - Headings that fade under the navbar get their own layer and are only touched when their fade
    actually changes, and not at all when off screen.
  - Category pictures load with the page instead of popping in as they slide into view.

## v1.17.6 — 2026-12-07
- Venice slider: the whole panel now swaps with the picture, not just the text. Logo, divider line,
  community, name, Explore, price label, price, handover, Register and the wishlist heart all fade out
  at once when the slide changes, and after the picture has wiped in they come back in reading order
  (logo first, heart last, about 0.45s from first to last).

## v1.17.5 — 2026-12-07
- Venice slider: picture first, then text. On a slide change the old text fades out at once (0.25s),
  the new picture wipes across (0.9s), and only when it has landed do the new community, name, price
  and handover rise in, one after another.

## v1.17.4 — 2026-12-07
- Venice slider fix: a quick flick that carried the page into the slider rushed past the first slide
  (from above) or the last slide (from below). Now the slider catches that flick and stops on its
  first or last slide; the next scroll moves one slide on. Trackpads: a fresh push after a flick has
  died down counts as a new scroll, so the slider answers without waiting.

## v1.17.3 — 2026-12-07
- Categories: the lean (pictures tilting with scroll speed, from the motion add-on) is removed from the
  categories row. The pinned scroll, end card, progress and Skip stay. The Possibilities strip keeps the lean.

## v1.17.2 — 2026-12-07
- Venice slider: each slide is now its own project, from the sample listings: Azizi Venice, Harbour
  Residences (Meydan – Riviera), Marina Crest (Palm Jumeirah), Twin Peaks Residences (Dubai Islands).
  Name, community, price, handover, Explore, Register and the wishlist heart follow the slide in view.
  The Venice logo shows on the Venice slide; the others show the Azizi wordmark in its place.
- The text swaps with the picture: the lines fade out upward, then the new ones rise in one after
  another while the next picture wipes across.
- One slide per scroll: inside the held slider the wheel moves exactly one slide per gesture and glides
  the page to that slide's place while the wipe plays, so a fast flick never skips a slide. A new scroll
  at the first or last slide lets the page carry on. Phones: the text follows the swiped slide too.

## v1.17.1 — 2026-12-07
- Venice slider: slides 2, 3 and 4 now use sample photos (the site's slide-2, slide-3 and slide-4
  pictures) instead of repeating the Venice banner, so each wipe shows a new picture. Slide 1 is
  still the Venice banner. To be replaced with the real Venice photos.

## v1.17.0 — 2026-12-07
- Venice slider (desktop, while it holds on screen): the slides no longer slide across. They sit on top
  of each other and each new one wipes in from the right edge over the current one (0.9s, eased), with a
  soft shadow on its moving edge, the Joyalukkas card transition turned sideways. Scrolling back wipes
  it away to the right again. A third of a screen of scrolling changes the slide; no settling move.
  Skip works as before. Phones and the autoplaying (not held) slider are unchanged.
- The motion add-on from v1.16.0 is still in, loaded by its own two lines.

## v1.16.0 — 2026-12-07 (motion add-on)
- New, self-contained add-on: `motion.js` and `motion.css`, loaded by two lines in index.html.
  Delete those two lines to remove it completely; v1.15.7 is the same site without it.
  Add `?motion=off` to the address to compare. Off for anyone whose device asks for reduced motion.
- Depth (parallax): the hero photo, About picture, Venice text panel, community picture, Burj Azizi
  picture, Invest background and gallery pictures drift slightly against the page as they pass
  (30 to 40px; background photos sit 7% larger so their edges never show). Phones: only a light
  drift on the hero photo.
- Lean: in the categories row and the Possibilities strip, pictures tilt up to 3 degrees in the
  direction they move when scrolled fast, stretch a touch, and ease back to straight when the
  scroll stops. Text stays straight. Off on phones.

## v1.15.7 — 2026-12-07
- Categories: the heading and copy on the left ("About AZIZI / Every kind of home, in one place. /
  65 projects…") no longer stay fixed; they slide out to the left with the cards. The cards now run
  the full width of the screen so they slide past the left edge instead of being cut off at the
  text's column. Scrolling back brings everything back into place.

## v1.15.6 — 2026-12-07
- Categories: an end card after Shops and retail, built from Figma: "Every home, one list.", a line
  of copy and a View all properties button that opens the property search. Same size as a card picture.
- On desktop the categories section now holds on screen while scrolling moves the cards across,
  following the scroll smoothly and stopping on the end card; then the page carries on. The bar under
  the cards fills along. A Skip link (top right) appears once the cards start moving and jumps to the
  next section; it is gone on the end card. Phones keep the swipe row.

## v1.15.5 — 2026-12-07
- Categories section ("Every kind of home, in one place.") built from the Figma frame: six cards now,
  Apartments, Penthouses, Villas and townhouses, Mansions, Commercial, Shops and retail, each with its
  picture and line of copy from the design (three new pictures; new copy for Penthouses and Villas).
- The thin bar under the cards now follows the scroll (95px marker, as in the design); before it was a
  fixed drawing.

## v1.15.4 — 2026-12-07
- Communities updated to the final list and order: Al Furjan, Um Fanain, Jebel Ali, Palm Jumeirah,
  Meydan – Riviera, Jumeirah Village Circle, Azizi Milan, Studio City, Dubai South – Azizi Venice,
  Al Jaddaf & DHCC, Dubai Sports City, Dubai Islands. Each keeps its sample picture.
- Burj Azizi – Sheikh Zayed Road added as a separate "Landmark" row under the list, with the Burj
  Azizi picture on hover. "Sheikh Zayed Road" is also in the Community filters, both maps, Ask Azizi
  AI and the project page text (no sample home there yet, so its search shows the empty state).
- Ask Azizi AI understands the everyday names too: "Meydan", "Riviera", "Venice", "Milan",
  "Dubailand", "JVC", "DHCC", "Burj Azizi" and so on. Community names keep their capitals in its reply.
- Sample homes moved to the renamed communities.

## v1.15.3 — 2026-12-07
- The 12 communities in the home page's Location section are now the one reference list used
  everywhere communities appear: the home search's Community filter, the property search filter,
  Ask Azizi AI (it recognises each name in a question, e.g. "2 bed in Palm Jumeirah"), both maps
  (every community is labelled) and the project page's community text.
- Every community in the Location section now opens the property search filtered to it.
- The sample projects were moved onto reference communities (Harbour Residences → Meydan-Riviera,
  Marina Crest → Palm Jumeirah, Skyline Tower → Jumeirah Village Circle, Twin Peaks → Dubai Island,
  Cloudline → Al Jaddaf & DHCC, Creek Spire → Dubai Land (Milan)); Venice stays in Dubai South and
  Metro Heights in Al Furjan. Um Fanain, Jebel Ali, Studio City and Dubai Sports City have no sample
  listings yet, so their search shows the empty state.

## v1.15.2 — 2026-12-07
- Communities list (the Location section): every community is now a link to the property search
  filtered to that community (communities not yet in the search filters open the full search).
  On hover the name turns white and slides right, and an arrow fades in after it, so it reads as
  clickable; keyboard focus does the same. On phones the arrow is always shown.
- The picture beside the list now changes to the hovered community, with a soft cross-fade.
  Sample pictures from the site for now (to be replaced with each community's photo).

## v1.15.1 — 2026-12-07
- Section snapping removed (v1.15.0, and the earlier "fit to screen" from v1.14.6–v1.14.9): the
  page now stops exactly where you stop scrolling. Kept: the Venice banner's slide-by-slide settle,
  and big headings fading softly under the navbar.

## v1.15.0 — 2026-12-07
- Section snapping replaces the "near the top" fit (v1.14.6–v1.14.9), desktop only:
  - Whenever scrolling stops, the section in the middle of the screen eases to the centre of the
    screen (about 0.5 s, starts at once and lands softly). Applies to the hero, About Azizi, Burj,
    location, categories, invest, words, journal, Book a visit, the skyline and the footer
    (the footer rests at the bottom of the page). About Azizi and Book a visit centre on their
    content.
  - Sections taller than the screen — possibilities and the gallery — are left free to read
    anywhere. The Venice banner keeps its own slide-by-slide settle.
  - Scrolling again during the move hands control straight back. Phones unchanged (no snapping).

## v1.14.9 — 2026-12-07
- Snapping is faster and no longer feels laggy — for the Venice slides and every section that fits
  the screen (hero, About Azizi, Burj, location, invest, Book a visit):
  - It starts sooner after you stop scrolling (0.11 s, was 0.15–0.2 s).
  - The move takes about 0.5 s (was 0.8–1 s) and starts at full speed, then lands softly
    (ease-out), instead of starting slowly.

## v1.14.8 — 2026-12-07
- Gentle snapping: About Azizi is now a snap point too. When you stop near it, it settles with its
  content — the tower image with the rotating figures, and "About Azizi", the heading, text and
  Explore Azizi — centred in the space below the navbar. Same smooth ~1 s settle.

## v1.14.7 — 2026-12-07
- Gentle snapping:
  - Book a visit now settles with its content — from "Talk to us" and the heading down to the
    contact details and the Dubai clock — centred on screen (as in the reference screenshot),
    instead of lining up the section's top edge.
  - The settle is smoother on every section: about 1 s with a soft sine ease-in-out (was 0.65 s).

## v1.14.6 — 2026-12-07
- Scrolling, option C (desktop):
  - Gentle snapping on the full-screen sections — hero, Burj Azizi, location, invest and Book a
    visit. If scrolling stops within 15% of a section's top, the page eases it into place
    (ease-in-out, about 0.65 s). Further away than that, the page stays where you stopped. Tall
    content sections (possibilities, gallery, words, journal) scroll freely. The Venice banner keeps
    its own settle. Scrolling again during the ease hands control straight back. Off on phones.
  - Big headings fade softly as they slide up under the navbar, so a stop part-way through a
    section shows a gentle fade instead of letters cut off by the bar (off with reduced motion).

## v1.14.5 — 2026-12-07
- Undo v1.14.4: the possibilities › arrow is back to its earlier gentle nudge (two small slides the
  first time the strip comes into view). main.js and styles.css are the same as in v1.14.3.

## v1.14.4 — 2026-12-07
- Possibilities strip: the › arrow's "there's more" nudge is now clearly visible. It fills brown with
  a white arrow, the arrow slides right twice, and a soft ring spreads out from the button — about
  1.8 s. It repeats every 4.5 s while the strip is on screen and stops for good once the visitor
  clicks an arrow or moves the strip. (Off for visitors who prefer reduced motion.)

## v1.14.3 — 2026-12-07
- Venice banner Skip link: now hidden by default, so it can never show on the first slide (not even
  for a moment while the page loads). It fades in with the second slide and fades out on the last.

## v1.14.2 — 2026-12-07
- Venice banner: the Skip link no longer shows on the first slide. It fades in once you scroll on to
  the next slide, and fades out again on the last one.

## v1.14.1 — 2026-12-07
- Navbar: transparent only over the hero. Once you scroll past it, the frosted light bar (black
  text and logo) stays on for the rest of the home page — it no longer switches back to the
  transparent white version over the dark sections (Venice banner, location, invest). Scrolling
  back up to the hero brings back the transparent version. Desktop and phones.

## v1.14.0 — 2026-12-07
- Venice banner rebuilt to the latest Figma (Home Page → Frame 241):
  - All four slides use the one Azizi Venice photo, shown static — no zoom on any slide, and no
    other photo can show along the edge.
  - New info row: the Venice logo on the left, a thin vertical line, then Dubai South / Azizi
    Venice / Explore, and on the right Apartments from / AED 1.96M / Handover / Register, with the
    beige underlines from the design.
  - The handover line reads "Handover Q4 2027" (the project's date in the prototype) instead of the
    Figma placeholder "Handover in 5 days".
  - The wishlist heart moved to the right of the info row so it no longer overlaps it.
  - Phones: logo hidden, name and price side by side at the bottom of the photo.

## v1.13.9 — 2026-12-07
- Venice banner: the next slide's photo no longer shows as a strip along the right edge of the
  current slide. Each slide's photo is gently zoomed until it becomes active; the zoomed photo of
  the next slide was spilling over its edge. Each slide now clips its own photo.

## v1.13.8 — 2026-12-07
- Navbar on light backgrounds is now black (#1e1e1e) instead of blue: menu text, the Azizi logo,
  and the search, wishlist, call, WhatsApp and dropdown icons — on desktop and in the phone header.
  The white navbar over dark images is unchanged.

## v1.13.7 — 2026-12-07
- Investment panels (home detail on Ask Azizi results, the Investor guide estimator, and the project
  page): "Annual Rental Income" removed; "Estimated Rental Payback" is now "Expected Rental Return"
  (≈ 7% a year, recent Dubai apartment average, before costs); the rental-return slider removed.
  "Total Purchase Cost" stays. The "Investment" tab is renamed "Investment Opportunities".

## v1.13.6 — 2026-12-07
- Compare is limited to 3 homes everywhere: the property search page, the Ask Azizi results and the
  wishlist panel. Ticking a fourth no longer silently drops the first one; the home stays unticked
  and a message appears: "Sorry, you can compare up to 3 homes at a time. Remove one to add another."
  On phones the message wraps to fit the screen.

## v1.13.5 — 2026-12-06
- Full walkthrough video (`media/Azizi-Website-by-wac-Full-Walkthrough.mp4`, 3:41): the brand
  opening; search the classic way (filters, collections, compare, wishlist); Azizi AI as the first
  sales agent (asking in their own words, how it read the question, map, payment plans, investor
  guide, a home's plan and investment, refine, rental and visa questions) and the handoff to an
  advisor with a booked visit — a strong lead before anyone picks up the phone; the Azizi Venice
  project page with register interest; and the mobile experience. No site changes.

## v1.13.4 — 2026-12-06
- Updates video (`media/Azizi-Website-Updates-by-wac.mp4`, 2:11): what's new since the pitch film —
  logo intro, rotating About figures, image strip arrows, Venice banner that settles on full slides,
  Book a visit, the AI / Search bar, advanced filters, the search page collections, compare and
  wishlist, Ask Azizi with payment plans, the investor guide and Talk to an advisor. Closing line
  "Designed and built, by wac." No site changes.

## v1.13.3 — 2026-12-06
- Venice banner (desktop): it always comes to rest on one full slide. While you scroll the slide
  follows you; when you stop (about 0.15 s) it settles — 60% or more of the way to the next slide
  finishes the move, less than that eases back (the same rule scrolling up). The settle is an
  ease-in-out over about 0.8 s and the page settles with it, so the banner stays full-screen.
  Scrolling again during a settle hands control straight back. The rest pause from v1.13.2 is
  replaced by this. Pace unchanged (about one screen of scrolling per slide).
- Venice banner: a white "Skip" link at the top right glides to Burj Azizi; it fades out on the
  last slide. Phones unchanged.

## v1.13.2 — 2026-12-06
- Venice banner (the full-width slider after the image strip): on desktop it now holds on screen
  and scrolling down moves through its 4 slides. Each slide rests for a moment, then the next one
  eases in — about one screen of scrolling per slide (option A). After the 4th slide the page
  carries on to Burj Azizi; scrolling up goes back through the slides. Autoplay is off while this
  is on. No Skip link. On phones it stays the normal swipe slider with autoplay.
- Possibilities image strip: back to staying in place (the v1.13.1 scroll-lock and its Skip link
  are removed — kept in branch `release/v1.13.1` if we want it back). Two round arrows (‹ ›) at
  the end of the progress line move the strip one card per click; ‹ is faded at the start and
  › at the end, and › gives two small nudges the first time the strip comes into view so people
  see there is more. Drag and swipe still work; the arrows show on phones too.

## v1.13.1 — 2026-12-06
- Home, possibilities image strip: when it reaches the screen it holds in place and the cards slide
  left as you scroll down (back again when you scroll up); the progress line follows. Once the
  last card is in view the page carries on. A "Skip" link under the line jumps straight to the
  Venice banner, and fades out once the strip has finished. Desktop only — on phones the strip
  stays a normal swipe row.

## v1.13.0 — 2026-12-06
- Home page updated to the new Figma (238:2609). Functionality and inner pages unchanged.
  - Header: Search, Wishlist, Call us, WhatsApp, then EN / INR (home page only).
  - Possibilities: five new cards (Master-planned communities, Architectural identity, Luxury home
    interiors, Community & lifestyle, Retail & urban experiences) with icons beside the labels.
  - Venice banner: new photo, Azizi Venice logo, Dubai South / Azizi Venice and Apartments from
    AED 1.96M with Explore (opens the Venice page) and Register (register interest). The Venice
    starting price is now AED 1.96M everywhere (data updated). Slider and wishlist heart kept.
  - Burj Azizi heading: "Second Tallest Building in the World".
  - New sections: Gallery mosaic; In their words (testimonial) + Awards and recognition; The Azizi
    journal (article carousel with progress line); Book a visit with an advisor on the soft
    gradient (working form: Site visit / Video call / Phone call, date, time, name, phone,
    validation and confirmation; prototype only, nothing is sent), enquiry emails, advisors and a
    live Dubai (GST) clock; skyline image; new footer (Get in touch, Ask AI opens the assistant,
    link columns, newsletter with validation, social links, legal bar).
  - Figma placeholders replaced with sensible sample copy (marked as sample where relevant).
  - Phone layouts for all new sections; reveal animations as elsewhere on the page.

## v1.12.0 — 2026-12-06
- Smooth landing on every inner page (property search, Ask Azizi results, project). Instead of
  appearing all at once, the page fades in, the header settles, then the content rises into place
  in order: breadcrumb, eyebrow, title, summary, collections, filter bar, then the cards one after
  another (on project pages: breadcrumb, gallery, title, then the sections; on Ask Azizi: the
  intro and the first answer). The Ask Azizi button and compare tray come in last. About 1.5s in
  all, only on landing (filter changes stay instant); skipped for reduced motion. The home page
  keeps its logo intro.

## v1.11.15 — 2026-12-06
- About loader: fixed the flash when the lit segment changes (the finished segment briefly showed
  full white before clearing). It now fades out smoothly over 0.6s with an ease-in-out curve, and
  the filling segment eases in and out over its 4s instead of moving at a fixed speed.

## v1.11.14 — 2026-12-06
- About loader: only one segment is lit at a time. The current segment fills over 4s; when it
  finishes it fades back to the plain line and the next segment starts filling with the next figure.

## v1.11.13 — 2026-12-06
- About figures: every 4 seconds now, with a loader under the figure. The two rules became four
  equal segments, one per figure: the current one fills from start to end over 4s, then the next
  figure slides in and the next segment starts (done ones stay filled, the row resets after the
  last). The figure change is driven by the fill, so they always stay in step; it pauses when the
  section is off screen or the tab is hidden. Desktop and phone.

## v1.11.12 — 2026-12-06
- About figures: change every 5 seconds, and the new figure and label now slide in from the left
  (the old ones ease out to the right as they fade).

## v1.11.11 — 2026-12-06
- About figures: change every 6 seconds (was 3). The label now lines up exactly with the left edge
  of the number (its extra left offset removed) on desktop and phone. "725 m" is now "725 M", with
  the M the same size as the number.

## v1.11.10 — 2026-12-06
- About figures: fixed the flicker when the text changes. The label no longer pops back to full
  opacity for a moment before fading in, the soft blur (which made the gradient text repaint and
  flash) is gone, and both lines move on the GPU. The text only changes once both are fully hidden.

## v1.11.9 — 2026-12-06
- About: the key figure on the photo now changes every 3 seconds: 45,000+ Homes handed over,
  150,000 Units under construction, 34,000+ Homes in Azizi Venice (the largest community), 725 m
  Burj Azizi (under construction). Smooth swap: the figure and label lift and fade out with a soft
  blur, then the next rises in. Runs only while the section is on screen and the tab is visible;
  a plain fade for reduced motion. Longer labels fit on desktop and phone.

## v1.11.8 — 2026-12-06
- Intro: the scroll-down line (and its moving cue) no longer shows with the background; it now
  fades in together with the "Scroll" text at the end of the intro.

## v1.11.7 — 2026-12-06
- Intro: shorter gap between the background and the logo. The background now fades in over 0.5s
  (was 0.7s) and the pause before the lines start is 0.15s (was 0.45s).

## v1.11.6 — 2026-12-06
- Every page now opens at the top on refresh (home, Ask Azizi results, property search, project).
  Browsers no longer restore the old scroll position on reload; back / forward still return you
  to where you were.

## v1.11.5 — 2026-12-06
- Favicon: the five Azizi lines. White on dark browser tabs, dark blue (#2F4A66) on light tabs
  (one SVG that follows the browser theme, with 32px PNG fallbacks for each theme), plus a
  180px home-screen icon. Added to every page.

## v1.11.4 — 2026-12-06
- Intro: no more flicker on first load or refresh. The page starts on a dark screen, waits for the
  hero picture to be ready (up to 1.6s, and it is now preloaded with high priority), fades it in,
  pauses briefly (0.45s), then the Azizi lines build up and the rest of the intro follows.
  Failsafe moved to 8s.

## v1.11.3 — 2026-12-06
- Fixed the hero background flicker during the intro: the old load animation (background zoom and
  fade, title and search reveal) no longer runs on top of the logo intro. The background stays
  still while the intro plays. Without the intro (reduced motion) nothing changes.

## v1.11.2 — 2026-12-06
- Intro slowed down to about 4s: lines build up over ~1.3s, the word wipes in over ~0.85s, a short
  hold, the logo flies up over ~1s, then the header, title and search settle more gently.
  Failsafe moved to 6s.

## v1.11.1 — 2026-12-06
- Intro: no blur on the hero (a light tint only), and the five Azizi lines now build up from the
  bottom line to the top one, rising into place. Rest of the intro unchanged.

## v1.11.0 — 2026-12-06
- Home page intro (about 2.6s): the hero shows blurred, the five Azizi lines draw in one after
  another, the AZIZI word wipes in, then the logo flies up into the header as the blur lifts, and
  the header, title, search bar and Ask Azizi button settle into place. A click, key, scroll or
  swipe skips it; reduced motion skips it; a 4s failsafe always reveals the page. Desktop and phone.

## v1.10.2 — 2026-12-06
- AI toggle: the knob keeps its warm gradient with no animation. Only the outer 1px ring moves: one
  smooth turn (about 1.6s) when the page loads, then again every 20 seconds. Search mode stays
  plain; stops for reduced motion. Nothing else changed.

## v1.10.1 — 2026-12-06
- AI toggle: the gradient no longer turns all the time. It makes one smooth turn when the page
  opens and each time you switch back to AI mode, then stays still. Nothing else changed.

## v1.10.0 — 2026-12-06
- New property search page (search.html) for Search mode: the home search bar's Search button and
  "Show homes" in Advanced filters now open it with the chosen filters in the address. Breadcrumb,
  "N units across N communities.", a one-line summary, and collections from the RFP: All homes,
  New launches, Best sellers, Ready to move, Investor picks, Limited-time offers (with counts).
  Toolbar: All filters (same panel as the home page), active filter chips with ×, Clear all, sort
  Featured / Price ↑ / Price ↓, Grid / Map. Cards are the same home cards as the Ask Azizi results
  (status badge, favourite heart, Compare, View details, Register interest) with units left,
  payment plan and any offer. Compare tray and side-by-side view, Ask Azizi button, phone layout.
  Sample status, units left, sizes, plans and offers added to the prototype data. Project pages
  opened from here go back to the same search. AI-mode questions still go to the Ask Azizi page.

## v1.9.6 — 2026-12-06
- Advanced filters tidied to match the reference: pills 32px tall (30px on phones) with smaller
  text and fainter outlines, 36px between groups and more room around labels and edges, grey
  group labels and a warm cream for the selected pill. Communities now list the major Azizi ones
  first (Dubai South, MBR City, Al Furjan, Palm Jumeirah, Sheikh Zayed Road, …), sample-only areas
  last; same order in the bar's Community dropdown. Nothing else changed.

## v1.9.5 — 2026-12-06
- AI mode feel: the search-bar toggle's outline (same 1px width, softened colours) and its knob
  carry the site's warm hero gradient, turning slowly (one turn every 4s). No glow. In Search mode
  both go back to the plain grey outline and flat knob, fading as you switch. Stops for reduced
  motion. Nothing else changed.

## v1.9.4 — 2026-12-06
- Community filter (bar dropdown and Advanced filters) now lists 14 communities: the sample
  projects' areas plus Azizi's other Dubai communities: Al Jaddaf, Dubai Healthcare City, Dubai
  Sports City, Dubai Studio City, Jebel Ali, Palm Jumeirah and Sheikh Zayed Road. The results page
  understands them too; where the prototype has no sample homes yet it says so and offers to drop
  the community. Nothing else changed.

## v1.9.3 — 2026-12-06
- The filter icon in the search bar now opens one "Advanced filters" view with every filter
  together: Community, Property type, Bedrooms, Price range, Handover and Must have (waterfront,
  near the metro), as chips. Picks stay in step with the four dropdowns in the bar, a live line
  shows how many homes match, Reset clears everything, and the panel closes with ✕, Esc or a click
  outside. Search in the bar runs it. On phones it opens as a bottom sheet with a "Show homes"
  button. The four single dropdowns are unchanged; nothing else changed.

## v1.9.2 — 2026-12-06
- Hero search suggestions now open only when the person engages the box (click, tap, Tab or
  typing). Switching the toggle back to AI, the nav "Search" link and an empty Search press still
  put the cursor in the box but no longer pop the suggestions open. Nothing else changed.

## v1.9.1 — 2026-12-06
- Search bar toggle per Figma (238:2171). AI side keeps the typing field; Search side swaps it for
  Community / Property Type / Bedrooms / Price dropdowns with dividers, a more-filters icon
  (handover, waterfront, near the metro) and the Search button. The knob slides, the field and
  filters crossfade, and the filters come in one after another. Search runs on the results page
  as a plain query (e.g. "2 bedroom home in Dubai South under AED 1.5M"). Phones get a sideways
  filter row. Nothing else changed.

## v1.9.0 — 2026-12-06
- Hero rebuilt to the latest Figma (Development › Home Page): headline in three lines
  ("Homes with / a Sense of / Future", box 760,575 · 76/74 light, gradient unchanged); search bar as
  a pill (1188×74 at 952, 12px padding, 68px radius) with the AI / Search switch, the field typing
  out the four Figma example questions, and a rounded "Search" button (no icon; while typing it still
  reads Ask AI / View / Search). Same pill shape on phones. Nothing else changed.

## v1.8.3 — 2026-12-06
- Ask Azizi panel suggestions: "How do payment plans work?" added (now three, with Golden Visa and
  Talk to an advisor). Off a project page it explains the usual plans (60/40 off-plan, ready homes,
  the 4% DLD fee); on a project page it shows that home's plan and amounts.
- "+ New conversation" appears as soon as the first question is asked.

## v1.8.2 — 2026-12-06
- Ask Azizi panel: suggestions trimmed to two, on every page: "Can I get a Golden Visa?" and
  "Talk to an advisor". On a project page the Golden Visa answer is about the home on screen.

## v1.8.1 — 2026-12-06
- Temporary, for building: a page refresh now erases the Ask Azizi conversation (one switch,
  `RESET_ON_REFRESH` in assistant.js, to turn the memory back on later). Moving between pages still
  keeps the conversation, so the results page and the panel stay in step; on a refresh the results
  page shows your last search on its own.

## v1.8.0 — 2026-12-06
- Ask Azizi and the search are now one conversation with one memory, shown two ways:
  - Results page = the full view. It redraws the stored conversation on load, so a refresh, or
    "See all in results" from the panel, shows every search, refinement and answer.
  - The Ask Azizi panel = the compact view of the same conversation, with the full answers and homes
    (not short recaps).
  - Starting over clears both: "+ New search" on the results page, the new "+ New conversation"
    button in the panel, or a new search from the home page hero.
  - Each step remembers what it was (search, refinement, question, talk to a person) and the home it
    was about, so both views answer it the same way.

## v1.7.2 — 2026-12-06
- Home page: the hero search bar and Ask Azizi are never on screen together. Ask Azizi (desktop
  button / phone WhatsApp · Call · Ask bar) appears the moment the search bar leaves the top of the
  screen, and steps away while the search bar is still 140px out of view on the way back; a jump
  straight to the top hides it instantly. Checked frame by frame on desktop and iPhone.

## v1.7.1 — 2026-12-06
- Results page bottom bar: an "Ask" row of question suggestions under the "Try" refinements, about
  the home being discussed (or the best match): Golden Visa, payment plan, units left, rental income,
  talk to an advisor (and "help me choose" once two homes are saved). Picking one fills the box and
  the button switches to "Ask". On phones each row scrolls sideways.

## v1.7.0 — 2026-12-06
- Ask Azizi: the AI search and the chat assistant are now one assistant with one conversation
  (new `assistant.js`, `assistant.css`), so they never compete:
  - Results page: the bottom bar takes searches and questions. Searches still refine the results;
    questions ("Can I get a Golden Visa with Metro Heights?", "Explain the payment plan", "How many
    units are left?") are answered in the same conversation under the results, about the home being
    discussed. The button reads "Ask" when you type a question, "Refine" for a search.
  - Answers come as text plus cards: homes, payment plan, availability, prices. "Talk to someone"
    gives WhatsApp pre-filled with the home and bedroom type, plus Call me back, Book a visit and
    Video call with a time picker and a short form (prototype: nothing is sent).
  - Every other page: an "Ask Azizi" button (home page: after the hero; project page: in the summary
    bar as "Ask about this home") opens the same conversation in a side panel (phones: full-screen
    sheet), knowing which home you're on. Searches typed there show homes and "See all in results".
  - Phones (home page): a WhatsApp · Call · Ask Azizi bar after the hero.
  - One conversation memory across pages (localStorage, carried in window.name when blocked).
- Fix: the phone menu's close-on-resize check could loop forever when the page's classes changed.

## v1.6.1 — 2026-12-06
- Project page: removed the Unit types / Payment plan / Location links under the price.

## v1.6.0 — 2026-12-06
- Project page restructured like a developer's property page (reference: Emaar's Creek Haven page),
  in Azizi's look: breadcrumb → photo gallery (one large, two stacked; swipe on phones) → title with
  Starting from price, Register interest, Save to wishlist, Book a consultation and quick links →
  key facts strip (unit types, starting price, handover, sizes, metro) → lifestyle photo and intro,
  amenities list and an illustrative map → unit types table (size, starting price, "See payment
  plan") → Payment plan / Investment tabs (existing content) → the community (description + tiles)
  → three similar homes → a summary bar fixed to the bottom once the title scrolls away.
- Replaces the old full-width hero and sticky side card. Sizes, amenities and the map are sample
  data. Wishlist now also attaches to the new actions row.

## v1.5.2 — 2026-12-06
- Investment wording made simpler (Investment tab in the home panel and project page; same names in
  the results-page investor guide's estimate):
  Rent per year → Annual Rental Income · Cash to buy → Total Purchase Cost (Price + 4% registration
  fee) · Rent covers price in → Estimated Rental Payback (Years of rent to earn back the price) ·
  Expected gross yield → Expected Rental Return, with a one-line explanation · Residency → Visa &
  Residency Benefits · Ways this home fits → Your Investment Potential · Off-plan for growth →
  Potential for Capital Growth, with a plainer explanation. Unit type and Rent from day one unchanged.
- The three figure cards keep their numbers on one line even when a label wraps.

## v1.5.1 — 2026-12-06
- Pitch video v2 (`media/Azizi-Website-Proposal-by-wac-v2.mp4`): the closing line now says "wac" as
  one word ("Designed and built, by wac.") instead of the letters W. A. C. Nothing else changed.

## v1.5.0 — 2026-12-06
- Wishlist (new `wishlist.js`, `wishlist.css`, heart icons), added on top of the existing site:
  - Save a home with the heart on each result card (top-right of the photo; Compare moves to the
    bottom-left), in the home detail panel header, on the project page ("Save to wishlist"), and on
    the Azizi Venice slide. The bedroom type being viewed is saved with it. "Saved / Removed · Undo"
    toast.
  - "Wishlist" with a count in the desktop nav; a heart with a badge in the phone header, and a
    Wishlist item in the phone menu.
  - Wishlist panel (side panel on desktop, bottom sheet on phones): each home with its saved price,
    View details, Remove; tick 2–3 to Compare side by side; Register interest in all (one form,
    each home tickable); Share list (copies an `index.html?wl=…` link that opens the same list).
  - Kept on this device (localStorage, carried in window.name where storage is blocked). Prototype:
    nothing is sent.
- Existing code only gained two data tags the wishlist reads (`data-unit` on result cards, `data-id`
  / `data-unit` on the detail panel and project card) and the phone menu reads an item's
  `data-label`. All existing flows re-tested unchanged.

## v1.4.0 — 2026-12-05
- Real phone layout. Phones (and any screen under 1000px wide) no longer get the shrunken 1920px
  desktop page, which iPhone Safari zoomed and let drift sideways. The site now renders at the
  phone's own width with its own layout (new `mobile.css`, active under `html.ph`):
  - Home: full-screen hero with the search bar at the bottom of the screen; About, Burj Azizi,
    Location, Categories and Invest stack as single columns; highlight and home-type cards swipe
    sideways with snapping; the Venice slider is full width.
  - Results: one column, question and "Understood as" on top, listings below, the refine bar fixed
    to the bottom above the home indicator; compare tray, compare table, home details and Register
    interest open full-screen.
  - Project page: price, Register interest and section links first, then the details.
- `scale.js`: decides phone vs. desktop by the screen's real width; tablets in landscape keep the
  scaled desktop page. Slider snapping in `main.js` now uses the slide's real width.
- Asset links versioned `?v=1.4.0`. Desktop is unchanged.

## v1.3.1 — 2026-12-05
- Phone menu animations reworked: the hamburger lines meet in the middle and then turn into an X (and
  back the same way); the menu fades in while sliding down slightly, its items rise in one after another,
  and it closes faster without a stagger.
- Every script and stylesheet link now carries a version (`?v=1.3.1`), so phones load the new files
  straight after a release instead of reusing old cached ones.

## v1.3.0 — 2026-12-05
- Phones (and narrow windows under 1000px): the desktop nav is replaced by a real-size header with the
  Azizi logo and a hamburger button. It opens a full-screen menu with Property, Communities, Retail,
  About AZIZI, Search, Call Us, WhatsApp and the EN / INR switches. Each item does exactly what the
  matching desktop control does. The header follows the page (white over the hero, light once
  scrolled); the menu closes with the X, Escape, or on rotating to a wide screen. New file `mnav.js`;
  `scale.js` now marks phone layouts. Desktop is unchanged.

## v1.2.0 — 2026-12-05
- Pitch video (`media/Azizi-Website-Proposal-by-wac.mp4`, 2:23): same screens and flow as the showcase,
  re-voiced as wac presenting the new website to Azizi (each feature tied to what it does for buyers and
  the sales team), slightly more confident piano-and-strings music, and a wac logo end card.

## v1.1.1 — 2026-12-05
- Showcase video v2 (`media/Azizi-AI-Search-Showcase-v2.mp4`, 2:19): same flow as v1, filmed on the
  latest home page (now with a Burj Azizi stop), at a medium pace with smoother capture, a warmer
  voice-over that also covers the home tour, and new piano-and-strings music that builds at the AI
  search and resolves at the end.

## v1.1.0 — 2026-12-05
- Home page updated to the latest Figma: new Burj Azizi section after the Venice slider (tower image,
  logo, copy and the five fading bars), two brand marks on the Venice slider, new Invest copy with four
  benefit lines and a Register Interest link, updated lower curve graphic, and the new lower page
  (lifestyle photo, gradient scene and light block, with Figma's spacing). Location, Categories and
  Invest moved down accordingly.

## v1.0.3 — 2026-12-05
- Add `media/Azizi-AI-Search-Showcase.mp4`: a 3:01 showcase of the website and AI search
  (1080p, 30 fps, voice-over and ambient music). The website itself is unchanged.

## v1.0.2 — 2026-12-05
- Fix overlapping text on phones. Opened directly on a phone or tablet, the page now tells the browser
  it is 1920px wide, so the browser scales it (pinch-zoom works). Inside frames (e.g. the Claude
  artifact viewer), small screens switch to transform scaling instead of CSS zoom, which iPhone
  Safari was enlarging text under.
- New `scale.js`, loaded first on every page, handles all page scaling.

## v1.0.1 — 2026-12-05
- Stop iPhone Safari from auto-enlarging text (`text-size-adjust: 100%`).

## v1.0.0 — 2026-12-05
- First release: home page, Ask AI results page (refine bar, map, payment plans, investor guide,
  home side panel) and project detail page with Register interest.
