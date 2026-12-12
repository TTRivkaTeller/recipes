# My Cooking Collection · אוסף הבישולים שלי

Recipes kids love to make and eat — in English and Hebrew, side by side.

**Live site:** https://mycookingcollection.com

## How it works

- Every recipe is one file in the [`recipes/`](recipes) folder, e.g. `recipes/sprinkle-cookies.json`.
- Every photo is in [`assets/images/`](assets/images), named the same as the recipe, e.g. `assets/images/sprinkle-cookies.jpg`.
- When anything changes on `main`, GitHub builds the website automatically (see the **Actions** tab) and saves the finished site to the `gh-pages` branch. The live site updates about a minute later.
- The site itself is made by `build.mjs` from those files, plus `assets/styles.css` (the look) and `assets/app.js` (search, ×½/×2/×3 amounts, favourites, print and share). You never edit HTML.
- English and Hebrew always show together, side by side. Hebrew is right-to-left. There is no language switch.

## Add a new recipe

1. Open the `recipes` folder on GitHub and open a recipe similar to the new one.
2. Copy all its text.
3. Go back to the `recipes` folder → **Add file** → **Create new file**.
4. Name it with small letters and dashes, ending in `.json`, e.g. `banana-bread.json`. No Hebrew and no apostrophes.
5. Paste, then change the details (see below) and tap **Commit changes**.

The file name becomes the page address: `banana-bread.json` → `banana-bread.html`.

### What goes in a recipe file

Keep these keys, in this order:

```json
{
  "id": "banana-bread",
  "category": "baking",
  "dateAdded": "2026-12-09",
  "title": { "en": "Banana Bread", "he": "לחם בננות" },
  "description": { "en": "Soft and sweet.", "he": "רך ומתוק." },
  "time": { "en": "60 min", "he": "60 דקות" },
  "level": { "en": "Easy", "he": "קל" },
  "makes": { "en": "1 loaf", "he": "כיכר אחת" },
  "image": "assets/images/banana-bread.jpg",
  "ingredients": {
    "en": [ { "heading": "", "items": ["3 ripe bananas", "1/2 cup (120ml) oil"] } ],
    "he": [ { "heading": "", "items": ["3 בננות בשלות", "120 מ\"ל (1/2 כוס) שמן"] } ]
  },
  "steps": {
    "en": ["Mash the bananas.", "Mix everything and bake."],
    "he": ["מועכים את הבננות.", "מערבבים הכל ואופים."]
  },
  "tips": { "en": "Freezes well.", "he": "אפשר להקפיא." }
}
```

- **id** must match the file name (without `.json`).
- **category** must be `baking`, `mains` or `sides`.
- **dateAdded** is the day you add it, `YYYY-MM-DD`. New recipes get a "New" badge.
- **level** must be one of: `Very Easy` / `קל מאוד`, `Easy` / `קל`, `Medium` / `בינוני`.
- **ingredients**: use several groups with a `heading` (like `"For the dough"`) when a recipe has parts; leave `heading` empty otherwise. Start each ingredient with its amount (`2 cups flour`) so the ×2 buttons can work it out.
- **steps**: one line per step, in order. Each step shows with its own big number.
- **English and Hebrew lists must be the same length, in the same order** (ingredients and steps), so the rows line up side by side.
- **tips**: one short sentence each, or `""` if there are none.
- **image**: `assets/images/<id>.jpg`, a landscape 4:3 photo about 1152 px wide and under 250 KB, with the dish in the middle. Leave it as `""` if there's no photo yet; the recipe gets a colourful tile instead.
- Watch the commas and quote marks — if the build fails, the **Actions** tab shows which file has the problem.

## Try it on a computer

```
node build.mjs
python3 -m http.server -d _site
```
Then open http://localhost:8000.
