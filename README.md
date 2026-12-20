<div align="center">

<!-- animated header -->
<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&height=230&color=gradient&customColorList=12,6,2&text=Trace&fontSize=78&fontColor=11201c&fontAlignY=36&animation=fadeIn&desc=Image%20%E2%86%92%20SVG%20Studio%20%C2%B7%20native%20Android&descSize=20&descAlignY=58" alt="Trace — Image to SVG Studio" />

<!-- typing animation -->
<a href="https://github.com/">
  <img src="https://readme-typing-svg.demolab.com?font=Fira+Code&weight=500&size=19&duration=2800&pause=900&color=E86A4A&center=true&vCenter=true&width=640&lines=Drop+an+image.+Get+a+clean+vector.;Faithful+by+default.+Shapeable+on+demand.;100%25+offline.+Zero+uploads.+Zero+tracking.;Traced+beautifully." alt="Typing animation" />
</a>

<br/>

![Platform](https://img.shields.io/badge/Android-10%2B-9FD8CB?style=for-the-badge&logo=android&logoColor=11201c&labelColor=11201c)
![Kotlin](https://img.shields.io/badge/Kotlin-native-E86A4A?style=for-the-badge&logo=kotlin&logoColor=white&labelColor=11201c)
![Offline](https://img.shields.io/badge/Works-100%25%20offline-9FD8CB?style=for-the-badge&labelColor=11201c)
![Permissions](https://img.shields.io/badge/Internet%20permission-none-E86A4A?style=for-the-badge&labelColor=11201c)

**[Get the APK](#-get-the-apk) · [Features](#-what-makes-trace-different) · [How it works](#-under-the-hood) · [Customize](#-make-it-yours)**

</div>

---

## ✦ What is Trace?

**Trace turns any raster image — a photo, a sketch, a logo, a signature — into a crisp, scalable SVG, right on your phone.**

There is no server, no account, no upload. The whole tracing engine runs on-device inside a native Kotlin shell, so your images never leave your hands. Open it, drop an image, and the vector appears in a blink. Want it exactly as the image is? Stay in **As is**. Want to sculpt it? Open the **Mixer**.

> *Keep it exactly as it is — or open the mixer and shape it.*

---

## ✦ What makes Trace different

<table>
<tr>
<td width="50%" valign="top">

### 🪞 Two modes, one philosophy
**As is** gives you a faithful trace with an automatic threshold. Nothing is guessed, nothing is altered.
**Mixer** hands you the full control surface: tone, detail and style, live.

</td>
<td width="50%" valign="top">

### 🎚️ Live, not "apply and wait"
Every slider and switch re-traces as you move it. The before/after comparison updates in real time, so you *see* what each knob does.

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🔒 Private by construction
The app ships **without the internet permission**. It cannot phone home, even if it wanted to. *Nothing leaves your device.*

</td>
<td width="50%" valign="top">

### 🧩 Truly native shell
Not Capacitor. Not Cordova. A small, clean Kotlin `MainActivity` hosts the interface and adds real Android pieces: image picker, clipboard paste, and direct saving to Downloads.

</td>
</tr>
</table>

### Feature board

| | Feature | Details |
|---|---|---|
| 🖼️ | **As is mode** | Faithful trace, auto (Otsu) threshold, now with Smooth curves, Invert, Edge detect, Gradient ink, Ink colour and Preview paper |
| 🎛️ | **Mixer mode** | Threshold, Contrast, Brightness, Blur, Line weight, Simplify, Despeckle, plus every switch from As is |
| ✨ | **One-tap presets** | **Clean**, **Sketch**, **Bold** — instant starting points |
| ↔️ | **Before / after slider** | Drag the handle to compare original and SVG; double-tap to re-centre |
| 🌈 | **Gradient ink** | Fill the whole trace with a signature mint → coral gradient |
| 🎨 | **Ink colour** | Five curated swatches plus a free colour picker |
| 📄 | **Preview paper** | Auto, white, dark, or transparent checkerboard, so you judge the result on the right background |
| 📊 | **Live stats** | Dimensions, shape count, file size and trace time at a glance |
| 📤 | **Export your way** | Download **SVG**, copy the **SVG code**, save a **PNG**, or copy a CSS **Data URI** |
| 📋 | **Paste support** | Paste an image straight from the clipboard |
| 🌗 | **Light & dark** | Follows the system theme, with edge-to-edge layout, rotation and display-cutout support |
| 🔁 | **Reset** | One tap puts the current mode back to its defaults |

---

## ✦ Under the hood

Trace uses its own tracing pipeline, written in plain JavaScript and executed locally in the WebView. No libraries, no network.

```mermaid
flowchart LR
    A([🖼️ Image]) --> B[Scale to a working size]
    B --> C[Greyscale]
    C --> D[Blur · Contrast · Brightness]
    D --> E{Edge detect?}
    E -- yes --> F[Sobel edges]
    E -- no --> G
    F --> G[Threshold<br/>auto Otsu or manual]
    G --> H[Invert · Line weight]
    H --> I[Boundary tracing]
    I --> J[Despeckle]
    J --> K[Simplify<br/>Ramer–Douglas–Peucker]
    K --> L[Smooth curves<br/>quadratic Béziers]
    L --> M([✨ Clean SVG path])
```

**A few details worth knowing**

- **Adaptive resolution.** Small images are upscaled (up to 3×, toward ~1400 px) for smoother edges, and very large ones are scaled down for speed. The final SVG always keeps your original dimensions in its `viewBox`.
- **Auto threshold in As is.** Otsu's method picks the black/white split for you, clamped to a sane range so results stay faithful.
- **One compound path.** Shapes are written as a single path with `fill-rule="evenodd"`, so holes (the inside of an "O") stay holes.
- **Smart preview paper.** In *Auto*, the preview flips between light and dark paper depending on your ink colour, so a white ink never disappears.
- **Non-blocking.** Updates are debounced, with a gentle progress shimmer while it re-traces.

---

## ✦ Get the APK

> Requires **Android 10 (API 29)** or newer.

1. **Create a GitHub repo** and push this folder.
2. Build it in one of two ways:
   - **Tag a release** → the APK is attached to the Release as `release.apk`
     ```bash
     git tag v1.0.0 && git push origin v1.0.0
     ```
   - **Or run it by hand** → open **Actions → Build Android APK → Run workflow**, then download `release-apk` from the run.
3. **Install** it on your phone. Allow *"install unknown apps"* once if asked.

### 🔑 Keep updates installable *(recommended)*

Without secrets, every build is signed with a fresh key, so it can't update an older install. Create a keystore once and keep it safe:

```bash
keytool -genkeypair -keystore release.jks -alias trace -keyalg RSA -keysize 2048 -validity 10000
```

Then add these **repository secrets**:

| Secret | Value |
|---|---|
| `KEYSTORE_BASE64` | output of `base64 -w0 release.jks` |
| `KEYSTORE_PASSWORD` | store and key password (same value) |
| `KEY_ALIAS` | `trace` |

---

## ✦ Project map

```text
trace-android-main
├── app/src/main
│   ├── java/com/trace/svgstudio/
│   │   └── MainActivity.kt        # native shell: picker, paste, save, insets, theme
│   ├── assets/www/
│   │   ├── index.html             # interface
│   │   ├── style.css              # glass UI, motion, light/dark
│   │   ├── app.js                 # tracing engine + controls + export
│   │   └── logo.svg
│   └── res/                       # adaptive launcher icon, themes, colours
├── .github/workflows/android.yml  # build + sign + release.apk
└── README.md
```

<details>
<summary><b>📱 Native features in detail</b></summary>

<br/>

- **Image picker** through the system file chooser
- **Clipboard image paste** through a native bridge
- **Saves straight to `Downloads/Trace`** (SVG and PNG)
- **Edge-to-edge** layout that adapts to any screen, rotation and cutouts
- **Light / dark theme** following the system
- **Adaptive launcher icon** generated from `logo.svg`
- **No internet permission**, ever

</details>

<details>
<summary><b>🛠️ Build locally</b></summary>

<br/>

- JDK 17, Android SDK (compile/target SDK 35, min SDK 29), Gradle 8.10.2
- Open the folder in Android Studio and run the `app` module, or build from the command line with Gradle.
- Version name comes from the `VERSION_NAME` environment variable (defaults to `1.0.0`).

</details>

---

## ✦ Make it yours

<details>
<summary><b>🎨 Change the logo</b></summary>

<br/>

Replace all of these so the icon stays consistent everywhere:

1. `app/src/main/assets/www/logo.svg`
2. The inline logo inside `index.html`
3. The two vector files in `app/src/main/res/drawable/` (launcher icon)

</details>

<details>
<summary><b>🌈 Change the colour palette</b></summary>

<br/>

Trace's identity is a soft **mint → coral** gradient.

| Token | Colour |
|---|---|
| Mint | `#9FD8CB` |
| Coral | `#E86A4A` |
| Ink | `#11201C` |

Edit the gradient stops in `index.html` and the variables in `style.css`.

</details>

<details>
<summary><b>⚙️ Tweak the tracing defaults</b></summary>

<br/>

At the top of `app.js`:

- `D` holds the Mixer defaults, and `DA` the As is defaults.
- `PR` holds the **Clean / Sketch / Bold** presets.
- `C` defines each slider's label and range.

</details>

---

## ✦ Tips for great traces

| You want | Try |
|---|---|
| A faithful logo or signature | **As is**, nothing else |
| A pen-sketch look from a photo | Mixer → **Sketch** preset, or turn on **Edge detect** |
| Chunky, poster-like shapes | Mixer → **Bold**, or raise **Simplify** and **Line weight** |
| A cleaner result from a noisy scan | Raise **Despeckle** and add a little **Blur** |
| A colourful signature piece | Turn on **Gradient ink** |
| Light ink on a dark background | Pick a white ink and set Preview paper to **Dark** |

---

<div align="center">

### Made with care by **Akhil Rashed**

*Nothing leaves your device.*

<img width="100%" src="https://capsule-render.vercel.app/api?type=waving&height=120&color=gradient&customColorList=12,6,2&section=footer&animation=fadeIn" alt="" />

</div>
