# Spacecraft-3D

A realistic 3D simulator of a spacecraft and the solar system, made for learning. The plan and the progress are in [`claude-workspace/`](claude-workspace/README.md).

At present it shows one thing: the ring of the *Insaloft Spravel*, turning four times a minute in sunlight.

## To open it

You need only a browser. Nothing is installed, and no internet is used. Double-click `play/index.html`, or, in this folder:

```bash
xdg-open play/index.html
```

`xdg-open` asks Debian to open a file with whichever program you have chosen for its kind; for a web page, that is your browser.

To measure what your computer can draw, open `play/measure.html` in the same way. It takes about a minute.

To fetch the newest version first:

```bash
git pull
```

`git pull` downloads the changes made since your last copy and applies them to your folder.

## To work on the code

This part needs Node.js, the program that runs JavaScript outside a browser. Debian 13 supplies version 20.19. The build tool accepts it; the test tool officially asks for 22.12 or later.

| Command | What it does, and why |
|---|---|
| `sudo apt install nodejs npm` | Installs Node.js, and `npm`, which fetches the libraries we use |
| `npm ci` | Downloads those libraries into `node_modules/` (about 125 MB), in exactly the versions listed in `package-lock.json`, so that your copy and mine are identical |
| `npm test` | Runs every physics test |
| `npm run check` | Reads all the code for mistakes of type, without running it |
| `npm run dev` | Shows the program at a local address, and refreshes it whenever you save a file. `Ctrl` + `C` stops it |
| `npm run build` | Checks the code, then packs everything into single files: `play/index.html` and `play/measure.html` |

The parts of the program are described in [`src/README.md`](src/README.md).
