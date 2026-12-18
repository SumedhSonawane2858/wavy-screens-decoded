# Why Do Screens Look Wavy When You Take a Photo of Them?

An interactive explainer about **Moiré patterns**: the wavy dark bands and false rainbow colors that appear when a camera photographs a screen.

It is a single web page that explains the idea step by step and lets you play with it as you read.

## What's in the explorable

1. **The problem.** A photo of a screen showing the effect, with a short plain-language introduction.
2. **Bright and dark bands.** Two small interactive diagrams show how screen pixels and camera sensor cells line up (bright) or fall out of step (dark).
   <p align="center">
     <img src="./images/diagram.png" alt="Alt text" width="250">
   </p>

3. **Two rulers.** A pure ruler demo with no screens involved. Ruler A has ticks every 10.0 mm and Ruler B every 10.5 mm, and you can watch the matching marks drift apart and wrap around.
   <p align="center">
     <img src="./images/rulers.png" alt="Alt text" width="250">
   </p>

4. **Spatial aliasing.** Plain-language definitions of pixel, resolution, frequency and sampling, with a diagram where a fine grid is sampled and produces a slow wave that isn't really there.
   <p align="center">
     <img src="./images/spatial-aliasing.png" alt="Alt text" width="250">
   </p>


5. **The rainbow effect.** A diagram showing red, green and blue sub-pixel stripes drifting out of phase.
   <p align="center">
     <img src="./images/rainbow.png" alt="Alt text" width="250">
   </p>

6. **Live Moiré Simulator.** A full-width canvas where you drag a camera sensor frame over a screen grid and change:
   - camera tilt (angle), camera distance (scale) and pixel density (grid pitch)
   - RGB sub-pixel mode and an anti-aliasing filter
   - quick presets: Giant Waves, Rainbow Swirl, Half-Off Edge, Perfectly Aligned, and Reset

   <p align="center">
     <img src="./images/main-simulator.png" alt="Alt text" width="250">
   </p>

## Built with

- **HTML5**, **CSS3** and **vanilla JavaScript** only.
- The HTML5 **Canvas 2D API** for every diagram and the simulator (drawn at the display's `devicePixelRatio`, so it stays sharp on Retina screens).
- No frameworks, no build step, no external libraries, no CDNs, and no web fonts (the page uses the system font stack).

## Project files

| File | Purpose |
| --- | --- |
| `index.html` | Page structure and all the explanatory text |
| `style.css` | Layout, colors and typography |
| `app.js` | The diagrams, the two-rulers demo and the live simulator |
| `problem-photo.jpg` | The photo shown in the "problem" section (see Credits) |

Keep all four files in the same folder.

## How to run

**Option 1: just open it.** Double-click `index.html`, or drag it into any modern browser (Chrome, Edge, Firefox, Safari). Nothing needs to be installed.

**Option 2: use a local server** (optional):

```bash
# from the project folder
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser.

If the photo doesn't appear, check that the file is named exactly `problem-photo.jpg` and sits next to `index.html`. A placeholder is shown until it is found.

## Credits

- **Photo:** "Librem 5 unboxing" by [Azdle](https://azdle.net/2019/11/librem-5-unboxing/), licensed under [CC BY-SA 2.0](https://commons.wikimedia.org/wiki/Special:Redirect/page/86459545), via Wikimedia Commons. The photo is cropped to fit its frame on the page. If you edit it further, note the changes, as the license requires, and keep the credit. Anything you build from it must be shared under the same license.
- **Live Moiré Simulator:** the simulator's code comes from `moire-explainer-v2.html`, a version supplied by the project author and used in this page with only styling changes.
- **Code assistance:** the page, the diagrams and the two-rulers demo were written with the help of [Claude](https://claude.ai) (Anthropic) from the author's brief.
- **Design:** the diagrams and the website's color theme were designed using [Canva](https://www.canva.com).
- **Concept explanations:** the ruler analogy and the explanation of why camera distance and tilt cause the effect were written by the project author and refined in conversation with Claude.
- **Fonts and libraries:** none. All typography uses the visitor's system fonts.

## License

The code in this project (`index.html`, `style.css` and `app.js`) is released under the [MIT License](LICENSE).

The photo `problem-photo.jpg` is **not** covered by the MIT License. It stays under its own license, [CC BY-SA 2.0](https://commons.wikimedia.org/wiki/Special:Redirect/page/86459545), as described in Credits.
