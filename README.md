# Blind Date Studio — public browser edition

A mobile-friendly tool for designing and printing Blind Date with a Book packets: staff matching guide first, then anonymous, handwritten-style labels on four-up US Letter stock.

## Use
1. Capture or choose title pages, covers, and matching price-sticker photos.
2. Enter books manually, or copy the JSON prompt and submit it with the images in your approved ChatGPT account. Import the resulting JSON in Studio.
3. Verify every title, clue, SKU, price, and quantity; confirm each record.
4. Download the PDF and print at actual size (100%). Keep the matching guide with staff.
5. Export the JSON if you want to save the batch; use New batch to clear drafts on shared devices.

This is a static site, not a server AI integration. Photos are local and temporary; text drafts are kept only in the current browser tab (export JSON to save a batch). No account records, live store data, credentials, analytics, or API keys are packaged. Only upload photos to other services if you have permission. Regular retail requires actual sticker values; the included No Retail presets should be used only when appropriate and authorized. Sample batches are for layout testing only.

## Publish on GitHub Pages
Upload the contents of this directory to the repository root on `main`. Under Settings → Pages, choose Deploy from a branch, `main`, `/(root)` and Save. HTTPS is recommended. No build step is required; `.nojekyll` preserves the static files.

## v1.1.4
Restores the original warm editorial interface with the dark header, large serif headline and rounded cards. The public browser edition still retains no persistent drafts, and the import logic and print PDF are unchanged.

## Components
The label type uses Caveat under the SIL Open Font License, and PDF creation uses pdf-lib under the MIT license. License notices are in `assets/`. Do not embed API credentials in any static site.
