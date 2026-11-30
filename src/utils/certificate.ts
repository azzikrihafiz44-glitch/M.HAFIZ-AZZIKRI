export interface CertificateData {
  playerName: string;
  quizTitle: string;
  roomCode: string;
  grade: number;
  points: number;
  correctCount: number;
  totalQuestions: number;
  rank: number;
  certificateId: string;
  dateStr: string;
}

const BRAND_LOGO_URL = '/assets/hafiz-logo.png';
let cachedLogoImg: HTMLImageElement | null = null;
let logoLoadPromise: Promise<HTMLImageElement | null> | null = null;

function ensureBrandLogo(): Promise<HTMLImageElement | null> {
  if (typeof window === 'undefined') return Promise.resolve(null);
  if (cachedLogoImg && cachedLogoImg.complete && cachedLogoImg.naturalWidth > 0) {
    return Promise.resolve(cachedLogoImg);
  }
  if (!logoLoadPromise) {
    logoLoadPromise = new Promise((resolve) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        cachedLogoImg = img;
        resolve(img);
      };
      img.onerror = () => resolve(null);
      img.src = BRAND_LOGO_URL;
    });
  }
  return logoLoadPromise;
}

function drawCrestLogo(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  radius: number,
  img: HTMLImageElement | null
) {
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.clip();

  if (img && img.complete && img.naturalWidth > 0) {
    ctx.fillStyle = '#021d1c';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.drawImage(img, cx - radius, cy - radius, radius * 2, radius * 2);
  } else {
    ctx.fillStyle = '#022c2a';
    ctx.fillRect(cx - radius, cy - radius, radius * 2, radius * 2);
    ctx.fillStyle = '#fde68a';
    ctx.font = '800 24px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('HE', cx, cy + 1);
  }
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.lineWidth = 2.4;
  ctx.strokeStyle = '#fde68a';
  ctx.stroke();
  ctx.restore();
}

function getAwardTier(grade: number): {
  label: string;
  bgStart: string;
  bgEnd: string;
  border: string;
  text: string;
} {
  if (grade >= 90) {
    return {
      label: '۞  PREDIKAT: MUMTAZ (ISTIMEWA)  ۞',
      bgStart: 'rgba(251, 191, 36, 0.25)',
      bgEnd: 'rgba(16, 185, 129, 0.22)',
      border: '#fbbf24',
      text: '#fef08a',
    };
  }
  if (grade >= 75) {
    return {
      label: '۞  PREDIKAT: JAYYID JIDDAN (SANGAT BAIK)  ۞',
      bgStart: 'rgba(16, 185, 129, 0.26)',
      bgEnd: 'rgba(251, 191, 36, 0.18)',
      border: '#34d399',
      text: '#d1fae5',
    };
  }
  if (grade >= 60) {
    return {
      label: '۞  PREDIKAT: JAYYID (BAIK)  ۞',
      bgStart: 'rgba(20, 184, 166, 0.24)',
      bgEnd: 'rgba(251, 191, 36, 0.15)',
      border: '#2dd4bf',
      text: '#ccfbf1',
    };
  }
  return {
    label: '۞  PREDIKAT: THALIB AL-ILMI (PESERTA AKTIF)  ۞',
    bgStart: 'rgba(52, 211, 153, 0.18)',
    bgEnd: 'rgba(251, 191, 36, 0.12)',
    border: '#6ee7b7',
    text: '#ecfdf5',
  };
}

function drawRubElHizbStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  size: number,
  fill: string,
  stroke?: string,
  lineWidth = 1.2
) {
  ctx.save();
  ctx.translate(cx, cy);
  const half = size * 0.72;
  ctx.fillStyle = fill;
  ctx.fillRect(-half, -half, half * 2, half * 2);
  ctx.rotate(Math.PI / 4);
  ctx.fillRect(-half, -half, half * 2, half * 2);
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lineWidth;
    ctx.strokeRect(-half, -half, half * 2, half * 2);
    ctx.rotate(-Math.PI / 4);
    ctx.strokeRect(-half, -half, half * 2, half * 2);
  }
  ctx.restore();
}

