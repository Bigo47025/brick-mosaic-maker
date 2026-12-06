<div align="center">

<a href="https://bigo47025.github.io/brick-mosaic-maker/"><img src="docs/hero.png" alt="Brick Mosaic Maker screenshot" width="100%"></a>

# Brick Mosaic Maker

**Photo in, buildable pattern out: a small palette, piece counts and a printable pattern.**

<a href="https://bigo47025.github.io/brick-mosaic-maker/"><img alt="Live demo" src="https://img.shields.io/badge/Live_demo-open-ef4444?style=for-the-badge&logo=githubpages&logoColor=white"></a>
<img alt="JavaScript" src="https://img.shields.io/badge/JavaScript-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black">
<img alt="Canvas" src="https://img.shields.io/badge/Canvas-E34F26?style=for-the-badge&logo=html5&logoColor=white">
<a href="LICENSE"><img alt="MIT License" src="https://img.shields.io/badge/License-MIT-3fb950?style=for-the-badge"></a>

### [Open the live app →](https://bigo47025.github.io/brick-mosaic-maker/)

</div>

Turn a photo into a brick-style or fuse-bead pattern with a small palette. See the piece counts, the finished size, and print a pattern with row and column numbers that you can build from.

## Features

- Upload a photo, or try a built-in sample
- Choose **brick studs** (8 mm spacing) or **fuse beads** (5 mm)
- Choose a width from **16 to 96 pieces**, with an optional square crop
- Pick one of **six palettes**: Brick colors (24), Bead colors (24), Retro 16, Cosmic sunset (10), Pastel (12), Grayscale (6)
- Cap the number of colors, and tune saturation and contrast so a small palette still looks good
- Turn on **dithering** to mix colors with texture
- Get **piece counts per color**, finished size in cm and inches, and how many baseplates or pegboards you need
- **Print the pattern**: an overview page with a color legend, then 16 × 16 sections with symbols, numbered rows and columns, and a heavier line every 5 cells
- Download the preview PNG, the pattern CSV, or the counts CSV

## Screenshots

All examples are original drawings made for this project, run through the app.

| Brick studs, 48 wide, 12 colors | Cosmic sunset palette, 64 wide |
| :---: | :---: |
| <img src="docs/screenshots/alien-bricks.png" width="340" alt="Cowboy alien as a brick mosaic"> | <img src="docs/screenshots/mesa-bricks-sunset.png" width="340" alt="Desert sunset as a brick mosaic with the sunset palette"> |

| Fuse beads with dithering, 40 wide | A 16 × 16 section of the printable pattern |
| :---: | :---: |
| <img src="docs/screenshots/planet-beads-dither.png" width="340" alt="Ringed planet as a fuse-bead pattern"> | <img src="docs/screenshots/print-page.png" width="340" alt="Printable pattern page with numbered rows and columns and a color legend"> |

## How it works

1. The photo is center-cropped and shrunk so **one pixel equals one piece**.
2. Saturation and contrast are adjusted a little, because small palettes need punchier colors.
3. Every pixel is matched to the **closest palette color in CIE Lab space**, which follows what the eye sees better than plain RGB.
4. If you set a color cap, the app keeps the colors the photo uses most and matches again.
5. With dithering on, Floyd-Steinberg error diffusion spreads the match error to neighbors.
6. Each used color gets a symbol (A is the most-used color), and the pattern is cut into 16 × 16 printable sections.

The math is in [`assets/js/bricks.js`](assets/js/bricks.js) with no page code, so it also runs in Node. The page itself is in `assets/js/app.js`.

### Printing

Press **Print pattern**, or use your browser's print command. A print stylesheet hides the controls and prints one section per page. Turn on "background graphics" in the print dialog if you want the color tints.

## Privacy

Your photo is read by your browser and never uploaded. There is no server.

## Tech

- JavaScript
- HTML5 Canvas
- No build step, no framework, no server: static files on GitHub Pages

## Run locally

```sh
git clone https://github.com/Bigo47025/brick-mosaic-maker.git
cd brick-mosaic-maker
```

```bash
python3 -m http.server 8000     # then open http://localhost:8000
```

## Project structure

```text
brick-mosaic-maker/
├── assets/
│   ├── css/  # styles
│   │   └── styles.css  # The look, including the print stylesheet
│   ├── img/  # icons and images
│   │   └── icon.svg
│   └── js/  # app code
│       ├── app.js  # Photo loading, drawing, pattern pages, downloads
│       └── bricks.js  # Palettes, color matching, counts, pattern and CSV output
├── docs/  # Screenshots used here
│   ├── screenshots/  # screenshots used in this README
│   │   ├── alien-bricks.png
│   │   ├── mesa-bricks-sunset.png
│   │   ├── pattern-section.png
│   │   ├── planet-beads-dither.png
│   │   ├── print-page.png
│   │   ├── studio-beads.png
│   │   └── studio.png
│   ├── hero.png  # README hero image
│   └── social-preview.png  # 1280×640 link preview image
├── samples/  # Original sample drawings and the script that makes them
│   ├── make_samples.py
│   ├── sample_alien.png
│   ├── sample_mesa.png
│   └── sample_planet.png
├── index.html  # The page
├── LICENSE  # MIT
└── README.md
```

## Notes and limits

### Notes

Color names are generic. This is an independent project and is not affiliated with LEGO, Perler or any other toy brand. Color matching is approximate, so check real pieces against your screen before you buy a lot of anything.

## License

Released under the [MIT License](LICENSE).

MIT. See [LICENSE](LICENSE).
