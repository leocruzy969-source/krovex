# Krovex creator kit

Showing Krovex on stream or in a video? Windows warns about every new app, and Krovex is new. Show your viewers the
proof on screen: people trust what they can check themselves.

## The line to read out

> "Windows warns about any new app. Here's the VirusTotal scan and the source code."

## Where the proof is (always the latest release)

- **Is Krovex safe?** page: `safe.html` on the Krovex site (the "Is it safe?" link in the menu).
- **SHA-256 of every download:** https://raw.githubusercontent.com/leocruzy969-source/krovex-releases/main/downloads/SHA256SUMS.txt
- **Hashes and VirusTotal results as data:** https://raw.githubusercontent.com/leocruzy969-source/krovex-releases/main/downloads/trust.json
  (the "virustotal" part of each file holds the public report link once that release has been scanned; until then it
  says `"scanned": false` and there is no report to show).
- **Source code:** https://github.com/leocruzy969-source/krovex-client (readable source, all rights reserved)

These files are written by the release script from the real release files, so they always match the newest download.

## Show it on screen (about a minute)

1. Download the installer from the site's Downloads section.
2. Open PowerShell in your Downloads folder and run:
   ```powershell
   Get-FileHash .\Krovex-Launcher-Setup.exe
   ```
3. Put the hash next to the one on the site (under the download button, or in SHA256SUMS.txt). They match: this is
   exactly the file Krovex published.
4. Open the VirusTotal report from the site (the "View the scan report" link under the download), or drop the file on
   https://www.virustotal.com yourself, and show the result.
5. Open the GitHub link and scroll the code for a second: it is all public.

## Honest notes

- Krovex is **not code-signed yet**, so Windows Smart App Control / SmartScreen may block it the first time
  ("blocked for your protection", error 4551). That happens to every new unsigned app; waiting 5-10 minutes and running it
  again usually works. Once signing is set up, this kit will point to the signed build.
- Krovex is **not a cheat client**: no combat help and nothing vanilla doesn't show.
- Questions: the Krovex Discord, https://discord.gg/HZk2wXyQRu
