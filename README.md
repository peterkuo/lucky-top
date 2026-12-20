# Lucky Spinning Top

*3D Fortune-Telling Spinning Top*

[Open Lucky Spinning Top](https://peterkuo.github.io/lucky-top/) · [Web Apps directory](https://peterkuo.github.io/webApps/)

**Lucky Spinning Top** brings an eight-sided brass top to your phone, tablet or desktop. Flick across the wood or tap once. When the top settles on its side, read the wish on its upper face.

- Swipe left or right. A faster flick spins longer. Flick again to speed it up, or flick against the spin to slow or reverse it.
- Tap while spinning to bring the top to rest. Tap or flick again to start over. On a computer, drag with a mouse, use the arrow keys, or press Space or Enter.
- Toggle sound with the speaker. Help (?) pauses the spin and lets you change language without losing your result. Locking the screen or leaving the app pauses movement and sound. Silent mode and device support can limit sound or vibration. If audio fails, you can keep playing. Toggle sound off and on to try again.
- The full spin plays even with reduced motion enabled. This setting removes text fades and suppresses vibration. Tap again to slow the top down at any time. No account or motion sensors are required.

The grip, jade cap, engraved octagon and point form one closed triangle mesh. A single rotation moves the entire top under a fixed camera. WebGL handles depth and occlusion. If WebGL is unavailable, a software renderer draws the same mesh with a depth buffer. The walnut, metallic finish, engraving and sound are generated locally.

The simulation advances in 1/180-second steps. It models drag, wobble, rim contact, sliding and rocking with an approximation of rigid-body dynamics. Small variations in release angle and speed give different results. This is a toy for relaxation, with no guarantee of equal odds or predictive power.

## Page views

On the official site, [GoatCounter](https://www.goatcounter.com/help/privacy) counts online page visits under the fixed path `/lucky-top/`. The request uses a fixed title and a random cache buster. It excludes URL parameters, fragments, user input and actions. Local previews, offline launches and downloaded files skip counting.

## Updates and offline use

Browser tabs check for a new release each time you open or reload the page. An installed app keeps a separate copy. Use **? → Check for updates and install** in the installed app to upgrade it. A successful update opens immediately only if you have yet to spin, Help is still open and the app is in the foreground. Otherwise, your spin or wish stays on screen and the update takes effect on the next launch. If an update fails, the previous complete copy remains available.

After a successful first load and cache setup, both modes can use their last complete copy offline. If Help warns that offline access is unavailable, download the HTML while connected. Clearing site data can remove cached versions.

To keep a version, download its offline HTML before updating. The saved file stays on that version even when connected to the internet. Keep the old file and download a new copy after updating the website.

With the page focused, use Ctrl+S, ⌘S or **? → Download offline HTML**. Open the saved file in a browser with JavaScript enabled. Download it again for updates.

For iPhone and iPad, use Safari’s Share menu and Add to Home Screen. For Android phones and tablets, open Chrome’s menu and choose Install or Add to Home screen. Launch once online to cache the app.

Automatic uses the browser’s primary language or English if unsupported. Choose from 18 languages. The interface, engraving, wish and home screen name follow that choice. Language and sound preferences are stored locally when available. No spin history is recorded. Installation and automatic offline caching require HTTPS or localhost. On a plain HTTP network preview, use the HTML download for offline use.

## Version history

Open Help (?) and expand **Version history** while online. The three most recent older releases appear first. Choose **Open** to try a fixed version in a separate tab or **Download** to keep its standalone HTML. Each release has separate preferences. Your current tab and installed version stay in place.

On an authorized release, `node tools/publish.mjs` archives the previous published build and keeps the preview number. Verify the previous deployment first. To backfill a reviewed release, run `node tools/history.mjs <full-commit-id>` with its confirmed Git ID on the history of `origin/main`. Check the resulting `history/index.json`, matching HTML, license and isolated storage. Exclude unsafe versions in `tools/blocked-versions.json` and remove their files and index entries.

## Development

Use Node.js 22.15+ or 24+ and Git. Run from the project root.

```sh
node tools/prepare-preview.mjs
node --test tools/verify.mjs tools/top.test.mjs
node tools/preview.mjs
```

The app runs without external packages. To regenerate icons and localized installation metadata use `node tools/icons.mjs` and `node tools/manifests.mjs`, then prepare the preview again. With Playwright available to Node and Edge installed, run `node tools/browser-test.mjs http://127.0.0.1:4173/` in another terminal. The optional test uses an isolated browser profile and saves a test download in a fresh temporary directory.

Check that origin/main reflects the last push. The first preview uses v001. Changes after a release use its next number. Starting the preview server also prepares the version and offline build. Repeat the preparation command after edits to regenerate the download without advancing the number. An unchanged published checkout keeps its original version.

Open [the preview](http://127.0.0.1:4173/). A different port can be passed as the last argument. After release authorization, use `node tools/publish.mjs` on clean main with the confirmed origin. Keep the 18 names in `tools/directory-names.json` in sync with `locales.js`. The publisher always checks the names before archiving or pushing and verifies the preview number against the remote. The publisher uses the sibling webapp-kit and webApps checkouts and authenticated GitHub CLI to verify the public deployment and update the shared directory. Retry the same command after fixing a failed sync. Check the live UI separately.

## Author and license

I write under the pen name TaiOne, which sounds like Taiwan. If these little tools make your day a bit easier, I hope they’ll bring Taiwan a little closer to your heart.

[MIT License](LICENSE) · [Handoff](docs/HANDOFF.md)
