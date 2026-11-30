# Smart Parking Using Artificial Intelligence

An intelligent parking system that combines **Machine Learning, Pathfinding, Fuzzy Logic and Computer Vision**, presented as an interactive website with a working mobile-app simulator.

- **Course:** AI3101 – Principles and Techniques of Artificial Intelligence
- **University:** Umm Al-Qura University
- **Supervisor:** Dr. Mohammed A. Alghamdi
- **Team:** Faris Saud AlMutairi · Mohammed Talei Asiri · Abdulmajeed Hussain Najjar

---

## What the system does

| Step | Technique | Role | Status in this website |
|---|---|---|---|
| Predict | **Random Forest** | Probability that each car park is *Available* (< 85 % full) at the arrival time | Actual model results, replayed |
| Navigate | **A-Star** | Shortest road route to every car park gate | Live execution in TypeScript |
| Recommend | **Fuzzy Logic** | Balances availability and distance into one priority score | Live execution in TypeScript (matches scikit-fuzzy) |
| Recognize | **CNN** | Reads Saudi licence-plate characters at the gate | Actual model results on test plates, replayed |

At 1:00 PM the nearest car park (South, 800 m) has only a 22.8 % chance of space, while Multi-Level (900 m) has 100 %. Fuzzy Logic recommends Multi-Level with a priority of 77.5.

## Website

| Page | Content |
|---|---|
| Home | Project summary, key figures, interactive Predict → Navigate → Recommend → Recognize pipeline |
| Algorithms | Definition, reason, inputs, outputs, method, results and an interactive figure for each technique (step-by-step A-Star, fuzzy playground with the original membership functions, CNN plate reader) |
| Dataset | Sources, cleaning and splitting steps |
| Results | Model comparison, CNN training log and per-class F1, distances, fuzzy scores, strengths, limitations, future work |
| Live Demo | Three-panel lab: AI Engine · phone app · live activity log, with 5 scenarios and Start / Pause / Resume / 1x–2x–4x / Reset / Full Screen |
| About Us | Project, team, goals, technologies, timeline |

English is the default language; Arabic is available from the navbar.

## Model results

**Random Forest** (Parking Birmingham, UCI)

| | |
|---|---|
| Records | 35,717 original, 601 removed (216 duplicates + 385 invalid), 35,116 used |
| Features | 34 (Hour, DayOfWeek, IsWeekend, Capacity, one-hot car park ID) |
| Split | 80/20 stratified; StandardScaler fitted on training data only |
| Accuracy | **94.11 %** (Decision Tree 94.09 %, KNN 93.56 %, Logistic Regression 86.89 %, baseline 87.92 %) |

**CNN** (Saudi License Plate Characters, Kaggle)

| | |
|---|---|
| Data | 593 plates, 3,827 characters, 27 classes |
| Split | by plate: 474 training / 119 testing plates |
| Network | 3 convolution blocks (32, 64, 128) + dense 128 + softmax 27 · 620,571 parameters, trained from scratch |
| Character accuracy | **97.55 %** (baseline 8.14 %) · macro F1 0.978 |
| Full-plate accuracy | **91.6 %** (109 of 119) |

**A-Star** distances: South 800 m · West 850 m · Multi-Level 900 m · North 1,000 m
**Fuzzy Logic** at 1:00 PM: Multi-Level 77.5 · West 42.8 · North 31.7 · South 21.1

## Datasets

- Parking Birmingham — UCI Machine Learning Repository: https://archive.ics.uci.edu/dataset/482/parking+birmingham
- Saudi License Plate Characters — Kaggle: https://www.kaggle.com/datasets/riotulab/saudi-license-plate-characters
- License Plate Digits Classification (prepared as a backup, not used): https://www.kaggle.com/datasets/aladdinss/license-plate-digits-classification-dataset

## Simulation limitations

- The campus map is illustrative. A-Star uses the same road graph and distances as our notebook.
- Random Forest and the CNN are **not run in the browser**; their saved outputs are replayed and labelled. Availability values for 8:00 AM and 4:00 PM other than South are simulated and marked with `*`.
- Gate counters and car park capacities are simulated.
- The indoor view (individual spaces, path to a space) is a **future simulation**: the current system counts cars at car park entrances and exits only.
- The CNN reads cropped characters; locating the plate in a full camera image is future work.

## Future work

- Train the prediction model on our own campus gate-counter data.
- Add a plate-detection model before the character CNN.
- Export the models (ONNX / TensorFlow.js) to run inside the app.
- Space-level guidance once per-space detection exists.

---

## Run locally

Requires [Node.js](https://nodejs.org) 18 or newer.

```bash
npm install
npm run dev       # http://localhost:5173
npm run build     # production build in dist/
npm run preview   # serve the build locally
```

## Deploy to GitHub Pages

1. Create a repository on GitHub and push this folder to the `main` branch.
2. In the repository, open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Every push to `main` runs `.github/workflows/deploy.yml`, which builds the site and publishes it at `https://<user>.github.io/<repo>/`.

The site uses `HashRouter` and a relative Vite `base` (`./`), so it works under any repository name and page refreshes never return 404.
The GitHub link in the navbar is filled in automatically during the Actions build from the repository name. For a local build, set `VITE_REPO_URL` (for example `VITE_REPO_URL=https://github.com/<user>/<repo> npm run build`); when it is empty the link is hidden.

## Project structure

```
src/
  algorithms/        A-Star (incl. step-by-step), fuzzy system, decision engine
  data/              campus road graph, model results, scenarios, plates (real test images)
  simulation/        car paths, turn-by-turn instructions, indoor layout, shared simulation store
  mobile/            the phone app (screens, map, smart gate, indoor view) with scoped CSS
  site/components/   website UI: layout, charts, graph explorer, visuals
  site/pages/        Home, Algorithms, Dataset, Results, LiveDemo, About
  i18n/              English / Arabic for the website
.github/workflows/   GitHub Pages deployment
```

Real model outputs live in `src/data/results.ts`, `src/data/scenario.ts` and `src/data/plates.ts`; each value is tagged as a model result or simulated, so real models can be connected later by changing these files.
