# Pixel Pet (standalone Windows app)

A desktop virtual pet. Floating, click-through overlay, saves locally, updates itself from GitHub.

## One-time setup (about 10 minutes)

1. Create a free account at github.com and click **New repository**. Name it `pixel-pet`, set it to **Public** (the auto-updater needs this), and create it.
2. On the new repository page click **uploading an existing file**, drag in **everything inside this folder** (including the hidden `.github` folder), and click **Commit changes**.
   - If `.github` won't drag in, unzip first and drag the folder itself, or use GitHub Desktop.
3. Open **Settings > Actions > General > Workflow permissions**, choose **Read and write permissions**, Save.
4. Open **Releases > Create a new release**. Type `v1.0.0` in "Choose a tag", choose "Create new tag", then click **Publish release**.
5. Open the **Actions** tab. Wait ~3-5 minutes for "Build Windows app" to turn green. The installer `Pixel-Pet-Setup-1.0.0.exe` appears on the release page under Assets.
6. Download it and run it. Send your friend the same link (`github.com/<you>/pixel-pet/releases/latest`).

Windows may show a blue "SmartScreen" warning because the app is not code-signed: click **More info > Run anyway**.

## Releasing an update

1. Replace `game/index.html` with the new game file (keep the line `<script src="shim.js"></script>` right after `<head>`), via **Add file > Upload files**.
2. Create a new release with the next tag (`v1.0.1`, `v1.0.2`, ...).
3. Everyone's app downloads it by itself (a few seconds after starting) and installs it the next time they quit. The **Update** button on the title menu checks right away and offers a restart.

## Notes

- Saves live in `%APPDATA%/Pixel Pet` and survive updates and reinstalls.
- Quit with the red power button (or tray icon > Quit).
- Debug tools: run `npm install` then `npm run dev` locally. Installed copies never show Debug.
