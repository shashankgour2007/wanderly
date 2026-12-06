// Client-side Canvas visual analyzer: extracts dominant hex palette and RGB color ratios
// from any dropped movie screenshot in milliseconds.

function rgbToHex(r, g, b) {
  return (
    '#' +
    [r, g, b]
      .map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0'))
      .join('')
  );
}

export function extractColorTelemetryFromFile(file) {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onerror = () => resolve(null);
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => resolve({ previewUrl: reader.result, colorStats: null });
      img.onload = () => {
        try {
          const canvas = document.createElement('canvas');
          const size = 72;
          canvas.width = size;
          canvas.height = size;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(img, 0, 0, size, size);
          const { data } = ctx.getImageData(0, 0, size, size);

          let blueCount = 0;
          let greenCount = 0;
          let warmCount = 0;
          let totalBright = 0;
          let totalSat = 0;
          const buckets = new Map();
          const pixelCount = size * size;

          for (let i = 0; i < data.length; i += 4) {
            const r = data[i];
            const g = data[i + 1];
            const b = data[i + 2];

            const max = Math.max(r, g, b);
            const min = Math.min(r, g, b);
            const delta = max - min;
            const bright = (r + g + b) / (3 * 255);
            const sat = max === 0 ? 0 : delta / max;

            totalBright += bright;
            totalSat += sat;

            if (b > r + 15 && b >= g - 10) blueCount++;
            if (g > r + 10 && g > b + 5) greenCount++;
            if (r > b + 20 && r >= g - 5) warmCount++;

            // Quantize color to 32-step buckets for top 5 palette swatches
            const qr = Math.round(r / 36) * 36;
            const qg = Math.round(g / 36) * 36;
            const qb = Math.round(b / 36) * 36;
            const key = `${qr},${qg},${qb}`;
            buckets.set(key, (buckets.get(key) || 0) + 1);
          }

          const paletteHexes = Array.from(buckets.entries())
            .sort((a, b) => b[1] - a[1])
            .slice(0, 5)
            .map(([key]) => {
              const [r, g, b] = key.split(',').map(Number);
              return rgbToHex(r, g, b);
            });

          resolve({
            previewUrl: reader.result,
            colorStats: {
              blueRatio: +(blueCount / pixelCount).toFixed(2),
              greenRatio: +(greenCount / pixelCount).toFixed(2),
              warmRatio: +(warmCount / pixelCount).toFixed(2),
              brightRatio: +(totalBright / pixelCount).toFixed(2),
              saturation: +(totalSat / pixelCount).toFixed(2),
              paletteHexes,
            },
          });
        } catch {
          resolve({ previewUrl: reader.result, colorStats: null });
        }
      };
      img.src = reader.result;
    };
    reader.readAsDataURL(file);
  });
}
