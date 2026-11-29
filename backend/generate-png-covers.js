/**
 * Tạo ảnh PNG bìa sách bằng Node.js thuần (không cần thư viện ngoài)
 * Dùng thuật toán PNG encode thủ công với zlib compress
 */
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const coversDir = path.join(__dirname, 'uploads', 'covers');
if (!fs.existsSync(coversDir)) fs.mkdirSync(coversDir, { recursive: true });

// ---- PNG Encoder thuần JS ----
function crc32(buf) {
  const table = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      t[i] = c;
    }
    return t;
  })();
  let crc = 0xffffffff;
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const len = Buffer.alloc(4); len.writeUInt32BE(data.length);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])));
  return Buffer.concat([len, typeBuf, data, crcBuf]);
}

function encodePNG(width, height, pixels) {
  // pixels: Uint8Array of RGBA
  const sig = Buffer.from([137,80,78,71,13,10,26,10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 2; // color type RGB
  // Build raw scanlines
  const raw = Buffer.alloc((3 * width + 1) * height);
  for (let y = 0; y < height; y++) {
    raw[y * (3 * width + 1)] = 0; // filter none
    for (let x = 0; x < width; x++) {
      const pi = (y * width + x) * 4;
      const ri = y * (3 * width + 1) + 1 + x * 3;
      raw[ri]     = pixels[pi];
      raw[ri + 1] = pixels[pi + 1];
      raw[ri + 2] = pixels[pi + 2];
    }
  }
  const compressed = zlib.deflateSync(raw, { level: 6 });
  return Buffer.concat([
    sig,
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0))
  ]);
}

function hexToRgb(hex) {
  const r = parseInt(hex.slice(1,3),16);
  const g = parseInt(hex.slice(3,5),16);
  const b = parseInt(hex.slice(5,7),16);
  return [r,g,b];
}

function lerp(a, b, t) { return Math.round(a + (b-a)*t); }

function drawRect(pixels, W, x0, y0, x1, y1, r, g, b) {
  for (let y = Math.max(0,y0); y < Math.min(y1, pixels.height||9999); y++) {
    for (let x = Math.max(0,x0); x < Math.min(x1, W); x++) {
      const i = (y * W + x) * 4;
      pixels[i]=r; pixels[i+1]=g; pixels[i+2]=b; pixels[i+3]=255;
    }
  }
}

function generateCover(book, W, H) {
  const pixels = new Uint8Array(W * H * 4);
  const [r1,g1,b1] = hexToRgb(book.color1);
  const [r2,g2,b2] = hexToRgb(book.color2);
  const [ar,ag,ab] = hexToRgb(book.accent);

  // Gradient nền
  for (let y = 0; y < H; y++) {
    const t = y / H;
    const r = lerp(r1,r2,t), g = lerp(g1,g2,t), b = lerp(b1,b2,t);
    for (let x = 0; x < W; x++) {
      const i = (y * W + x) * 4;
      pixels[i]=r; pixels[i+1]=g; pixels[i+2]=b; pixels[i+3]=255;
    }
  }

  // Spine bóng trái (gradient ngang)
  for (let x = 0; x < 28; x++) {
    const alpha = (28 - x) / 28 * 0.35;
    for (let y = 0; y < H; y++) {
      const i = (y * W + x) * 4;
      pixels[i]   = Math.round(pixels[i]   * (1-alpha));
      pixels[i+1] = Math.round(pixels[i+1] * (1-alpha));
      pixels[i+2] = Math.round(pixels[i+2] * (1-alpha));
    }
  }

  // Viền trang phải
  for (let x = W-5; x < W; x++) {
    const alpha = 0.12;
    for (let y = 0; y < H; y++) {
      const i = (y * W + x) * 4;
      pixels[i]   = Math.min(255, Math.round(pixels[i]   + 255*alpha));
      pixels[i+1] = Math.min(255, Math.round(pixels[i+1] + 255*alpha));
      pixels[i+2] = Math.min(255, Math.round(pixels[i+2] + 255*alpha));
    }
  }

  // Thanh accent trên
  drawRect(pixels, W, 0, 0, W, 7, ar, ag, ab);
  // Thanh accent dưới
  drawRect(pixels, W, 0, H-7, W, H, ar, ag, ab);

  // Hình chữ nhật trang trí giữa (vùng tiêu đề)
  const boxX = 30, boxY = 70, boxW = W-60, boxH = H-160;
  // Viền mỏng
  for (let x = boxX; x < boxX+boxW; x++) {
    for (let thick = 0; thick < 2; thick++) {
      const yt = boxY + thick, yb = boxY + boxH - 1 - thick;
      let i = (yt * W + x) * 4;
      pixels[i]=ar; pixels[i+1]=ag; pixels[i+2]=ab;
      i = (yb * W + x) * 4;
      pixels[i]=ar; pixels[i+1]=ag; pixels[i+2]=ab;
    }
  }
  for (let y = boxY; y < boxY+boxH; y++) {
    for (let thick = 0; thick < 2; thick++) {
      const xl = boxX + thick, xr = boxX + boxW - 1 - thick;
      let i = (y * W + xl) * 4;
      pixels[i]=ar; pixels[i+1]=ag; pixels[i+2]=ab;
      i = (y * W + xr) * 4;
      pixels[i]=ar; pixels[i+1]=ag; pixels[i+2]=ab;
    }
  }

  // Vòng tròn trang trí phía trên
  const cx = W/2, cy = 115, cr = 50;
  for (let y = 0; y < H; y++) {
    for (let x = 0; x < W; x++) {
      const dist = Math.sqrt((x-cx)**2 + (y-cy)**2);
      if (dist >= cr-2 && dist <= cr+1) {
        const i = (y * W + x) * 4;
        const alpha = 0.7;
        pixels[i]   = Math.round(ar * alpha + pixels[i]   * (1-alpha));
        pixels[i+1] = Math.round(ag * alpha + pixels[i+1] * (1-alpha));
        pixels[i+2] = Math.round(ab * alpha + pixels[i+2] * (1-alpha));
      }
      // Fill nhạt bên trong
      if (dist < cr-2) {
        const i = (y * W + x) * 4;
        const alpha = 0.1;
        pixels[i]   = Math.round(ar * alpha + pixels[i]   * (1-alpha));
        pixels[i+1] = Math.round(ag * alpha + pixels[i+1] * (1-alpha));
        pixels[i+2] = Math.round(ab * alpha + pixels[i+2] * (1-alpha));
      }
    }
  }

  // Các dấu chấm trang trí góc
  const dots = [[boxX+15, boxY+15], [boxX+boxW-15, boxY+15], [boxX+15, boxY+boxH-15], [boxX+boxW-15, boxY+boxH-15]];
  for (const [dx, dy] of dots) {
    for (let y = dy-4; y <= dy+4; y++) {
      for (let x = dx-4; x <= dx+4; x++) {
        if (x>=0 && x<W && y>=0 && y<H) {
          const dist = Math.sqrt((x-dx)**2 + (y-dy)**2);
          if (dist <= 4) {
            const i = (y*W+x)*4;
            pixels[i]=ar; pixels[i+1]=ag; pixels[i+2]=ab; pixels[i+3]=255;
          }
        }
      }
    }
  }

  // Đường kẻ ngang giữa
  const lineY = H - 90;
  for (let x = 60; x < W-60; x++) {
    const alpha = 0.5;
    for (let dy = 0; dy < 1; dy++) {
      const i = ((lineY+dy)*W+x)*4;
      pixels[i]   = Math.round(ar*alpha + pixels[i]*(1-alpha));
      pixels[i+1] = Math.round(ag*alpha + pixels[i+1]*(1-alpha));
      pixels[i+2] = Math.round(ab*alpha + pixels[i+2]*(1-alpha));
    }
  }

  // Các sọc trang trí ngang phía dưới
  for (let si = 0; si < 3; si++) {
    const sy = H - 75 + si * 5;
    const alpha = 0.15 - si * 0.04;
    for (let x = 80; x < W-80; x++) {
      const i = (sy*W+x)*4;
      pixels[i]   = Math.round(ar*alpha + pixels[i]*(1-alpha));
      pixels[i+1] = Math.round(ag*alpha + pixels[i+1]*(1-alpha));
      pixels[i+2] = Math.round(ab*alpha + pixels[i+2]*(1-alpha));
    }
  }

  return encodePNG(W, H, pixels);
}

