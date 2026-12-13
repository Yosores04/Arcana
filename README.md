# ARCANA

### A Study in Digital Symbolism

> Where symbolism meets computation, and interaction becomes a medium for reflection.

## Overview

ARCANA is an interactive tarot reading web experience that explores the intersection of historical symbolism, creative coding, computational logic, and digital storytelling.

Inspired by the traditional Rider–Waite–Smith tarot deck, the project reinterprets the centuries-old practice of tarot reading through contemporary web technologies, cinematic animations, and immersive interface design.

Rather than presenting tarot through conventional static interfaces, ARCANA transforms the reading process into a deliberate interactive experience — from shuffling and selecting cards to discovering their symbolism and interpretations.

The project serves as an exploration of how software engineering and artistic expression can preserve, reinterpret, and communicate historical visual traditions through digital experiences.

## Design Philosophy

ARCANA is built around three fundamental principles:

- **Symbolism through interaction** — Transforming traditional tarot imagery and meanings into an engaging digital experience.
- **Art through computation** — Utilizing geometric structures, procedural ornamentation, and cinematic motion as artistic mediums.
- **Reflection through storytelling** — Connecting individual card interpretations into meaningful and contextually coherent narratives.

The visual direction draws inspiration from medieval manuscripts, traditional printmaking, occult geometry, gothic editorial design, and historical tarot illustrations.

Every transition, illustration, ornamental element, and interaction is intended to contribute to a cohesive atmosphere.

The interface itself becomes part of the storytelling experience.

## Key Features

- Complete traditional 78-card tarot deck
- Interactive card shuffling and selection
- Cinematic three-dimensional card reveals
- Multiple tarot reading spreads
- Upright and reversed card interpretations
- Context-aware reading generation
- Procedural geometric ornamentation
- Animated celestial diagrams
- Interactive tarot encyclopedia
- Personal reading journal
- Noir and Classic deck appearances
- Historical Rider–Waite–Smith illustrations
- Local reading persistence
- Performance-oriented animations
- Responsive desktop and mobile experience

## Visual Identity

ARCANA's visual identity is inspired by the contrasting qualities of engraved ink, weathered parchment, and historical manuscripts.

| Color | Hex | Role |
|---|---|---|
| Obsidian | `#101012` | Primary |
| Charcoal | `#242426` | Secondary |
| Dried Burgundy | `#593437` | Accent |
| Bone White | `#DCD9D0` | Supporting |
| Parchment | `#B8B4AA` | Supporting |
| Weathered Gray | `#777572` | Supporting |
| Ink Black | `#191919` | Supporting |

The visual composition emphasizes monochromatic imagery, ornamental framing, negative space, classical typography, and restrained cinematic movement.

The transition between dark obsidian environments and illuminated parchment surfaces establishes a visual distinction between exploration, discovery, and reflection.

## Technical Exploration

ARCANA serves as an exploration of several creative and technical disciplines:

- Algorithmic randomization
- Structured data modeling
- Procedural geometric design
- Interactive three-dimensional transformations
- SVG-based ornamentation
- Animation sequencing and interpolation
- Contextual interpretation systems
- Application state management
- Responsive interface architecture
- Digital asset optimization
- Creative frontend development

The project treats computational logic and artistic expression as complementary elements, ensuring that the reading system remains functional while maintaining a distinctive visual identity.

## Computational Approach

### Deck Randomization

The tarot reading system utilizes the Fisher–Yates shuffle algorithm to randomize the traditional 78-card deck.

Cards are selected without replacement, ensuring that each reading consists of unique selections.

Independent orientation assignments introduce upright and reversed interpretations while preserving the integrity of the randomized deck.

### Contextual Interpretation

Each tarot card is represented through structured metadata containing its classification, symbolism, keywords, orientations, and contextual meanings.

The interpretation engine considers:

- Selected tarot cards
- Card orientation
- Reading category
- Spread configuration
- Individual card positions
- Symbolic relationships

These elements are combined through structured interpretation templates to produce readings that reflect the selected cards and their positions.

### Procedural Geometry

The interface incorporates geometric structures inspired by historical astronomical instruments and esoteric diagrams.

These structures utilize concentric circles, radial symmetry, mathematical transformations, and rotational movement to establish an ornamental visual language.

### Interactive Animation

The reading experience is constructed around coordinated animation sequences.

