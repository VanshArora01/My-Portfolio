# Vansh Arora’s portfolio

Open `index.html` directly or run `npm.cmd run dev` in this folder with Node.js 22 or newer and open [localhost on port 5173](http://localhost:5173). No package installation is required.

## Explore

- The short opening animation can be skipped by tapping, scrolling or pressing a key. Direct links go straight to their destination. Drag the portrait to turn it. Hover over the avatar, tap it or press Enter while it has focus to see the knight behind it.
- Scroll, swipe sideways, use the arrow keys or choose a destination from Map. The paper plane follows scroll progress and lands at Contact. Motion starts on and follows the visitor’s saved preference.
- In About, open the developer pass, separate the checkout layers and flip the medal to see each hackathon win.
- Use the four symbols to move between featured projects. The session restore, cards, radio and globe are local demonstrations. Open a case study to see the implementation and external links.
- Index lists all nine builds with filters. In Nexus, drag the sculpture to rotate it or select a service to change its form. Drag the records in Toolbox or use the arrow buttons. Select the centre record for its case study.

## Editing

| File | Purpose |
| --- | --- |
| `index.html` | Wordmark, navigation, biography, contact and dialogs |
| `site/portrait.js` | Avatar lighting, WebGL and software rendering |
| `site/hero-knight.js`, `site/knight.svg` | Portrait cutout and knight artwork |
| `site/nexus.js`, `site/nexus.css` | Code Nexus service picker and sculpture |
| `site/flight.js` | Paper plane path and landing curve |
| `site/intro.js`, `site/cover.css` | Opening animation and layered wordmark |
| `site/atlas.js`, `site/atlas.css` | Route geometry, map and project motion |
| `site/toolbox.js`, `site/toolbox.css` | Vinyl artwork, dragging and project links |
| `site/profile.js`, `site/profile.css` | Medal artwork and biography layout |
| `site/sky.js`, `site/orbit.css` | Blue sky, motion accents and shared styling |
| `site/journey.js` | Camera path, navigation, scrolling and pass controls |
| `site/projects.js` | Project information, four demonstrations and case studies |
| `site/portfolio.js` | Clock, common dialogs and contact form |
| `site/settings.js` | Public contact settings and motion preference |
| `site/style.css`, `site/journey.css`, `site/exhibits.css` | Base styles, physical objects, project layouts and dialogs |
| `public/Vansh_Arora_Resume.pdf` | Résumé for preview and download |

The optimized avatar mesh in `site/mesh.js` is ready to use. Run `node prepare-model.mjs` to regenerate it from the existing Avaturn file. The converter expects that model’s node names and geometry.

## Validate and build

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

Lint checks browser script syntax. Tests cover links, assets, geometry, project data, camera states, the medal, software rendering, motion preferences and routing. Serve the complete `dist` directory. Preview defaults to port 4173. The site includes redirects for older links and uses Google Fonts with system fallbacks.

The contact form posts to Web3Forms after the visitor presses Send. If delivery cannot be confirmed, the message stays in the form and a direct email link is shown.

The original React frontend remains under `src`. With its dependencies installed, run `npm.cmd run classic:dev` to inspect it separately.
