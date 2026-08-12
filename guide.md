# React + GSAP --- Exact Sliding Character Carousel / Detail Transition Guide

## 1. What the reference video is doing

I inspected the uploaded `Sliding carousels video.mp4`.

The animation is **not a normal horizontal card slider**. It is a
two-state cinematic UI:

1.  **Perfume bottle chooser state**
    -   Full-screen blue hero background.
    -   Large `CHOOSE CHARACTER` heading.
    -   A horizontal row of character cutouts.
    -   One character is emphasized with a circular selector.
    -   Navigation arrows sit below the row.
2.  **Perfume bottle detail state**
    -   The selected perfume bottle becomes a large foreground hero image.
    -   The previous perfume bottle/list view is replaced by the detail
        composition.
    -   The new perfume bottle enters with a strong **scale + blur-to-sharp +
        horizontal slide** effect.
    -   A large blurred/oversized version of the character/background
        remains toward the left side, producing depth.
    -   Character information slides/fades in from the right.
    -   Small related-character thumbnails appear at the bottom-right.
3.  **Between detail characters**
    -   The outgoing hero becomes heavily blurred and shifts
        horizontally.
    -   The next character appears from the opposite visual layer.
    -   The information panel updates with a short fade/slide.
    -   The transition is deliberately short and cinematic.
4.  **Return to chooser**
    -   The detail composition scales/slides away.
    -   The character row returns.
    -   The chooser heading and controls become visible again.

### Important conclusion

Do **not** implement this as:

``` text
Swiper / simple CSS carousel / translateX(card)
```

Instead, build it as a **GSAP timeline-driven scene transition** with
independently animated layers.

------------------------------------------------------------------------

# 2. Recommended React architecture

Use this structure:

``` text
src/
├── components/
│   └── character-carousel/
│       ├── CharacterCarousel.jsx
│       ├── CharacterChooser.jsx
│       ├── CharacterDetail.jsx
│       ├── CharacterRow.jsx
│       ├── CharacterInfo.jsx
│       ├── CharacterThumbs.jsx
│       └── carousel.css
│
├── data/
│   └── characters.js
│
└── App.jsx
```

The key principle is:

``` text
React = state + DOM
GSAP  = animation + timing
```

Do not continuously manipulate React state every animation frame.

------------------------------------------------------------------------

# 3. Install dependencies

``` bash
npm install gsap
```

Optional if you want advanced carousel gestures:

``` bash
npm install @use-gesture/react
```

For the reference animation, GSAP alone is sufficient.

------------------------------------------------------------------------

# 4. Character data model

Create:

``` js
// src/data/characters.js

export const characters = [
  {
    id: "thor",
    name: "THOR ODINSON",
    team: "AVENGERS",
    hero: "/characters/thor.webp",
    thumbnail: "/characters/thor-thumb.webp",
    background: "#56718A",
    description:
      "Thor is the Asgardian God of Thunder and one of the Avengers' most powerful heroes.",
    stats: [
      ["Height", "6'6\""],
      ["Weight", "640 lbs"],
      ["Origin", "Asgard"],
      ["Weapon", "Mjolnir"],
    ],
  },

  {
    id: "war-machine",
    name: "WAR MACHINE",
    team: "AVENGERS",
    hero: "/characters/war-machine.webp",
    thumbnail: "/characters/war-machine-thumb.webp",
    background: "#303747",
    description:
      "James Rhodes operates the heavily armored War Machine suit.",
    stats: [
      ["Height", "6'2\""],
      ["Weight", "430 lbs"],
      ["Origin", "Earth"],
      ["Weapon", "Armor"],
    ],
  },

  {
    id: "captain-america",
    name: "CAPTAIN AMERICA",
    team: "AVENGERS",
    hero: "/characters/captain-america.webp",
    thumbnail: "/characters/captain-america-thumb.webp",
    background: "#075BC7",
    description:
      "Steve Rogers is a super-soldier and one of the Avengers' iconic leaders.",
    stats: [
      ["Height", "6'2\""],
      ["Weight", "240 lbs"],
      ["Origin", "Brooklyn"],
      ["Weapon", "Shield"],
    ],
  },
];
```

Keep the **hero image and thumbnail image separate**.

The hero image should be a high-resolution transparent PNG/WebP.

------------------------------------------------------------------------

