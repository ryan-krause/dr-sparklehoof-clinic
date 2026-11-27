# Dr. Sparklehoof's Animal Clinic — iPad Pro (4th Gen) Handover Guide

## 1. Repository & Branch Status
- **Workspace**: `/Users/ryankrause/Documents/doctorgame`
- **Active Branch**: `ipad-pro-4th-gen` (branched from `main` at `84a0796`)
- **Verified Build**: `xcodebuild` (`-sdk iphoneos`, `arm64`) passes cleanly with all web assets bundled offline inside `DrSparklehoofClinic.app/web/`.

---

## 2. Installing on Your iPad Pro (4th Generation)

### Prerequisites
- Mac with **Xcode** installed (verified on Xcode 27.2 / iOS SDK 27.2).
- **iPad Pro (4th generation)** running iPadOS 16.0+ connected via USB-C.
- An Apple ID signed into Xcode (**Xcode → Settings → Accounts**).

### Steps
1. **Open the Xcode project**:
   ```bash
   open /Users/ryankrause/Documents/doctorgame/ios/DrSparklehoofClinic.xcodeproj
   ```
2. **Select your Signing Team**:
   - Click **DrSparklehoofClinic** at the top of the left Project Navigator.
   - Select the **DrSparklehoofClinic** target → **Signing & Capabilities**.
   - Keep **Automatically manage signing** checked and pick your Apple ID under **Team**.
   - *(Optional)* If Xcode says the bundle identifier is already taken, change **Bundle Identifier** (`com.ryankrause.drsparklehoofclinic`) to any unique reverse-DNS string.
3. **Choose your iPad Pro & Run**:
   - Connect your **iPad Pro (4th generation)** via USB-C and unlock it (tap **Trust** if prompted).
   - Select your iPad Pro in Xcode's top destination toolbar.
   - Press **⌘R** (Run) to build and install.
4. **First-time Developer Trust (if using a free Personal Team Apple ID)**:
   - On the iPad, open **Settings → General → VPN & Device Management**, tap your Apple ID under *Developer App*, and tap **Trust**.
   - Launch **Dr. Sparklehoof** from the iPad Home Screen!

---

## 3. Architecture & Single-Source Web Sync
You never need to duplicate HTML/CSS/JS files for iPad builds. The Xcode target includes a **`Sync Web Assets`** Run Script build phase that automatically copies the root web files into the `.app` bundle on every build:

- **Web Game Source (Single Source of Truth)**:
  - `index.html` — Viewport, safe-area meta tags, full-screen canvas stage, and upper-left wooden Patient Care HUD.
  - `style.css` — Pastel clinic theme, `100dvh` safe-area layout, `touch-action: none` / `-webkit-touch-callout: none` for iPad touch ergonomics.
  - `js/canvas.js` — Interactive 2D exam room (Dr. Sparklehoof, 8 animal patients, 4 slide-out drawers, wood headwall vitals console, draggable X-ray scanner + wall lightbox, floor hold-to-inflate helium balloon tank, interactive 6-step magic shot, toy box, coat rack, counter props).
  - `js/clinic.js` — 20 tools, 8 animal species with realistic vitals, and 16 guided cases.
  - `js/audio.js` — Pure Web Audio procedural sound effects (zero external audio files).
  - `js/app.js` — Game state controller, `localStorage` persistence, and HUD synchronization.
- **Native iPadOS Wrapper (`ios/`)**:
  - `ios/DrSparklehoofClinic.xcodeproj` — iPad-only (`TARGETED_DEVICE_FAMILY = 2`), iPadOS `16.0+`, `arm64`, Landscape Left/Right.
  - `ios/AnimalClinic/AppDelegate.swift` — Configures `AVAudioSession (.playback)` so Web Audio plays reliably even with Silent Mode on, and locks landscape orientation.
  - `ios/AnimalClinic/ClinicWebViewController.swift` — Full-screen offline `WKWebView` with status bar hidden, home indicator auto-hidden, system edge gestures deferred (`.all`), and scroll/bounce/pinch-zoom disabled.
  - `ios/AnimalClinic/Info.plist` — `UIRequiresFullScreen = true` (prevents accidental Split View / Slide Over), landscape-only iPad orientations, pastel launch screen.
  - `ios/AnimalClinic/Assets.xcassets/` — `LaunchBackground` color set (`#dff6ff`) and 1024×1024 `AppIcon-1024.png`.

---

## 4. Useful Commands

### Local Browser Preview
```bash
python3 -m http.server 8765 --directory /Users/ryankrause/Documents/doctorgame
# Open http://localhost:8765/
```

### Command-Line iPadOS Build Verification (No Signing Required)
```bash
xcodebuild \
  -project /Users/ryankrause/Documents/doctorgame/ios/DrSparklehoofClinic.xcodeproj \
  -scheme DrSparklehoofClinic \
  -sdk iphoneos \
  -configuration Debug \
  -derivedDataPath /tmp/DrSparklehoofDerivedData \
  CODE_SIGNING_ALLOWED=NO CODE_SIGNING_REQUIRED=NO \
  build
```

### Syntax Check Web JS
```bash
node --check js/app.js && node --check js/audio.js && node --check js/canvas.js && node --check js/clinic.js
```
