# What the IT team did this year

Mount Washington Observatory’s 2026 IT highlights are presented in 12 slides. [Open the public presentation](https://coalbee.github.io/mwobs-operations-highlights/).

## Add project photos

1. Open the presentation and choose **Add photos**. The current slide is selected.
2. Choose **Upload on GitHub** while signed in to an account with write access to this repository.
3. Add any number of JPG, JPEG, PNG, WebP, or AVIF files. Commit the upload to **main**.

GitHub Pages rebuilds the gallery after the commit. A slide with multiple images gains a photo selector. Files are ordered by name. For example, `01-station-mast.jpg` appears before `02-sensor-installation.jpg`. A numbered cover photo placed before `90-mount-washington.webp` becomes the first cover image. Each other slide shows its default photograph or illustration until project photos are added.

Descriptive filenames become captions. For a custom caption or accessible image description, add the relative photo path to [_data/photos.yml](_data/photos.yml) following the cover example. Captions can also include a photographer’s credit.

| Slide | Photo folder |
| --- | --- |
| 01 · Overview | [Overview photos](photos/overview/) |
| 02 · New stations | [New station photos](photos/stations/) |
| 03 · Repairs and upgrades | [Maintenance photos](photos/repairs/) |
| 04 · Snow depth | [Snow-depth photos](photos/snow-depth/) |
| 05 · Bretton Woods camera | [Camera photos](photos/bretton-woods/) |
| 06 · Summit wind | [Wind instrument photos](photos/wind/) |
| 07 · Mesonet API v2 | [API images](photos/mesonet/) |
| 08 · Mission Control | [Mission Control images](photos/mission-control/) |
| 09 · UniFi Wi-Fi | [Wi-Fi photos](photos/wifi/) |
| 10 · Server maintenance | [Server photos](photos/servers/) |
| 11 · Webcam backend | [Webcam images](photos/webcams/) |
| 12 · More from the year | [Additional photos](photos/more/) |

## Present or edit the slides

Use **Next slide**, **Previous**, the slide index, the arrow keys, or a horizontal swipe. Home and End jump to the first and last slides. Each slide has a shareable URL. **Full screen** opens the presentation view, and Escape exits it.

Edit the slide text in [index.html](index.html). GitHub Pages publishes the root of the `main` branch. Jekyll builds the photo list in [gallery.json](gallery.json).

Photograph credits and license links are available under **Image credits** in the presentation. The included resized versions of Creative Commons photographs use their respective source licenses. The locally hosted typefaces include their licenses in [assets/fonts](assets/fonts/).