# 5. Layer composition

The detail scene should have approximately this DOM hierarchy:

``` jsx
<div className="character-page">

  <div className="scene-background" />

  <img className="bg-character" />

  <img className="hero-character" />

  <div className="hero-vignette" />

  <section className="character-info">
    <div className="eyebrow" />
    <h1 />
    <p />
    <div className="stats" />
  </section>

  <div className="related-characters" />

</div>
```

This is important because each layer can have a different motion.

------------------------------------------------------------------------

# 6. CSS foundation

Use a full viewport scene:

``` css
.character-page {
  position: relative;
  width: 100vw;
  height: 100vh;
  overflow: hidden;
  background: #061a57;
  color: white;
}

.scene-background {
  position: absolute;
  inset: 0;
  z-index: 0;
}

.bg-character {
  position: absolute;
  left: -12%;
  bottom: -12%;
  width: 70vw;
  max-width: 1000px;
  z-index: 1;

  opacity: 0.35;
  filter: blur(18px);
  transform: scale(1.15);
  object-fit: contain;

  pointer-events: none;
}

.hero-character {
  position: absolute;
  left: 3%;
  bottom: -3%;
  width: min(58vw, 900px);
  height: 92vh;

  object-fit: contain;
  object-position: bottom center;

  z-index: 3;

  will-change: transform, opacity, filter;
}

.hero-vignette {
  position: absolute;
  inset: 0;
  z-index: 2;
  pointer-events: none;

  background:
    linear-gradient(
      90deg,
      rgba(0, 0, 0, 0.20),
      transparent 55%,
      rgba(0, 0, 0, 0.18)
    );
}

.character-info {
  position: absolute;
  right: 7vw;
  top: 20%;
  width: min(32vw, 430px);
  z-index: 5;

  will-change: transform, opacity;
}

.character-info h1 {
  margin: 8px 0 22px;
  font-size: clamp(42px, 5vw, 88px);
  line-height: 0.86;
  font-weight: 900;
  letter-spacing: -0.05em;
}

.character-info p {
  max-width: 390px;
  opacity: 0.7;
  line-height: 1.6;
}

.related-characters {
  position: absolute;
  right: 7vw;
  bottom: 8%;
  z-index: 6;
}
```

------------------------------------------------------------------------

# 7. The chooser scene

The chooser is a separate visual state.

``` jsx
function CharacterChooser({
  characters,
  activeIndex,
  onSelect,
}) {
  return (
    <section className="chooser">

      <h1 className="chooser-title">
        CHOOSE
        <br />
        CHARACTER
      </h1>

      <div className="character-row">
        {characters.map((character, index) => (
          <button
            key={character.id}
            className={`character-card ${
              index === activeIndex ? "active" : ""
            }`}
            onClick={() => onSelect(index)}
          >
            <img src={character.thumbnail} alt={character.name} />

            {index === activeIndex && (
              <span className="selection-ring" />
            )}
          </button>
        ))}
      </div>

      <div className="chooser-controls">
        <button>←</button>
        <button>→</button>
      </div>

    </section>
  );
}
```

------------------------------------------------------------------------

# 8. GSAP setup

Use `useLayoutEffect()` and `gsap.context()`.

``` jsx
import { useLayoutEffect, useRef } from "react";
import gsap from "gsap";

export default function CharacterDetail({ character }) {
  const root = useRef(null);

  useLayoutEffect(() => {
    const ctx = gsap.context(() => {
      // animation here
    }, root);

    return () => ctx.revert();
  }, [character]);

  return (
    <section ref={root} className="character-page">
      {/* scene */}
    </section>
  );
}
```

This prevents GSAP animations from leaking after React re-renders.

------------------------------------------------------------------------

# 9. Exact entrance animation

The reference video uses approximately:

``` text
Duration: 0.7–1.0 sec
Ease: power3.out / expo.out
Initial blur: 15–25px
Initial scale: 1.15–1.30
Final scale: 1
```

Implement:

