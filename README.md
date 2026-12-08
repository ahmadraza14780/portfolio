# Muhammad Ahmad Raza — Portfolio

A responsive student portfolio built with HTML, CSS, vanilla JavaScript and a Node.js backend. No npm packages are required.

## Requirements
- Node.js 18 or newer
- Visual Studio Code (recommended)

## Run in VS Code (Windows PowerShell)

1. Extract `muhammad-ahmad-raza-portfolio.zip`.
2. Open the extracted `muhammad-ahmad-raza-portfolio` folder in VS Code.
3. Open **Terminal → New Terminal**.
4. Run:

```powershell
node -v
npm -v
npm start
```

5. Open this address in your browser:

```text
http://localhost:3000
```

To stop the server, press `Ctrl + C` in the terminal.

## Development mode

Node's built-in watch mode restarts the server when server files change:

```powershell
npm run dev
```

## Project structure

```text
muhammad-ahmad-raza-portfolio/
├── public/
│   ├── assets/
│   │   ├── ahmad-portrait.webp
│   │   └── ahmad-illustration.webp
│   ├── index.html
│   ├── styles.css
│   └── app.js
├── data/
│   └── messages.json
├── package.json
├── server.js
└── README.md
```

## Full-stack contact form

- Front end: HTML, CSS and JavaScript.
- Back end: Node.js built-in HTTP server.
- API: `POST /api/contact`.
- Health check: `GET /api/health`.
- Validates fields, limits message size and applies a basic per-IP rate limit.
- Valid messages are saved locally in `data/messages.json`.
- The data folder is intentionally not served publicly.

**Important:** The contact form stores messages on the computer/server where the project runs. It does not automatically email them. Before publishing the website, use HTTPS and connect a proper hosted database or email provider, add production-grade rate limiting and spam protection, and keep secrets in environment variables.

## Personal details
The email, phone number, location and supplied images are included as requested. Check that all contact details are correct before publishing.

## Customise
- Edit text and sections in `public/index.html`.
- Change colours, spacing and layout in `public/styles.css`.
- Add interactions in `public/app.js`.
- Replace images in `public/assets/` while keeping the same filenames, or update the image paths in `index.html`.

The project cards are clearly described as example project ideas. Replace them with your actual completed projects, GitHub links and live demos when ready.
