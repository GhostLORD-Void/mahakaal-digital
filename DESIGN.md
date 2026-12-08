# VOID / SIGNAL — Design system

## Direction
A technical editorial identity for GhostLORD / VOID. The design keeps the existing dark, independent-builder character while replacing the generic neon-tech treatment with a more tactile, deliberate system: ink-black surfaces, warm off-white type, acid-lime signal accents and controlled ultraviolet.

## Reference study
- Existing source: https://ghostlord-void.github.io/mahakaal-digital/
- Awwwards craft references researched: editorial scale, typography-led hierarchy, purposeful motion, restrained color, tactile texture and narrative-led project presentation.
- Reference reading: https://github.com/juliobsz/skills/blob/main/awwwards/references/art-direction.md
- Reference reading: https://www.behance.net/gallery/249940813/Sirnik-Studio-A-Premium-Webflow-Portfolio

## Tokens
- Ink: #09090D; elevated surface: #101016 / #17171F
- Paper: #F3F0E9; muted: #AAA6B2; quiet: #77737F
- Signal lime: #C6F36A; ultraviolet: #8768F7
- Display: Space Grotesk; body: DM Sans; metadata: JetBrains Mono
- Layout: 1280px max content width; fluid gutters; 12px card gaps
- Motion: 200–700ms ease-out reveals, slow orbital SVG rotation, continuous marquee; all non-essential motion disabled for prefers-reduced-motion.

## Layout and components
- Sticky glass header with compact nav and mobile disclosure menu
- Editorial hero with two-column copy/artwork split and a bespoke orbital SVG
- Repeating focus ticker
- Featured APEX project with custom CSS visual, followed by concise project index
- Asymmetric capability bento grid
- Principles as a four-row editorial list
- High-contrast lime contact panel
- Minimal footer and reading progress indicator

## Interaction and accessibility
- Semantic landmarks and heading hierarchy; skip link and visible keyboard focus
- Mobile navigation closes on link selection and Escape
- IntersectionObserver reveal transitions with a no-motion fallback
- Scroll progress and active-section navigation
- Copy GitHub handle feedback; clipboard failure remains understandable
- No cursor replacement, autoplay media or WebGL dependency
- External links open in a new tab with noopener/noreferrer

## Implementation
Static HTML, CSS and vanilla JavaScript. No build step or runtime framework. Fonts are progressive enhancements; system fallbacks remain available. Existing project descriptions, repository URLs, avatar and site metadata are retained.