``` js
const tl = gsap.timeline();

gsap.set(".hero-character", {
  x: 180,
  scale: 1.22,
  opacity: 0,
  filter: "blur(14px)",
});

gsap.set(".bg-character", {
  x: -100,
  scale: 1.3,
  opacity: 0,
  filter: "blur(24px)",
});

gsap.set(".character-info", {
  x: 90,
  opacity: 0,
});

tl.to(".scene-background", {
  opacity: 1,
  duration: 0.35,
}, 0);

tl.to(".bg-character", {
  x: 0,
  scale: 1.12,
  opacity: 0.38,
  filter: "blur(18px)",
  duration: 0.9,
  ease: "power3.out",
}, 0);

tl.to(".hero-character", {
  x: 0,
  scale: 1,
  opacity: 1,
  filter: "blur(0px)",
  duration: 0.85,
  ease: "expo.out",
}, 0.05);

tl.to(".character-info", {
  x: 0,
  opacity: 1,
  duration: 0.65,
  ease: "power3.out",
}, 0.38);
```

The important trick is that **the hero image and information panel do
not start at the same time**.

The character arrives first.

The information follows.

That creates the cinematic feel visible in the video.

------------------------------------------------------------------------

# 10. Character-to-character transition

Do not immediately replace:

``` js
currentCharacter
```

with:

``` js
nextCharacter
```

because that produces a hard React swap.

Instead use a temporary transition layer.

The conceptual structure should be:

``` text
CURRENT HERO
     ↓
animate out
     ↓
temporary transition
     ↓
NEXT HERO
     ↓
animate in
```

------------------------------------------------------------------------

# 11. Best implementation: two hero layers

Render two hero images:

``` jsx
<img
  ref={heroCurrent}
  className="hero-character hero-current"
/>

<img
  ref={heroNext}
  className="hero-character hero-next"
/>
```

Only one is visible normally.

This lets GSAP perform a true cross-scene transition.

------------------------------------------------------------------------

# 12. Next-character transition

``` js
function transitionTo(nextCharacter, direction = 1) {

  const tl = gsap.timeline();

  gsap.set(".hero-next", {
    x: direction * 180,
    scale: 1.2,
    opacity: 0,
    filter: "blur(16px)",
  });

  gsap.set(".character-info", {
    x: direction * 80,
    opacity: 0,
  });

  tl.to(".hero-current", {
    x: direction * -120,
    scale: 1.12,
    opacity: 0.25,
    filter: "blur(12px)",
    duration: 0.45,
    ease: "power3.in",
  }, 0);

  tl.to(".hero-next", {
    x: 0,
    scale: 1,
    opacity: 1,
    filter: "blur(0px)",
    duration: 0.7,
    ease: "expo.out",
  }, 0.05);

  tl.to(".character-info", {
    x: 0,
    opacity: 1,
    duration: 0.55,
    ease: "power3.out",
  }, 0.25);

  return tl;
}
```

------------------------------------------------------------------------

# 13. Direction matters

For the right arrow:

``` js
transitionTo(nextCharacter, 1);
```

For the left arrow:

``` js
transitionTo(previousCharacter, -1);
```

The direction controls:

``` js
x: direction * 180
```

and:

``` js
x: direction * -120
```

This creates the directional sliding behavior.

------------------------------------------------------------------------

# 14. The blurred foreground trick

One of the most important visual details in the reference is the huge
blurred character near the left edge.

Do not use only CSS `backdrop-filter`.

Instead create a duplicate image:

``` jsx
<img
  className="bg-character"
  src={character.hero}
/>
```

Then:

``` css
.bg-character {
  filter: blur(18px);
  opacity: 0.35;
  transform: scale(1.15);
}
```

During transition:

``` js
gsap.to(".bg-character", {
  x: -80,
  scale: 1.25,
  filter: "blur(25px)",
  duration: 0.45,
});
```

This gives the same photographic depth effect.

------------------------------------------------------------------------

# 15. Information panel animation

Do not animate the whole panel as one giant block if you want a premium
result.

Split it into:

``` jsx
<div className="character-info">
  <span className="info-team" />
  <h1 className="info-name" />
  <p className="info-description" />

  <div className="info-stats">
    ...
  </div>
</div>
```

Then animate:

