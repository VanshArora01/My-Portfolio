# Vansh Arora’s interactive portfolio

Open `index.html` directly for a quick preview. For the full experience use Node.js 22 or newer and run the following commands from the Frontend folder. No package installation is required for the new frontend.

```powershell
npm.cmd run dev
```

Open [localhost on port 5173](http://localhost:5173). If your system requests reduced motion the site begins in that mode. Select **Play motion** in the ribbon to enable the full sequence. The setting is saved for this origin.

## Finding your way around

- Drag or tap the avatar. With the portrait focused, use the left and right arrow keys to rotate it.
- Scroll through the notebook or use its action button. The phone layout follows one page at a time.
- Open the station doors, then choose a stop, drag the project panel or use its arrow controls. The full list is available through **All projects**.
- Press any toolbox key to read how it relates to a build. The V.A.I. key opens the assistant.
- Arcade includes Snake and Neural Hack. Use the onscreen buttons, arrow keys or WASD. Closing the dialog ends the game.

## Editing

| File | Purpose |
| --- | --- |
| `index.html` | Main content, navigation, hand-lettered signature, forms and dialog structure |
| `site/style.css` | Scene layout, mobile breakpoints, motion and type |
| `site/projects.js` | Nine projects, detail views, external links and artwork |
| `site/portrait.js` | Interactive mesh rendering, camera angles and lighting |
| `site/portfolio.js` | Scroll controls, toolbox, common answers, chat and message form |
| `site/arcade.js` | Both games and their controls |
| `site/settings.js` | Public endpoints, Web3Forms public access key and motion settings |
| `public/Vansh_Arora_Resume.pdf` | Résumé for preview and download |

The optimized geometry in `site/mesh.js` is ready to use. To regenerate it from the existing Avaturn file, run `node prepare-model.mjs`. The converter expects that model’s node names and geometry layout. WebGL handles rendering when available. A software triangle renderer supports devices without WebGL.

## Validate and build

```powershell
npm.cmd run lint
npm.cmd test
npm.cmd run build
npm.cmd run preview
```

Lint runs syntax checks on the active browser scripts. The tests validate local assets, anchors, geometry, project data, local answers and server routing. The build writes the static site to `dist`. The preview command uses port 4173 by default. Use `npm.cmd run preview -- --port 5173` when the development server is stopped and the backend allows localhost on port 5173.

Serve the complete `dist` directory. It includes redirects for the previous work, about, contact, terminal and résumé routes. For a custom backend, set the process environment variable `VITE_BACKEND_URL` before starting the server or building. The folder uses Google's Caveat and DM Sans with system fallbacks.

## Integrations

Known questions are answered locally. Other questions use the previously configured Groq proxy. Only put `GROQ_API_KEY` on the server. The contact form posts to Web3Forms after the visitor presses Send. If delivery cannot be confirmed, the message stays in the form and an email link is shown.

The original React UI remains under `src`. To inspect it separately with the original dependencies installed, run `npm.cmd run classic:dev` and open `classic.html`. The active build excludes that version.