function drawIslamicGeometricLattice(ctx: CanvasRenderingContext2D, W: number, H: number) {
  ctx.save();
  // Subtle repeating 8-point geometric background tiles
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.05)';
  ctx.lineWidth = 1;
  const step = 120;
  for (let y = 70; y < H - 40; y += step) {
    for (let x = 70; x < W - 40; x += step) {
      ctx.save();
      ctx.translate(x, y);
      ctx.strokeRect(-26, -26, 52, 52);
      ctx.rotate(Math.PI / 4);
      ctx.strokeRect(-26, -26, 52, 52);
      ctx.restore();
    }
  }

  // Ornate pointed Islamic Mihrab archway framing the central content
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.18)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(86, H - 62);
  ctx.lineTo(86, 200);
  ctx.quadraticCurveTo(96, 82, W / 2, 56);
  ctx.quadraticCurveTo(W - 96, 82, W - 86, 200);
  ctx.lineTo(W - 86, H - 62);
  ctx.stroke();

  // Inner arch accent line
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(98, H - 68);
  ctx.lineTo(98, 206);
  ctx.quadraticCurveTo(108, 94, W / 2, 68);
  ctx.quadraticCurveTo(W - 108, 94, W - 98, 206);
  ctx.lineTo(W - 98, H - 68);
  ctx.stroke();

  // Mosque dome horizon silhouette softly along the lower backdrop
  ctx.fillStyle = 'rgba(2, 24, 22, 0.45)';
  ctx.beginPath();
  ctx.moveTo(46, H - 46);
  ctx.lineTo(220, H - 46);
  ctx.quadraticCurveTo(255, H - 105, 290, H - 46);
  ctx.lineTo(520, H - 46);
  ctx.quadraticCurveTo(600, H - 125, 680, H - 46);
  ctx.lineTo(910, H - 46);
  ctx.quadraticCurveTo(945, H - 105, 980, H - 46);
  ctx.lineTo(W - 46, H - 46);
  ctx.closePath();
  ctx.fill();

  // Twinkling golden & emerald stars
  const stars = [
    [135, 118, 2.2, '#fde68a'], [220, 146, 1.6, '#6ee7b7'], [285, 96, 2.4, '#fef08a'],
    [915, 98, 2.4, '#fef08a'], [980, 145, 1.8, '#6ee7b7'], [1065, 122, 2.2, '#fde68a'],
    [122, 480, 1.7, '#fde68a'], [195, 535, 1.5, '#6ee7b7'], [1015, 495, 1.7, '#6ee7b7'],
    [1078, 545, 2.0, '#fde68a'],
  ] as const;

  for (const [x, y, r, color] of stars) {
    ctx.shadowColor = color;
    ctx.shadowBlur = r * 4;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.shadowBlur = 0;

  drawRubElHizbStar(ctx, 182, 178, 9, 'rgba(253, 224, 71, 0.85)');
  drawRubElHizbStar(ctx, 1018, 178, 9, 'rgba(253, 224, 71, 0.85)');
  drawRubElHizbStar(ctx, 226, 470, 7, 'rgba(52, 211, 153, 0.75)');
  drawRubElHizbStar(ctx, 974, 470, 7, 'rgba(52, 211, 153, 0.75)');

  ctx.restore();
}

