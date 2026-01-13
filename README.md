# Starbake Ordering Log (Accessible Web App)

A simple, stylish, accessible ordering log for Starbake branches. Includes:
- Branch dropdown (5 branches)
- Product categories with quantity inputs
- Live summary (ready to paste into WhatsApp/group chat)
- Export to **TXT** and **PDF**
- Optional offline support (service worker)

## Branches
- Starbake - Bradford
- Starbake - Harrogate
- Starbake - Leeds
- Starbake - Huddersfield
- Starbake - Batley

## Run locally
You can open `index.html` directly, but for best results (service worker + fewer browser restrictions), run a tiny local server:

### Option A (Python)
```bash
python -m http.server 8000
```
Then open: `http://localhost:8000`

### Option B (Node)
```bash
npx serve
```

## Deploy on GitHub Pages
1. Create a new repo and upload these files.
2. In GitHub: **Settings → Pages → Deploy from branch**
3. Select your branch (e.g. `main`) and root folder.

## Notes
PDF export uses jsPDF loaded from a CDN. If you are completely offline and the CDN isn't cached yet, the PDF button will show a message. TXT export always works offline.
