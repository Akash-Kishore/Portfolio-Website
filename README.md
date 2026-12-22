# Akash Kishore, portfolio

My portfolio website: quantum computing and applied machine learning projects, research, achievements and résumé, set in a hand-coded watercolour world.

**Live site: [akash-kishore.netlify.app](https://akash-kishore.netlify.app)**

![The landing page: a watercolour planet with five moons above an observatory](docs/landing.webp)

## What's inside

- **Projects.** Five projects on a turning rack of engraved covers. Each one opens into its own page with the problem, what I built, the tech stack, the results and the limits.
- **Research.** Three questions, each with a short answer and a link to the study.
- **Achievements, experience, certifications, skills and education.** Every certificate links to the issuer's own page.
- **Extracurriculars and hobbies.** One pinned window with a brass armillary sphere that turns as you scroll.
- **Résumé.** A web version, and the PDF to download.

![Projects, achievements and extracurriculars](docs/sections.webp)

## How it's made

| Part | Built with |
| --- | --- |
| Site | Next.js 16 (App Router), React 19, TypeScript |
| Styling | Plain CSS, no framework |
| Landing page painting | WebGL 2 with a hand-written shader that draws the ink, then lets the paint spread |
| Armillary sphere | Canvas 2D, drawn ring by ring in depth order |
| Scrolling | Lenis |
| Artwork | Generated in Python with NumPy, OpenCV, Numba and Pillow |
| Hosting | Netlify |

There are no 3D or animation libraries. Phones get smaller artwork, animations ease off when nothing is moving, and visitors who ask for reduced motion get a still version. Browsers without WebGL see a flat picture of the same scene.

![The site on a phone](docs/phone.webp)

## Run it yourself

You need Node.js 20.9 or newer.

```bash
npm install
npm run dev
```

Then open http://localhost:3100. For the finished version, run `npm run build` and then `npm start`.

## Where things live

```
app/                  Pages: home, one page per project, résumé, and the picture shown with shared links
components/scene/     The landing page painting and the armillary sphere
components/sections/  Projects, medals, and the extracurriculars window
components/ui/        Navigation, loading screen, cursor, page transitions, charts
lib/content.ts        Every fact and project on the site
public/               Artwork, project covers and the résumé PDF
art/                  Python scripts that paint the artwork
```

To update the text, edit `lib/content.ts`. To update the résumé, replace `public/Akash_Kishore_Resume.pdf` with a file of the same name.

Netlify publishes every push to `main`, usually within a minute or two.

<details>
<summary>Repainting the artwork</summary>

The finished pictures are already in `public/`, so this is only needed to change them.

```bash
pip install numpy opencv-python numba pillow
python art/scene.py             # the landing page layers
python art/grounds.py           # section backgrounds and torn edges
python art/stills.py            # the flat picture and the night view
python art/small.py             # half-size layers for phones
python art/covers.py <folder>   # the project covers; the folder holds working files
```

`art/covers.py` uses Microsoft Edge on Windows to set the lettering. Change `EDGE` at the top of the file to use another Chromium browser.

</details>

## Contact

[Email](mailto:dsce.akashkishore@gmail.com), [LinkedIn](https://www.linkedin.com/in/akashkishore/), [GitHub](https://github.com/Akash-Kishore), [Blog](https://beyond-the-bit.hashnode.dev/)

© 2026 Akash Kishore