``` js
const infoTl = gsap.timeline();

infoTl.fromTo(
  ".info-team",
  { y: 20, opacity: 0 },
  {
    y: 0,
    opacity: 1,
    duration: 0.35,
  }
);

infoTl.fromTo(
  ".info-name",
  { y: 35, opacity: 0 },
  {
    y: 0,
    opacity: 1,
    duration: 0.5,
    ease: "power3.out",
  },
  "-=0.18"
);

infoTl.fromTo(
  ".info-description",
  { y: 20, opacity: 0 },
  {
    y: 0,
    opacity: 0.7,
    duration: 0.45,
  },
  "-=0.25"
);

infoTl.fromTo(
  ".info-stats",
  { y: 15, opacity: 0 },
  {
    y: 0,
    opacity: 1,
    duration: 0.4,
  },
  "-=0.25"
);
```

------------------------------------------------------------------------

# 16. Character thumbnail animation

For the small cards at the bottom:

``` js
gsap.fromTo(
  ".character-thumb",
  {
    y: 25,
    opacity: 0,
    scale: 0.9,
  },
  {
    y: 0,
    opacity: 1,
    scale: 1,
    duration: 0.4,
    stagger: 0.06,
    ease: "power2.out",
  }
);
```

The stagger is important.

Without it, the thumbnails appear too mechanically.

------------------------------------------------------------------------

# 17. Chooser → Detail transition

When the user selects a character:

``` js
function openCharacter(index) {

  const selected = characters[index];

  const tl = gsap.timeline({
    onComplete: () => {
      setSelectedCharacter(selected);
      setView("detail");
    },
  });

  tl.to(".chooser-title", {
    y: -40,
    opacity: 0,
    duration: 0.35,
    ease: "power2.in",
  });

  tl.to(
    ".character-card",
    {
      y: 50,
      opacity: 0,
      scale: 0.85,
      stagger: 0.035,
      duration: 0.45,
      ease: "power3.in",
    },
    0.05
  );

  tl.to(
    ".chooser-controls",
    {
      opacity: 0,
      duration: 0.2,
    },
    0
  );

  tl.to(
    ".chooser",
    {
      opacity: 0,
      duration: 0.15,
    },
    0.45
  );
}
```

Then initialize the detail scene.

------------------------------------------------------------------------

# 18. Better approach: keep both scenes mounted

For a premium animation, avoid:

``` jsx
{view === "chooser" && <Chooser />}
{view === "detail" && <Detail />}
```

Instead:

``` jsx
<div className="app">

  <div className="chooser-layer">
    <CharacterChooser />
  </div>

  <div className="detail-layer">
    <CharacterDetail />
  </div>

</div>
```

Then:

``` css
.chooser-layer,
.detail-layer {
  position: absolute;
  inset: 0;
}

.detail-layer {
  visibility: hidden;
}
```

GSAP can then animate between two already-mounted scenes.

This is significantly smoother.

------------------------------------------------------------------------

# 19. Return detail → chooser

Reverse the transition:

``` js
const tl = gsap.timeline({
  onComplete: () => {
    setView("chooser");
  },
});

tl.to(".character-info", {
  x: 80,
  opacity: 0,
  duration: 0.35,
  ease: "power2.in",
});

tl.to(".hero-character", {
  x: -120,
  scale: 1.12,
  opacity: 0,
  filter: "blur(12px)",
  duration: 0.55,
  ease: "power3.in",
}, 0);

tl.to(".detail-layer", {
  opacity: 0,
  duration: 0.25,
}, 0.35);

tl.fromTo(
  ".chooser-layer",
  {
    opacity: 0,
  },
  {
    opacity: 1,
    duration: 0.35,
  },
  0.45
);

tl.fromTo(
  ".character-card",
  {
    y: 40,
    opacity: 0,
  },
  {
    y: 0,
    opacity: 1,
    duration: 0.45,
    stagger: 0.04,
    ease: "power3.out",
  },
  0.48
);
```

------------------------------------------------------------------------

# 20. Auto-play behavior

The video appears to automatically progress through characters.

Implement auto-play with GSAP rather than `setInterval()`.

``` js
const autoplay = gsap.delayedCall(3.5, () => {
  goToNextCharacter();
});
```

After every transition:

``` js
autoplay.restart(true);
```

When the user interacts:

``` js
autoplay.pause();
```

Then resume after the transition:

``` js
autoplay.restart(true);
```

This prevents animation conflicts.

------------------------------------------------------------------------

# 21. Prevent animation conflicts

This is critical.

Never allow:

``` text
click next
click next
click next
```

to create three simultaneous timelines.

Use:

