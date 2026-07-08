# File Metadata Inspector

A simple web app that lets you upload an image or PDF and view metadata using the Browser File API and EXIF.js.

## Features
- Upload image or PDF files
- Show basic file info:
  - file name
  - file size
  - MIME type
  - modified date
  - created date (if available from browser)
- Show image dimensions
- Show EXIF metadata for images:
  - camera make
  - camera model
  - capture date
  - GPS coordinates (if available)

## Project Structure
- `index.html` - page structure
- `styles.css` - styling
- `app.js` - metadata logic
- `screenshots/metadata-inspector-demo.svg` - demo screenshot placeholder

## Setup
1. Open the project folder.
2. Start a simple local server:
   ```bash
   cd "/Users/eren/Documents/JavaScript/File MetaData Inspector"
   python3 -m http.server 8000