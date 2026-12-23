/**
 * AWS SBG SKIT - Automated Certificate Engine
 * High-Resolution Canvas Renderer with Dynamic QR Code & Verifiable Credentials
 */

(function (window) {
  'use strict';

  // Logical template dimensions (A4 Landscape at 96 DPI) scaled 2x to 2246 x 1588 for crisp HiDPI text & QR
  const CANVAS_WIDTH = 1123;
  const CANVAS_HEIGHT = 794;
  const RENDER_SCALE = 2;

  const TEMPLATES = {
    format1: {
      id: 'format1',
      name: 'Dark Builder (Green Accent)',
      bgUrl: 'assets/certificates/template1.png',
      theme: 'dark',
      bgColor: '#161d26',
      headerBox: { x: 60, y: 60, w: 506, h: 324, fill: '#00e582', centerX: 313, textColor: '#0b1416' },
      cardX: 584,
      cardY: 404,
      cardWidth: 487,
      cardHeight: 186,
      textColor: '#ffffff',
      subTextColor: '#cbd5e1',
      accentColor: '#00e676',
      badgeBg: 'rgba(0, 230, 118, 0.1)',
      badgeBorder: 'rgba(255, 255, 255, 0.24)',
      qrDark: '#ffffff',
      qrLight: '#161d26'
    },
    format2: {
      id: 'format2',
      name: 'Light Cloud (Purple Accent)',
      bgUrl: 'assets/certificates/template2.png?v=2',
      theme: 'light',
      bgColor: '#ffffff',
      headerBox: null,
      cardX: 584,
      cardY: 404,
      cardWidth: 487,
      cardHeight: 186,
      textColor: '#111827',
      subTextColor: '#4b5563',
      accentColor: '#9333ea',
      badgeBg: 'rgba(147, 51, 234, 0.08)',
      badgeBorder: 'rgba(147, 51, 234, 0.35)',
      qrDark: '#9333ea',
      qrLight: '#ffffff'
    }
  };

  // Image cache
  const imageCache = {};

  function loadImage(src) {
    if (imageCache[src]) {
      return Promise.resolve(imageCache[src]);
    }
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        imageCache[src] = img;
        resolve(img);
      };
      img.onerror = (err) => reject(new Error('Failed to load certificate template: ' + src));
      img.src = src;
    });
  }

  function generateUniqueCertId() {
    const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
    let code = '';
    for (let i = 0; i < 5; i++) {
      code += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    const year = new Date().getFullYear();
    return `AWS-SBG-SKIT-${year}-${code}`;
  }

  function getLiveVerifyBaseUrl() {
    if (typeof window !== 'undefined' && window.location) {
      const host = window.location.hostname;
      // If deployed live on a public domain (not localhost / private IP), use current origin
      if (host && host !== 'localhost' && host !== '127.0.0.1' && !host.startsWith('192.168.') && !host.startsWith('10.') && !host.endsWith('.local')) {
        return window.location.origin;
      }
    }
    // Default to official live production URL so QR codes and links generated locally work on phones & web!
    return 'https://aws-sbg-skit.vercel.app';
  }

  function formatMonthShort(monthStr) {
    const clean = String(monthStr || '').trim();
    if (!clean) return '';
    return clean.slice(0, 3).charAt(0).toUpperCase() + clean.slice(1, 3).toLowerCase();
  }

  function formatCertDate(dateInput) {
    if (!dateInput) return '15 Nov, 2026';
    const str = String(dateInput).trim();
    // Remove ordinal suffixes (15th -> 15, 22nd -> 22, 1st -> 1, 3rd -> 3)
    const cleaned = str.replace(/(\d+)(st|nd|rd|th)/gi, '$1');

    // Preserve same-month day ranges (e.g. "21-22 December, 2026", "21–22 Dec, 2026", "21 to 22 Dec, 2026")
    const sameMonthRange = cleaned.match(/^(\d{1,2})\s*([-–—]|to|&)\s*(\d{1,2})\s+([A-Za-z]+)[,\s]+(\d{4})$/i);
    if (sameMonthRange) {
      const [, d1, sep, d2, mon, year] = sameMonthRange;
      const formattedSep = /^(to|&)$/i.test(sep) ? ` ${sep} ` : sep;
      return `${d1}${formattedSep}${d2} ${formatMonthShort(mon)}, ${year}`;
    }

    // Preserve cross-month / custom date ranges without letting Date.parse() truncate to one day
    const isIsoSingle = /^\d{4}-\d{1,2}-\d{1,2}$/.test(cleaned);
    if (!isIsoSingle && /\b\d{1,2}\s*(?:[-–—]|to|&)\s*\d{1,2}\b|\b[A-Za-z]+\s*[-–—]\s*\d{1,2}\b/i.test(cleaned)) {
      return cleaned;
    }

    const parsed = new Date(cleaned);
    if (!isNaN(parsed.getTime())) {
      const day = parsed.getDate();
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const month = monthNames[parsed.getMonth()];
      const year = parsed.getFullYear();
      return `${day} ${month}, ${year}`;
    }
    // Fallback regex matching (e.g. 15 Nov, 2026)
    const match = cleaned.match(/(\d{1,2})\s+([A-Za-z]+)[,\s]+(\d{4})/i);
    if (match) {
      return `${match[1]} ${formatMonthShort(match[2])}, ${match[3]}`;
    }
    return cleaned;
  }

  function buildRoleParagraph(role, eventTitle, description, dateStr, customText) {
    if (role === 'custom' && customText && customText.trim()) {
      return customText.trim();
    }

    const cleanTitle = (eventTitle || 'AWS Community Session').trim();
    // Event description limit capped strictly to 40 characters
    let cleanDesc = (description || '').trim();
    if (cleanDesc.length > 40) {
      cleanDesc = cleanDesc.slice(0, 40).trim();
    }
    const descPart = cleanDesc ? `, ${cleanDesc}` : '';
    const cleanDate = formatCertDate(dateStr);

    switch (role) {
      case 'volunteer':
        return `for serving as a Volunteer for ${cleanTitle}${descPart} held on ${cleanDate}.`;
      case 'coordinator':
        return `for successfully coordinating ${cleanTitle}${descPart} held on ${cleanDate}.`;
      case 'speaker':
        return `for delivering an expert session on ${cleanTitle}${descPart} held on ${cleanDate}.`;
      case 'winner':
        return `for outstanding achievement and winning in ${cleanTitle}${descPart} held on ${cleanDate}.`;
      case 'participant':
      default:
        return `for attending the ${cleanTitle}${descPart} held on ${cleanDate}.`;
    }
  }

  function wrapText(ctx, text, maxWidth) {
    const words = text.split(/\s+/);
    const lines = [];
    let currentLine = words[0] || '';

    for (let i = 1; i < words.length; i++) {
      const word = words[i];
      const width = ctx.measureText(currentLine + ' ' + word).width;
      if (width < maxWidth) {
        currentLine += ' ' + word;
      } else {
        lines.push(currentLine);
        currentLine = word;
      }
    }
    if (currentLine) lines.push(currentLine);
    return lines;
  }

  class CertificateEngine {
    constructor() {
      this.templates = TEMPLATES;
      this.customTemplates = {};
    }

    getTemplates() {
      return { ...this.templates, ...this.customTemplates };
    }

    setCustomTemplate(key, data) {
      this.customTemplates[key] = data;
    }

    async preload() {
      const promises = Object.values(this.templates).map(t => loadImage(t.bgUrl).catch(() => null));
      return Promise.all(promises);
    }

    async renderCertificate(options = {}) {
      const {
        attendeeName = 'Student Builder',
        eventTitle = 'AWS Cloud Workshop',
        eventDescription = '',
        eventDate = '15th Nov, 2026',
        role = 'participant',
        customText = '',
        templateKey = 'format1',
        certificateId = generateUniqueCertId(),
        verifyBaseUrl = ''
      } = options;

      // Determine effective live verification base URL (defaulting to live domain, never localhost)
      let effectiveBaseUrl = (verifyBaseUrl || '').trim();
      if (!effectiveBaseUrl || effectiveBaseUrl.includes('localhost') || effectiveBaseUrl.includes('127.0.0.1')) {
        effectiveBaseUrl = getLiveVerifyBaseUrl();
      }
      effectiveBaseUrl = effectiveBaseUrl.replace(/\/+$/, '');

      const tpl = this.getTemplates()[templateKey] || this.templates.format1;

      // Ensure web fonts are loaded before drawing onto high-DPI canvas
      if (typeof document !== 'undefined' && document.fonts && document.fonts.ready) {
        try {
          await document.fonts.ready;
        } catch (fontErr) {}
      }

      // Create HiDPI 2x Canvas (2246 x 1588 physical pixels)
      const canvas = document.createElement('canvas');
      canvas.width = CANVAS_WIDTH * RENDER_SCALE;
      canvas.height = CANVAS_HEIGHT * RENDER_SCALE;
      const ctx = canvas.getContext('2d');

      ctx.save();
      ctx.scale(RENDER_SCALE, RENDER_SCALE);

      // Enable smooth text & image rendering
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';

      // 1. Draw Background Template Image
      try {
        const bgImg = await loadImage(tpl.bgUrl);
        ctx.drawImage(bgImg, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      } catch (err) {
        console.warn('Could not load template background image, using fallback vector:', err);
        ctx.fillStyle = tpl.bgColor;
        ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      }

      // 1b. Redraw Top-Left Header Text ("Certificate / AWS Student Builder Group...") crisply at 2x HiDPI
      // Replacing the low-res baked raster text inside the solid colored header panel
      if (tpl.headerBox) {
        const hb = tpl.headerBox;
        ctx.fillStyle = hb.fill;
        ctx.fillRect(hb.x, hb.y, hb.w, hb.h);

        ctx.fillStyle = hb.textColor;
        ctx.textAlign = 'center';

        if ('letterSpacing' in ctx) ctx.letterSpacing = '1px';
        ctx.font = '600 44px "JetBrains Mono", monospace';
        ctx.fillText('Certificate', hb.centerX, 212, hb.w - 32);

        if ('letterSpacing' in ctx) ctx.letterSpacing = '0.2px';
        ctx.font = '700 16px "Space Grotesk", "Inter", sans-serif';
        ctx.fillText('AWS Student Builder Group at', hb.centerX, 260, hb.w - 32);

        if ('letterSpacing' in ctx) ctx.letterSpacing = '0.1px';
        ctx.font = '600 15px "Space Grotesk", "Inter", sans-serif';
        ctx.fillText('Swami Keshvanand Institute of Technology (SKIT)', hb.centerX, 288, hb.w - 32);
      }

      // 2. Clear Placeholder Text Region ONLY inside right card borders (preserving x=1075 right border & y=595 divider)
      const cardCenterX = 828;
      ctx.fillStyle = tpl.bgColor;
      ctx.fillRect(584, 404, 487, 186);

      // Re-draw crisp "Proudly present to"
      ctx.fillStyle = tpl.theme === 'dark' ? '#94a3b8' : '#475569';
      ctx.font = '600 13px "JetBrains Mono", monospace';
      ctx.textAlign = 'center';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
      ctx.fillText('Proudly present to', cardCenterX, 434);

      // 3. Draw Dynamic Participant Name in Bold Crisp Typography
      const cleanName = (attendeeName || 'Student Builder').trim();
      let nameFontSize = 32;
      if (cleanName.length > 28) nameFontSize = 23;
      else if (cleanName.length > 20) nameFontSize = 27;

      ctx.fillStyle = tpl.theme === 'dark' ? '#ffffff' : '#090d16';
      ctx.font = `700 ${nameFontSize}px "Space Grotesk", "Inter", -apple-system, sans-serif`;
      ctx.textAlign = 'center';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0.4px';
      ctx.fillText(cleanName, cardCenterX, 480);

      // 4. Draw Role & Event Description Paragraph
      const paragraphText = buildRoleParagraph(role, eventTitle, eventDescription, eventDate, customText);
      ctx.fillStyle = tpl.theme === 'dark' ? '#cbd5e1' : '#334155';
      ctx.font = '500 13.5px "Space Grotesk", "Inter", -apple-system, BlinkMacSystemFont, sans-serif';
      ctx.textAlign = 'center';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0.1px';

      const maxTextWidth = 450;
      const lines = wrapText(ctx, paragraphText, maxTextWidth);
      const lineHeight = 20;
      const startY = 514;

      lines.forEach((line, idx) => {
        ctx.fillText(line, cardCenterX, startY + (idx * lineHeight));
      });

      // 5. Draw Monospace Verifiable ID Badge (safely above y=595 horizontal divider line)
      const cleanId = (certificateId || generateUniqueCertId()).toUpperCase();
      ctx.textAlign = 'center';
      ctx.font = '700 11.5px "JetBrains Mono", monospace';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '1px';
      ctx.fillStyle = tpl.theme === 'dark' ? '#00e676' : '#9333ea';
      ctx.fillText(`ID: ${cleanId}`, cardCenterX, 576);

      // 6. Draw Large, Pixel-Snapped High-Clarity Verifiable QR Code
      const verifyUrl = `${effectiveBaseUrl}/verify.html?id=${encodeURIComponent(cleanId)}`;
      try {
        if (typeof window.qrcode === 'function') {
          // Error Correction 'L' keeps QR compact (33x33 modules instead of 37x37), making modules larger & effortless to scan
          const qr = window.qrcode(0, 'L');
          qr.addData(verifyUrl);
          qr.make();
          const moduleCount = qr.getModuleCount();

          // Calculate exact integer physical pixel cell size on 2x canvas to eliminate module bleeding/blur
          const targetQrPhysPx = 176; // ~88px logical
          const cellPhysPx = Math.max(4, Math.floor(targetQrPhysPx / moduleCount));
          const actualQrPhysPx = moduleCount * cellPhysPx; // e.g. 33 * 5 = 165 physical px (82.5 logical px)
          const quietPhysPx = 12; // 6px logical clean quiet zone on all 4 sides

          const qrAreaCenterLogicalX = 1010;
          const qrPhysCenterX = Math.round(qrAreaCenterLogicalX * RENDER_SCALE);
          const qrPhysX = qrPhysCenterX - Math.floor(actualQrPhysPx / 2);
          const qrPhysY = Math.round(612 * RENDER_SCALE);

          // Draw QR in exact physical pixels with smoothing disabled
          ctx.save();
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.imageSmoothingEnabled = false;

          // Clean quiet-zone background + subtle outer border
          const boxX = qrPhysX - quietPhysPx;
          const boxY = qrPhysY - quietPhysPx;
          const boxSize = actualQrPhysPx + (quietPhysPx * 2);

          ctx.fillStyle = tpl.qrLight || tpl.bgColor;
          ctx.fillRect(boxX, boxY, boxSize, boxSize);

          ctx.strokeStyle = tpl.badgeBorder;
          ctx.lineWidth = 2;
          ctx.strokeRect(boxX + 1, boxY + 1, boxSize - 2, boxSize - 2);

          // Draw exact crisp integer QR modules (no fractional rounding or overlap)
          ctx.fillStyle = tpl.qrDark || (tpl.theme === 'dark' ? '#ffffff' : '#111827');
          for (let row = 0; row < moduleCount; row++) {
            for (let col = 0; col < moduleCount; col++) {
              if (qr.isDark(row, col)) {
                ctx.fillRect(
                  qrPhysX + col * cellPhysPx,
                  qrPhysY + row * cellPhysPx,
                  cellPhysPx,
                  cellPhysPx
                );
              }
            }
          }
          ctx.restore();

          const qrBottomLogicalY = (qrPhysY + actualQrPhysPx + quietPhysPx) / RENDER_SCALE;

          // Crisp "SCAN TO VERIFY" caption below QR
          if ('letterSpacing' in ctx) ctx.letterSpacing = '0.6px';
          ctx.fillStyle = tpl.theme === 'dark' ? '#cbd5e1' : '#334155';
          ctx.font = '700 8px "JetBrains Mono", monospace';
          ctx.textAlign = 'center';
          ctx.fillText('SCAN TO VERIFY', qrAreaCenterLogicalX, qrBottomLogicalY + 13);

          // Render live verification site domain below QR caption
          const displayDomain = effectiveBaseUrl.replace(/^https?:\/\//, '').replace(/\/+$/, '');
          if ('letterSpacing' in ctx) ctx.letterSpacing = '0.2px';
          ctx.fillStyle = tpl.theme === 'dark' ? 'rgba(203, 213, 225, 0.8)' : 'rgba(51, 65, 85, 0.8)';
          ctx.font = '500 7px "JetBrains Mono", monospace';
          ctx.fillText(displayDomain, qrAreaCenterLogicalX, qrBottomLogicalY + 24);
        }
      } catch (qrErr) {
        console.warn('QR Code rendering skipped:', qrErr);
      }

      ctx.restore();

      return {
        canvas,
        certificateId: cleanId,
        templateKey,
        verifyUrl,
        verifyBaseUrl: effectiveBaseUrl,
        dataUrl: canvas.toDataURL('image/png')
      };
    }

    downloadPng(canvas, filename = 'certificate.png') {
      const link = document.createElement('a');
      link.download = filename;
      link.href = canvas.toDataURL('image/png');
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }

    downloadPdf(canvas, filename = 'certificate.pdf') {
      if (window.jspdf && window.jspdf.jsPDF) {
        const { jsPDF } = window.jspdf;
        const pdf = new jsPDF({
          orientation: 'landscape',
          unit: 'mm',
          format: 'a4'
        });
        const imgData = canvas.toDataURL('image/png');
        pdf.addImage(imgData, 'PNG', 0, 0, 297, 210);
        pdf.save(filename);
      } else {
        // Fallback to PNG download if jsPDF not available
        this.downloadPng(canvas, filename.replace('.pdf', '.png'));
      }
    }
  }

  const engineInstance = new CertificateEngine();
  engineInstance.generateUniqueCertId = generateUniqueCertId;
  engineInstance.getLiveVerifyBaseUrl = getLiveVerifyBaseUrl;
  engineInstance.formatCertDate = formatCertDate;

  window.AwsCertificateEngine = engineInstance;

})(window);