``` js
let activeTimeline = null;

function runTransition(animation) {

  activeTimeline?.kill();

  activeTimeline = animation;

  animation.eventCallback("onComplete", () => {
    activeTimeline = null;
  });
}
```

Or use a GSAP context and a simple lock:

``` js
if (isAnimating.current) return;

isAnimating.current = true;

tl.eventCallback("onComplete", () => {
  isAnimating.current = false;
});
```

------------------------------------------------------------------------

# 22. React state strategy

Use React for:

``` js
const [activeIndex, setActiveIndex] = useState(0);
const [view, setView] = useState("chooser");
```

Use refs for animation:

``` js
const heroCurrentRef = useRef(null);
const heroNextRef = useRef(null);
const infoRef = useRef(null);
const chooserRef = useRef(null);
```

Do NOT use state for:

``` text
x position
scale
opacity
blur
rotation
```

Those belong to GSAP.

------------------------------------------------------------------------

# 23. Main component architecture

Recommended:

``` jsx
function CharacterCarousel() {

  const [activeIndex, setActiveIndex] = useState(0);
  const [view, setView] = useState("chooser");

  const current = characters[activeIndex];

  const next = () => {
    const index =
      (activeIndex + 1) % characters.length;

    transitionTo(index, 1);
  };

  const previous = () => {
    const index =
      (activeIndex - 1 + characters.length) %
      characters.length;

    transitionTo(index, -1);
  };

  return (
    <main className="character-app">

      <div className="chooser-layer">
        <CharacterChooser
          characters={characters}
          activeIndex={activeIndex}
          onSelect={(index) =>
            openCharacter(index)
          }
        />
      </div>

      <div className="detail-layer">
        <CharacterDetail
          character={current}
          onNext={next}
          onPrevious={previous}
          onBack={() => closeDetail()}
        />
      </div>

    </main>
  );
}
```

------------------------------------------------------------------------

# 24. Exact animation timing target

Use these as your initial tuning values:

  Animation                         Duration Ease
  ---------------------------- ------------- ------------
  Chooser heading exit                 0.35s power2.in
  Character row exit                   0.45s power3.in
  Background character enter           0.90s power3.out
  Hero character enter                 0.85s expo.out
  Hero blur removal                    0.70s expo.out
  Info panel enter               0.55--0.65s power3.out
  Thumbnail stagger                    0.40s power2.out
  Detail → next character        0.65--0.85s expo.out
  Detail → chooser               0.55--0.75s power3.in
  Autoplay delay                 \~3.0--3.5s ---

The exact video timing is approximately in this range; tune against your
actual assets.

------------------------------------------------------------------------

# 25. Performance requirements

Use:

``` css
.hero-character,
.bg-character,
.character-info,
.character-card {
  will-change: transform, opacity, filter;
}
```

Prefer:

``` js
x
y
scale
opacity
```

instead of:

``` js
left
top
width
height
```

GSAP transforms are GPU-friendly.

For large transparent character images:

-   WebP/AVIF preferred.
-   Keep dimensions reasonable.
-   Avoid 8K transparent PNGs.
-   Compress hero assets.
-   Preload the next 1--2 characters.

------------------------------------------------------------------------

# 26. Preload hero images

``` js
characters.forEach((character) => {
  const image = new Image();
  image.src = character.hero;
});
```

For a larger project, preload only:

``` text
current
next
previous
```

rather than every asset.

------------------------------------------------------------------------

# 27. Mobile behavior

Do not simply scale the desktop composition down.

On mobile:

``` css
@media (max-width: 768px) {

  .hero-character {
    width: 105vw;
    height: 65vh;
    left: -5vw;
    bottom: 8vh;
  }

  .character-info {
    left: 8vw;
    right: 8vw;
    top: auto;
    bottom: 8vh;
    width: auto;
  }

  .character-info h1 {
    font-size: 48px;
  }

  .bg-character {
    width: 120vw;
    left: -25vw;
  }

}
```

The character should dominate the upper portion while the information
becomes a lower overlay.

------------------------------------------------------------------------

# 28. Touch/swipe support

For mobile:

``` text
Swipe left  → next character
Swipe right → previous character
Tap         → open detail
```

If implementing gesture support, convert the gesture direction into:

``` js
direction = velocityX < 0 ? 1 : -1;
```

Then call:

``` js
transitionTo(index, direction);
```

