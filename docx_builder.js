/**
 * Pure-JS OOXML Microsoft Word (.docx) Packager with Native Editable OMML Equations (<m:oMath>),
 * Bordered Word Tables (<w:tbl>), Vietnamese Unicode Typography (Times New Roman 13pt),
 * and Optional Embedded Page Images. Zero external dependencies!
 */
window.DocxBuilder = (() => {
  "use strict";

  const XML_DECL = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>`;
  const W_NS = `xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"`;
  const M_NS = `xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math"`;
  const R_NS = `xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"`;
  const WP_NS = `xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing"`;
  const A_NS = `xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main"`;
  const PIC_NS = `xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"`;

  function xmlEsc(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  /* ==================== CRC32 & Pure-JS ZIP (STORE) ==================== */
  const CRC_TABLE = (() => {
    const tbl = new Uint32Array(256);
    for (let n = 0; n < 256; n++) {
      let c = n;
      for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      tbl[n] = c >>> 0;
    }
    return tbl;
  })();

  function crc32(bytes) {
    let c = 0xffffffff;
    for (let i = 0; i < bytes.length; i++) c = CRC_TABLE[(c ^ bytes[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }

  function makeZip(entries) {
    const enc = new TextEncoder();
    const localParts = [];
    const centralParts = [];
    let offset = 0;

    for (const entry of entries) {
      const nameBytes = enc.encode(entry.name);
      const dataBytes = entry.data instanceof Uint8Array ? entry.data : enc.encode(entry.data);
      const crc = crc32(dataBytes);
      const size = dataBytes.length;

      // Local file header (30 bytes + name)
      const lh = new Uint8Array(30 + nameBytes.length);
      const lv = new DataView(lh.buffer);
      lv.setUint32(0, 0x04034b50, true);
      lv.setUint16(4, 20, true);
      lv.setUint16(6, 0x0800, true); // UTF-8 flag
      lv.setUint16(8, 0, true);      // STORE (no compression)
      lv.setUint16(10, 0, true);
      lv.setUint16(12, 0x5421, true);
      lv.setUint32(14, crc, true);
      lv.setUint32(18, size, true);
      lv.setUint32(22, size, true);
      lv.setUint16(26, nameBytes.length, true);
      lv.setUint16(28, 0, true);
      lh.set(nameBytes, 30);

      localParts.push(lh, dataBytes);

      // Central directory header (46 bytes + name)
      const ch = new Uint8Array(46 + nameBytes.length);
      const cv = new DataView(ch.buffer);
      cv.setUint32(0, 0x02014b50, true);
      cv.setUint16(4, 20, true);
      cv.setUint16(6, 20, true);
      cv.setUint16(8, 0x0800, true);
      cv.setUint16(10, 0, true);
      cv.setUint16(12, 0, true);
      cv.setUint16(14, 0x5421, true);
      cv.setUint32(16, crc, true);
      cv.setUint32(20, size, true);
      cv.setUint32(24, size, true);
      cv.setUint16(28, nameBytes.length, true);
      cv.setUint16(30, 0, true);
      cv.setUint16(32, 0, true);
      cv.setUint16(34, 0, true);
      cv.setUint16(36, 0, true);
      cv.setUint32(38, 0, true);
      cv.setUint32(42, offset, true);
      ch.set(nameBytes, 46);

      centralParts.push(ch);
      offset += lh.length + dataBytes.length;
    }

    const centralSize = centralParts.reduce((s, p) => s + p.length, 0);
    const eocd = new Uint8Array(22);
    const ev = new DataView(eocd.buffer);
    ev.setUint32(0, 0x06054b50, true);
    ev.setUint16(4, 0, true);
    ev.setUint16(6, 0, true);
    ev.setUint16(8, entries.length, true);
    ev.setUint16(10, entries.length, true);
    ev.setUint32(12, centralSize, true);
    ev.setUint32(16, offset, true);
    ev.setUint16(20, 0, true);

    const totalLen = offset + centralSize + eocd.length;
    const out = new Uint8Array(totalLen);
    let pos = 0;
    for (const p of localParts) { out.set(p, pos); pos += p.length; }
    for (const p of centralParts) { out.set(p, pos); pos += p.length; }
    out.set(eocd, pos);
    return out;
  }

  /* ==================== Markdown + LaTeX -> WordprocessingML ==================== */
  function wRun(text, opts = {}) {
    if (!text) return "";
    const sz = (opts.fontSizePt || 13) * 2;
    const font = opts.fontFamily || "Times New Roman";
    const bold = opts.bold ? "<w:b/>" : "";
    const italic = opts.italic ? "<w:i/>" : "";
    const color = opts.color ? `<w:color w:val="${opts.color}"/>` : "";
    return `<w:r><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/>${bold}${italic}${color}<w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr><w:t xml:space="preserve">${xmlEsc(text)}</w:t></w:r>`;
  }

  /**
   * Parse inline segments: $math$, **bold**, *italic*, and plain text.
   */
  function parseInlineRuns(line, baseOpts = {}) {
    let xml = "";
    let i = 0;
    const s = String(line || "");

    // Helper for plain text with **bold** and *italic*
    const emitFormattedText = (chunk) => {
      if (!chunk) return;
      const re = /(\*\*[^*]+\*\*|\*[^*\n]+\*)/g;
      let last = 0;
      let m;
      while ((m = re.exec(chunk)) !== null) {
        if (m.index > last) xml += wRun(chunk.slice(last, m.index), baseOpts);
        const tok = m[0];
        if (tok.startsWith("**")) {
          xml += wRun(tok.slice(2, -2), { ...baseOpts, bold: true });
        } else {
          xml += wRun(tok.slice(1, -1), { ...baseOpts, italic: true });
        }
        last = re.lastIndex;
      }
      if (last < chunk.length) xml += wRun(chunk.slice(last), baseOpts);
    };

    while (i < s.length) {
      // Find unescaped $...$
      const dollarIdx = s.indexOf("$", i);
      if (dollarIdx === -1) {
        emitFormattedText(s.slice(i));
        break;
      }
      if (dollarIdx > 0 && s[dollarIdx - 1] === "\\") {
        emitFormattedText(s.slice(i, dollarIdx - 1) + "$");
        i = dollarIdx + 1;
        continue;
      }
      emitFormattedText(s.slice(i, dollarIdx));
      const isDouble = s[dollarIdx + 1] === "$";
      const start = dollarIdx + (isDouble ? 2 : 1);
      const end = isDouble ? s.indexOf("$$", start) : s.indexOf("$", start);
      if (end === -1) {
        emitFormattedText(s.slice(dollarIdx));
        break;
      }
      const tex = s.slice(start, end).trim();
      if (tex) {
        xml += window.LatexToOmml.toOmmlInline(tex, baseOpts);
      }
      i = end + (isDouble ? 2 : 1);
    }
    return xml;
  }

  function makeParagraph(innerXml, opts = {}) {
    const align = opts.align ? `<w:jc w:val="${opts.align}"/>` : "";
    const indent = opts.indentLeft ? `<w:ind w:left="${opts.indentLeft}"/>` : "";
    const before = opts.spaceBefore ?? 40;
    const after = opts.spaceAfter ?? 100;
    const spacing = `<w:spacing w:before="${before}" w:after="${after}" w:line="276" w:lineRule="auto"/>`;
    const pPr = `<w:pPr>${align}${indent}${spacing}</w:pPr>`;
    return `<w:p>${pPr}${innerXml}</w:p>`;
  }

  /**
   * Estimate visual character width of an MCQ choice string (accounting roughly for LaTeX commands).
   */
  function estimateChoiceWidth(str) {
    let s = String(str || "");
    s = s.replace(/\*\*/g, "").replace(/\*/g, "");
    s = s.replace(/\\(?:d|t|c)?frac\{([^}]*)\}\{([^}]*)\}/g, (_, a, b) => (a.length >= b.length ? a : b) + "  ");
    s = s.replace(/\\sqrt(?:\[[^\]]*\])?\{([^}]*)\}/g, (_, a) => a + "   ");
    s = s.replace(/\\(?:widehat|hat|vec|overline|overrightarrow|mathbb|text|mathrm)\{([^}]*)\}/g, "$1");
    s = s.replace(/\\[a-zA-Z]+/g, "XX");
    s = s.replace(/=/g, " = ");
    s = s.replace(/[\${}\^_]/g, "");
    return s.trim().length;
  }

  /**
   * Split a single line like "**A.** x   **B.** y   **C.** z   **D.** w" into 4 option strings.
   * Returns null if it does not contain all 4 choices A, B, C, D.
   */
  function splitSingleLineMcq(line) {
    const s = String(line || "").trim();
    const re = /(?:^|\s)(\*\*A[\.\)]\*\*|A[\.\)])\s+([\s\S]+?)\s+(\*\*B[\.\)]\*\*|B[\.\)])\s+([\s\S]+?)\s+(\*\*C[\.\)]\*\*|C[\.\)])\s+([\s\S]+?)\s+(\*\*D[\.\)]\*\*|D[\.\)])\s+([\s\S]+)$/;
    const m = s.match(re);
    if (!m) return null;
    return [
      { label: "A.", body: m[2].trim() },
      { label: "B.", body: m[4].trim() },
      { label: "C.", body: m[6].trim() },
      { label: "D.", body: m[8].trim() }
    ];
  }

  /**
   * Check if 4 consecutive non-empty lines represent A., B., C., D. choices.
   */
  function matchMultiLineMcq(lines, startIdx) {
    const labels = ["A", "B", "C", "D"];
    const found = [];
    let idx = startIdx;
    for (let k = 0; k < 4; k++) {
      while (idx < lines.length && !lines[idx].trim()) idx++;
      if (idx >= lines.length) return null;
      const cur = lines[idx].trim();
      const re = new RegExp(`^(?:\\*\\*)?${labels[k]}[\\.\\)](?:\\*\\*)?\\s+([\\s\\S]+)$`);
      const m = cur.match(re);
      if (!m) return null;
      // Do not consume if the first line already contains all 4 options inline
      if (k === 0 && splitSingleLineMcq(cur)) return null;
      found.push({ label: `${labels[k]}.`, body: m[1].trim() });
      idx++;
    }
    return { choices: found, nextIdx: idx };
  }

  /**
   * Render 4 MCQ choices neatly aligned:
   * - Short answers (<= 22 visual chars): 1x4 borderless grid (exact A4 width 9640 dxa)
   * - Medium answers (<= 46 visual chars): 2x2 borderless grid (A|B then C|D)
   * - Long sentences (> 46 chars): 4 clean left-indented paragraphs
   */
  function makeMcqOptionsXml(choices, baseOpts) {
    const maxLen = Math.max(...choices.map((c) => estimateChoiceWidth(c.body)));
    if (maxLen > 46) {
      return choices.map((c) => {
        const inner = parseInlineRuns(`**${c.label}** ${c.body}`, baseOpts);
        return makeParagraph(inner, { indentLeft: 260, spaceBefore: 25, spaceAfter: 65 });
      }).join("");
    }

    const cols = maxLen <= 13 ? 4 : 2;
    const totalW = 9640; // Exact A4 printable width (11906 - 1247 - 1020)
    const colW = Math.floor(totalW / cols);
    const tblGrid = `<w:tblGrid>${Array.from({ length: cols }, () => `<w:gridCol w:w="${colW}"/>`).join("")}</w:tblGrid>`;
    const noBorders = `<w:tblBorders>
      <w:top w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>
      <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>
    </w:tblBorders>`;

    const rows = cols === 4
      ? [choices]
      : [[choices[0], choices[1]], [choices[2], choices[3]]];

    const trXml = rows.map((row) => {
      const tcXml = row.map((c) => {
        const runs = parseInlineRuns(`**${c.label}** ${c.body}`, baseOpts);
        return `<w:tc><w:tcPr><w:tcW w:w="${colW}" w:type="dxa"/><w:vAlign w:val="center"/><w:tcMar><w:top w:w="40" w:type="dxa"/><w:bottom w:w="65" w:type="dxa"/><w:left w:w="40" w:type="dxa"/><w:right w:w="80" w:type="dxa"/></w:tcMar></w:tcPr>${makeParagraph(runs, { align: "left", spaceBefore: 15, spaceAfter: 25 })}</w:tc>`;
      }).join("");
      return `<w:tr>${tcXml}</w:tr>`;
    }).join("");

    return `<w:tbl><w:tblPr><w:tblW w:w="${colW * cols}" w:type="dxa"/><w:tblLayout w:type="fixed"/>${noBorders}</w:tblPr>${tblGrid}${trXml}</w:tbl>`;
  }

  function makeTable(rows, baseOpts) {
    const cleanRows = rows
      .map((r) => r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim()))
      .filter((cells) => !cells.every((c) => /^:?-+:?$/.test(c)));
    if (!cleanRows.length) return "";

    const maxCols = Math.max(...cleanRows.map((r) => r.length), 1);
    const colW = Math.max(800, Math.floor(9200 / maxCols));
    const tblGrid = `<w:tblGrid>${Array.from({ length: maxCols }, () => `<w:gridCol w:w="${colW}"/>`).join("")}</w:tblGrid>`;

    const borders = `<w:tblBorders>
      <w:top w:val="single" w:sz="6" w:space="0" w:color="334155"/>
      <w:left w:val="single" w:sz="6" w:space="0" w:color="334155"/>
      <w:bottom w:val="single" w:sz="6" w:space="0" w:color="334155"/>
      <w:right w:val="single" w:sz="6" w:space="0" w:color="334155"/>
      <w:insideH w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>
      <w:insideV w:val="single" w:sz="4" w:space="0" w:color="94A3B8"/>
    </w:tblBorders>`;

    const trXml = cleanRows.map((cells, rIdx) => {
      const padded = [...cells];
      while (padded.length < maxCols) padded.push("");
      const shd = rIdx === 0 ? `<w:shd w:val="clear" w:color="auto" w:fill="F1F5F9"/>` : "";
      const tcXml = padded.map((cell) => {
        const cellRuns = parseInlineRuns(cell, { ...baseOpts, bold: rIdx === 0 });
        return `<w:tc><w:tcPr><w:tcW w:w="${colW}" w:type="dxa"/>${shd}<w:tcMar><w:top w:w="70" w:type="dxa"/><w:bottom w:w="70" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tcMar></w:tcPr>${makeParagraph(cellRuns, { align: "center", spaceBefore: 20, spaceAfter: 20 })}</w:tc>`;
      }).join("");
      return `<w:tr>${tcXml}</w:tr>`;
    }).join("");

    return `<w:tbl><w:tblPr><w:tblW w:w="${colW * maxCols}" w:type="dxa"/><w:jc w:val="center"/>${borders}</w:tblPr>${tblGrid}${trXml}</w:tbl>`;
  }

  function makeImageParagraph(rId, docPrId, widthPx, heightPx, captionText, baseOpts, imgOpts = {}) {
    // 1 cm = 360000 EMU, 1 inch = 914400 EMU
    const dpi = Number(imgOpts.dpi) || 192;
    const maxW = Math.round((Number(imgOpts.maxWidthCm) || 11.5) * 360000);
    const maxH = Math.round((Number(imgOpts.maxHeightCm) || 8.5) * 360000);
    const minW = Math.round((Number(imgOpts.minWidthCm) || 5.2) * 360000);
    const ratio = heightPx > 0 ? widthPx / heightPx : 1.4;

    let cx = Math.round((widthPx / dpi) * 914400);
    if (cx < minW && !imgOpts.exactScale) cx = Math.min(maxW, Math.max(cx, minW));
    if (cx > maxW) cx = maxW;
    let cy = Math.round(cx / ratio);
    if (cy > maxH) {
      cy = maxH;
      cx = Math.round(cy * ratio);
    }

    const drawing = `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0">
      <wp:extent cx="${cx}" cy="${cy}"/>
      <wp:docPr id="${docPrId}" name="Figure ${docPrId}"/>
      <a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">
        <pic:pic>
          <pic:nvPicPr><pic:cNvPr id="${docPrId}" name="img${docPrId}.png"/><pic:cNvPicPr/></pic:nvPicPr>
          <pic:blipFill><a:blip r:embed="${rId}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>
          <pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>
        </pic:pic>
      </a:graphicData></a:graphic>
    </wp:inline></w:drawing></w:r>`;

    let out = makeParagraph(drawing, { align: "center", spaceBefore: 80, spaceAfter: captionText ? 30 : 80 });
    if (captionText) {
      out += makeParagraph(wRun(captionText, { ...baseOpts, italic: true, fontSizePt: 11, color: "475569" }), { align: "center", spaceBefore: 0, spaceAfter: 90 });
    }
    return out;
  }

  /**
   * Build a complete binary .docx Uint8Array from Markdown + LaTeX text and optional PNG images.
   * @param {string} markdownText
   * @param {object} options {
   *   fontSizePt: 13,
   *   fontFamily: "Times New Roman",
   *   inlineImages: { [key]: { bytes: Uint8Array, width, height, dpi, maxWidthCm, maxHeightCm } },
   *   images: [{ bytes, width, height, caption }] // optional appendix full pages
   * }
   */
  function buildDocxBytes(markdownText, options = {}) {
    const baseOpts = {
      fontSizePt: Number(options.fontSizePt) || 13,
      fontFamily: options.fontFamily || "Times New Roman"
    };
    const inlineImages = options.inlineImages && typeof options.inlineImages === "object" ? options.inlineImages : {};
    const images = Array.isArray(options.images) ? options.images : [];
    const relsExtra = [];
    const mediaEntries = [];
    let nextMediaIdx = 1;
    const normalized = String(markdownText || "")
      .replace(/\r\n/g, "\n")
      .replace(/&nbsp;/g, "\u00A0")
      .replace(/\\\[([\s\S]*?)\\\]/g, (_, m) => `\n$$\n${m.trim()}\n$$\n`)
      .replace(/\\\(([\s\S]*?)\\\)/g, (_, m) => `$${m.trim()}$`);
    const lines = normalized.split("\n");

    let bodyXml = "";
    let i = 0;

    while (i < lines.length) {
      const raw = lines[i];
      const trimmed = raw.trim();

      if (!trimmed) {
        i++;
        continue;
      }

      // Page break separator (---)
      if (/^---+$/.test(trimmed)) {
        bodyXml += `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;
        i++;
        continue;
      }

      // Inline figure image: ![caption](imgKey)
      const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (imgMatch) {
        const capRaw = imgMatch[1].trim();
        const key = imgMatch[2].trim();
        const imgObj = inlineImages[key];
        if (imgObj && imgObj.bytes) {
          const idx = nextMediaIdx++;
          const rId = `rIdFig${idx}`;
          const fname = `media/fig_${idx}.png`;
          relsExtra.push(`<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${fname}"/>`);
          mediaEntries.push({ name: `word/${fname}`, data: imgObj.bytes });
          // Show italic caption only if explicitly prefixed with "Chú thích:" so exam figures stay clean
          const visibleCap = /^Chú thích:/i.test(capRaw) ? capRaw.replace(/^Chú thích:\s*/i, "") : "";
          bodyXml += makeImageParagraph(
            rId,
            idx + 100,
            imgObj.width || 600,
            imgObj.height || 400,
            visibleCap,
            baseOpts,
            {
              dpi: imgObj.dpi || 192,
              maxWidthCm: imgObj.maxWidthCm || 11.5,
              maxHeightCm: imgObj.maxHeightCm || 7.8,
              minWidthCm: imgObj.minWidthCm || 4.8
            }
          );
        } else if (capRaw) {
          bodyXml += makeParagraph(
            wRun(`[${capRaw}]`, { ...baseOpts, italic: true, color: "64748B" }),
            { align: "center", spaceBefore: 40, spaceAfter: 60 }
          );
        }
        i++;
        continue;
      }

      // Display math block $$...$$ (single-line or multi-line)
      if (trimmed.startsWith("$$")) {
        let tex = trimmed.slice(2);
        if (tex.endsWith("$$") && tex.length >= 2) {
          tex = tex.slice(0, -2).trim();
          i++;
        } else {
          i++;
          const buf = [tex];
          while (i < lines.length) {
            const cur = lines[i].trim();
            i++;
            if (cur.endsWith("$$")) {
              buf.push(cur.slice(0, -2));
              break;
            }
            buf.push(cur);
          }
          tex = buf.join(" ").trim();
        }
        if (tex) {
          bodyXml += makeParagraph(window.LatexToOmml.toOmmlBlock(tex, baseOpts), { align: "center", spaceBefore: 80, spaceAfter: 100 });
        }
        continue;
      }

      // Markdown table block
      if (trimmed.startsWith("|") && trimmed.includes("|")) {
        const tblRows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          tblRows.push(lines[i]);
          i++;
        }
        bodyXml += makeTable(tblRows, baseOpts);
        continue;
      }

      // Headings (#, ##, ###)
      const hMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
      if (hMatch) {
        const level = hMatch[1].length;
        const text = hMatch[2];
        const szBoost = level === 1 ? 2 : level === 2 ? 1 : 0;
        const align = level <= 2 ? "center" : "left";
        bodyXml += makeParagraph(
          parseInlineRuns(text, { ...baseOpts, bold: true, fontSizePt: baseOpts.fontSizePt + szBoost }),
          { align, spaceBefore: level === 1 ? 140 : 100, spaceAfter: 80 }
        );
        i++;
        continue;
      }

      // Single-line MCQ options: "**A.** ... **B.** ... **C.** ... **D.** ..."
      const singleMcq = splitSingleLineMcq(trimmed);
      if (singleMcq) {
        bodyXml += makeMcqOptionsXml(singleMcq, baseOpts);
        i++;
        continue;
      }

      // 4 consecutive MCQ option lines: A. / B. / C. / D.
      const multiMcq = matchMultiLineMcq(lines, i);
      if (multiMcq) {
        bodyXml += makeMcqOptionsXml(multiMcq.choices, baseOpts);
        i = multiMcq.nextIdx;
        continue;
      }

      // Regular paragraph
      const runs = parseInlineRuns(raw, baseOpts);
      bodyXml += makeParagraph(runs, { spaceBefore: 60, spaceAfter: 70 });
      i++;
    }

    // Optional appendix of original page images
    if (images.length) {
      bodyXml += `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`;
      bodyXml += makeParagraph(
        wRun("PHỤ LỤC HÌNH ẢNH TRANG GỐC (Dùng để cắt nhanh hình vẽ / biểu đồ nếu cần)", { ...baseOpts, bold: true }),
        { align: "center", spaceBefore: 100, spaceAfter: 140 }
      );
      images.forEach((img, idx) => {
        const mIdx = nextMediaIdx++;
        const rId = `rIdImg${mIdx}`;
        const fname = `media/page_${idx + 1}.png`;
        relsExtra.push(`<Relationship Id="${rId}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="${fname}"/>`);
        mediaEntries.push({ name: `word/${fname}`, data: img.bytes });
        bodyXml += makeImageParagraph(rId, mIdx + 200, img.width || 800, img.height || 1100, img.caption || `Trang gốc ${idx + 1}`, baseOpts, { dpi: 150, maxWidthCm: 15.5, maxHeightCm: 21.0 });
      });
    }

    // A4 page size (11906 x 16838 twips) with standard VN exam margins (top/bot 1.8cm, left 2.2cm, right 1.8cm)
    const sectPr = `<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1020" w:right="1020" w:bottom="1020" w:left="1247" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>`;

    const documentXml = `${XML_DECL}
<w:document ${W_NS} ${M_NS} ${R_NS} ${WP_NS} ${A_NS} ${PIC_NS}>
  <w:body>${bodyXml}${sectPr}</w:body>
</w:document>`;

    const contentTypesXml = `${XML_DECL}
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  <Default Extension="png" ContentType="image/png"/>
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/>
  <Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/>
</Types>`;

    const rootRelsXml = `${XML_DECL}
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`;

    const docRelsXml = `${XML_DECL}
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdStyles" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>
  <Relationship Id="rIdSettings" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/settings" Target="settings.xml"/>
  ${relsExtra.join("\n  ")}
</Relationships>`;

    const settingsXml = `${XML_DECL}
<w:settings ${W_NS} ${M_NS}>
  <m:mathPr>
    <m:mathFont m:val="Cambria Math"/>
    <m:brkBin m:val="before"/>
    <m:brkBinSub m:val="--"/>
    <m:smallFrac m:val="0"/>
    <m:dispDef/>
    <m:lMargin m:val="0"/>
    <m:rMargin m:val="0"/>
    <m:defJc m:val="centerGroup"/>
    <m:wrapIndent m:val="1440"/>
    <m:intLim m:val="subSup"/>
    <m:naryLim m:val="undOvr"/>
  </m:mathPr>
</w:settings>`;

    const stylesXml = `${XML_DECL}
<w:styles ${W_NS}>
  <w:docDefaults>
    <w:rPrDefault>
      <w:rPr>
        <w:rFonts w:ascii="${baseOpts.fontFamily}" w:hAnsi="${baseOpts.fontFamily}" w:cs="${baseOpts.fontFamily}"/>
        <w:sz w:val="${baseOpts.fontSizePt * 2}"/>
        <w:szCs w:val="${baseOpts.fontSizePt * 2}"/>
      </w:rPr>
    </w:rPrDefault>
  </w:docDefaults>
</w:styles>`;

    return makeZip([
      { name: "[Content_Types].xml", data: contentTypesXml },
      { name: "_rels/.rels", data: rootRelsXml },
      { name: "word/document.xml", data: documentXml },
      { name: "word/_rels/document.xml.rels", data: docRelsXml },
      { name: "word/styles.xml", data: stylesXml },
      { name: "word/settings.xml", data: settingsXml },
      ...mediaEntries
    ]);
  }

  return {
    buildDocxBytes,
    splitSingleLineMcq,
    matchMultiLineMcq,
    estimateChoiceWidth
  };
})();
