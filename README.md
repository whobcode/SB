# Script Browser

**Category**: Web Frontend

An interactive web catalog for browsing, searching, and discovering Python scripts with AI-powered recommendations.

## Features (Planned)
- Browse scripts by category (social, util, data, crypto, etc.)
- Full-text search with AI semantic matching
- Script similarity recommendations
- Usage examples and documentation viewer
- Contribution tracking and statistics
- Code preview with syntax highlighting

## Tech Stack
- React/Vue + Tailwind CSS
- Cloudflare Vectorize for semantic search
- Workers AI for recommendations
- Prism.js for syntax highlighting

## Getting Started

```bash
npm install
npm run dev
```

## Project Structure

```
SB/
├── src/
│   ├── components/     # UI components
│   └── data/           # Script metadata
├── data/
│   └── scripts.json    # Script catalog
├── public/
└── package.json
```

## License

MIT
