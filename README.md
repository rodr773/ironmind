# IronMind

**Play. Learn. Think. Improve.**

IronMind is a browser-based collection of logic and brain-training games. Each game includes a Learn tab with beginner-friendly instructions and a practical tip.

## Included games
- Chess — legal move handling through chess.js, with a basic computer opponent.
- Sudoku — starter grid with input and row/column duplicate checks.
- Memory Match — find eight pairs.
- Tic-Tac-Toe — play against a simple computer opponent.
- 15 Puzzle — slide tiles into numerical order.
- Mini Nonogram — solve a small picture-logic grid.

## Run locally
The app uses JavaScript modules. The chess library is loaded only when Chess is opened, so the other game menus and games remain available if that library cannot load. Use a local server:
```bash
python -m http.server 8000
```
Then visit http://localhost:8000.

You can also use the VS Code Live Server extension.

## Publish with GitHub Pages
1. Create a public repository named `ironmind` on GitHub.
2. Upload `index.html`, `style.css`, `app.js`, and `README.md` to the repository root.
3. Go to Settings → Pages.
4. Set Source to Deploy from a branch, choose `main` and `/(root)`, then Save.
5. Your site will be available at `https://YOUR-USERNAME.github.io/ironmind/`.

## Tech
HTML, CSS, JavaScript ES modules, chess.js.

## Project status
This is an initial MVP intended for learning and iteration. The chess opponent is intentionally lightweight, and Sudoku/nonogram are starter implementations rather than full puzzle-generation systems.
