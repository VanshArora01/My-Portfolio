# Vansh Arora — Full-Stack Developer & AI Engineer

The portfolio opens with an interactive 3D portrait and follows a scroll-controlled notebook, a nine-stop project gallery, an interactive keyboard and a contact section. The floating navigation also opens two arcade games.

## Run locally

With Node.js 22 or newer, run these commands in PowerShell from this folder.

```powershell
Set-Location Frontend
npm.cmd run dev
```

Open [the portfolio](http://localhost:5173/). The current frontend uses browser APIs and the Node.js standard library. It runs without installing frontend dependencies. Click **Play motion** if your system starts in reduced-motion mode.

For build commands, content locations, controls and the previous React version, see the [frontend guide](./Frontend/README.md).

## Services

The frontend uses the existing hosted chat service by default. Common portfolio questions also work offline. To run the Express proxy locally, use a separate terminal.

```powershell
Set-Location Backend
npm.cmd ci
npm.cmd run dev
```

Create `Backend/.env` from `Backend/.env.example` if it does not exist. Keep the Groq API key there. The service uses port 5000 by default. The current endpoint is `POST /api/groq-chat` and the model is configured in `Backend/index.js`. Set `FRONTEND_URL` to the deployed frontend origin when it changes.

To connect the local frontend to the local proxy, set `$env:VITE_BACKEND_URL = "http://localhost:5000"` in the frontend terminal before starting the frontend server. Use `http://localhost:5173` as the browser origin.

The direct contact form uses Web3Forms. Verify delivery and the live chat connection under your production domain before announcing a launch.
