'use client';

import QRCode from 'qrcode';
import { THEZAR_BRAND } from '@/lib/brand';

export interface PrintablePassData {
  registrationCode: string;
  ticketCode?: string;
  participantName: string;
  categoryName?: string | null;
  ticketTypeName?: string | null;
  eventName: string;
  eventTamilName?: string | null;
  eventDate?: string | null;
  venueName?: string | null;
  passToken: string;
  status: string;
  accentColor?: string | null;
}

const FONT_SANS = '"Manrope", "Inter", "Noto Sans Tamil", system-ui, -apple-system, sans-serif';
const FONT_MONO = 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace';

function loadImage(src: string): Promise<HTMLImageElement | null> {
  return new Promise((resolve) => {
    const img = new Image();
    if (!src.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.lineTo(x + w - radius, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + radius);
  ctx.lineTo(x + w, y + h - radius);
  ctx.quadraticCurveTo(x + w, y + h, x + w - radius, y + h);
  ctx.lineTo(x + radius, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - radius);
  ctx.lineTo(x, y + radius);
  ctx.quadraticCurveTo(x, y, x + radius, y);
  ctx.closePath();
}

function wrapTextLines(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  font: string
): string[] {
  const value = (text || '').trim();
  if (!value) return [''];

  ctx.save();
  ctx.font = font;
  const words = value.split(/\s+/);
  const lines: string[] = [];
  let current = '';

  for (const word of words) {
    const candidate = current ? `${current} ${word}` : word;
    if (ctx.measureText(candidate).width <= maxWidth) {
      current = candidate;
      continue;
    }

    if (current) {
      lines.push(current);
      current = '';
    }

    // Break single long tokens (e.g. long registration codes or URLs) by character
    if (ctx.measureText(word).width > maxWidth) {
      let chunk = '';
      for (const ch of word) {
        if (ctx.measureText(chunk + ch).width > maxWidth && chunk) {
          lines.push(chunk);
          chunk = ch;
        } else {
          chunk += ch;
        }
      }
      current = chunk;
    } else {
      current = word;
    }
  }

  if (current) lines.push(current);
  ctx.restore();
  return lines.length > 0 ? lines : [''];
}

function drawLines(
  ctx: CanvasRenderingContext2D,
  lines: string[],
  x: number,
  y: number,
  lineHeight: number,
  font: string,
  color: string,
  align: CanvasTextAlign = 'left'
) {
  ctx.save();
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textBaseline = 'top';
  ctx.textAlign = align;
  lines.forEach((line, idx) => {
    ctx.fillText(line, x, y + idx * lineHeight);
  });
  ctx.restore();
}

function canvasToPngBlob(canvas: HTMLCanvasElement): Promise<Blob | null> {
  return new Promise((resolve) => {
    if (!canvas.toBlob) {
      resolve(null);
      return;
    }
    canvas.toBlob((blob) => resolve(blob), 'image/png', 1.0);
  });
}

/**
 * Render the complete THEZAR Digital Event Pass (header, attendee/event details,
 * QR code, verification note, and footer) to a 2x Retina PNG and trigger download.
 */
export async function downloadFullDigitalPass(data: PrintablePassData): Promise<void> {
  if (typeof document === 'undefined') return;

  if (document.fonts?.ready) {
    await document.fonts.ready.catch(() => {});
  }

  const qrUrl = await QRCode.toDataURL(data.passToken, {
    width: 480,
    margin: 2,
    color: { dark: '#171717', light: '#FFFFFF' },
  });

  const [qrImage, logoImage] = await Promise.all([
    loadImage(qrUrl),
    loadImage(THEZAR_BRAND.logo),
  ]);

  const dpr = 2;
  const outerPad = 24;
  const cardWidth = 520;
  const cardX = outerPad;
  const cardY = outerPad;
  const padX = 28;
  const contentWidth = cardWidth - padX * 2;
  const accent = data.accentColor || THEZAR_BRAND.colors.accent;

  const measureCanvas = document.createElement('canvas');
  const mctx = measureCanvas.getContext('2d');
  if (!mctx) return;

  // Measure header text blocks
  const statusText = (data.status || 'ACTIVE').toUpperCase();
  mctx.font = `600 11px ${FONT_SANS}`;
  const statusBadgeW = Math.max(82, Math.ceil(mctx.measureText(statusText).width) + 34);
  const logoSize = 46;
  const titleMaxW = contentWidth - logoSize - 14 - statusBadgeW - 16;

  const titleFont = `700 22px ${FONT_SANS}`;
  const tamilFont = `500 12px ${FONT_SANS}`;
  const eventTitleLines = wrapTextLines(mctx, data.eventName, Math.max(160, titleMaxW), titleFont);
  const eventTamilLines = data.eventTamilName
    ? wrapTextLines(mctx, data.eventTamilName, Math.max(160, titleMaxW), tamilFont)
    : [];

  const headerInnerHeight = Math.max(
    logoSize,
    18 + eventTitleLines.length * 27 + (eventTamilLines.length > 0 ? 4 + eventTamilLines.length * 17 : 0)
  );
  const headerHeight = 4 + 22 + headerInnerHeight + 22;

  // Measure body grid blocks
  const colGap = 20;
  const colW = (contentWidth - colGap) / 2;

  const primaryId = data.ticketCode || data.registrationCode;
  const showSecondaryReg = Boolean(
    data.ticketCode &&
      data.registrationCode &&
      data.ticketCode !== data.registrationCode &&
      data.ticketCode !== `TKT-${data.registrationCode}`
  );
  const passTypeText = data.ticketTypeName || data.categoryName || 'General Admission';
  const dateText = data.eventDate || 'To Be Announced';
  const venueText = data.venueName || 'To Be Announced';
  const noteText =
    'Present this secure QR code at the event check-in desk for verification. Do not share your pass token publicly.';

  const nameFont = `700 18px ${FONT_SANS}`;
  const idFont = `700 15px ${FONT_MONO}`;
  const metaFont = `500 14px ${FONT_SANS}`;
  const noteFont = `400 12px ${FONT_SANS}`;

  const nameLines = wrapTextLines(mctx, data.participantName, colW, nameFont);
  const idLines = wrapTextLines(mctx, primaryId, colW, idFont);
  const passTypeLines = wrapTextLines(mctx, passTypeText, colW, metaFont);
  const dateLines = wrapTextLines(mctx, dateText, colW, metaFont);
  const venueLines = wrapTextLines(mctx, venueText, contentWidth, metaFont);
  const noteLines = wrapTextLines(mctx, noteText, 330, noteFont);

  const row1Height = Math.max(
    18 + nameLines.length * 23,
    18 + idLines.length * 20 + (showSecondaryReg ? 17 : 0)
  );
  const row2Height = Math.max(18 + passTypeLines.length * 20, 18 + dateLines.length * 20);
  const row3Height = 18 + venueLines.length * 20;

  const qrBoxSize = 208;
  const qrInnerSize = 180;
  const footerHeight = 46;

  const bodyHeight =
    26 +
    row1Height +
    18 +
    row2Height +
    18 +
    row3Height +
    24 + // before gold rule
    1 + // gold rule
    24 + // before QR box
    qrBoxSize +
    14 +
    noteLines.length * 17 +
    26;

  const cardHeight = headerHeight + bodyHeight + footerHeight;
  const totalWidth = cardWidth + outerPad * 2;
  const totalHeight = cardHeight + outerPad * 2;

  const canvas = document.createElement('canvas');
  canvas.width = totalWidth * dpr;
  canvas.height = totalHeight * dpr;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  ctx.scale(dpr, dpr);

  // Subtle light backdrop so the card edges read crisply in any image viewer
  ctx.fillStyle = '#F8FAFC';
  ctx.fillRect(0, 0, totalWidth, totalHeight);

  // Drop shadow behind card
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.10)';
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 10;
  drawRoundedRectPath(ctx, cardX, cardY, cardWidth, cardHeight, 16);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  // Clip inside card rounded corners
  ctx.save();
  drawRoundedRectPath(ctx, cardX, cardY, cardWidth, cardHeight, 16);
  ctx.clip();

  // Card white background
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(cardX, cardY, cardWidth, cardHeight);

  // Header background (#292929) + 4px top accent bar
  ctx.fillStyle = THEZAR_BRAND.colors.primary;
  ctx.fillRect(cardX, cardY, cardWidth, headerHeight);
  ctx.fillStyle = accent;
  ctx.fillRect(cardX, cardY, cardWidth, 4);

  // Header content
  const headerContentY = cardY + 26;
  const logoX = cardX + padX;
  const logoY = headerContentY + Math.max(0, (headerInnerHeight - logoSize) / 2);

  ctx.save();
  ctx.beginPath();
  ctx.arc(logoX + logoSize / 2, logoY + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.clip();
  if (logoImage) {
    ctx.drawImage(logoImage, logoX, logoY, logoSize, logoSize);
  } else {
    ctx.fillStyle = THEZAR_BRAND.colors.primary;
    ctx.font = `800 20px ${FONT_SANS}`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('T', logoX + logoSize / 2, logoY + logoSize / 2);
  }
  ctx.restore();

  // Gold ring around logo
  ctx.save();
  ctx.beginPath();
  ctx.arc(logoX + logoSize / 2, logoY + logoSize / 2, logoSize / 2, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(233, 180, 76, 0.75)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Header title & eyebrow
  const titleX = logoX + logoSize + 14;
  drawLines(
    ctx,
    ['THEZAR • DIGITAL EVENT PASS'],
    titleX,
    headerContentY,
    14,
    `600 10px ${FONT_SANS}`,
    THEZAR_BRAND.colors.accent
  );
  drawLines(ctx, eventTitleLines, titleX, headerContentY + 18, 27, titleFont, '#FFFFFF');
  if (eventTamilLines.length > 0) {
    drawLines(
      ctx,
      eventTamilLines,
      titleX,
      headerContentY + 18 + eventTitleLines.length * 27 + 4,
      17,
      tamilFont,
      THEZAR_BRAND.colors.accent
    );
  }

  // Status badge on top-right of header
  const badgeH = 26;
  const badgeX = cardX + cardWidth - padX - statusBadgeW;
  const badgeY = headerContentY + Math.max(0, (headerInnerHeight - badgeH) / 2);
  ctx.save();
  drawRoundedRectPath(ctx, badgeX, badgeY, statusBadgeW, badgeH, 6);
  ctx.fillStyle = 'rgba(233, 180, 76, 0.15)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(233, 180, 76, 0.55)';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.fillStyle = THEZAR_BRAND.colors.accent;
  ctx.font = `600 11px ${FONT_SANS}`;
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'center';
  ctx.fillText(`✓ ${statusText}`, badgeX + statusBadgeW / 2, badgeY + badgeH / 2 + 0.5);
  ctx.restore();

  // Pass Body
  const leftColX = cardX + padX;
  const rightColX = leftColX + colW + colGap;
  let cursorY = cardY + headerHeight + 26;
  const labelFont = `600 11px ${FONT_SANS}`;

  // Row 1: Attendee Name & Ticket / Registration ID
  drawLines(ctx, ['ATTENDEE NAME'], leftColX, cursorY, 14, labelFont, '#64748B');
  drawLines(ctx, nameLines, leftColX, cursorY + 18, 23, nameFont, '#171717');

  drawLines(
    ctx,
    [data.ticketCode ? 'TICKET / REGISTRATION ID' : 'REGISTRATION ID'],
    rightColX,
    cursorY,
    14,
    labelFont,
    '#64748B'
  );
  drawLines(ctx, idLines, rightColX, cursorY + 18, 20, idFont, '#171717');
  if (showSecondaryReg) {
    drawLines(
      ctx,
      [data.registrationCode],
      rightColX,
      cursorY + 18 + idLines.length * 20 + 2,
      15,
      `400 11px ${FONT_MONO}`,
      '#64748B'
    );
  }

  cursorY += row1Height + 18;

  // Row 2: Pass Type / Category & Event Date
  drawLines(ctx, ['PASS TYPE / CATEGORY'], leftColX, cursorY, 14, labelFont, '#64748B');
  drawLines(ctx, passTypeLines, leftColX, cursorY + 18, 20, metaFont, '#171717');

  drawLines(ctx, ['EVENT DATE'], rightColX, cursorY, 14, labelFont, '#64748B');
  drawLines(ctx, dateLines, rightColX, cursorY + 18, 20, metaFont, '#171717');

  cursorY += row2Height + 18;

  // Row 3: Venue
  drawLines(ctx, ['VENUE'], leftColX, cursorY, 14, labelFont, '#64748B');
  drawLines(ctx, venueLines, leftColX, cursorY + 18, 20, metaFont, '#171717');

  cursorY += row3Height + 24;

  // Gold horizontal divider
  const grad = ctx.createLinearGradient(leftColX, cursorY, leftColX + contentWidth, cursorY);
  grad.addColorStop(0, 'rgba(233, 180, 76, 0.08)');
  grad.addColorStop(0.5, 'rgba(233, 180, 76, 0.75)');
  grad.addColorStop(1, 'rgba(233, 180, 76, 0.08)');
  ctx.fillStyle = grad;
  ctx.fillRect(leftColX, cursorY, contentWidth, 1);

  cursorY += 25;

  // QR Box centered
  const qrBoxX = cardX + (cardWidth - qrBoxSize) / 2;
  ctx.save();
  ctx.shadowColor = 'rgba(15, 23, 42, 0.06)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetY = 2;
  drawRoundedRectPath(ctx, qrBoxX, cursorY, qrBoxSize, qrBoxSize, 12);
  ctx.fillStyle = '#FFFFFF';
  ctx.fill();
  ctx.restore();

  ctx.save();
  drawRoundedRectPath(ctx, qrBoxX, cursorY, qrBoxSize, qrBoxSize, 12);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  if (qrImage) {
    const imgPad = (qrBoxSize - qrInnerSize) / 2;
    ctx.drawImage(qrImage, qrBoxX + imgPad, cursorY + imgPad, qrInnerSize, qrInnerSize);
  }

  cursorY += qrBoxSize + 14;

  // Verification note
  drawLines(
    ctx,
    noteLines,
    cardX + cardWidth / 2,
    cursorY,
    17,
    noteFont,
    '#64748B',
    'center'
  );

  // Footer
  const footerY = cardY + cardHeight - footerHeight;
  ctx.fillStyle = '#FAFAFA';
  ctx.fillRect(cardX, footerY, cardWidth, footerHeight);
  ctx.fillStyle = '#E2E8F0';
  ctx.fillRect(cardX, footerY, cardWidth, 1);

  ctx.save();
  ctx.font = `400 11px ${FONT_SANS}`;
  ctx.fillStyle = '#64748B';
  ctx.textBaseline = 'middle';
  ctx.textAlign = 'left';
  ctx.fillText(THEZAR_BRAND.fullName, leftColX, footerY + footerHeight / 2);

  ctx.font = `600 11px ${FONT_SANS}`;
  ctx.fillStyle = '#805A12';
  ctx.textAlign = 'right';
  ctx.fillText(THEZAR_BRAND.techPartner, cardX + cardWidth - padX, footerY + footerHeight / 2);
  ctx.restore();

  ctx.restore(); // end card clip

  // Outer 1px border around card
  ctx.save();
  drawRoundedRectPath(ctx, cardX, cardY, cardWidth, cardHeight, 16);
  ctx.strokeStyle = '#E2E8F0';
  ctx.lineWidth = 1;
  ctx.stroke();
  ctx.restore();

  const fileName = `THEZAR-PASS-${(data.ticketCode || data.registrationCode || 'TICKET').replace(/[^A-Za-z0-9_-]+/g, '-')}.png`;
  const blob = await canvasToPngBlob(canvas);
  if (blob) {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(objectUrl), 1500);
    return;
  }

  const link = document.createElement('a');
  link.href = canvas.toDataURL('image/png');
  link.download = fileName;
  link.click();
}
