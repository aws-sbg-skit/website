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
    },
    format3: {
      id: 'format3',
      name: 'Format 3: Brand Refresh Membership (Black)',
      bgUrl: 'assets/certificates/template3.png?v=6',
      theme: 'dark',
      layoutMode: 'sbcl-membership',
      bgColor: '#000000',
      headerBox: null,
      clearTextArea: true,
      textColor: '#ffffff',
      subTextColor: '#ffffff',
      accentColor: '#6ee750',
      badgeBg: 'rgba(110, 231, 80, 0.12)',
      badgeBorder: 'rgba(255, 255, 255, 0.25)',
      qrDark: '#ffffff',
      qrLight: '#000000'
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

    // Preserve cross-month / custom date ranges (including "May-Dec, 2026" or "May - Dec, 2026") without Date.parse() truncating
    const isIsoSingle = /^\d{4}-\d{1,2}-\d{1,2}$/.test(cleaned);
    if (!isIsoSingle && (/\b\d{1,2}\s*(?:[-–—]|to|&)\s*\d{1,2}\b|\b[A-Za-z]+\s*[-–—]\s*\d{1,2}\b/i.test(cleaned) || /\b[A-Za-z]{3,9}\s*(?:[-–—]|to|&)\s*[A-Za-z]{3,9}\b/i.test(cleaned))) {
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
      case 'membership':
        return `for being a dedicated member of AWS Student Builder Group SKIT throughout the ${cleanDate} semester.`;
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

  function getLuminance(r, g, b) {
    return 0.299 * r + 0.587 * g + 0.114 * b;
  }

  function rgbToHex(r, g, b) {
    const clamp = (n) => Math.max(0, Math.min(255, Math.round(n)));
    return '#' + [clamp(r), clamp(g), clamp(b)].map(v => v.toString(16).padStart(2, '0')).join('');
  }

  function hexToRgb(hex) {
    const clean = String(hex || '').replace('#', '');
    if (clean.length !== 6) return { r: 255, g: 255, b: 255 };
    return {
      r: parseInt(clean.slice(0, 2), 16),
      g: parseInt(clean.slice(2, 4), 16),
      b: parseInt(clean.slice(4, 6), 16)
    };
  }

  function contrastRatio(hex1, hex2) {
    const rel = ({ r, g, b }) => {
      const f = (c) => {
        const s = c / 255;
        return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
      };
      return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
    };
    const l1 = rel(hexToRgb(hex1));
    const l2 = rel(hexToRgb(hex2));
    return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
  }

  function sampleRegionStats(imgData, rx, ry, rw, rh) {
    const { data, width, height } = imgData;
    const x0 = Math.max(0, Math.floor(rx));
    const y0 = Math.max(0, Math.floor(ry));
    const x1 = Math.min(width - 1, Math.floor(rx + rw));
    const y1 = Math.min(height - 1, Math.floor(ry + rh));
    const rs = [], gs = [], bs = [];
    const stepX = Math.max(1, Math.floor((x1 - x0) / 40));
    const stepY = Math.max(1, Math.floor((y1 - y0) / 30));

    for (let y = y0; y <= y1; y += stepY) {
      for (let x = x0; x <= x1; x += stepX) {
        const i = (y * width + x) * 4;
        rs.push(data[i]);
        gs.push(data[i + 1]);
        bs.push(data[i + 2]);
      }
    }
    if (rs.length === 0) return { hex: '#161d26', lum: 30, outlierRatio: 0 };

    rs.sort((a, b) => a - b);
    gs.sort((a, b) => a - b);
    bs.sort((a, b) => a - b);
    const mid = Math.floor(rs.length / 2);
    const medR = rs[mid], medG = gs[mid], medB = bs[mid];
    const medLum = getLuminance(medR, medG, medB);

    let outliers = 0;
    for (let k = 0; k < rs.length; k++) {
      const diff = Math.abs(rs[k] - medR) + Math.abs(gs[k] - medG) + Math.abs(bs[k] - medB);
      if (diff > 95) outliers++;
    }

    return {
      hex: rgbToHex(medR, medG, medB),
      lum: medLum,
      outlierRatio: outliers / rs.length
    };
  }

  function extractAccentColor(imgData) {
    const { data, width, height } = imgData;
    const bins = Array.from({ length: 12 }, () => ({ count: 0, r: 0, g: 0, b: 0 }));
    const stepX = Math.max(4, Math.floor(width / 80));
    const stepY = Math.max(4, Math.floor(height / 60));

    for (let y = 0; y < height; y += stepY) {
      for (let x = 0; x < width; x += stepX) {
        const i = (y * width + x) * 4;
        const r = data[i], g = data[i + 1], b = data[i + 2];
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const sat = max - min;
        const lum = getLuminance(r, g, b);
        if (sat < 55 || lum < 30 || lum > 225) continue;

        let hue = 0;
        if (max === r) hue = ((g - b) / sat + (g < b ? 6 : 0)) * 60;
        else if (max === g) hue = ((b - r) / sat + 2) * 60;
        else hue = ((r - g) / sat + 4) * 60;

        const binIdx = Math.min(11, Math.floor(hue / 30));
        bins[binIdx].count++;
        bins[binIdx].r += r;
        bins[binIdx].g += g;
        bins[binIdx].b += b;
      }
    }

    bins.sort((a, b) => b.count - a.count);
    if (!bins[0] || bins[0].count === 0) return null;
    return rgbToHex(
      bins[0].r / bins[0].count,
      bins[0].g / bins[0].count,
      bins[0].b / bins[0].count
    );
  }

  function detectBentoLayout(imgData) {
    // Check for AWS modular grid card characteristics: distinct top-left header panel + right card divider around y=598 & x=580
    const { data, width, height } = imgData;
    const headerStats = sampleRegionStats(imgData, 90, 90, 420, 250);
    const rightCardStats = sampleRegionStats(imgData, 595, 415, 460, 165);
    const headerColorDiff = Math.abs(headerStats.lum - rightCardStats.lum);

    // Detect consistent horizontal line near y=592..604 across x=600..1040
    let hLineFound = false;
    for (let y = 590; y <= 606; y++) {
      let edgeHits = 0;
      let total = 0;
      for (let x = 600; x <= 1040; x += 20) {
        const i = (y * width + x) * 4;
        const iAbove = ((y - 5) * width + x) * 4;
        const lum = getLuminance(data[i], data[i + 1], data[i + 2]);
        const lumAbove = getLuminance(data[iAbove], data[iAbove + 1], data[iAbove + 2]);
        if (Math.abs(lum - lumAbove) > 10) edgeHits++;
        total++;
      }
      if (edgeHits / total >= 0.65) {
        hLineFound = true;
        break;
      }
    }

    // Detect consistent vertical divider near x=575..587 across y=420..580
    let vLineFound = false;
    for (let x = 574; x <= 586; x++) {
      let edgeHits = 0;
      let total = 0;
      for (let y = 420; y <= 580; y += 16) {
        const i = (y * width + x) * 4;
        const iLeft = (y * width + (x - 5)) * 4;
        const lum = getLuminance(data[i], data[i + 1], data[i + 2]);
        const lumLeft = getLuminance(data[iLeft], data[iLeft + 1], data[iLeft + 2]);
        if (Math.abs(lum - lumLeft) > 10) edgeHits++;
        total++;
      }
      if (edgeHits / total >= 0.65) {
        vLineFound = true;
        break;
      }
    }

    return (hLineFound && vLineFound) || (headerColorDiff > 35 && (hLineFound || vLineFound));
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
      if (!key || !data) return;
      this.customTemplates[key] = data;
    }

    removeCustomTemplate(key) {
      if (key && this.customTemplates[key]) {
        delete this.customTemplates[key];
      }
    }

    /**
     * Builds normalized template config from an existing processed template + optional user overrides.
     */
    buildTemplateConfig(baseConfig, overrides = {}) {
      const layoutMode = overrides.layoutMode && overrides.layoutMode !== 'auto'
        ? overrides.layoutMode
        : (baseConfig.detectedLayout || baseConfig.layoutMode || 'bento');
      const theme = overrides.theme && overrides.theme !== 'auto'
        ? overrides.theme
        : (baseConfig.detectedTheme || baseConfig.theme || 'dark');

      const isBento = layoutMode === 'bento';
      const cardBgColor = isBento
        ? (baseConfig.bentoCardBg || baseConfig.bgColor || (theme === 'dark' ? '#161d26' : '#ffffff'))
        : (baseConfig.centerCardBg || baseConfig.bgColor || (theme === 'dark' ? '#161d26' : '#ffffff'));

      const qrLight = (isBento ? baseConfig.bentoQrBg : baseConfig.centerQrBg) || cardBgColor;
      const defaultAccent = theme === 'dark' ? '#00e676' : '#9333ea';
      let accentColor = baseConfig.detectedAccent || baseConfig.accentColor || defaultAccent;
      if (contrastRatio(accentColor, cardBgColor) < 3.2) {
        accentColor = defaultAccent;
      }

      const qrDark = theme === 'dark'
        ? '#ffffff'
        : (contrastRatio(accentColor, qrLight) >= 3.8 ? accentColor : '#111827');

      const clearTextArea = typeof overrides.clearTextArea === 'boolean'
        ? overrides.clearTextArea
        : (typeof baseConfig.clearTextArea === 'boolean' ? baseConfig.clearTextArea : isBento);

      return {
        ...baseConfig,
        id: baseConfig.id,
        name: overrides.name || baseConfig.name || 'Custom Template',
        bgUrl: baseConfig.bgUrl,
        isCustom: true,
        theme,
        layoutMode,
        bgColor: cardBgColor,
        headerBox: null,
        clearTextArea,
        textColor: theme === 'dark' ? '#ffffff' : '#090d16',
        subTextColor: theme === 'dark' ? '#cbd5e1' : '#334155',
        accentColor,
        badgeBorder: theme === 'dark' ? 'rgba(255, 255, 255, 0.24)' : 'rgba(15, 23, 42, 0.22)',
        qrDark,
        qrLight,
        detectedTheme: baseConfig.detectedTheme || theme,
        detectedLayout: baseConfig.detectedLayout || layoutMode,
        detectedAccent: baseConfig.detectedAccent || accentColor,
        layoutOverride: overrides.layoutMode || baseConfig.layoutOverride || 'auto',
        themeOverride: overrides.theme || baseConfig.themeOverride || 'auto'
      };
    }

    /**
     * Auto-processes an uploaded template image File (PNG/JPG/WebP):
     * normalizes to compact HiDPI landscape, auto-detects theme, layout, card colors & brand accent.
     */
    async processUploadedTemplateFile(file, options = {}) {
      if (!file) throw new Error('No template file provided.');

      const rawDataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Could not read uploaded image file.'));
        reader.readAsDataURL(file);
      });

      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error('Uploaded file is not a valid image.'));
        el.src = rawDataUrl;
      });

      // 1. Draw onto logical 1123x794 canvas for pixel analysis
      const analysisCanvas = document.createElement('canvas');
      analysisCanvas.width = CANVAS_WIDTH;
      analysisCanvas.height = CANVAS_HEIGHT;
      const actx = analysisCanvas.getContext('2d');

      const imgAspect = img.width / Math.max(1, img.height);
      const targetAspect = CANVAS_WIDTH / CANVAS_HEIGHT;

      // Sample quick edge fill in case aspect ratio requires padding
      actx.fillStyle = '#0f172a';
      actx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      if (Math.abs(imgAspect - targetAspect) <= 0.22) {
        actx.drawImage(img, 0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      } else {
        const scale = Math.min(CANVAS_WIDTH / img.width, CANVAS_HEIGHT / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        actx.drawImage(img, (CANVAS_WIDTH - dw) / 2, (CANVAS_HEIGHT - dh) / 2, dw, dh);
      }

      const imgData = actx.getImageData(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
      const isBento = detectBentoLayout(imgData);

      const bentoCardStats = sampleRegionStats(imgData, 592, 412, 470, 170);
      const bentoQrStats = sampleRegionStats(imgData, 962, 608, 96, 108);
      const centerCardStats = sampleRegionStats(imgData, 240, 325, 640, 220);
      const centerQrStats = sampleRegionStats(imgData, 948, 590, 110, 120);

      const detectedTheme = isBento
        ? (bentoCardStats.lum < 135 ? 'dark' : 'light')
        : (centerCardStats.lum < 135 ? 'dark' : 'light');
      const detectedAccent = extractAccentColor(imgData) || (detectedTheme === 'dark' ? '#00e676' : '#9333ea');
      const detectedHasCenterText = centerCardStats.outlierRatio > 0.008;

      // 2. Render clean 1600x1131 compact background image (< 400KB for Firestore + localStorage safety)
      const OUT_W = 1600;
      const OUT_H = 1131;
      const outCanvas = document.createElement('canvas');
      outCanvas.width = OUT_W;
      outCanvas.height = OUT_H;
      const octx = outCanvas.getContext('2d');
      octx.imageSmoothingEnabled = true;
      octx.imageSmoothingQuality = 'high';

      const edgeStats = sampleRegionStats(imgData, 4, 4, 60, 60);
      octx.fillStyle = edgeStats.hex;
      octx.fillRect(0, 0, OUT_W, OUT_H);

      if (Math.abs(imgAspect - targetAspect) <= 0.22) {
        octx.drawImage(img, 0, 0, OUT_W, OUT_H);
      } else {
        const scale = Math.min(OUT_W / img.width, OUT_H / img.height);
        const dw = img.width * scale;
        const dh = img.height * scale;
        octx.drawImage(img, (OUT_W - dw) / 2, (OUT_H - dh) / 2, dw, dh);
      }

      let compactDataUrl = outCanvas.toDataURL('image/webp', 0.88);
      if (!compactDataUrl.startsWith('data:image/webp') || compactDataUrl.length > 520000) {
        compactDataUrl = outCanvas.toDataURL('image/jpeg', 0.88);
      }
      if (compactDataUrl.length > 650000) {
        compactDataUrl = outCanvas.toDataURL('image/jpeg', 0.76);
      }

      const id = options.id || ('custom_' + Date.now().toString(36));
      const baseName = (file.name || 'Custom Template').replace(/\.[^.]+$/, '').replace(/[-_]+/g, ' ').trim();
      const friendlyName = (options.name || baseName || 'Custom Template').slice(0, 36);

      const baseConfig = {
        id,
        name: friendlyName,
        bgUrl: compactDataUrl,
        detectedTheme,
        detectedLayout: isBento ? 'bento' : 'centered',
        detectedAccent,
        bentoCardBg: bentoCardStats.hex,
        bentoQrBg: bentoQrStats.hex,
        centerCardBg: centerCardStats.hex,
        centerQrBg: centerQrStats.hex,
        clearTextArea: isBento ? true : detectedHasCenterText,
        createdAt: new Date().toISOString()
      };

      const built = this.buildTemplateConfig(baseConfig, options.overrides || {});
      this.setCustomTemplate(built.id, built);
      return built;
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

      // Clear cache entry when template bgUrl updates
      const tpl = options.customTemplateData || this.getTemplates()[templateKey] || this.templates.format1;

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

      // 2. Determine layout geometry (AWS Membership / Centered Custom / AWS Bento Right Card)
      const isMembershipLayout = tpl.layoutMode === 'sbcl-membership';
      const isCenteredLayout = tpl.layoutMode === 'centered';
      const textAlign = isMembershipLayout ? 'left' : 'center';
      const cardCenterX = isMembershipLayout ? 672 : (isCenteredLayout ? 561.5 : 828);
      const maxTextWidth = isMembershipLayout ? 405 : (isCenteredLayout ? 620 : 450);
      const proudY = isMembershipLayout ? 434 : (isCenteredLayout ? 344 : 434);
      const nameY = isMembershipLayout ? 489 : (isCenteredLayout ? 396 : 480);
      const startY = isMembershipLayout ? 521 : (isCenteredLayout ? 436 : 514);
      const idY = isMembershipLayout ? 677 : (isCenteredLayout ? 534 : 576);

      if (tpl.clearTextArea !== false) {
        ctx.fillStyle = tpl.bgColor;
        if (isMembershipLayout) {
          // Clear ONLY the <<name>> + membership placeholder area (between 'Proudly present to' y=448 and Tracy Wang y=564)
          ctx.fillRect(645, 452, 460, 108);
        } else if (isCenteredLayout) {
          ctx.fillRect(212, 308, 700, 250);
        } else {
          // Clear ONLY inside right card borders (preserving x=1075 right border & y=595 divider)
          ctx.fillRect(584, 404, 487, 186);
        }
      }

      // Re-draw crisp "Proudly present to" (skip for format3 where exact OG PDF vector text is preserved)
      if (!isMembershipLayout) {
        ctx.fillStyle = tpl.theme === 'dark' ? '#cbd5e1' : '#475569';
        ctx.font = '600 13px "JetBrains Mono", monospace';
        ctx.textAlign = textAlign;
        if ('letterSpacing' in ctx) ctx.letterSpacing = '2px';
        ctx.fillText('Proudly present to', cardCenterX, proudY);
      }

      // 3. Draw Dynamic Participant Name in Bold Crisp Typography
      const cleanName = (attendeeName || 'Student Builder').trim();
      let nameFontSize = (isCenteredLayout || isMembershipLayout) ? 36 : 32;
      if (cleanName.length > 28) nameFontSize = 24;
      else if (cleanName.length > 20) nameFontSize = 29;

      ctx.fillStyle = tpl.textColor || (tpl.theme === 'dark' ? '#ffffff' : '#090d16');
      ctx.font = `700 ${nameFontSize}px "Space Grotesk", "Inter", -apple-system, sans-serif`;
      ctx.textAlign = textAlign;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0.4px';
      ctx.fillText(cleanName, cardCenterX, nameY);

      // 4. Draw Role & Event Description Paragraph
      const paragraphText = buildRoleParagraph(role, eventTitle, eventDescription, eventDate, customText);
      ctx.fillStyle = tpl.subTextColor || (tpl.theme === 'dark' ? '#cbd5e1' : '#334155');
      const subFontSize = isMembershipLayout ? 15.5 : 13.5;
      ctx.font = `500 ${subFontSize}px "Space Grotesk", "Inter", -apple-system, BlinkMacSystemFont, sans-serif`;
      ctx.textAlign = textAlign;
      if ('letterSpacing' in ctx) ctx.letterSpacing = '0.1px';

      const lines = wrapText(ctx, paragraphText, maxTextWidth);
      const lineHeight = isMembershipLayout ? 21 : 20;

      lines.forEach((line, idx) => {
        ctx.fillText(line, cardCenterX, startY + (idx * lineHeight));
      });

      // 5. Draw Monospace Verifiable ID Badge (safely above horizontal divider line)
      const cleanId = (certificateId || generateUniqueCertId()).toUpperCase();
      ctx.textAlign = textAlign;
      ctx.font = '700 11px "JetBrains Mono", monospace';
      if ('letterSpacing' in ctx) ctx.letterSpacing = '1px';
      ctx.fillStyle = tpl.accentColor || (tpl.theme === 'dark' ? '#00e676' : '#9333ea');
      ctx.fillText(`ID: ${cleanId}`, cardCenterX, idY);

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
          const targetQrPhysPx = isMembershipLayout ? 160 : 176;
          const cellPhysPx = Math.max(4, Math.floor(targetQrPhysPx / moduleCount));
          const actualQrPhysPx = moduleCount * cellPhysPx; // e.g. 33 * 5 = 165 physical px (82.5 logical px)
          const quietPhysPx = 12; // 6px logical clean quiet zone on all 4 sides

          const qrAreaCenterLogicalX = isMembershipLayout ? 1028 : 1010;
          const qrPhysCenterX = Math.round(qrAreaCenterLogicalX * RENDER_SCALE);
          const qrPhysX = qrPhysCenterX - Math.floor(actualQrPhysPx / 2);
          const qrPhysY = Math.round((isMembershipLayout ? 562 : 612) * RENDER_SCALE);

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

