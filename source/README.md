# City Rat source

The game itself is `../index.html`: one file, open it in a browser with WebGL 2.
This folder holds what it is built from.

- `src/` game code, starting at `main.js`
- `shell.html` page, menus and styles
- `tx/` textures, `geo.json` + `geo.bin.gz` models and animations, `rat.json` the rat
- `pack.py` joins everything into one file
- `CREDITS.txt` where the models and textures come from

To rebuild `../index.html` (needs Node.js and Python 3):

    npm ci
    npm run build
