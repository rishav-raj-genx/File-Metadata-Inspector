# File Metadata Inspector

Client-side browser utility built with vanilla HTML5, CSS3, and JavaScript that inspects image and PDF file properties, dimensions, and embedded EXIF camera/GPS metadata without uploading files to a server.

**Live Demo:** https://rishav-raj-genx.github.io/File-Metadata-Inspector/

## Implemented Features

- **File API Metadata:** Extracts file name, formatted byte size, MIME type, modified timestamp, and browser-exposed creation timestamp when available.
- **Image Preview & Dimensions:** Displays uploaded images (`JPG`, `PNG`, `WEBP`, `GIF`, `TIFF`) and exact natural pixel dimensions (`Width × Height`), plus a one-click **Inspect Sample JPEG** button.
- **EXIF Camera & GPS Parsing:** Uses `exif-js` (`2.3.0`) to extract camera make, camera model, capture timestamp, and DMS-to-decimal GPS coordinates when embedded.
- **PDF Inline Preview:** Renders uploaded `.pdf` documents cleanly inside a preview frame alongside File API metadata.

## Technology Stack

- **Frontend:** Vanilla HTML5, CSS3 Grid/Flexbox, JavaScript (Browser File API, ObjectURL, Image)
- **Libraries:** `exif-js` (`2.3.0` via Cloudflare CDN)
- **Hosting:** GitHub Pages

## Getting Started

```bash
git clone https://github.com/rishav-raj-genx/File-Metadata-Inspector.git
cd File-Metadata-Inspector
python3 -m http.server 8000
```

Then open [http://localhost:8000](http://localhost:8000).

## Project Structure

```text
├── index.html
├── styles.css
├── app.js
└── screenshots/
    └── metadata-inspector-demo.svg
```

## Notes

- All file reading stays local inside the browser.
- Standard `lastModifiedDate` is deprecated in modern browsers; `Modified date` uses `file.lastModified`.
- Canvas-generated images and stripped social-media photos do not contain EXIF camera/GPS tags.
- Verified via `node --check app.js` and live browser checks; no automated test suite is included.

## License

Licensed under the [MIT License](LICENSE).
