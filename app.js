const fileInput = document.getElementById("fileInput");
const sampleBtn = document.getElementById("sampleBtn");
const previewContainer = document.getElementById("previewContainer");
const metadataList = document.getElementById("metadataList");

let activeObjectUrl = null;

fileInput.addEventListener("change", handleFileSelect);
sampleBtn.addEventListener("click", inspectSampleFile);

function inspectSampleFile() {
  const canvas = document.createElement("canvas");
  canvas.width = 480;
  canvas.height = 320;
  const ctx = canvas.getContext("2d");

  const grad = ctx.createLinearGradient(0, 0, 480, 320);
  grad.addColorStop(0, "#0f172a");
  grad.addColorStop(0.55, "#0284c7");
  grad.addColorStop(1, "#6366f1");
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 480, 320);

  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.beginPath();
  ctx.arc(360, 120, 72, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 26px Inter, Arial, sans-serif";
  ctx.fillText("Sample JPEG Image (480x320)", 48, 170);

  canvas.toBlob(
    (blob) => {
      if (!blob) return;
      const sampleFile = new File([blob], "sample-photo.jpg", {
        type: "image/jpeg",
        lastModified: Date.now(),
      });
      if (activeObjectUrl) {
        URL.revokeObjectURL(activeObjectUrl);
        activeObjectUrl = null;
      }
      previewContainer.innerHTML = '<p class="placeholder">Loading preview...</p>';
      metadataList.innerHTML = '<p class="placeholder">Reading metadata...</p>';
      analyzeFile(sampleFile);
    },
    "image/jpeg",
    0.9
  );
}

function handleFileSelect(event) {
  const file = event.target.files?.[0];

  if (!file) return;

  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }

  previewContainer.innerHTML = '<p class="placeholder">Loading preview...</p>';
  metadataList.innerHTML = '<p class="placeholder">Reading metadata...</p>';

  analyzeFile(file);
}

function analyzeFile(file) {
  const basicRows = [
    { label: "File name", value: file.name },
    { label: "File size", value: formatBytes(file.size) },
    { label: "MIME type", value: file.type || "Unknown" },
    {
      label: "Modified date",
      value: file.lastModified ? formatDate(file.lastModified) : "Not available",
    },
    {
      label: "Created date",
      value: file.lastModifiedDate ? formatDate(file.lastModifiedDate.getTime()) : "Not available in browser File API",
    },
  ];

  if (file.type.startsWith("image/")) {
    renderImageMetadata(file, basicRows);
  } else if (file.type === "application/pdf") {
    renderPdfMetadata(file, basicRows);
  } else {
    previewContainer.innerHTML = '<p class="placeholder">Preview is not available for this file type.</p>';
    renderMetadataRows(basicRows);
  }
}

function renderImageMetadata(file, basicRows) {
  const objectUrl = URL.createObjectURL(file);
  activeObjectUrl = objectUrl;

  previewContainer.innerHTML = "";
  const previewImg = document.createElement("img");
  previewImg.src = objectUrl;
  previewImg.alt = file.name;
  previewContainer.appendChild(previewImg);

  const image = new Image();

  const readExifAndRender = () => {
    if (typeof EXIF === "undefined" || typeof EXIF.getData !== "function") {
      renderMetadataRows(basicRows);
      return;
    }

    let rendered = false;
    const timeoutId = setTimeout(() => {
      if (!rendered) {
        rendered = true;
        renderMetadataRows(basicRows);
      }
    }, 1500);

    try {
      const started = EXIF.getData(file, function () {
        if (rendered) return;
        rendered = true;
        clearTimeout(timeoutId);

        const make = EXIF.getTag(this, "Make");
        const model = EXIF.getTag(this, "Model");
        const dateTimeOriginal =
          EXIF.getTag(this, "DateTimeOriginal") ||
          EXIF.getTag(this, "DateTimeDigitized") ||
          EXIF.getTag(this, "DateTime");

        const gpsLat = EXIF.getTag(this, "GPSLatitude");
        const gpsLng = EXIF.getTag(this, "GPSLongitude");
        const gpsLatRef = EXIF.getTag(this, "GPSLatitudeRef");
        const gpsLngRef = EXIF.getTag(this, "GPSLongitudeRef");

        basicRows.push({ label: "Camera make", value: make || "Not available" });
        basicRows.push({ label: "Camera model", value: model || "Not available" });
        basicRows.push({ label: "Capture date", value: dateTimeOriginal || "Not available" });

        if (gpsLat && gpsLng) {
          const lat = convertDMSToDecimal(gpsLat, gpsLatRef);
          const lng = convertDMSToDecimal(gpsLng, gpsLngRef);
          basicRows.push({
            label: "GPS",
            value: `${lat.toFixed(6)}, ${lng.toFixed(6)}`,
          });
        } else {
          basicRows.push({ label: "GPS", value: "Not available" });
        }

        renderMetadataRows(basicRows);
      });

      if (started === false && !rendered) {
        rendered = true;
        clearTimeout(timeoutId);
        renderMetadataRows(basicRows);
      }
    } catch {
      if (!rendered) {
        rendered = true;
        clearTimeout(timeoutId);
        renderMetadataRows(basicRows);
      }
    }
  };

  image.onload = function () {
    basicRows.push({ label: "Width", value: `${this.naturalWidth}px` });
    basicRows.push({ label: "Height", value: `${this.naturalHeight}px` });
    readExifAndRender();
  };

  image.onerror = function () {
    previewContainer.innerHTML = '<p class="placeholder">The image could not be previewed.</p>';
    readExifAndRender();
  };

  image.src = objectUrl;
}

function renderPdfMetadata(file, basicRows) {
  const objectUrl = URL.createObjectURL(file);
  activeObjectUrl = objectUrl;

  previewContainer.innerHTML = "";
  const iframe = document.createElement("iframe");
  iframe.src = objectUrl;
  iframe.title = file.name;
  previewContainer.appendChild(iframe);

  renderMetadataRows(basicRows);
}

function renderMetadataRows(rows) {
  metadataList.innerHTML = "";

  if (!rows || rows.length === 0) {
    metadataList.innerHTML = '<p class="placeholder">No metadata found.</p>';
    return;
  }

  const fragment = document.createDocumentFragment();

  rows.forEach((row) => {
    const item = document.createElement("div");
    item.className = "metadata-item";

    const label = document.createElement("span");
    label.className = "label";
    label.textContent = row.label;

    const value = document.createElement("span");
    value.className = "value";
    value.textContent = row.value;

    item.appendChild(label);
    item.appendChild(value);
    fragment.appendChild(item);
  });

  metadataList.appendChild(fragment);
}

function formatBytes(bytes) {
  if (bytes === 0) return "0 Bytes";
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / 1024 ** i).toFixed(2)} ${sizes[i]}`;
}

function formatDate(timestamp) {
  return new Date(timestamp).toLocaleString();
}

function convertDMSToDecimal(dms, ref) {
  const degrees = Number(dms[0]) || 0;
  const minutes = Number(dms[1]) || 0;
  const seconds = Number(dms[2]) || 0;

  let decimal = degrees + minutes / 60 + seconds / 3600;

  if (ref === "S" || ref === "W") {
    decimal *= -1;
  }

  return decimal;
}