// Dữ liệu 16 đầu sách
const books = [
  { file: 'clean-code',            color1: '#1e3a5f', color2: '#2d5a8e', accent: '#f59e0b' },
  { file: 'he-thong-du-lieu-lon',  color1: '#1a3a2a', color2: '#2d6a4f', accent: '#10b981' },
  { file: 'tam-ly-hoc-ve-tien',    color1: '#3b1f5e', color2: '#6d3fc0', accent: '#f59e0b' },
  { file: 'thoi-quen-nguyen-tu',   color1: '#7c2d12', color2: '#c2410c', accent: '#fbbf24' },
  { file: 'tu-duy-nhanh-va-cham',  color1: '#1e3a5f', color2: '#1d4ed8', accent: '#38bdf8' },
  { file: 'sapiens-luoc-su',       color1: '#292524', color2: '#57534e', accent: '#f97316' },
  { file: 'lap-trinh-js-hien-dai', color1: '#1c1917', color2: '#44403c', accent: '#f5c518' },
  { file: 'thuat-toan-ung-dung',   color1: '#0f172a', color2: '#1e293b', accent: '#e11d48' },
  { file: 'cay-cam-ngot-cua-toi',  color1: '#14532d', color2: '#16a34a', accent: '#fde68a' },
  { file: 'nha-thiet-ke-giao-dien',color1: '#1e1b4b', color2: '#4f46e5', accent: '#e879f9' },
  { file: 'chien-binh-cau-vong',   color1: '#0c4a6e', color2: '#0284c7', accent: '#fbbf24' },
  { file: 'tri-tue-nhan-tao',      color1: '#042f2e', color2: '#0f766e', accent: '#a3e635' },
  { file: 'kinh-te-hoc-hai-huoc',  color1: '#422006', color2: '#a16207', accent: '#fef08a' },
  { file: 'tuoi-tre-dang-gia',     color1: '#500724', color2: '#be185d', accent: '#fce7f3' },
  { file: 'kien-truc-phan-mem',    color1: '#27272a', color2: '#3f3f46', accent: '#22d3ee' },
  { file: 'du-lieu-lon-va-cloud',  color1: '#172554', color2: '#1d4ed8', accent: '#7dd3fc' },
];

const W = 400, H = 560;
let count = 0;
for (const book of books) {
  const pngBuf = generateCover(book, W, H);
  const outPath = path.join(coversDir, `${book.file}.png`);
  fs.writeFileSync(outPath, pngBuf);
  count++;
  console.log(`✅ [${count}/${books.length}] ${book.file}.png (${(pngBuf.length/1024).toFixed(1)} KB)`);
}

console.log(`\n🎉 Đã tạo xong ${count} file PNG trong: ${coversDir}`);
