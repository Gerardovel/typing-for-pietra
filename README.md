# Learning for Jane

An English practice website for beginners, explained in Brazilian Portuguese. Momo, a cat tutor, remembers the words and brings them back before they are forgotten.

Each lesson has six words and five steps: meet the words, type, spell, speak and write. Words then go to a notebook with meanings in English and Portuguese, and come back for review after 1, 2, 4, 8, 16 and 35 days. A missed word starts again.

## Run it

There is nothing to install or build. Open `index.html`, or run a small server so the microphone works properly:

```
python3 -m http.server 8000
```

Then open http://localhost:8000. To host it, serve this folder as it is over HTTPS: no build command, output directory `/`.

## Change it

| To change | Edit |
| --- | --- |
| Lessons, words, translations | `data/lessons.js`, then run `node scripts/check-content.mjs` |
| Grammar explanations for each word of the examples | `data/grammar.js`, then run the same check |
| Momo's name, lines and conversations | `js/coach.js` |
| Review timing and saved progress | `js/store.js` |
| Voice and microphone | `js/speech.js` |
| Screens and exercises | `js/app.js` |
| Colours and sizes | `styles.css` |
| The drawing of Momo | `assets/` (two files, same drawing) |

Before pushing any change, run `node scripts/stamp.mjs`, so browsers load the new files on a normal reload.

To replace a lesson, move the old one to `RETIRED` in `data/lessons.js`. It leaves the site, but the words already learned from it stay in the notebook and in the reviews.

Changing an English word in `data/lessons.js` also resets its progress, because the word is its own id.

## Good to know

- Progress is saved only in the browser that was used. The Progresso page can download a copy and open it on another device.
- Speaking practice needs Chrome, Edge or Safari, permission for the microphone and an HTTPS address. Without them, the step becomes "listen and repeat".
- The browser's speech recognition may send the recorded audio to the browser's maker to turn it into text. This site does not store audio.
- Free writing is saved but the grammar is not corrected.
- Free AI chat with Momo can be added later. It needs a small server to keep the API key secret, so never put a key in these files.