function drawIslamicLantern(
  ctx: CanvasRenderingContext2D,
  cx: number,
  topY: number,
  scale = 1
) {
  ctx.save();
  ctx.translate(cx, topY);
  ctx.scale(scale, scale);

  const goldGrad = ctx.createLinearGradient(-28, 0, 28, 150);
  goldGrad.addColorStop(0, '#fef08a');
  goldGrad.addColorStop(0.5, '#fbbf24');
  goldGrad.addColorStop(1, '#b45309');

  // Chain from frame
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, 56);
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 62, 6, 0, Math.PI * 2);
  ctx.stroke();

  // Warm ambient Noor glow around lantern
  const aura = ctx.createRadialGradient(0, 128, 8, 0, 128, 88);
  aura.addColorStop(0, 'rgba(254, 240, 138, 0.38)');
  aura.addColorStop(0.55, 'rgba(251, 191, 36, 0.14)');
  aura.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = aura;
  ctx.beginPath();
  ctx.arc(0, 128, 88, 0, Math.PI * 2);
  ctx.fill();

  // Dome cap
  ctx.fillStyle = '#064e3b';
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.moveTo(-20, 94);
  ctx.quadraticCurveTo(-14, 70, 0, 68);
  ctx.quadraticCurveTo(14, 70, 20, 94);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.roundRect(-24, 93, 48, 7, 3.5);
  ctx.fill();

  // Lantern glass body
  ctx.fillStyle = 'rgba(251, 191, 36, 0.22)';
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(-21, 100);
  ctx.lineTo(21, 100);
  ctx.lineTo(30, 128);
  ctx.lineTo(18, 164);
  ctx.lineTo(-18, 164);
  ctx.lineTo(-30, 128);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Inner arch tracery
  ctx.strokeStyle = 'rgba(254, 240, 138, 0.85)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-10, 162);
  ctx.lineTo(-10, 120);
  ctx.quadraticCurveTo(-10, 108, 0, 106);
  ctx.quadraticCurveTo(10, 108, 10, 120);
  ctx.lineTo(10, 162);
  ctx.stroke();

  // Inner candle flame
  ctx.fillStyle = '#fef08a';
  ctx.shadowColor = '#fbbf24';
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.moveTo(0, 118);
  ctx.quadraticCurveTo(-7, 130, 0, 142);
  ctx.quadraticCurveTo(7, 130, 0, 118);
  ctx.fill();
  ctx.shadowBlur = 0;

  // Base finial
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.roundRect(-20, 164, 40, 7, 3.5);
  ctx.fill();

  ctx.fillStyle = '#064e3b';
  ctx.strokeStyle = goldGrad;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(-13, 171);
  ctx.lineTo(13, 171);
  ctx.lineTo(0, 193);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fde68a';
  ctx.beginPath();
  ctx.arc(0, 200, 3.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
}

function drawHilalAndStarEmblem(ctx: CanvasRenderingContext2D, cx: number, cy: number, radius: number) {
  ctx.save();
  ctx.translate(cx, cy);

  // Luminous golden halo
  const halo = ctx.createRadialGradient(0, 0, 8, 0, 0, radius * 1.9);
  halo.addColorStop(0, 'rgba(251, 191, 36, 0.28)');
  halo.addColorStop(0.5, 'rgba(16, 185, 129, 0.14)');
  halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = halo;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.9, 0, Math.PI * 2);
  ctx.fill();

  // Delicate outer geometric mandala ring
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.35)';
  ctx.lineWidth = 1.4;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 1.25, 0, Math.PI * 2);
  ctx.stroke();

  // Crescent Moon (Hilal)
  const goldGrad = ctx.createLinearGradient(-radius, -radius, radius, radius);
  goldGrad.addColorStop(0, '#fef9c3');
  goldGrad.addColorStop(0.5, '#fbbf24');
  goldGrad.addColorStop(1, '#d97706');

  ctx.shadowColor = 'rgba(251, 191, 36, 0.45)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = goldGrad;
  ctx.beginPath();
  ctx.arc(0, 0, radius * 0.85, 0.55, Math.PI * 1.85, false);
  ctx.arc(radius * 0.32, -radius * 0.12, radius * 0.68, Math.PI * 1.72, 0.72, true);
  ctx.closePath();
  ctx.fill();
  ctx.shadowBlur = 0;

  // Companion 8-point Rub el Hizb star inside crescent curve
  drawRubElHizbStar(ctx, radius * 0.42, -radius * 0.16, radius * 0.24, '#fef08a', '#fbbf24', 1);

  ctx.restore();
}