Card movement, shuffling, selection, revelation, and interpretation transitions are designed to maintain spatial continuity throughout the experience.

Animation functions as a storytelling mechanism rather than a purely decorative addition.

## Reading Experience

The application organizes the tarot reading process into a sequence of interactive stages:

| Stage | Description |
|---|---|
| Intention | Establishing the subject of reflection |
| Shuffle | Randomizing the tarot deck |
| Selection | Interactively choosing cards |
| Revelation | Revealing illustrations and orientations |
| Interpretation | Exploring individual and combined meanings |
| Reflection | Recording personal insights and completing the reading |

Each stage contributes to the overall narrative and visual continuity of the experience.

## Technology Stack

| Technology | Purpose |
|---|---|
| React | Component-based interface development |
| TypeScript | Type-safe application architecture |
| Vite | Development environment and production builds |
| CSS 3D | Spatial card transformations |
| View Transition API | Animated scene handoffs |
| GSAP | Animation sequencing and cinematic transitions |
| SVG | Procedural geometry and ornamental illustrations |
| CSS | Visual styling and spatial transformations |
| JSON | Structured tarot card metadata |
| LocalStorage | Reading history and journal persistence |

## Performance Considerations

The project prioritizes visual fidelity while maintaining efficient rendering and responsive interaction.

Optimization strategies include:

- Optimized WebP tarot illustrations
- Responsive image resolutions
- Lazy loading of visual assets
- Lightweight SVG scene rendering
- Hardware-accelerated CSS transformations
- Reusable geometric structures
- Deferred loading of nonessential components
- Route-based code splitting
- Efficient animation lifecycle management
- Reduced-motion accessibility support

The application is designed to minimize unnecessary computational overhead without compromising its artistic direction.

## Getting Started

### Prerequisites

- Node.js 22 LTS (22.13 or later)
- npm
- A modern web browser

### Installation

Clone [Yosores04/Arcana](https://github.com/Yosores04/Arcana).

Navigate to the project directory.

Install the dependencies:

    npm ci

Start the development server:

    npm run dev

Open the local URL provided by Vite.

See the [development guide](docs/DEVELOPMENT.md) for the architecture, artwork tooling, and verification commands.

Cloudflare Pages setup, live security checks, and release recovery are covered in the [deployment guide](docs/DEPLOYMENT.md).

### Production Build

Generate a production build:

    npm run build

Preview the production build:

    npm run preview

## Artwork and Attribution

ARCANA draws upon the traditional Rider–Waite–Smith tarot deck, originally illustrated by Pamela Colman Smith and first published in 1909.

The project utilizes historical illustrations sourced from public-domain or appropriately licensed collections, digitally adapted to complement its monochromatic visual direction.

The original illustrations retain their historical symbolism and artistic composition, while ARCANA introduces its own interface design, ornamental geometry, card-back design, and interactive presentation.

Historical artwork sources include:

- Wikimedia Commons — Rider–Waite–Smith tarot collections
- The Pictorial Key to the Tarot — Arthur Edward Waite

Individual artwork sources, licensing information, and digital modifications are documented in [ATTRIBUTION.md](ATTRIBUTION.md).

## Purpose

ARCANA was created as a personal creative development project to explore how contemporary web technologies can reinterpret historical symbolism through meaningful digital interactions.

Beyond its functional implementation, the project represents an experiment in atmosphere, narrative, visual composition, and the relationship between computation and artistic expression.

It seeks to demonstrate how software can become a medium for exploring cultural imagery, communicating abstract concepts, and encouraging personal reflection.

Tarot interpretations within ARCANA are intended for entertainment, symbolic exploration, and self-reflection rather than factual predictions or professional guidance.

## Future Exploration

Potential areas for further development include:

- Expanded contextual interpretation systems
- Additional traditional tarot spreads
- Interactive exploration of historical tarot symbolism
- Alternative historical deck collections
- Personalized reading environments
- Enhanced journal and reflection tools
- Optional AI-assisted narrative interpretation
- Expanded offline accessibility
- Multilingual reading experiences

## Author

**Joshua James G. Yosores**

Software Developer · Creative Technologist

GitHub: [Yosores04](https://github.com/Yosores04)

---

Not every question requires a prediction. Sometimes, it simply requires a different perspective.

**ARCANA — Where symbolism meets computation.**