Do not manually animate every touch pixel unless you specifically want
an interactive drag carousel.

The reference video is better represented by a **triggered cinematic
transition**.

------------------------------------------------------------------------

# 29. Accessibility

Use real buttons:

``` jsx
<button
  aria-label="Next character"
  onClick={next}
>
  →
</button>
```

Character cards:

``` jsx
<button
  aria-label={`Select ${character.name}`}
>
```

Respect reduced motion:

``` js
const prefersReducedMotion =
  window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
```

If true, reduce:

``` text
blur
scale
large movement
```

and use short opacity transitions.

------------------------------------------------------------------------

# 30. Important GSAP rules

### Rule 1

Never mix multiple animation libraries for the same elements.

Avoid:

``` text
Framer Motion + GSAP
```

on the same hero element.

### Rule 2

Do not put GSAP animation values into React state.

Bad:

``` js
setScale(1.2);
setX(100);
```

Good:

``` js
gsap.to(heroRef.current, {
  x: 100,
  scale: 1.2,
});
```

### Rule 3

Kill previous transitions.

``` js
timeline.kill();
```

### Rule 4

Use refs.

``` js
useRef()
```

### Rule 5

Keep scene layers mounted during transitions.

------------------------------------------------------------------------

# 31. Visual matching checklist

To reproduce the reference closely, tune these in this order:

## A. Hero image position

First match:

``` text
left
bottom
width
height
```

Do not tune animation until the static position is correct.

## B. Background

Match:

``` text
background color
gradient
blur
opacity
```

## C. Character scale

Match:

``` text
normal scale
entry scale
exit scale
```

## D. Blur

Reference feel:

``` text
entry blur ≈ 12–20px
background blur ≈ 18–25px
final hero blur = 0
```

## E. Timing

Tune:

``` text
hero arrival
info arrival
thumbnail arrival
```

in that order.

## F. Easing

Start with:

``` js
expo.out
power3.out
power3.in
```

Avoid linear easing.

------------------------------------------------------------------------

# 32. Recommended master timeline

The final transition should conceptually look like:

``` js
const tl = gsap.timeline();

tl
  // 1. Outgoing hero
  .to(currentHero, {
    x: -120,
    scale: 1.12,
    filter: "blur(12px)",
    opacity: 0.2,
    duration: 0.42,
    ease: "power3.in",
  })

  // 2. Incoming hero
  .fromTo(
    nextHero,
    {
      x: 180,
      scale: 1.22,
      filter: "blur(18px)",
      opacity: 0,
    },
    {
      x: 0,
      scale: 1,
      filter: "blur(0px)",
      opacity: 1,
      duration: 0.72,
      ease: "expo.out",
    },
    "-=0.35"
  )

  // 3. Info
  .fromTo(
    info,
    {
      x: 70,
      opacity: 0,
    },
    {
      x: 0,
      opacity: 1,
      duration: 0.55,
      ease: "power3.out",
    },
    "-=0.40"
  )

  // 4. Thumbnails
  .fromTo(
    thumbnails,
    {
      y: 18,
      opacity: 0,
    },
    {
      y: 0,
      opacity: 1,
      duration: 0.35,
      stagger: 0.05,
      ease: "power2.out",
    },
    "-=0.25"
  );
```

This is the core animation recipe.

------------------------------------------------------------------------

# 33. If you want the result to look REALLY close

Use these additional techniques:

### 1. Separate foreground and background character images

``` text
foreground = sharp
background = oversized + blurred
```

### 2. Slight parallax

``` js
gsap.to(bgCharacter, {
  x: -20,
  duration: 0.9,
  ease: "power2.out",
});
```

### 3. Slight scale overshoot

``` js
gsap.fromTo(
  hero,
  { scale: 1.22 },
  {
    scale: 1,
    duration: 0.8,
    ease: "expo.out",
  }
);
```

### 4. Never make everything animate simultaneously

Use:

``` text
0.00s → background
0.05s → hero
0.25–0.40s → information
0.55s → thumbnails
```

This stagger creates hierarchy.

------------------------------------------------------------------------

# 34. Coding-agent prompt

Paste the following prompt into your coding agent (Antigravity / Cursor
/ Claude Code / similar):

