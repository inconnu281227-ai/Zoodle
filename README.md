# ZOODLE

Made for Hamida Falak. Developed by ABDUL KHALIQ.

A website that runs in the browser. It has no server, so GitHub Pages can host it as it is.

## Files in this folder

| File | What it is |
|---|---|
| index.html | The page structure. Open this one. |
| style.css | Colours, layout, animations and themes. |
| app.js | All the features: calendar, festivals, Learn, Discover, music, arcade, surprises, lock. |
| .nojekyll | Empty file that tells GitHub to serve the files exactly as they are. |
| README.md | This guide. |

Keep the four website files in the same folder. `index.html` loads `style.css` and `app.js` from that folder.

## How to publish on GitHub Pages (step by step)

1. Open https://github.com/inconnu281227-ai/Zoodle and sign in.
2. Delete the old files you no longer use (`app.js`, `style.css`, `auth.js`, `fest.js`, `extras.js`, `index.html`) if they are still there. You can skip this and just overwrite them.
3. Click **Add file > Upload files**.
4. Drag in **all five items** from this folder: `index.html`, `style.css`, `app.js`, `.nojekyll` and `README.md`. If `.nojekyll` is hidden on your computer, turn on "show hidden files", or skip that one; the site still works.
5. If GitHub asks you to replace a file with the same name, choose **Replace**.
6. Click **Commit changes**.
7. Go to **Settings > Pages**. Under "Build and deployment", choose **Deploy from a branch**, branch **main**, folder **/ (root)**, then click **Save**.
8. Wait 1 to 3 minutes, then open https://inconnu281227-ai.github.io/Zoodle/

If the page looks unstyled, the `style.css` or `app.js` file is missing from the repository root. Upload it again to the same place as `index.html`.

## Things to know

- **Password:** the lock screen stores only a SHA-256 fingerprint of the password, not the password. It is a privacy lock only. Anyone can read the page source.
- **Your data** (events, wishes, saved articles, watchlist, countdowns) is stored in each browser only. It does not sync between devices.
- **Birthday words:** edit `BIRTHDAY_REVEAL` near the birthday section of `app.js`.
- **Letters:** the two letters in the `LETTERS` list at the top of `app.js` are still template text. Replace them with your own words.
- **Internet features** (Wikipedia, Open Library, NASA picture of the day, Open-Meteo weather, YouTube search) need an internet connection.
- **Not yet included from the old site:** the Social corner, Daily life, Explore, the original music playlists, and the Hindi video library.

## Updating later

Open a file on GitHub, click the pencil icon, make the change, then click **Commit changes**. GitHub Pages updates automatically within a few minutes.
