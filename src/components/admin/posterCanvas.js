import { encode } from 'uqr';

function drawRoundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawQrCode(ctx, text, boxX, boxY, boxSize) {
  const { size, data } = encode(text || 'https://merqurie.com/?utm_source=poster', {
    ecc: 'M',
    border: 2,
  });

  // High-contrast crisp white badge for instant camera scan even on textured dark posters
  ctx.save();
  drawRoundedRect(ctx, boxX, boxY, boxSize, boxSize, 22);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  const pad = Math.round(boxSize * 0.08);
  const innerSize = boxSize - pad * 2;
  const cell = innerSize / size;

  ctx.fillStyle = '#090D16';
  for (let row = 0; row < size; row++) {
    for (let col = 0; col < size; col++) {
      if (data[row]?.[col]) {
        ctx.fillRect(
          boxX + pad + col * cell,
          boxY + pad + row * cell,
          Math.ceil(cell),
          Math.ceil(cell),
        );
      }
    }
  }
}

/**
 * Renders an HD 1080x1350 (IG/WA Portrait) or 1080x1080 Launch Poster
 * onto canvas with Liquid Glass refraction, 10% offer hook, concrete service stack,
 * and a scannable deterministic QR code pointing directly to merqurie.com.
 */
export function renderMerquriePoster(
  canvas,
  {
    size = 'portrait',
    offerBadge = '10% OFF LAUNCH OFFER • CODE: MERQ10',
    headline = 'WEBSITES, APPS & AI SOFTWARE',
    handle = '@merqurie',
    qrUrl = 'https://merqurie.com/?utm_source=poster',
    phone = '+91 73586 18789',
  } = {},
) {
  if (!canvas) return null;
  const isSquare = size === 'square';
  const W = 1080;
  const H = isSquare ? 1080 : 1350;
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');

  // 1. Rich obsidian backdrop with electric amber-gold + crimson-rose radial sparks
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, '#040712');
  bg.addColorStop(0.5, '#0C1226');
  bg.addColorStop(1, '#050814');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);

  const glowRose = ctx.createRadialGradient(W * 0.88, H * 0.2, 20, W * 0.88, H * 0.2, 540);
  glowRose.addColorStop(0, 'rgba(225, 29, 72, 0.36)');
  glowRose.addColorStop(0.55, 'rgba(251, 113, 133, 0.12)');
  glowRose.addColorStop(1, 'rgba(225, 29, 72, 0)');
  ctx.fillStyle = glowRose;
  ctx.fillRect(0, 0, W, H);

  const glowGold = ctx.createRadialGradient(W * 0.16, H * 0.55, 20, W * 0.16, H * 0.55, 520);
  glowGold.addColorStop(0, 'rgba(250, 204, 21, 0.24)');
  glowGold.addColorStop(0.6, 'rgba(245, 158, 11, 0.07)');
  glowGold.addColorStop(1, 'rgba(250, 204, 21, 0)');
  ctx.fillStyle = glowGold;
  ctx.fillRect(0, 0, W, H);

  // Subtle decorative sweeping light ribbons
  ctx.save();
  ctx.lineWidth = 42;
  const rib = ctx.createLinearGradient(W * 0.4, 0, W, H * 0.85);
  rib.addColorStop(0, 'rgba(250, 204, 21, 0.18)');
  rib.addColorStop(0.5, 'rgba(251, 113, 133, 0.20)');
  rib.addColorStop(1, 'rgba(56, 189, 248, 0.10)');
  ctx.strokeStyle = rib;
  ctx.beginPath();
  ctx.moveTo(W * 0.48, -40);
  ctx.bezierCurveTo(W * 1.04, H * 0.22, W * 0.65, H * 0.58, W * 1.05, H * 0.88);
  ctx.stroke();
  ctx.restore();

  // Fine dot matrix texture
  ctx.fillStyle = 'rgba(255,255,255,0.09)';
  for (let x = 36; x < W; x += 34) {
    for (let y = 36; y < H; y += 34) {
      ctx.fillRect(x, y, 2, 2);
    }
  }

  // 2. Top Brand Row + Authority Pill
  ctx.save();
  drawRoundedRect(ctx, 64, 54, 68, 68, 18);
  ctx.fillStyle = '#0F172A';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.3)';
  ctx.lineWidth = 2;
  ctx.stroke();

  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#FFFFFF';
  ctx.beginPath();
  ctx.moveTo(82, 104);
  ctx.lineTo(82, 72);
  ctx.lineTo(98, 92);
  ctx.stroke();
  ctx.strokeStyle = '#FB7185';
  ctx.beginPath();
  ctx.moveTo(98, 92);
  ctx.lineTo(114, 72);
  ctx.lineTo(114, 104);
  ctx.stroke();
  ctx.restore();

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 38px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('MERQURIE', 150, 92);
  ctx.fillStyle = '#CBD5E1';
  ctx.font = '700 17px "Space Grotesk", sans-serif';
  ctx.fillText('EX-AMAZON ENGINEER · GOOGLE AI EVALUATOR', 150, 118);

  // Right status pill
  drawRoundedRect(ctx, W - 308, 60, 244, 48, 24);
  ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(52, 211, 153, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.fillStyle = '#6EE7B7';
  ctx.textAlign = 'center';
  ctx.font = '800 16px "Space Grotesk", sans-serif';
  ctx.fillText('ZERO RETAINERS • 100% YOURS', W - 186, 90);
  ctx.textAlign = 'left';

  // 3. Electric Yellow Attention Ribbon
  const bannerY = isSquare ? 152 : 168;
  drawRoundedRect(ctx, 64, bannerY, W - 128, 86, 22);
  const goldGrad = ctx.createLinearGradient(64, bannerY, W - 64, bannerY);
  goldGrad.addColorStop(0, '#FACC15');
  goldGrad.addColorStop(1, '#FDE047');
  ctx.fillStyle = goldGrad;
  ctx.fill();
  ctx.fillStyle = '#090D16';
  ctx.textAlign = 'center';
  ctx.font = '900 34px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(offerBadge.toUpperCase(), W / 2, bannerY + 55);
  ctx.textAlign = 'left';

  // 4. Bold Dual-Line Headline + Free 24h Hook
  const headY = bannerY + (isSquare ? 158 : 168);
  const words = headline.trim().split(/\s+/);
  const splitIdx = Math.max(1, Math.ceil(words.length / 2));
  const line1 = words.slice(0, splitIdx).join(' ');
  const line2 = words.slice(splitIdx).join(' ');

  ctx.fillStyle = '#FFFFFF';
  ctx.font = `900 ${isSquare ? 56 : 64}px "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(line1, 64, headY);
  if (line2) {
    ctx.fillStyle = '#FACC15';
    ctx.fillText(line2, 64, headY + (isSquare ? 64 : 74));
  }
  ctx.fillStyle = '#E2E8F0';
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(
    'Free 24-Hour Homepage Sample Preview · Launch In Days',
    64,
    headY + (isSquare ? 112 : 128),
  );

  // 5. 2x2 Frosted Liquid Glass Feature Cards (clear proof & concrete stack)
  const gridY = headY + (isSquare ? 142 : 164);
  const cardW = (W - 128 - 22) / 2;
  const cardH = isSquare ? 128 : 158;
  const cardGapY = isSquare ? 18 : 22;

  const features = [
    {
      dot: '#38BDF8',
      title: 'Fast Business Sites',
      desc: '~0.5 MB mobile speed + SEO & Maps',
    },
    {
      dot: '#FB7185',
      title: 'Apps & AI Software',
      desc: 'Mobile apps, CRM, booking & AI bots',
    },
    {
      dot: '#34D399',
      title: '1-Tap WhatsApp Leads',
      desc: 'Direct customer chat + live alerts',
    },
    {
      dot: '#FACC15',
      title: '10s Phone Self-Edit',
      desc: 'Zero monthly lock-in • full GitHub code',
    },
  ];

  features.forEach((f, idx) => {
    const col = idx % 2;
    const row = Math.floor(idx / 2);
    const x = 64 + col * (cardW + 22);
    const y = gridY + row * (cardH + cardGapY);

    drawRoundedRect(ctx, x, y, cardW, cardH, 24);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.22)';
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(x + 34, y + (isSquare ? 36 : 42), 9, 0, Math.PI * 2);
    ctx.fillStyle = f.dot;
    ctx.fill();

    ctx.fillStyle = '#FFFFFF';
    ctx.font = '800 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(f.title, x + 56, y + (isSquare ? 45 : 51));

    ctx.fillStyle = '#CBD5E1';
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(f.desc, x + 28, y + (isSquare ? 92 : 108));
  });

  // 6. Proof Strip (Real shipped production sites)
  const proofY = gridY + 2 * (cardH + cardGapY) + (isSquare ? 8 : 18);
  if (!isSquare) {
    drawRoundedRect(ctx, 64, proofY, W - 128, 72, 18);
    ctx.fillStyle = 'rgba(255, 255, 255, 0.06)';
    ctx.fill();
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.fillStyle = '#94A3B8';
    ctx.font = '700 18px "Space Grotesk", sans-serif';
    ctx.fillText('LIVE CLIENT BUILDS:', 92, proofY + 43);
    ctx.fillStyle = '#F8FAFC';
    ctx.font = '800 20px "Space Grotesk", sans-serif';
    ctx.fillText('pmssolution.co.in (Healthcare)  •  upskskarate.com (1,000+ Students)', 295, proofY + 43);
  }

  // 7. Bottom Interactive QR Action Dock (Real Scannable QR Code + Direct CTA)
  const dockH = isSquare ? 210 : 254;
  const dockY = H - dockH - 46;
  drawRoundedRect(ctx, 64, dockY, W - 128, dockH, 28);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(250, 204, 21, 0.55)';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  const qrSize = dockH - 36;
  drawQrCode(ctx, qrUrl, W - 64 - qrSize - 22, dockY + 18, qrSize);

  const leftX = 96;
  ctx.fillStyle = '#FACC15';
  ctx.font = '800 20px "Space Grotesk", sans-serif';
  ctx.fillText('SCAN QR FOR LIVE DEMOS & FREE PREVIEW', leftX, dockY + (isSquare ? 52 : 62));

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '900 44px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('merqurie.com', leftX, dockY + (isSquare ? 108 : 124));

  ctx.fillStyle = '#34D399';
  ctx.font = '800 26px "Space Grotesk", sans-serif';
  ctx.fillText(`WhatsApp: ${phone}`, leftX, dockY + (isSquare ? 152 : 172));

  ctx.fillStyle = '#94A3B8';
  ctx.font = '700 18px "Space Grotesk", sans-serif';
  ctx.fillText(`DM 'LAUNCH' on ${handle} · First 5 Slots @ 10% OFF`, leftX, dockY + (isSquare ? 184 : 216));

  return canvas;
}
