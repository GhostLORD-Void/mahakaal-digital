# MAHAKAAL × GHOSTLORD — Art direction and design system

## Direction
A devotional-cosmic developer portfolio identity inspired by the supplied visual reference. The experience pairs a dramatic Mahakaal-inspired hero with credible, readable engineering content. The deity artwork is an original vector illustration rather than a copy of the reference screenshot.

## Visual tokens
- Near-black violet ink: #08050F; raised panels: #140B20 / #1B0D2B
- Primary text: #F7F2FB; muted text: #B6A9C4
- Electric violet: #B72CFF; deep purple: #7925F5; pink signal: #F04BFF; restrained red accent: #FF334D
- Display: Space Grotesk; body: DM Sans; metadata: JetBrains Mono; brush accent: Kaushan Script
- Content max width: 1320px; fluid gutters; mobile-first single-column hero below 760px

## Page structure
- Sticky glass navigation with Home, Projects, Skills, About, Blog and Contact anchors
- Cinematic two-column hero with original SVG cosmic artwork, brush headline, mantra, CTA and capability strip
- Focus ticker
- Featured APEX card and concise repository list
- Capability bento grid
- Four engineering principles
- Field-notes / blog introduction
- High-contrast purple contact panel and compact footer

## Interaction and accessibility
- Semantic landmarks, skip link, keyboard focus styles, aria-current navigation state
- Mobile disclosure menu closes on link selection and Escape
- Scroll progress and IntersectionObserver reveals
- Reduced-motion preference disables nonessential animation
- External links use noopener/noreferrer

## Implementation
Static HTML, CSS and vanilla JavaScript; no build tooling or runtime framework. Existing project summaries and repository destinations are retained. Social destinations that were not supplied as account URLs remain generic platform entry points and should be replaced with actual profiles when known.