function drawIslamicCertificateSeal(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  goldGrad: CanvasGradient
) {
  ctx.save();

  // Dual emerald-gold ribbons
  const drawRibbon = (angleDeg: number) => {
    ctx.save();
    ctx.translate(cx, cy + 16);
    ctx.rotate((angleDeg * Math.PI) / 180);
    const ribGrad = ctx.createLinearGradient(0, 0, 0, 56);
    ribGrad.addColorStop(0, '#059669');
    ribGrad.addColorStop(0.5, '#065f46');
    ribGrad.addColorStop(1, '#022c22');
    ctx.fillStyle = ribGrad;
    ctx.beginPath();
    ctx.moveTo(-11, 0);
    ctx.lineTo(11, 0);
    ctx.lineTo(11, 52);
    ctx.lineTo(0, 42);
    ctx.lineTo(-11, 52);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(253, 224, 71, 0.75)';
    ctx.lineWidth = 1.1;
    ctx.stroke();
    ctx.restore();
  };
  drawRibbon(-22);
  drawRibbon(22);

  // 24-point golden Islamic rosette seal
  const spikes = 24;
  const outerR = 45;
  const innerR = 38;
  ctx.shadowColor = 'rgba(251, 191, 36, 0.5)';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  for (let i = 0; i < spikes * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / spikes - Math.PI / 2;
    const x = cx + Math.cos(angle) * r;
    const y = cy + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  ctx.fillStyle = goldGrad;
  ctx.fill();
  ctx.shadowBlur = 0;

  // Inner deep emerald core
  ctx.beginPath();
  ctx.arc(cx, cy, 32, 0, Math.PI * 2);
  const coreGrad = ctx.createRadialGradient(cx - 8, cy - 8, 4, cx, cy, 33);
  coreGrad.addColorStop(0, '#065f46');
  coreGrad.addColorStop(1, '#022c2a');
  ctx.fillStyle = coreGrad;
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = '#fef08a';
  ctx.stroke();

  // Inner dashed gold ring
  ctx.save();
  ctx.setLineDash([2.5, 2.5]);
  ctx.beginPath();
  ctx.arc(cx, cy, 26, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(253, 224, 71, 0.8)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  // Seal typography
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#fde68a';
  ctx.font = '800 9px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('۞  ۞  ۞', cx, cy - 13);
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 9.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('TERVERIFIKASI', cx, cy + 1);
  ctx.fillStyle = '#6ee7b7';
  ctx.font = '700 7.8px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('HAFIZ EDU', cx, cy + 13);

  ctx.restore();
}

export function renderCertificateToCanvas(
  canvas: HTMLCanvasElement,
  data: CertificateData
): void {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const W = canvas.width;
  const H = canvas.height;

  // 1. Deep Islamic Emerald-Jade Backdrop
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#021a19');
  bg.addColorStop(0.35, '#04302c');
  bg.addColorStop(0.7, '#06443d');
  bg.addColorStop(1, '#021d1b');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  // Emerald & Golden Noor Ambient Glows
  const glow1 = ctx.createRadialGradient(180, 170, 20, 180, 170, 420);
  glow1.addColorStop(0, 'rgba(16, 185, 129, 0.22)');
  glow1.addColorStop(0.55, 'rgba(20, 184, 166, 0.08)');
  glow1.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow1;
  ctx.fillRect(0, 0, W, H);

  const glow2 = ctx.createRadialGradient(W - 170, 220, 20, W - 170, 220, 430);
  glow2.addColorStop(0, 'rgba(251, 191, 36, 0.18)');
  glow2.addColorStop(0.55, 'rgba(16, 185, 129, 0.08)');
  glow2.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow2;
  ctx.fillRect(0, 0, W, H);

  const glowCenter = ctx.createRadialGradient(W / 2, H / 2 - 40, 30, W / 2, H / 2 - 40, 460);
  glowCenter.addColorStop(0, 'rgba(253, 224, 71, 0.09)');
  glowCenter.addColorStop(0.6, 'rgba(16, 185, 129, 0.06)');
  glowCenter.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glowCenter;
  ctx.fillRect(0, 0, W, H);

  // 2. Islamic Geometric Lattice, Mihrab Archway & Mosque Dome Skyline
  drawIslamicGeometricLattice(ctx, W, H);

  // Subtle diagonal watermark
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(-Math.PI / 10);
  ctx.fillStyle = 'rgba(253, 230, 138, 0.025)';
  ctx.font = '800 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'center';
  for (let y = -400; y <= 400; y += 115) {
    for (let x = -560; x <= 560; x += 430) {
      ctx.fillText('HAFIZ EDUCATION • AKADEMI ILMU ISLAMI', x, y);
    }
  }
  ctx.restore();

  // 3. Hanging Golden Fanous Lantern (Left) & Hilal Crescent Emblem (Right)
  drawIslamicLantern(ctx, 146, 38, 0.96);
  drawHilalAndStarEmblem(ctx, W - 146, 326, 48);

  // Champagne Gold Metallic Frame Gradient
  const islamicGoldGrad = ctx.createLinearGradient(0, 0, W, H);
  islamicGoldGrad.addColorStop(0, '#fde68a');
  islamicGoldGrad.addColorStop(0.28, '#fbbf24');
  islamicGoldGrad.addColorStop(0.52, '#fef9c3');
  islamicGoldGrad.addColorStop(0.76, '#f59e0b');
  islamicGoldGrad.addColorStop(1, '#fde68a');

  // Multi-layered Islamic Ornamental Frame
  ctx.strokeStyle = islamicGoldGrad;
  ctx.lineWidth = 6.5;
  ctx.strokeRect(24, 24, W - 48, H - 48);

  ctx.strokeStyle = 'rgba(253, 224, 71, 0.55)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(38, 38, W - 76, H - 76);

  ctx.strokeStyle = 'rgba(52, 211, 153, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(46, 46, W - 92, H - 92);

  // Corner Islamic Rub el Hizb Mandalas & Brackets
  const corners: [number, number, number, number][] = [
    [38, 38, 1, 1],
    [W - 38, 38, -1, 1],
    [38, H - 38, 1, -1],
    [W - 38, H - 38, -1, -1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.save();
    ctx.strokeStyle = islamicGoldGrad;
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(cx, cy + dy * 58);
    ctx.lineTo(cx, cy);
    ctx.lineTo(cx + dx * 58, cy);
    ctx.stroke();

    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#6ee7b7';
    ctx.beginPath();
    ctx.moveTo(cx + dx * 12, cy + dy * 40);
    ctx.lineTo(cx + dx * 12, cy + dy * 12);
    ctx.lineTo(cx + dx * 40, cy + dy * 12);
    ctx.stroke();

    drawRubElHizbStar(ctx, cx + dx * 22, cy + dy * 22, 8.5, '#fde68a', '#b45309', 1);
    ctx.restore();
  }

  // 4. Top Academy Crest with Twin Geometric Rings & Official Logo
  const crestY = 98;
  ctx.save();
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.55)';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.ellipse(W / 2, crestY, 72, 22, -0.18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.5)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.ellipse(W / 2, crestY, 72, 22, 0.18, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  ctx.save();
  ctx.shadowColor = 'rgba(251, 191, 36, 0.45)';
  ctx.shadowBlur = 18;
  ctx.beginPath();
  ctx.arc(W / 2, crestY, 40, 0, Math.PI * 2);
  const crestFill = ctx.createLinearGradient(W / 2 - 40, crestY - 40, W / 2 + 40, crestY + 40);
  crestFill.addColorStop(0, '#fde68a');
  crestFill.addColorStop(0.5, '#10b981');
  crestFill.addColorStop(1, '#fbbf24');
  ctx.fillStyle = crestFill;
  ctx.fill();
  ctx.restore();

  if (cachedLogoImg && cachedLogoImg.complete && cachedLogoImg.naturalWidth > 0) {
    drawCrestLogo(ctx, W / 2, crestY, 35, cachedLogoImg);
  } else {
    drawCrestLogo(ctx, W / 2, crestY, 35, null);
    void ensureBrandLogo().then((loadedImg) => {
      if (loadedImg) {
        drawCrestLogo(ctx, W / 2, crestY, 35, loadedImg);
      }
    });
  }

  // 5. Bismillah, Brand Header & Main Heading
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#fde68a';
  ctx.font = '700 17px Georgia, "Times New Roman", serif';
  ctx.fillText('بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيْمِ', W / 2, 160);

  ctx.fillStyle = '#6ee7b7';
  ctx.font = '800 14.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'H A F I Z   E D U C A T I O N   •   A K A D E M I   I L M U   I S L A M I',
    W / 2,
    184
  );

  // Main heading in Champagne Gold
  ctx.save();
  ctx.shadowColor = 'rgba(251, 191, 36, 0.32)';
  ctx.shadowBlur = 16;
  ctx.shadowOffsetY = 3;
  const titleGrad = ctx.createLinearGradient(W / 2 - 260, 200, W / 2 + 260, 250);
  titleGrad.addColorStop(0, '#fef9c3');
  titleGrad.addColorStop(0.45, '#fde047');
  titleGrad.addColorStop(1, '#f59e0b');
  ctx.fillStyle = titleGrad;
  ctx.font = '800 46px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('SERTIFIKAT PENGHARGAAN', W / 2, 236);
  ctx.restore();

  // Golden ornamental divider with central 8-point star
  const divY = 256;
  const lineGrad = ctx.createLinearGradient(W / 2 - 270, divY, W / 2 + 270, divY);
  lineGrad.addColorStop(0, 'rgba(251, 191, 36, 0)');
  lineGrad.addColorStop(0.5, '#fbbf24');
  lineGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.strokeStyle = lineGrad;
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 270, divY);
  ctx.lineTo(W / 2 + 270, divY);
  ctx.stroke();
  drawRubElHizbStar(ctx, W / 2, divY, 8.5, '#fde68a', '#b45309', 1);

  // 6. Islamic Predikat Ribbon
  const tier = getAwardTier(data.grade);
  const ribW = 496;
  const ribH = 34;
  const ribX = (W - ribW) / 2;
  const ribY = 274;
  const ribFill = ctx.createLinearGradient(ribX, ribY, ribX + ribW, ribY);
  ribFill.addColorStop(0, tier.bgStart);
  ribFill.addColorStop(0.5, tier.bgEnd);
  ribFill.addColorStop(1, tier.bgStart);

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(ribX, ribY, ribW, ribH, 17);
  ctx.fillStyle = ribFill;
  ctx.fill();
  ctx.lineWidth = 1.3;
  ctx.strokeStyle = tier.border;
  ctx.stroke();

  ctx.fillStyle = tier.text;
  ctx.font = '800 13.5px "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(tier.label, W / 2, ribY + ribH / 2 + 0.5);
  ctx.restore();

  // 7. Recipient Section
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#d1fae5';
  ctx.font = '500 19px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Diberikan dengan penuh rasa syukur dan penghargaan kepada:', W / 2, 344);

  // Luminous Gold Recipient Name
  ctx.save();
  const displayName = data.playerName.trim() || 'Peserta Hafiz Education';
  const nameGrad = ctx.createLinearGradient(W / 2 - 240, 365, W / 2 + 240, 418);
  nameGrad.addColorStop(0, '#fffbeb');
  nameGrad.addColorStop(0.35, '#fef08a');
  nameGrad.addColorStop(0.7, '#fbbf24');
  nameGrad.addColorStop(1, '#fde68a');
  ctx.shadowColor = 'rgba(251, 191, 36, 0.35)';
  ctx.shadowBlur = 16;
  ctx.fillStyle = nameGrad;
  ctx.font = 'italic 700 54px Georgia, "Times New Roman", serif';
  ctx.fillText(displayName, W / 2, 408, W - 360);
  ctx.restore();

  // Gold underline under name
  const nameLineY = 428;
  const nameLineGrad = ctx.createLinearGradient(W / 2 - 290, nameLineY, W / 2 + 290, nameLineY);
  nameLineGrad.addColorStop(0, 'rgba(251, 191, 36, 0)');
  nameLineGrad.addColorStop(0.5, 'rgba(251, 191, 36, 0.85)');
  nameLineGrad.addColorStop(1, 'rgba(251, 191, 36, 0)');
  ctx.strokeStyle = nameLineGrad;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(W / 2 - 290, nameLineY);
  ctx.lineTo(W / 2 + 290, nameLineY);
  ctx.stroke();

  // Program Description
  ctx.fillStyle = '#d1fae5';
  ctx.font = '500 18.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Atas keberhasilan dan ketekunan dalam menyelesaikan evaluasi pada program:', W / 2, 466);

  // Quiz Title emerald-gold glass strip
  ctx.save();
  ctx.fillStyle = 'rgba(2, 36, 33, 0.82)';
  ctx.strokeStyle = 'rgba(251, 191, 36, 0.5)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.roundRect(W / 2 - 340, 482, 680, 44, 12);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#fef3c7';
  ctx.font = '800 23px "Plus Jakarta Sans", sans-serif';
  ctx.textBaseline = 'middle';
  ctx.fillText(data.quizTitle, W / 2, 505, 640);
  ctx.restore();

  // 8. Four Emerald-Gold Stat Cards
  const boxY = 550;
  const boxH = 88;
  const boxW = 214;
  const gap = 24;
  const totalW = boxW * 4 + gap * 3;
  const startX = (W - totalW) / 2;

  const stats = [
    { label: 'NILAI AKHIR', value: `${data.grade}/100`, accent: '#34d399', glow: 'rgba(52, 211, 153, 0.18)' },
    { label: 'TOTAL POIN', value: `${data.points}`, accent: '#fcd34d', glow: 'rgba(251, 191, 36, 0.18)' },
    { label: 'JAWABAN BENAR', value: `${data.correctCount}/${data.totalQuestions}`, accent: '#5eead4', glow: 'rgba(45, 212, 191, 0.18)' },
    { label: 'PERINGKAT', value: `#${data.rank}`, accent: '#fde047', glow: 'rgba(250, 204, 21, 0.2)' },
  ];

  stats.forEach((st, idx) => {
    const bx = startX + idx * (boxW + gap);
    ctx.save();

    const cardGrad = ctx.createLinearGradient(bx, boxY, bx, boxY + boxH);
    cardGrad.addColorStop(0, 'rgba(5, 42, 38, 0.92)');
    cardGrad.addColorStop(1, 'rgba(2, 22, 20, 0.96)');
    ctx.fillStyle = cardGrad;
    ctx.strokeStyle = 'rgba(251, 191, 36, 0.3)';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.roundRect(bx, boxY, boxW, boxH, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = st.accent;
    ctx.beginPath();
    ctx.roundRect(bx + 22, boxY, boxW - 44, 3.5, 2);
    ctx.fill();

    const topTint = ctx.createLinearGradient(bx, boxY, bx, boxY + 42);
    topTint.addColorStop(0, st.glow);
    topTint.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = topTint;
    ctx.beginPath();
    ctx.roundRect(bx + 1, boxY + 1, boxW - 2, 42, 13);
    ctx.fill();

    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#a7f3d0';
    ctx.font = '700 12px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(st.label, bx + boxW / 2, boxY + 30);

    ctx.fillStyle = st.accent;
    ctx.font = '800 30px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(st.value, bx + boxW / 2, boxY + 68);
    ctx.restore();
  });

  // 9. Prestigious Islamic Academy Footer
  const footY = 716;

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#a7f3d0';
  ctx.font = '600 14.5px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(`Tanggal Terbit : ${data.dateStr}`, 88, footY - 12);
  ctx.fillText(`Kode Room     : ${data.roomCode}`, 88, footY + 14);
  ctx.fillStyle = '#fde68a';
  ctx.font = '700 13.5px monospace';
  ctx.fillText(`ID Verifikasi  : ${data.certificateId}`, 88, footY + 40);

  // Center: Golden 24-point Islamic Seal
  drawIslamicCertificateSeal(ctx, W / 2, footY + 4, islamicGoldGrad);

  // Right: Founder Calligraphic Signature
  ctx.save();
  ctx.textAlign = 'right';
  ctx.fillStyle = '#fef3c7';
  ctx.font = 'italic 700 28px Georgia, "Times New Roman", serif';
  ctx.fillText('M. Hafiz Azzikri', W - 96, footY - 4);

  ctx.strokeStyle = 'rgba(251, 191, 36, 0.78)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(W - 295, footY + 8);
  ctx.bezierCurveTo(W - 230, footY + 18, W - 150, footY + 2, W - 92, footY + 12);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(110, 231, 183, 0.38)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(W - 322, footY + 20);
  ctx.lineTo(W - 88, footY + 20);
  ctx.stroke();

  ctx.fillStyle = '#d1fae5';
  ctx.font = '700 14px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('Founder • Hafiz Education (hafizeducation.my.id)', W - 88, footY + 42);
  ctx.restore();
}

export function downloadCanvasPNG(canvas: HTMLCanvasElement, filename: string): void {
  const link = document.createElement('a');
  link.download = filename;
  link.href = canvas.toDataURL('image/png', 1.0);
  link.click();
}

export function printCanvasCertificate(canvas: HTMLCanvasElement, title: string): void {
  const dataUrl = canvas.toDataURL('image/png', 1.0);
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const doc = iframe.contentDocument || iframe.contentWindow?.document;
  if (!doc) return;
  doc.open();
  doc.write(`
    <!doctype html>
    <html>
      <head>
        <title>${title}</title>
        <style>
          @page { size: landscape; margin: 10mm; }
          body { margin: 0; display: flex; align-items: center; justify-content: center; background: #021a19; }
          img { max-width: 100%; max-height: 100vh; object-fit: contain; }
        </style>
      </head>
      <body>
        <img src="${dataUrl}" onload="window.focus(); window.print();" />
      </body>
    </html>
  `);
  doc.close();
  setTimeout(() => {
    iframe.remove();
  }, 4000);
}