``` text
Build a production-quality React + GSAP cinematic character carousel based on the provided reference video.

IMPORTANT:
Do NOT create a generic Swiper-style horizontal card carousel.

The UI must reproduce the reference animation architecture:

1. Full-screen character chooser scene.
2. Horizontal transparent character thumbnails/cutouts.
3. Active character selection ring.
4. Clicking a character transitions to a full-screen detail scene.
5. Selected character becomes a large foreground hero image.
6. Create a duplicate oversized background character image with blur and reduced opacity.
7. Foreground hero must animate:
   - x: approximately +180px to 0
   - scale: approximately 1.22 to 1
   - blur: approximately 18px to 0
   - opacity: 0 to 1
   - duration: approximately 0.75–0.9s
   - ease: expo.out
8. Background character must animate independently:
   - x: approximately -100px to 0
   - scale: approximately 1.3 to 1.12
   - blur: approximately 24px to 18px
   - duration: approximately 0.9s
9. Information panel enters slightly after the hero:
   - x: 80px to 0
   - opacity: 0 to 1
   - duration: 0.55–0.65s
   - ease: power3.out
10. Character thumbnails/stats enter with a small y translation and stagger.
11. Next/previous character transitions must use TWO hero layers:
    current hero + next hero.
12. Never hard-swap the hero image during an active transition.
13. Direction must change based on next/previous:
    next = positive x entry
    previous = negative x entry
14. Kill or prevent overlapping GSAP timelines.
15. Keep chooser and detail scenes mounted simultaneously so GSAP can transition between them smoothly.
16. Use React state only for semantic state:
    activeIndex, selectedCharacter, view.
17. Use GSAP refs for transform, opacity, blur, scale and animation timing.
18. Use gsap.context() and cleanup on unmount.
19. Use will-change: transform, opacity, filter.
20. Preload current/next/previous hero images.
21. Implement autoplay approximately every 3–3.5 seconds.
22. Pause autoplay during user interaction and restart after transition.
23. Add left/right controls.
24. Add keyboard support:
    ArrowLeft = previous
    ArrowRight = next
    Escape = return to chooser.
25. Add mobile responsive layout.
26. Add prefers-reduced-motion handling.
27. Keep the implementation componentized.

COMPONENTS:

src/components/character-carousel/
  CharacterCarousel.jsx
  CharacterChooser.jsx
  CharacterDetail.jsx
  CharacterRow.jsx
  CharacterInfo.jsx
  CharacterThumbs.jsx
  carousel.css

src/data/
  characters.js

Use semantic HTML and accessible buttons.

Use CSS transforms rather than animating left/top.

The visual hierarchy must be:

background
→ blurred character
→ sharp hero character
→ vignette
→ information panel
→ related thumbnails
→ controls

Do not use Framer Motion.

Use GSAP only for animation.

Before coding, inspect the existing project structure and preserve the existing React/Vite architecture.

Do not unnecessarily rewrite unrelated files.

First implement the static composition.
Then implement chooser → detail.
Then implement detail → next character.
Then implement detail → chooser.
Then implement autoplay.
Finally tune timing/easing and responsive behavior.

After implementation, test:
- next
- previous
- clicking a character
- rapid repeated clicks
- autoplay
- mobile viewport
- browser resize
- reduced-motion mode

The final result should feel like a cinematic Marvel-style character showcase, with the same animation language as the reference video: large hero image, depth blur, horizontal movement, scale transition, staggered information reveal, and smooth scene replacement.
```

------------------------------------------------------------------------

# 35. Final implementation sequence

Build it in exactly this order:

``` text
STEP 1
Static chooser

        ↓

STEP 2
Static detail scene

        ↓

STEP 3
Chooser → detail GSAP transition

        ↓

STEP 4
Two-layer hero system

        ↓

STEP 5
Detail → next character

        ↓

STEP 6
Background blur/depth layer

        ↓

STEP 7
Information stagger

        ↓

STEP 8
Thumbnail stagger

        ↓

STEP 9
Detail → chooser

        ↓

STEP 10
Autoplay

        ↓

STEP 11
Keyboard + touch

        ↓

STEP 12
Responsive/mobile tuning

        ↓

STEP 13
Performance + reduced motion
```

Do not try to implement all animations in one React component. The
**two-scene architecture + two hero layers + GSAP timelines** is the key
to reproducing the reference cleanly.
