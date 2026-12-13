/**
 * Đồng Hành Cùng Thầy Cô — Main Application Logic
 * - PDF.js reader + thumbnail preview + range selector
 * - Dual-mode Math PDF -> Editable Word (.docx OMML) converter:
 *     1) AI Math OCR (Cloudflare Worker /api/ai-ocr OR user's free Google AI Studio Gemini 2.5 Flash key)
 *     2) Fast Offline Text & MathType Symbol Repair mode (0 API key)
 * - Live KaTeX A4 Paper Preview + Quick LaTeX Insert Toolbar
 * - Teacher Tool Priority Poll & Course/Tool Feedback Form + Public VietQR Donate
 */
(() => {
  "use strict";

  if (window.pdfjsLib) {
    window.pdfjsLib.GlobalWorkerOptions.workerSrc =
      "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/build/pdf.worker.min.js";
  }

  /* ==================== Copyright-Clean Original Sample Math 7 Exam ==================== */
  const SAMPLE_MATH7_MARKDOWN = `# KIỂM TRA CUỐI HỌC KỲ I — TOÁN 7
## ĐỀ MẪU MINH HỌA (CÔNG THỨC CHỈNH SỬA TRỰC TIẾP TRONG WORD)

### I. PHẦN TRẮC NGHIỆM (5,0 điểm)

**Câu 1:** Trong các số sau, số nào biểu diễn số hữu tỉ?
**A.** $\\frac{21}{10}$      **B.** $\\frac{5}{0}$      **C.** $\\sqrt{3}$      **D.** $\\frac{\\sqrt{5}}{2}$

**Câu 2:** Số đối của số hữu tỉ $\\frac{-3}{5}$ là:
**A.** $\\frac{3}{5}$      **B.** $\\frac{-5}{3}$      **C.** $\\frac{5}{3}$      **D.** $\\frac{-3}{5}$

**Câu 3:** Tập hợp các số hữu tỉ và số thực lần lượt được kí hiệu là:
**A.** $\\mathbb{Q}$ và $\\mathbb{R}$      **B.** $\\mathbb{Z}$ và $\\mathbb{N}$      **C.** $\\mathbb{N}$ và $\\mathbb{Q}$      **D.** $\\mathbb{Z}$ và $\\mathbb{R}$

**Câu 4:** Trong các kết quả sau, kết quả nào đúng?
**A.** $\\sqrt{0,16} = 0,8$      **B.** $\\sqrt{0,16} = -0,4$      **C.** $\\sqrt{-0,16} = 0,4$      **D.** $\\sqrt{0,16} = 0,4$

**Câu 5:** Trong các số $\\sqrt{49}; \\sqrt{\\frac{9}{49}}; \\sqrt{0,9}; \\sqrt{0,09}$, số vô tỉ là:
**A.** $\\sqrt{49}$      **B.** $\\sqrt{\\frac{9}{49}}$      **C.** $\\sqrt{0,9}$      **D.** $\\sqrt{0,09}$

**Câu 6:** Cho $a \\parallel b$ và $c \\perp a$, khi đó kết luận nào sau đây đúng?
**A.** $b \\parallel c$      **B.** $a \\parallel c$      **C.** $c \\perp b$      **D.** $a \\perp b$

**Câu 7:** Cho hình vẽ hai đường thẳng $xx'$ và $yy'$ cắt nhau tại $K$. Trên hình có bao nhiêu cặp góc đối đỉnh (khác góc bẹt)?
![Hình vẽ góc đối đỉnh](img:sample_geom_1)
**A.** $1$      **B.** $2$      **C.** $3$      **D.** $4$

**Câu 8:** Biết $\\widehat{xOz} = 60^\\circ$ và $Oz$ là tia phân giác của góc $\\widehat{xOy}$. Khi đó số đo của $\\widehat{xOy}$ là:
**A.** $30^\\circ$      **B.** $60^\\circ$      **C.** $120^\\circ$      **D.** $180^\\circ$

**Câu 9:** Cho tam giác $ABC$ cân tại $A$, khẳng định nào sau đây là **sai**?
**A.** $AB = BC$      **B.** $AB = AC$      **C.** $\\widehat{B} = \\widehat{C}$      **D.** $\\widehat{B} = \\frac{180^\\circ - \\widehat{A}}{2}$

---

### II. PHẦN TỰ LUẬN (5,0 điểm)

**Câu 9 (1,5 điểm):**
**a)** Thực hiện phép tính: $2\\cdot\\sqrt{49} + 5^{102} : 5^{100} - |-2,5|$
**b)** Tìm $x$, biết: $|2x - 3| = 5$
**c)** Biết công thức chuyển đổi từ độ $F$ sang độ $C$ là:

$$T(^\\circ C) = \\frac{5}{9}\\left(T(^\\circ F) - 32\\right)$$

Hãy tính nhiệt độ theo độ $C$ tương ứng với $68^\\circ F$ và $86^\\circ F$.

**Câu 10 (1,0 điểm):** Bảng sau thống kê nhiệt độ tại Hà Nội trong một ngày mùa thu:

| Thời điểm (giờ) | 8 | 10 | 12 | 14 | 16 | 18 | 20 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Nhiệt độ ($^\\circ C$) | 23 | 25 | 34 | 32 | 26 | 22 | 18 |

Vẽ biểu đồ đoạn thẳng biểu diễn bảng số liệu trên.

**Câu 11 (2,0 điểm):** Cho tam giác $ABC$ cân tại $A$. Gọi $K$ là trung điểm của cạnh $BC$. Trên tia đối của tia $KA$, lấy điểm $H$ sao cho $KH = KA$.
**a)** Chứng minh $\\Delta AKC = \\Delta HKB$ và $AC \\parallel HB$.
**b)** Kẻ đường thẳng qua $K$ vuông góc với $AC$ tại $M$, cắt cạnh $BH$ tại $N$. Chứng minh $K$ là trung điểm của đoạn thẳng $MN$.

**Câu 12 (0,5 điểm):** Cho biểu thức $P = -(x - 5)^2 - |x - y + 1| + 2026$. Tìm giá trị lớn nhất của biểu thức $P$.`;

  const UPCOMING_TOOLS = [
    {
      id: "mix-exam",
      title: "Trộn đề trắc nghiệm 4 mã đề + Bảng đáp án Word",
      desc: "Giữ nguyên công thức Toán, không đảo nhầm câu dẫn nhóm và tự xuất phiếu chấm."
    },
    {
      id: "photo-to-word",
      title: "Chụp ảnh đề giấy / SGK bằng điện thoại → Word công thức",
      desc: "Chuyển trực tiếp ảnh JPG/PNG chụp từ đề thi in sẵn thành file .docx sửa được."
    },
    {
      id: "split-answer",
      title: "Tách tự động Bản Đề & Bản Lời Giải Chi Tiết",
      desc: "Từ 1 file tổng hợp có lời giải, tách 1 chạm ra 2 file Word riêng phát cho học sinh."
    },
    {
      id: "matrix-7991",
      title: "Tạo Ma trận & Bản đặc tả đề kiểm tra chuẩn CV 7991",
      desc: "Tự tính tỉ lệ điểm Nhận biết – Thông hiểu – Vận dụng, xuất bảng Word chuẩn."
    },
    {
      id: "draw-graph",
      title: "Vẽ nhanh Đồ thị hàm số, Bảng biến thiên & Hình học phẳng",
      desc: "Xuất ảnh PNG siêu nét không nền để dán thẳng vào đề Word hoặc PowerPoint."
    },
    {
      id: "ai-lesson-guide",
      title: "Chuỗi hướng dẫn miễn phí: Dùng AI soạn giáo án & bài giảng",
      desc: "Video ngắn dễ hiểu dành riêng cho giáo viên phổ thông, thực hành được ngay."
    }
  ];

  /* ==================== State ==================== */
  const state = {
    pdfDoc: null,
    pdfFileName: "",
    totalPages: 0,
    serverAiReady: false,
    isConverting: false,
    abortController: null,
    inlineImages: {},       // { "img:key": { bytes: Uint8Array, width, height, dpi, dataUrl } }
    manualCropCounter: 1,
    capturedPageImages: []  // [{ bytes: Uint8Array, width, height, caption }]
  };

  /* ==================== DOM Helpers ==================== */
  const $ = (id) => document.getElementById(id);

  function escapeHtml(s) {
    return String(s ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showAlert(msg, type = "info") {
    const el = $("statusAlert");
    if (!msg) {
      el.className = "status-alert hidden";
      el.textContent = "";
      return;
    }
    el.className = `status-alert ${type}`;
    el.textContent = msg;
  }

  function setProgress(pct, text) {
    const panel = $("progressPanel");
    if (pct === null) {
      panel.classList.add("hidden");
      return;
    }
    panel.classList.remove("hidden");
    const clamped = Math.max(0, Math.min(100, Math.round(pct)));
    $("progressPct").textContent = `${clamped}%`;
    $("progressBar").style.width = `${clamped}%`;
    if (text) $("progressText").textContent = text;
  }

  /* ==================== KaTeX Safe Rendering ==================== */
  function renderLatexToHtml(tex, displayMode = false) {
    // Vietnamese math standard: compact slanted parallel bars (//) + full-size display fractions (\dfrac)
    const vnTex = String(tex || "")
      .replace(/\\parallel\b/g, "{\\scriptstyle\\mathbin{/\\!/}}")
      .replace(/\\frac\b/g, "\\dfrac");
    if (window.katex && typeof window.katex.renderToString === "function") {
      try {
        return window.katex.renderToString(vnTex, {
          displayMode,
          throwOnError: false,
          strict: false
        });
      } catch (_) {
        // fallback below
      }
    }
    return `<code>${escapeHtml(tex)}</code>`;
  }

  function renderInlineMarkdownWithMath(line) {
    // Allow &nbsp; spacing from sample exams safely
    const cleanLine = String(line ?? "").replace(/&nbsp;/g, "\u00A0");
    let out = "";
    let i = 0;

    const formatText = (chunk) => {
      if (!chunk) return "";
      let safe = escapeHtml(chunk);
      safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
      safe = safe.replace(/\*([^*\n]+)\*/g, "<em>$1</em>");
      safe = safe.replace(/ {2,}/g, (m) => "\u00A0".repeat(m.length));
      return safe;
    };

    while (i < cleanLine.length) {
      const idx = cleanLine.indexOf("$", i);
      if (idx === -1) {
        out += formatText(cleanLine.slice(i));
        break;
      }
      if (idx > 0 && cleanLine[idx - 1] === "\\") {
        out += formatText(cleanLine.slice(i, idx - 1) + "$");
        i = idx + 1;
        continue;
      }
      out += formatText(cleanLine.slice(i, idx));
      const isDouble = cleanLine[idx + 1] === "$";
      const start = idx + (isDouble ? 2 : 1);
      const end = isDouble ? cleanLine.indexOf("$$", start) : cleanLine.indexOf("$", start);
      if (end === -1) {
        out += formatText(cleanLine.slice(idx));
        break;
      }
      const tex = cleanLine.slice(start, end).trim();
      out += tex ? renderLatexToHtml(tex, isDouble) : "";
      i = end + (isDouble ? 2 : 1);
    }
    return out;
  }

  function countEquations(md) {
    const normalized = String(md || "")
      .replace(/\\\[([\s\S]*?)\\\]/g, (_, m) => `$$${m}$$`)
      .replace(/\\\(([\s\S]*?)\\\)/g, (_, m) => `$${m}$`);
    const blocks = (normalized.match(/\$\$[\s\S]+?\$\$/g) || []).length;
    const stripped = normalized.replace(/\$\$[\s\S]+?\$\$/g, "").replace(/\\\$/g, "");
    const inlines = (stripped.match(/\$[^$\n]+?\$/g) || []).length;
    return blocks + inlines;
  }

  function renderMarkdownChunkToHtml(md) {
    const normalized = String(md || "")
      .replace(/\r\n/g, "\n")
      .replace(/\\\[([\s\S]*?)\\\]/g, (_, m) => `\n$$\n${m.trim()}\n$$\n`)
      .replace(/\\\(([\s\S]*?)\\\)/g, (_, m) => `$${m.trim()}$`);
    const lines = normalized.split("\n");
    let html = "";
    let i = 0;

    while (i < lines.length) {
      const trimmed = lines[i].trim();
      if (!trimmed) { i++; continue; }

      if (/^---+$/.test(trimmed)) {
        html += `<hr />`;
        i++;
        continue;
      }

      // Inline figure image: ![caption](img:key)
      const imgMatch = trimmed.match(/^!\[([^\]]*)\]\(([^)]+)\)$/);
      if (imgMatch) {
        const cap = imgMatch[1].trim();
        const key = imgMatch[2].trim();
        const imgObj = state.inlineImages[key];
        if (imgObj && imgObj.dataUrl) {
          html += `<div class="figure-block"><img src="${imgObj.dataUrl}" alt="${escapeHtml(cap || "Hình minh họa")}" /></div>`;
        } else {
          html += `<p style="text-align:center;color:#64748b;font-style:italic">[${escapeHtml(cap || "Hình vẽ")}]</p>`;
        }
        i++;
        continue;
      }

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
          html += `<div class="math-block">${renderLatexToHtml(tex, true)}</div>`;
        }
        continue;
      }

      if (trimmed.startsWith("|") && trimmed.includes("|")) {
        const tblRows = [];
        while (i < lines.length && lines[i].trim().startsWith("|")) {
          tblRows.push(lines[i]);
          i++;
        }
        const parsed = tblRows
          .map((r) => r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim()))
          .filter((cells) => !cells.every((c) => /^:?-+:?$/.test(c)));
        if (parsed.length) {
          html += `<table><tbody>`;
          parsed.forEach((cells, rIdx) => {
            const tag = rIdx === 0 ? "th" : "td";
            html += `<tr>${cells.map((c) => `<${tag}>${renderInlineMarkdownWithMath(c)}</${tag}>`).join("")}</tr>`;
          });
          html += `</tbody></table>`;
        }
        continue;
      }

      const hMatch = trimmed.match(/^(#{1,3})\s+(.*)$/);
      if (hMatch) {
        const lvl = hMatch[1].length;
        html += `<h${lvl}>${renderInlineMarkdownWithMath(hMatch[2])}</h${lvl}>`;
        i++;
        continue;
      }

      // Aligned MCQ choices preview (matches Word 4-col / 2-col / indented layout 1-to-1)
      const renderMcqPreview = (choices) => {
        const maxLen = Math.max(...choices.map((c) => window.DocxBuilder.estimateChoiceWidth(c.body)));
        const cls = maxLen > 46 ? "mcq-list" : (maxLen <= 13 ? "mcq-grid-4" : "mcq-grid-2");
        return `<div class="${cls}">${choices.map((c) =>
          `<div>${renderInlineMarkdownWithMath(`**${c.label}** ${c.body}`)}</div>`
        ).join("")}</div>`;
      };

      const singleMcq = window.DocxBuilder?.splitSingleLineMcq?.(trimmed);
      if (singleMcq) {
        html += renderMcqPreview(singleMcq);
        i++;
        continue;
      }

      const multiMcq = window.DocxBuilder?.matchMultiLineMcq?.(lines, i);
      if (multiMcq) {
        html += renderMcqPreview(multiMcq.choices);
        i = multiMcq.nextIdx;
        continue;
      }

      html += `<p>${renderInlineMarkdownWithMath(lines[i])}</p>`;
      i++;
    }
    return html;
  }

  function renderPreview() {
    const md = $("markdownEditor").value || "";
    const previewEl = $("livePreview");
    const eqCount = countEquations(md);
    $("editorStats").textContent = `${eqCount} công thức OMML`;

    if (!md.trim()) {
      previewEl.innerHTML = `<div class="preview-empty">Chưa có nội dung. Thầy cô hãy tải file PDF ở Bước 1 hoặc bấm <strong>"Nạp Đề Mẫu Toán 7"</strong> để xem công thức hiển thị đẹp như trang Word!</div>`;
      return;
    }
    previewEl.innerHTML = renderMarkdownChunkToHtml(md);
  }

  /* ==================== PDF Handling ==================== */
  async function handlePdfFile(file) {
    if (!file) return;
    if (!window.pdfjsLib) {
      showAlert("Không tải được thư viện đọc PDF (PDF.js). Thầy cô vui lòng kiểm tra kết nối mạng và tải lại trang.", "error");
      return;
    }
    if (!file.name.toLowerCase().endsWith(".pdf") && file.type !== "application/pdf") {
      showAlert("Vui lòng chọn đúng file định dạng .pdf nhé thầy cô.", "warn");
      return;
    }

    showAlert("Đang đọc cấu trúc file PDF...", "info");
    try {
      const buf = await file.arrayBuffer();
      const pdfDoc = await window.pdfjsLib.getDocument({ data: buf }).promise;
      state.pdfDoc = pdfDoc;
      state.pdfFileName = file.name;
      state.totalPages = pdfDoc.numPages;
      state.capturedPageImages = [];

      const baseName = file.name.replace(/\.pdf$/i, "").replace(/[^\p{L}\p{N}_-]+/gu, "_").slice(0, 60) || "De_Toan_Chinh_Sua_Duoc";
      $("outputFileName").value = `${baseName}_Word_Chinh_Sua`;

      $("pdfFileName").textContent = file.name;
      $("pdfPageInfo").textContent = `${pdfDoc.numPages} trang • ${(file.size / (1024 * 1024)).toFixed(2)} MB`;
      $("pageStartInput").min = 1;
      $("pageStartInput").max = pdfDoc.numPages;
      $("pageStartInput").value = 1;
      $("pageEndInput").min = 1;
      $("pageEndInput").max = pdfDoc.numPages;
      $("pageEndInput").value = pdfDoc.numPages;
      if ($("rangeAllBtn")) {
        $("rangeAllBtn").textContent = `Tất cả (${pdfDoc.numPages} trang)`;
      }

      $("pdfMetaPanel").classList.remove("hidden");
      $("convertBtn").disabled = false;
      $("openCropperBtn").disabled = false;
      updateRangeHint();
      showAlert(`Đã mở thành công file "${file.name}" (${pdfDoc.numPages} trang). Đã chọn sẵn toàn bộ 1 → ${pdfDoc.numPages} trang — bấm "Bắt Đầu Chuyển Đổi PDF" để chuyển trọn bộ hoặc chọn khoảng trang tùy ý.`, "success");

      // Render up to 6 lightweight thumbnails asynchronously
      renderThumbnails(pdfDoc);
    } catch (err) {
      showAlert(`Không đọc được file PDF này (${err?.message || "lỗi định dạng hoặc file đặt mật khẩu"}).`, "error");
    }
  }

  async function renderThumbnails(pdfDoc) {
    const strip = $("thumbStrip");
    strip.innerHTML = "";
    const count = Math.min(6, pdfDoc.numPages);
    for (let p = 1; p <= count; p++) {
      try {
        const page = await pdfDoc.getPage(p);
        const vp = page.getViewport({ scale: 0.28 });
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.floor(vp.width));
        canvas.height = Math.max(1, Math.floor(vp.height));
        const ctx = canvas.getContext("2d");
        await page.render({ canvasContext: ctx, viewport: vp }).promise;

        const item = document.createElement("div");
        item.className = "thumb-item";
        item.appendChild(canvas);
        const lbl = document.createElement("div");
        lbl.textContent = `Trang ${p}`;
        item.appendChild(lbl);
        strip.appendChild(item);
      } catch (_) {
        // ignore thumbnail error
      }
    }
    if (pdfDoc.numPages > count) {
      const more = document.createElement("div");
      more.className = "thumb-item";
      more.style.display = "grid";
      more.style.placeItems = "center";
      more.innerHTML = `<strong>+${pdfDoc.numPages - count}</strong><span>trang nữa</span>`;
      strip.appendChild(more);
    }
  }

  function mulMat2D(m1, m2) {
    return [
      m1[0] * m2[0] + m1[2] * m2[1],
      m1[1] * m2[0] + m1[3] * m2[1],
      m1[0] * m2[2] + m1[2] * m2[3],
      m1[1] * m2[2] + m1[3] * m2[3],
      m1[0] * m2[4] + m1[2] * m2[5] + m1[4],
      m1[1] * m2[4] + m1[3] * m2[5] + m1[5]
    ];
  }

  async function extractPageGeometryForSnap(page, viewport) {
    const nativeImageBoxes = [];
    const textLineBoxes = [];

    // Layer 1: Exact native embedded image bounding boxes from PDF.js operator list CTM
    try {
      const OPS = window.pdfjsLib?.OPS;
      if (OPS && typeof page.getOperatorList === "function") {
        const opList = await page.getOperatorList();
        let ctm = [...viewport.transform];
        const stack = [];
        for (let i = 0; i < opList.fnArray.length; i++) {
          const fn = opList.fnArray[i];
          const args = opList.argsArray[i];
          if (fn === OPS.save) {
            stack.push([...ctm]);
          } else if (fn === OPS.restore) {
            if (stack.length) ctm = stack.pop();
          } else if (fn === OPS.transform) {
            ctm = mulMat2D(ctm, args);
          } else if (
            fn === OPS.paintImageXObject ||
            fn === OPS.paintInlineImageXObject ||
            fn === OPS.paintImageMaskXObject ||
            fn === OPS.paintJpegXObject
          ) {
            const pts = [
              [ctm[4], ctm[5]],
              [ctm[0] + ctm[4], ctm[1] + ctm[5]],
              [ctm[2] + ctm[4], ctm[3] + ctm[5]],
              [ctm[0] + ctm[2] + ctm[4], ctm[1] + ctm[3] + ctm[5]]
            ];
            const xs = pts.map((p) => p[0]);
            const ys = pts.map((p) => p[1]);
            const x0 = Math.max(0, Math.min(...xs));
            const y0 = Math.max(0, Math.min(...ys));
            const x1 = Math.min(viewport.width, Math.max(...xs));
            const y1 = Math.min(viewport.height, Math.max(...ys));
            const w = x1 - x0;
            const h = y1 - y0;
            // Ignore tiny icons (<45px) and full-page backgrounds/scans (>88% both dims)
            if (w >= 45 && h >= 35 && !(w > viewport.width * 0.88 && h > viewport.height * 0.88)) {
              nativeImageBoxes.push({ x0, y0, x1, y1, w, h });
            }
          }
        }
      }
    } catch (_) {}

    // Layer 2: Exact native PDF text-line bounding boxes in canvas pixel coords
    try {
      const tc = await page.getTextContent();
      const rows = [];
      for (const item of tc.items || []) {
        const str = (item.str || "").trim();
        if (!str) continue;
        const tx = mulMat2D(viewport.transform, item.transform);
        const fontH = Math.max(10, Math.hypot(tx[2], tx[3]) || Math.hypot(tx[0], tx[1]) || 16);
        const x0 = tx[4];
        const yBot = tx[5];
        const yTop = yBot - fontH * 1.05;
        const w = Math.max(4, (item.width || 0) * viewport.scale);
        let row = rows.find((r) => Math.abs(r.yMid - (yTop + yBot) / 2) <= fontH * 0.55);
        if (!row) {
          row = { y0: yTop, y1: yBot + fontH * 0.22, yMid: (yTop + yBot) / 2, x0, x1: x0 + w, parts: [] };
          rows.push(row);
        } else {
          row.y0 = Math.min(row.y0, yTop);
          row.y1 = Math.max(row.y1, yBot + fontH * 0.22);
          row.x0 = Math.min(row.x0, x0);
          row.x1 = Math.max(row.x1, x0 + w);
        }
        row.parts.push({ x: x0, str });
      }
      for (const r of rows) {
        r.parts.sort((a, b) => a.x - b.x);
        const text = r.parts.map((p) => p.str).join(" ").trim();
        const words = text.split(/\s+/).filter(Boolean);
        // Flag lines that are exam prose / question headers / MCQ answers (NOT short diagram vertex labels like "A", "60°")
        const isProse =
          /^(Câu|Bài|PHẦN|ĐỀ|KIỂM TRA|[A-D]\.)\b/i.test(text) ||
          (/\b[A-D]\.\s/.test(text) && /\b[B-D]\.\s/.test(text)) ||
          words.length >= 4 ||
          text.length >= 22;
        textLineBoxes.push({ x0: r.x0, y0: r.y0, x1: r.x1, y1: r.y1, text, isProse });
      }
    } catch (_) {}

    return { nativeImageBoxes, textLineBoxes };
  }

  async function renderPageToImages(pdfDoc, pageNum, capturePng) {
    const page = await pdfDoc.getPage(pageNum);
    const vp = page.getViewport({ scale: 2.0 });
    const canvas = document.createElement("canvas");
    canvas.width = Math.floor(vp.width);
    canvas.height = Math.floor(vp.height);
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    await page.render({ canvasContext: ctx, viewport: vp }).promise;

    const pageGeom = await extractPageGeometryForSnap(page, vp);

    const jpegDataUrl = canvas.toDataURL("image/jpeg", 0.9);
    const jpegBase64 = jpegDataUrl.split(",")[1];

    let pngObj = null;
    if (capturePng) {
      const pngBlob = await new Promise((res) => canvas.toBlob(res, "image/png"));
      if (pngBlob) {
        const bytes = new Uint8Array(await pngBlob.arrayBuffer());
        pngObj = {
          bytes,
          width: canvas.width,
          height: canvas.height,
          caption: `Ảnh trang gốc ${pageNum} (${state.pdfFileName})`
        };
      }
    }
    if (typeof page.cleanup === "function") {
      try { page.cleanup(); } catch (_) {}
    }
    return { jpegBase64, pngObj, canvas, pageGeom };
  }

  function updateRangeHint() {
    if (!state.totalPages) return;
    const s = Math.max(1, Math.min(state.totalPages, Number($("pageStartInput").value) || 1));
    const e = Math.max(s, Math.min(state.totalPages, Number($("pageEndInput").value) || s));
    const cnt = e - s + 1;
    $("convertHint").textContent = `Đã sẵn sàng chuyển ${cnt} trang (từ trang ${s} → ${e} / tổng ${state.totalPages} trang).`;
  }

  function sleepAbortable(ms, signal) {
    return new Promise((resolve, reject) => {
      if (signal?.aborted) return reject(Object.assign(new Error("Aborted"), { name: "AbortError" }));
      const timer = setTimeout(() => {
        signal?.removeEventListener("abort", onAbort);
        resolve();
      }, ms);
      const onAbort = () => {
        clearTimeout(timer);
        reject(Object.assign(new Error("Aborted"), { name: "AbortError" }));
      };
      signal?.addEventListener("abort", onAbort, { once: true });
    });
  }

  function formatEta(seconds) {
    const s = Math.max(1, Math.round(seconds));
    if (s < 60) return `còn ~${s} giây`;
    const m = Math.floor(s / 60);
    const rem = s % 60;
    return rem ? `còn ~${m} phút ${rem} giây` : `còn ~${m} phút`;
  }

  /* ==================== Figure Cropping & Sample Geometry Drawing ==================== */
  async function cropCanvasRegionToPng(sourceCanvas, sx, sy, sw, sh, dpi = 144) {
    const x0 = Math.max(0, Math.floor(sx));
    const y0 = Math.max(0, Math.floor(sy));
    const x1 = Math.min(sourceCanvas.width, Math.ceil(sx + sw));
    const y1 = Math.min(sourceCanvas.height, Math.ceil(sy + sh));
    const w = x1 - x0;
    const h = y1 - y0;
    if (w < 16 || h < 16) return null;

    // Auto-trim excess blank white borders while keeping a clean 8px padding
    const srcCtx = sourceCanvas.getContext("2d", { willReadFrequently: true });
    const imgData = srcCtx.getImageData(x0, y0, w, h).data;
    let minX = w, minY = h, maxX = 0, maxY = 0;
    for (let py = 0; py < h; py++) {
      for (let px = 0; px < w; px++) {
        const idx = (py * w + px) * 4;
        if (imgData[idx] < 246 || imgData[idx + 1] < 246 || imgData[idx + 2] < 246) {
          if (px < minX) minX = px;
          if (px > maxX) maxX = px;
          if (py < minY) minY = py;
          if (py > maxY) maxY = py;
        }
      }
    }
    if (maxX <= minX || maxY <= minY) {
      minX = 0; minY = 0; maxX = w - 1; maxY = h - 1;
    }
    // Never read outside the snapped [x0,x1] x [y0,y1] region; add clean pure-white padding on output canvas
    const trimX = x0 + minX;
    const trimY = y0 + minY;
    const trimW = Math.min(x1 - trimX, maxX - minX + 1);
    const trimH = Math.min(y1 - trimY, maxY - minY + 1);
    const pad = 6;

    const out = document.createElement("canvas");
    out.width = Math.max(1, trimW + pad * 2);
    out.height = Math.max(1, trimH + pad * 2);
    const octx = out.getContext("2d");
    octx.fillStyle = "#ffffff";
    octx.fillRect(0, 0, out.width, out.height);
    octx.drawImage(sourceCanvas, trimX, trimY, trimW, trimH, pad, pad, trimW, trimH);

    const dataUrl = out.toDataURL("image/png");
    const blob = await new Promise((res) => out.toBlob(res, "image/png"));
    if (!blob) return null;
    const bytes = new Uint8Array(await blob.arrayBuffer());
    return { bytes, width: out.width, height: out.height, dpi, dataUrl };
  }

  function snapCropBoxToPdfGeometry(gBox, pageGeom, canvasW, canvasH) {
    const nativeImages = pageGeom?.nativeImageBoxes || [];
    const textLines = pageGeom?.textLineBoxes || [];
    const gW = Math.max(1, gBox.x1 - gBox.x0);
    const gH = Math.max(1, gBox.y1 - gBox.y0);
    const gArea = gW * gH;

    // Layer 1: Snap directly to exact native PDF embedded image bounding box(es) if matched
    const matched = [];
    for (const nb of nativeImages) {
      const ox0 = Math.max(gBox.x0, nb.x0);
      const oy0 = Math.max(gBox.y0, nb.y0);
      const ox1 = Math.min(gBox.x1, nb.x1);
      const oy1 = Math.min(gBox.y1, nb.y1);
      if (ox1 > ox0 && oy1 > oy0) {
        const ovArea = (ox1 - ox0) * (oy1 - oy0);
        const nbArea = Math.max(1, nb.w * nb.h);
        if (ovArea / nbArea >= 0.30 || ovArea / gArea >= 0.35) {
          matched.push(nb);
        }
      }
    }

    if (matched.length > 0) {
      const ux0 = Math.max(0, Math.min(...matched.map((b) => b.x0)));
      const uy0 = Math.max(0, Math.min(...matched.map((b) => b.y0)));
      const ux1 = Math.min(canvasW, Math.max(...matched.map((b) => b.x1)));
      const uy1 = Math.min(canvasH, Math.max(...matched.map((b) => b.y1)));
      return { sx: ux0, sy: uy0, sw: ux1 - ux0, sh: uy1 - uy0, snapped: true };
    }

    // Layer 2: For vector-drawn figures (no raster XObject), clamp top/bottom cleanly outside exam prose/MCQ lines
    let x0 = gBox.x0;
    let y0 = gBox.y0;
    let x1 = gBox.x1;
    let y1 = gBox.y1;

    for (const line of textLines) {
      if (!line.isProse) continue;
      // Check horizontal overlap with crop box
      const hOverlap = Math.min(x1, line.x1) - Math.max(x0, line.x0);
      if (hOverlap <= 10) continue;
      const lineMidY = (line.y0 + line.y1) / 2;
      const curH = y1 - y0;
      if (curH <= 0) break;

      // Top intrusion: push y0 cleanly below the prose/question line
      if (line.y1 > y0 && lineMidY < y0 + curH * 0.36) {
        y0 = Math.max(y0, line.y1 + 3);
      }
      // Bottom intrusion: push y1 cleanly above the MCQ/answer/next-question line
      else if (line.y0 < y1 && lineMidY > y1 - curH * 0.36) {
        y1 = Math.min(y1, line.y0 - 3);
      }
    }

    const sw = x1 - x0;
    const sh = y1 - y0;
    // Discard bogus text-only boxes that collapsed after removing prose lines
    if (sw < 42 || sh < 34) return null;
    return { sx: x0, sy: y0, sw, sh, snapped: false };
  }

  async function autoCropAiFiguresFromCanvas(mdPage, pageCanvas, pageNum, pageGeom) {
    const re = /!\[([^\]]*)\]\(crop:p\d+:(\d+),(\d+),(\d+),(\d+)\)/g;
    const matches = [...mdPage.matchAll(re)];
    if (!matches.length) return mdPage;

    let result = mdPage;
    let figIdx = 1;
    for (const m of matches) {
      const fullTag = m[0];
      const cap = m[1] || `Hình vẽ trang ${pageNum}`;
      const ymin = Math.max(0, Math.min(1000, Number(m[2])));
      const xmin = Math.max(0, Math.min(1000, Number(m[3])));
      const ymax = Math.max(0, Math.min(1000, Number(m[4])));
      const xmax = Math.max(0, Math.min(1000, Number(m[5])));

      if (ymax > ymin + 12 && xmax > xmin + 12) {
        const gBox = {
          x0: (xmin / 1000) * pageCanvas.width,
          y0: (ymin / 1000) * pageCanvas.height,
          x1: (xmax / 1000) * pageCanvas.width,
          y1: (ymax / 1000) * pageCanvas.height
        };
        const refined = snapCropBoxToPdfGeometry(gBox, pageGeom, pageCanvas.width, pageCanvas.height);
        if (!refined) {
          // Bogus text-only box collapsed — remove tag cleanly so no stray text screenshot leaks in
          result = result.replace(fullTag, "");
          continue;
        }
        const cropped = await cropCanvasRegionToPng(
          pageCanvas,
          refined.sx,
          refined.sy,
          refined.sw,
          refined.sh,
          144
        );
        if (cropped) {
          const key = `img:ai_p${pageNum}_${figIdx++}`;
          state.inlineImages[key] = cropped;
          result = result.replace(fullTag, `![${cap}](${key})`);
        }
      }
    }
    return result;
  }

  async function ensureSampleGeometryFigure() {
    if (state.inlineImages["img:sample_geom_1"]) return;
    // Render crisp 2x textbook-style vector geometry figure: intersecting lines xx' and yy' at K
    const c = document.createElement("canvas");
    c.width = 640;
    c.height = 240;
    const ctx = c.getContext("2d");
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);

    ctx.strokeStyle = "#0f172a";
    ctx.lineWidth = 2.4;
    ctx.lineCap = "round";

    // Line x - x'
    ctx.beginPath();
    ctx.moveTo(64, 72);
    ctx.lineTo(560, 186);
    ctx.stroke();

    // Line y - y'
    ctx.beginPath();
    ctx.moveTo(82, 206);
    ctx.lineTo(526, 36);
    ctx.stroke();

    // Exact intersection of (64,72)->(560,186) and (82,206)->(526,36) is (293.94, 124.85)
    const kx = 294;
    const ky = 125;
    ctx.fillStyle = "#0f172a";
    ctx.beginPath();
    ctx.arc(kx, ky, 4.2, 0, Math.PI * 2);
    ctx.fill();

    // Italic textbook serif labels
    ctx.font = "italic 28px 'Times New Roman', Georgia, serif";
    ctx.fillText("x", 54, 58);
    ctx.fillText("x'", 544, 168);
    ctx.fillText("y", 52, 198);
    ctx.fillText("y'", 506, 28);
    ctx.fillText("K", kx - 12, ky + 38);

    ctx.font = "20px 'Times New Roman', Georgia, serif";
    ctx.fillText("1", kx - 52, ky + 16);
    ctx.fillText("2", kx - 8, ky - 16);
    ctx.fillText("3", kx + 46, ky + 10);
    ctx.fillText("4", kx + 10, ky + 40);

    const dataUrl = c.toDataURL("image/png");
    const blob = await new Promise((res) => c.toBlob(res, "image/png"));
    if (blob) {
      const bytes = new Uint8Array(await blob.arrayBuffer());
      state.inlineImages["img:sample_geom_1"] = {
        bytes,
        width: c.width,
        height: c.height,
        dpi: 192,
        maxWidthCm: 8.5,
        dataUrl
      };
    }
  }

  /* ==================== Engine A: AI Math OCR (Gemini Vision) ==================== */
  function buildMathOcrPrompt(stripHeaderFooter, pageNum) {
    return `Bạn là chuyên gia số hóa đề thi Toán, Lý, Hóa Việt Nam sang Markdown + LaTeX sạch để biên dịch trực tiếp thành Microsoft Word Equation (OMML).

NHIỆM VỤ: Chuyển chính xác 100% nội dung trong ảnh trang ${pageNum} thành văn bản Markdown tiếng Việt chuẩn dấu + công thức LaTeX chuẩn.

QUY TẮC BẮT BUỘC:
1. Mọi công thức toán học (phân số \\frac{a}{b}, căn bậc hai \\sqrt{...}, căn bậc n \\sqrt[n]{...}, số mũ x^{2}, chỉ số x_{1}, trị tuyệt đối |2x-3|, góc \\widehat{xOz}, \\widehat{A}, độ ^\\circ, tam giác \\Delta ABC, song song \\parallel, vuông góc \\perp, tập hợp \\mathbb{N}, \\mathbb{Z}, \\mathbb{Q}, \\mathbb{R}, hệ phương trình \\begin{cases}...\\end{cases}) PHẢI bọc trong dấu $...$ (công thức cùng dòng) hoặc $$...$$ (công thức đứng riêng 1 dòng).
2. Không bao giờ tách tử số và mẫu số xuống 2 dòng; mọi phân số phải viết gọn là $\\frac{tử}{mẫu}$.
3. Nếu có bảng thống kê/bảng số liệu, trình bày bằng bảng Markdown chuẩn (| Cột 1 | Cột 2 | ...).
4. Giữ nguyên đánh số câu (ví dụ **Câu 1:**, **Bài 21 (1,5 điểm):**) và các phương án **A.**, **B.**, **C.**, **D.**.
5. Nếu trang có HÌNH VẼ HÌNH HỌC, BIỂU ĐỒ, hoặc HÌNH MINH HỌA (không phải bảng số liệu chữ), đánh dấu đúng 1 dòng ngay tại vị trí hình xuất hiện trong câu hỏi theo cú pháp:
   ![Hình minh họa trang ${pageNum}](crop:p${pageNum}:ymin,xmin,ymax,xmax)
   trong đó ymin, xmin, ymax, xmax là số nguyên từ 0 đến 1000 (tỷ lệ chiều cao/rộng trang), khoanh SÁT KHÍT CHỈ ĐÚNG phần hình vẽ/biểu đồ, TUYỆT ĐỐI KHÔNG bao gồm dòng đề bài (Câu X: ...) phía trên hay dòng đáp án (A. B. C. D.) phía dưới, và không tạo thẻ crop cho vùng chỉ có chữ.
${stripHeaderFooter ? "6. BỎ QUA các dòng tiêu đề đầu trang (Header) và chân trang (Footer) chứa tên trung tâm/số điện thoại/bản quyền lặp lại trên mép trên và mép dưới trang." : "6. Giữ đầy đủ mọi dòng văn bản trên trang."}
7. CHỈ trả về đúng nội dung Markdown + LaTeX đã chuyển, KHÔNG thêm lời mở đầu, KHÔNG bọc trong khung \`\`\`markdown.`;
  }

  async function callAiOcrForPage(jpegBase64, pageNum, stripHeaderFooter, userApiKey, signal) {
    const prompt = buildMathOcrPrompt(stripHeaderFooter, pageNum);
    const useDirectKey = Boolean(userApiKey && userApiKey.trim());

    if (!useDirectKey && state.serverAiReady) {
      const resp = await fetch("/api/ai-ocr", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          imageBase64: jpegBase64,
          mimeType: "image/jpeg",
          pageNum,
          stripHeaderFooter
        }),
        signal
      });
      const data = await resp.json().catch(() => ({}));
      if (!resp.ok) {
        throw new Error(data.error || `Máy chủ AI trả lỗi HTTP ${resp.status}`);
      }
      return cleanAiOutput(data.text || "");
    }

    if (!useDirectKey) {
      throw new Error("Chưa nhập Google Gemini API Key. Thầy cô hãy dán Key miễn phí ở Bước 2 hoặc chuyển sang Chế độ Nhanh Offline.");
    }

    const models = ["gemini-3.5-flash-lite", "gemini-flash-latest", "gemini-3-flash-preview"];
    let lastErr = "Lỗi gọi Gemini Vision";

    for (const modelName of models) {
      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(userApiKey.trim())}`;
      const resp = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inline_data: { mime_type: "image/jpeg", data: jpegBase64 } }
            ]
          }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 8192
          }
        }),
        signal
      });

      const data = await resp.json().catch(() => ({}));
      if (resp.ok) {
        const rawText = (data?.candidates?.[0]?.content?.parts || [])
          .map((p) => p.text || "")
          .join("\n");
        return cleanAiOutput(rawText);
      }

      const msg = data?.error?.message || `HTTP ${resp.status}`;
      lastErr = msg;
      if (resp.status === 404 || /no longer available|not found/i.test(msg)) {
        continue;
      }
      if (resp.status === 400 || resp.status === 403) {
        throw new Error(`API Key chưa hợp lệ hoặc chưa kích hoạt (${msg}). Vui lòng kiểm tra lại mã AIza...`);
      }
      if (resp.status === 429) {
        continue;
      }
      throw new Error(`Lỗi gọi Gemini Vision: ${msg}`);
    }

    throw new Error(`Gemini AI tạm chạm giới hạn hoặc không khả dụng (${lastErr}). Thầy cô đợi 30 giây rồi bấm chuyển tiếp nhé.`);
  }

  function cleanAiOutput(text) {
    return String(text || "")
      .trim()
      .replace(/^```(?:markdown|md|latex)?\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();
  }

  /* ==================== Engine B: Offline PDF Text & MathType Repair ==================== */
  function repairMathTypeText(line) {
    let s = String(line || "");
    // Common MathType / EuclidSymbol / MT-Extra private-use & symbol artifacts seen in VN Math PDFs
    const replacements = [
      [/\uF03D/g, " = "],
      [/\uF02D/g, " - "],
      [/\uF02B/g, " + "],
      [/\uF0B4/g, " × "],
      [/\uF0B1/g, " ± "],
      [/\uF0A3/g, " ≤ "],
      [/\uF0B3/g, " ≥ "],
      [/\uF0B9/g, " ≠ "],
      [/\uF0BB/g, " ≈ "],
      [/\uF0CE/g, " ∈ "],
      [/\uF0CF/g, " ∉ "],
      [/\uF05E/g, " ⊥ "],
      [/\uF050/g, " ∥ "],
      [/\uF044/g, "Δ"],
      [/\uF028/g, "("],
      [/\uF029/g, ")"],
      [/\uF0E9/g, "["],
      [/\uF0F9/g, "]"],
      [/\uF064/g, "ℚ"],
      [/\uF0A1/g, "ℝ"],
      [/\uF0A2/g, "ℤ"],
      [/\uF0B0/g, "°"],
      [/\uF06F/g, "°"],
      [//g, " = "],
      [//g, " - "],
      [//g, " + "],
      [//g, " ± "],
      [//g, " ≤ "],
      [//g, " ≥ "],
      [//g, " ≈ "],
      [//g, " ∈ "],
      [//g, " ∉ "],
      [//g, " ⊥ "],
      [//g, "Δ"],
      [//g, "ℚ"],
      [//g, "ℝ"],
      [//g, "ℤ"],
      [//g, "("],
      [//g, ")"]
    ];
    for (const [re, rep] of replacements) {
      s = s.replace(re, rep);
    }
    return s.replace(/\s{2,}/g, " ").trim();
  }

  async function extractPageLinesOffline(pdfDoc, pageNum) {
    const page = await pdfDoc.getPage(pageNum);
    const tc = await page.getTextContent();
    const rows = [];

    for (const item of tc.items || []) {
      const str = (item.str || "").trim();
      if (!str) continue;
      const y = Math.round(item.transform[5] * 10) / 10;
      const x = Math.round(item.transform[4] * 10) / 10;
      let row = rows.find((r) => Math.abs(r.y - y) <= 4.0);
      if (!row) {
        row = { y, items: [] };
        rows.push(row);
      }
      row.items.push({ x, str });
    }

    rows.sort((a, b) => b.y - a.y);
    return rows.map((r) => {
      r.items.sort((a, b) => a.x - b.x);
      return repairMathTypeText(r.items.map((it) => it.str).join(" "));
    }).filter(Boolean);
  }

  function stripRepeatedHeadersFooters(pagesLines) {
    if (pagesLines.length < 2) return pagesLines;
    const edgeCounts = new Map();
    for (const lines of pagesLines) {
      const edgeCandidates = new Set([
        ...lines.slice(0, 3),
        ...lines.slice(Math.max(0, lines.length - 3))
      ]);
      for (const l of edgeCandidates) {
        const key = l.replace(/\d+/g, "#").trim();
        if (key.length >= 8) {
          edgeCounts.set(key, (edgeCounts.get(key) || 0) + 1);
        }
      }
    }
    return pagesLines.map((lines) =>
      lines.filter((l, idx) => {
        const isEdge = idx < 3 || idx >= lines.length - 3;
        if (!isEdge) return true;
        const key = l.replace(/\d+/g, "#").trim();
        return (edgeCounts.get(key) || 0) < Math.min(2, pagesLines.length);
      })
    );
  }

  function wrapSimpleMathTokens(line) {
    // Wrap standalone expressions with math symbols cleanly in $...$ so Word converts them to OMML
    let s = line;
    s = s.replace(/^(Câu\s+\d+[\.:]|Bài\s+\d+[\.:]|PHẦN\s+[IVX]+[^:]*:?|I+\.\s+[^\n]+)$/i, "**$1**");
    s = s.replace(/(^|\s)(Câu\s+\d+[\.:]|Bài\s+\d+[\.:])/g, "$1**$2**");
    s = s.replace(/([Δℚℝℤ⊥∥±≤≥≠≈∈∉]+)/g, (m) => {
      const map = {
        "Δ": "\\Delta ", "ℚ": "\\mathbb{Q}", "ℝ": "\\mathbb{R}", "ℤ": "\\mathbb{Z}",
        "⊥": "\\perp ", "∥": "\\parallel ", "±": "\\pm ", "≤": "\\le ", "≥": "\\ge ",
        "≠": "\\ne ", "≈": "\\approx ", "∈": "\\in ", "∉": "\\notin "
      };
      return `$${m.split("").map((c) => map[c] || c).join("")}$`;
    });
    return s;
  }

  /* ==================== Master Conversion Runner (Supports up to 200 pages smoothly) ==================== */
  async function callAiOcrWithAutoRetry(jpegBase64, pNum, endPage, idx, total, stripHF, userKey, signal) {
    const maxRetries = 3;
    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        return await callAiOcrForPage(jpegBase64, pNum, stripHF, userKey, signal);
      } catch (err) {
        if (err?.name === "AbortError") throw err;
        const msg = String(err?.message || "");
        if (/vùng|location is not supported|LOCATION_NOT_SUPPORTED/i.test(msg)) {
          throw err;
        }
        const isTransient = /429|503|502|giới hạn|tạm bận|network|fetch/i.test(msg);
        if (!isTransient || attempt === maxRetries) {
          throw err;
        }
        const waitSec = attempt * 12;
        for (let left = waitSec; left > 0; left--) {
          setProgress(
            (idx / total) * 100,
            `Tạm nghỉ ${left}s để né giới hạn miễn phí Google — tự chạy tiếp trang ${pNum}/${endPage} (lần thử ${attempt + 1}/${maxRetries})...`
          );
          await sleepAbortable(1000, signal);
        }
      }
    }
    throw new Error("Quá số lần thử lại");
  }

  async function runConversion() {
    if (!state.pdfDoc || state.isConverting) return;

    const startPage = Math.max(1, Math.min(state.totalPages, Number($("pageStartInput").value) || 1));
    let endPage = Math.max(startPage, Math.min(state.totalPages, Number($("pageEndInput").value) || startPage));
    const maxBatch = 200;
    if (endPage - startPage + 1 > maxBatch) {
      endPage = startPage + maxBatch - 1;
      $("pageEndInput").value = endPage;
      showAlert(`Mỗi đợt hỗ trợ tối đa ${maxBatch} trang (đã tự chọn trang ${startPage} → ${endPage}).`, "warn");
    }

    const mode = document.querySelector('input[name="convertMode"]:checked')?.value || "ai";
    const stripHF = $("optStripHeaderFooter").checked;
    const total = endPage - startPage + 1;
    let appendImages = $("optAppendImages").checked;
    if (appendImages && total > 20) {
      appendImages = false;
      showAlert("File trên 20 trang: hệ thống vẫn tự cắt & nhúng đầy đủ hình vẽ/biểu đồ vào đúng câu hỏi, nhưng tạm bỏ phụ lục ảnh cả trang cuối file để file Word nhẹ mượt.", "info");
    }
    const userKey = $("geminiKeyInput").value.trim();

    if (mode === "ai" && !userKey && !state.serverAiReady) {
      showAlert("Chế độ AI Toán Học cần Google Gemini API Key miễn phí (mất 30 giây lấy tại aistudio.google.com/apikey), hoặc thầy cô có thể chọn Chế độ Nhanh Offline bên phải.", "warn");
      $("geminiKeyInput").focus();
      return;
    }

    state.isConverting = true;
    state.abortController = new AbortController();
    state.capturedPageImages = [];
    $("convertBtn").disabled = true;
    $("cancelConvertBtn").classList.remove("hidden");
    $("postDownloadBanner").classList.add("hidden");
    if (total <= 20) showAlert("");

    const pageOutputs = [];
    const failedPages = [];
    const startedAt = Date.now();
    const previewEl = $("livePreview");
    previewEl.innerHTML = "";

    try {
      if (mode === "ai") {
        for (let idx = 0; idx < total; idx++) {
          const pNum = startPage + idx;
          let etaStr = "";
          if (idx >= 1) {
            const avgSec = (Date.now() - startedAt) / 1000 / idx;
            etaStr = ` • ${formatEta(avgSec * (total - idx))}`;
          }
          setProgress((idx / total) * 100, `Đang quét AI công thức Toán — Trang ${pNum}/${endPage} (${idx + 1}/${total}${etaStr})...`);

          const { jpegBase64, pngObj, canvas, pageGeom } = await renderPageToImages(state.pdfDoc, pNum, appendImages);
          if (pngObj) state.capturedPageImages.push(pngObj);

          let mdPage = "";
          try {
            const rawMdPage = await callAiOcrWithAutoRetry(
              jpegBase64,
              pNum,
              endPage,
              idx,
              total,
              stripHF,
              userKey,
              state.abortController.signal
            );
            mdPage = await autoCropAiFiguresFromCanvas(rawMdPage, canvas, pNum, pageGeom);
          } catch (pageErr) {
            if (pageErr?.name === "AbortError") {
              canvas.width = 0; canvas.height = 0;
              throw pageErr;
            }
            const errMsg = String(pageErr?.message || "");
            if (total === 1 || /vùng|location is not supported|API Key chưa hợp lệ/i.test(errMsg)) {
              canvas.width = 0; canvas.height = 0;
              throw pageErr;
            }
            failedPages.push(pNum);
            mdPage = `*[Trang ${pNum} tạm gặp lỗi khi quét AI (${errMsg || "lỗi kết nối"}) — thầy cô có thể chuyển riêng lại trang ${pNum} sau]*`;
          } finally {
            // Release canvas GPU/RAM immediately so 50–200 page PDFs stay lightweight
            canvas.width = 0;
            canvas.height = 0;
          }

          pageOutputs.push(mdPage);
          $("markdownEditor").value = pageOutputs.join("\n\n---\n\n");

          // Incremental O(1) live preview append per page (smooth even on 50–200 pages!)
          if (idx > 0) {
            const hr = document.createElement("hr");
            previewEl.appendChild(hr);
          }
          const chunkDiv = document.createElement("div");
          chunkDiv.innerHTML = renderMarkdownChunkToHtml(mdPage);
          previewEl.appendChild(chunkDiv);
          $("editorStats").textContent = `${countEquations($("markdownEditor").value)} công thức OMML`;

          setProgress(((idx + 1) / total) * 100, `Hoàn thành trang ${pNum}/${endPage} (${idx + 1}/${total})!`);
        }

        if (failedPages.length) {
          showAlert(
            `Đã chuyển xong ${total - failedPages.length}/${total} trang! Riêng trang ${failedPages.join(", ")} bị nghẽn tạm thời nên đã đánh dấu sẵn trong bài — thầy cô vẫn tải file Word ngay được nhé.`,
            "warn"
          );
        } else {
          showAlert(
            `Chuyển đổi trọn vẹn ${total} trang bằng AI Toán Học (đầy đủ công thức OMML + tự cắt hình vẽ)! Thầy cô bấm "Tải File Word (.docx)" ở bên dưới nhé.`,
            "success"
          );
        }
      } else {
        // Fast Offline mode
        const rawPages = [];
        for (let idx = 0; idx < total; idx++) {
          const pNum = startPage + idx;
          setProgress(((idx + 0.5) / total) * 100, `Đang tách chữ & sửa ký hiệu trang ${pNum}/${endPage}...`);
          const lines = await extractPageLinesOffline(state.pdfDoc, pNum);
          rawPages.push(lines);

          if (appendImages) {
            const { pngObj, canvas } = await renderPageToImages(state.pdfDoc, pNum, true);
            if (pngObj) state.capturedPageImages.push(pngObj);
            canvas.width = 0;
            canvas.height = 0;
          }
        }

        const cleanedPages = stripHF ? stripRepeatedHeadersFooters(rawPages) : rawPages;
        const formatted = cleanedPages.map((lines) => lines.map(wrapSimpleMathTokens).join("\n\n"));
        $("markdownEditor").value = formatted.join("\n\n---\n\n");
        renderPreview();
        setProgress(100, `Đã tách xong ${total} trang chế độ Offline!`);

        showAlert(
          "Đã hoàn thành chế độ Nhanh Offline! Lưu ý: nếu file PDF gốc tạo bằng MathType có phân số xếp tầng hoặc dấu căn vẽ bằng nét vector bị thiếu, thầy cô hãy chuyển sang Chế độ AI Toán Học để nhận diện chuẩn 99% nhé.",
          "warn"
        );
      }

      $("livePreview").scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (err) {
      if (err?.name === "AbortError") {
        const doneCnt = pageOutputs.length;
        showAlert(
          doneCnt > 0
            ? `Đã dừng theo yêu cầu. ${doneCnt} trang vừa chuyển xong đã được giữ nguyên bên dưới — thầy cô có thể bấm tải file Word ngay!`
            : "Đã dừng quá trình chuyển đổi theo yêu cầu của thầy cô.",
          "warn"
        );
      } else {
        showAlert(err?.message || "Đã xảy ra lỗi khi chuyển đổi file PDF.", "error");
      }
    } finally {
      state.isConverting = false;
      state.abortController = null;
      $("convertBtn").disabled = !state.pdfDoc;
      $("cancelConvertBtn").classList.add("hidden");
    }
  }

  /* ==================== Download Real Editable Word (.docx) ==================== */
  function downloadWordDocx() {
    const md = $("markdownEditor").value || "";
    if (!md.trim()) {
      showAlert("Chưa có nội dung để xuất file Word. Hãy chuyển file PDF hoặc bấm 'Nạp Đề Mẫu Toán 7' trước nhé thầy cô!", "warn");
      return;
    }

    try {
      const fontSizePt = Number($("optFontSize").value) || 13;
      const includeImgs = $("optAppendImages").checked ? state.capturedPageImages : [];
      const bytes = window.DocxBuilder.buildDocxBytes(md, {
        fontSizePt,
        fontFamily: "Times New Roman",
        inlineImages: state.inlineImages,
        images: includeImgs
      });

      const blob = new Blob([bytes], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
      });
      const rawName = ($("outputFileName").value || "De_Toan_Chinh_Sua_Duoc").trim().replace(/\.docx$/i, "");
      const safeName = rawName.replace(/[\\/:*?"<>|]+/g, "_") || "De_Toan_Chinh_Sua_Duoc";

      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${safeName}.docx`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      setTimeout(() => URL.revokeObjectURL(url), 4000);

      $("postDownloadBanner").classList.remove("hidden");
      showAlert(`Đã xuất thành công "${safeName}.docx" với công thức Word Equation (OMML) chỉnh sửa được 100%!`, "success");
    } catch (err) {
      showAlert(`Lỗi tạo file Word: ${err?.message || err}`, "error");
    }
  }

  /* ==================== Teacher Poll & Feedback Form ==================== */
  const VOTES_KEY = "dhtc_teacher_tool_votes_v1";
  const FEEDBACK_KEY = "dhtc_teacher_feedback_v1";

  function loadVotes() {
    try {
      return JSON.parse(localStorage.getItem(VOTES_KEY) || "[]");
    } catch (_) {
      return [];
    }
  }

  function saveVotes(ids) {
    try {
      localStorage.setItem(VOTES_KEY, JSON.stringify(ids));
    } catch (_) {}
  }

  function renderToolPoll() {
    const votedIds = new Set(loadVotes());
    const list = $("toolPollList");
    list.innerHTML = "";

    UPCOMING_TOOLS.forEach((tool) => {
      const isVoted = votedIds.has(tool.id);
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `poll-item${isVoted ? " voted" : ""}`;
      btn.innerHTML = `
        <div>
          <strong>${escapeHtml(tool.title)}</strong>
          <small>${escapeHtml(tool.desc)}</small>
        </div>
        <span class="poll-count">${isVoted ? "✓ Đã chọn" : "+ Bình chọn"}</span>
      `;
      btn.addEventListener("click", () => {
        const cur = new Set(loadVotes());
        if (cur.has(tool.id)) cur.delete(tool.id);
        else cur.add(tool.id);
        saveVotes([...cur]);
        renderToolPoll();
      });
      list.appendChild(btn);
    });
  }

  function renderFeedbackHistory() {
    let items = [];
    try {
      items = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || "[]");
    } catch (_) {}
    if (!items.length) {
      $("myFeedbackHistory").classList.add("hidden");
      return;
    }
    $("myFeedbackHistory").classList.remove("hidden");
    const ul = $("myFeedbackList");
    ul.innerHTML = items.slice(0, 5).map((it) =>
      `<li><strong>[${escapeHtml(it.type)}]</strong> (${escapeHtml(it.subject)}): ${escapeHtml(it.detail)}</li>`
    ).join("");
  }

  function initFeedbackForm() {
    const pills = document.querySelectorAll("#fbTypePills .type-pill");
    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        pills.forEach((p) => p.classList.remove("active"));
        pill.classList.add("active");
        const radio = pill.querySelector("input");
        if (radio) radio.checked = true;
      });
    });

    $("feedbackForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("fbName").value.trim() || "Thầy/Cô ẩn danh";
      const subject = $("fbSubject").value;
      const type = document.querySelector('input[name="fbType"]:checked')?.value || "Đề xuất công cụ mới";
      const detail = $("fbDetail").value.trim();
      const contact = $("fbContact").value.trim();
      const selectedToolIds = loadVotes();
      const selectedTools = UPCOMING_TOOLS.filter((t) => selectedToolIds.includes(t.id)).map((t) => t.title);

      if (!detail) return;

      const payload = {
        timestamp: new Date().toISOString(),
        name,
        subject,
        type,
        detail,
        contact,
        votedTools: selectedTools
      };

      // Save locally for immediate confirmation
      try {
        const existing = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || "[]");
        existing.unshift(payload);
        localStorage.setItem(FEEDBACK_KEY, JSON.stringify(existing.slice(0, 10)));
      } catch (_) {}
      renderFeedbackHistory();

      const submitBtn = $("fbSubmitBtn");
      submitBtn.disabled = true;
      submitBtn.textContent = "Đang gửi ý kiến...";

      const cfg = window.TEACHER_SITE_CONFIG;
      let sentViaWebhook = false;

      if (cfg.feedbackWebhookUrl && cfg.feedbackWebhookUrl.trim()) {
        try {
          await fetch(cfg.feedbackWebhookUrl.trim(), {
            method: "POST",
            mode: "no-cors",
            headers: { "Content-Type": "text/plain;charset=utf-8" },
            body: JSON.stringify(payload)
          });
          sentViaWebhook = true;
        } catch (_) {
          sentViaWebhook = false;
        }
      }

      const summaryText =
        `[Đồng Hành Cùng Thầy Cô - Góp ý]\n` +
        `- Người gửi: ${name} (${subject})\n` +
        `- Mục: ${type}\n` +
        `- Nội dung: ${detail}\n` +
        (selectedTools.length ? `- Công cụ bình chọn: ${selectedTools.join("; ")}\n` : "") +
        (contact ? `- Liên hệ: ${contact}` : "");

      $("fbZaloSendLink").href = window.TeacherHelpers.getZaloUrl();
      $("fbEmailSendLink").href = `mailto:${encodeURIComponent(cfg.brand.email)}?subject=${encodeURIComponent(`[Góp ý Thầy Cô] ${type} - ${subject}`)}&body=${encodeURIComponent(summaryText)}`;

      $("fbSuccessBox").classList.remove("hidden");
      if (sentViaWebhook) {
        $("fbSuccessTitle").textContent = "Đã gửi ý kiến thành công tới đội ngũ Đồng Hành Cùng Thầy Cô!";
        $("fbSuccessMsg").textContent = "Chúng em đã ghi nhận đề xuất của thầy cô vào bảng tổng hợp. Thầy cô cũng có thể nhắn trực tiếp qua Zalo/Email nếu muốn gửi kèm file đề mẫu:";
      } else {
        $("fbSuccessTitle").textContent = "Đã lưu đề xuất của thầy cô!";
        $("fbSuccessMsg").textContent = "Để đội ngũ nhận được ngay lập tức (hoặc nếu thầy cô muốn gửi kèm file đề mẫu), hãy bấm gửi nhanh qua Zalo hoặc Email đã soạn sẵn nội dung bên dưới nhé:";
      }

      $("fbDetail").value = "";
      submitBtn.disabled = false;
      submitBtn.textContent = "Gửi Ý Kiến Cho Đội Ngũ Phát Triển";
    });
  }

  /* ==================== Config Hydration & Donate VietQR ==================== */
  function hydrateConfigAndDonate() {
    const cfg = window.TEACHER_SITE_CONFIG;
    if (!cfg) return;

    $("brandSiteName").textContent = cfg.brand.siteName;
    $("footerSiteName").textContent = cfg.brand.siteName;
    $("donateBankName").textContent = cfg.donate.bankDisplayName;
    $("donateAccountNo").textContent = cfg.donate.accountNo;
    $("donateAccountName").textContent = cfg.donate.accountName;
    $("donateMemoText").textContent = cfg.donate.defaultMemo;

    $("footerZaloLink").href = window.TeacherHelpers.getZaloUrl();
    $("footerZaloLink").textContent = `Zalo: ${cfg.brand.zaloPhone}`;
    $("footerPhoneLink").href = `tel:${cfg.brand.displayPhone.replace(/\s+/g, "")}`;
    $("footerPhoneLink").textContent = `ĐT: ${cfg.brand.displayPhone}`;
    $("footerEmailLink").href = `mailto:${cfg.brand.email}`;
    $("footerEmailLink").textContent = cfg.brand.email;

    const updateQr = (amount) => {
      $("vietQrImage").src = window.TeacherHelpers.getVietQrUrl(amount, cfg.donate.defaultMemo);
      const amtNum = Number(amount) || 0;
      $("qrCaption").textContent = amtNum > 0
        ? `Mã VietQR ủng hộ ${amtNum.toLocaleString("vi-VN")}đ • Quét bằng mọi app Ngân hàng`
        : "Mã VietQR tùy tâm • Quét bằng app Ngân hàng hoặc MoMo / ZaloPay";
    };

    updateQr(0);

    document.querySelectorAll(".amt-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll(".amt-chip").forEach((c) => c.classList.remove("active"));
        chip.classList.add("active");
        updateQr(chip.dataset.amount);
      });
    });

    $("copyStkBtn").addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(cfg.donate.accountNo);
        $("copyStkBtn").textContent = "Đã sao chép ✓";
        setTimeout(() => { $("copyStkBtn").textContent = "Sao chép STK"; }, 2200);
      } catch (_) {
        window.prompt("Sao chép số tài khoản:", cfg.donate.accountNo);
      }
    });
  }

  /* ==================== Init Event Listeners ==================== */
  async function checkServerAiStatus() {
    try {
      const resp = await fetch("/api/ai-ocr/status", { method: "GET" });
      if (resp.ok) {
        const data = await resp.json();
        if (data && data.ready) {
          state.serverAiReady = true;
          const poolNote = data.keyPoolSize > 1 ? ` (${data.keyPoolSize} kênh dự phòng tự động)` : "";
          $("serverAiReadyBanner").innerHTML = `<strong>Máy chủ AI miễn phí đang sẵn sàng${poolNote}!</strong> Thầy cô chỉ cần bấm <em>"Bắt Đầu Chuyển Đổi PDF → Công Thức"</em> ở bên dưới — <strong>không cần nhập API Key</strong>.`;
          $("serverAiReadyBanner").classList.remove("hidden");
          $("keyOptionalTag").textContent = "(Không bắt buộc — chỉ dùng nếu muốn dùng hạn mức riêng)";
          const detailsEl = $("personalKeyDetails");
          if (detailsEl && !$("geminiKeyInput").value.trim()) {
            detailsEl.removeAttribute("open");
            $("personalKeySummary").textContent = "Tùy chọn nâng cao: Dùng Gemini API Key cá nhân (không bắt buộc)";
          }
        }
      }
    } catch (_) {
      // Static mode — teacher uses own free Gemini API key or Offline mode
    }
  }

  async function loadSampleExam() {
    await ensureSampleGeometryFigure();
    $("markdownEditor").value = SAMPLE_MATH7_MARKDOWN;
    $("outputFileName").value = "De_Mau_Toan_7_Chinh_Sua_Duoc";
    renderPreview();
    showAlert(
      "Đã nạp Đề Mẫu Toán 7 (có đủ phân số, căn thức, số mũ, ký hiệu góc, hình vẽ hình học, bảng số liệu và đáp án A-B-C-D căn thẳng hàng). Bấm 'Tải File Word (.docx)' để kiểm chứng ngay trên Microsoft Word!",
      "success"
    );
    $("downloadDocxBtn").scrollIntoView({ behavior: "smooth", block: "center" });
  }

  /* ==================== Interactive Manual PDF Figure Cropper ==================== */
  function initCropperModal() {
    const modal = $("cropModal");
    const pageSelect = $("cropPageSelect");
    const canvas = $("cropPageCanvas");
    const stage = $("cropStage");
    const selBox = $("cropSelectionBox");
    const selInfo = $("cropSelInfo");
    const confirmBtn = $("confirmCropBtn");

    let dragStart = null;
    let selRect = null; // in canvas internal pixels

    const resetSelection = () => {
      selRect = null;
      selBox.classList.add("hidden");
      selInfo.textContent = "Kéo chuột trên trang để khoanh vùng hình vẽ / biểu đồ";
      confirmBtn.disabled = true;
    };

    const renderCropPage = async (pageNum) => {
      if (!state.pdfDoc) return;
      resetSelection();
      selInfo.textContent = `Đang hiển thị trang ${pageNum}...`;
      const page = await state.pdfDoc.getPage(pageNum);
      const vp = page.getViewport({ scale: 2.0 });
      canvas.width = Math.floor(vp.width);
      canvas.height = Math.floor(vp.height);
      const ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      await page.render({ canvasContext: ctx, viewport: vp }).promise;
      selInfo.textContent = "Kéo chuột trên trang để khoanh vùng hình vẽ / biểu đồ";
    };

    const getCanvasCoords = (clientX, clientY) => {
      const rect = canvas.getBoundingClientRect();
      const rx = Math.max(0, Math.min(rect.width, clientX - rect.left));
      const ry = Math.max(0, Math.min(rect.height, clientY - rect.top));
      const scaleX = canvas.width / Math.max(1, rect.width);
      const scaleY = canvas.height / Math.max(1, rect.height);
      return { rx, ry, cx: rx * scaleX, cy: ry * scaleY };
    };

    stage.addEventListener("mousedown", (e) => {
      if (e.button !== 0) return;
      dragStart = getCanvasCoords(e.clientX, e.clientY);
      selRect = null;
      selBox.classList.remove("hidden");
      selBox.style.left = `${dragStart.rx}px`;
      selBox.style.top = `${dragStart.ry}px`;
      selBox.style.width = "0px";
      selBox.style.height = "0px";
    });

    window.addEventListener("mousemove", (e) => {
      if (!dragStart) return;
      const cur = getCanvasCoords(e.clientX, e.clientY);
      const left = Math.min(dragStart.rx, cur.rx);
      const top = Math.min(dragStart.ry, cur.ry);
      const width = Math.abs(cur.rx - dragStart.rx);
      const height = Math.abs(cur.ry - dragStart.ry);
      selBox.style.left = `${left}px`;
      selBox.style.top = `${top}px`;
      selBox.style.width = `${width}px`;
      selBox.style.height = `${height}px`;

      const sx = Math.min(dragStart.cx, cur.cx);
      const sy = Math.min(dragStart.cy, cur.cy);
      const sw = Math.abs(cur.cx - dragStart.cx);
      const sh = Math.abs(cur.cy - dragStart.cy);
      if (sw >= 24 && sh >= 24) {
        selRect = { sx, sy, sw, sh };
        selInfo.textContent = `Vùng cắt: ${Math.round(sw)} × ${Math.round(sh)} px`;
        confirmBtn.disabled = false;
      }
    });

    window.addEventListener("mouseup", () => {
      dragStart = null;
    });

    $("openCropperBtn").addEventListener("click", async () => {
      if (!state.pdfDoc) return;
      pageSelect.innerHTML = "";
      for (let p = 1; p <= state.totalPages; p++) {
        const opt = document.createElement("option");
        opt.value = String(p);
        opt.textContent = `Trang ${p}`;
        pageSelect.appendChild(opt);
      }
      const startP = Math.max(1, Math.min(state.totalPages, Number($("pageStartInput").value) || 1));
      pageSelect.value = String(startP);
      modal.classList.remove("hidden");
      await renderCropPage(startP);
    });

    pageSelect.addEventListener("change", () => {
      renderCropPage(Number(pageSelect.value) || 1);
    });

    $("closeCropModalBtn").addEventListener("click", () => {
      modal.classList.add("hidden");
    });

    confirmBtn.addEventListener("click", async () => {
      if (!selRect) return;
      const pageNum = Number(pageSelect.value) || 1;
      const cropped = await cropCanvasRegionToPng(canvas, selRect.sx, selRect.sy, selRect.sw, selRect.sh, 144);
      if (!cropped) return;

      const key = `img:manual_${state.manualCropCounter++}`;
      state.inlineImages[key] = cropped;
      const ta = $("markdownEditor");
      const ins = `\n![Hình vẽ trang ${pageNum}](${key})\n`;
      const start = ta.selectionStart ?? ta.value.length;
      const end = ta.selectionEnd ?? ta.value.length;
      ta.value = ta.value.slice(0, start) + ins + ta.value.slice(end);
      ta.focus();
      ta.selectionStart = ta.selectionEnd = start + ins.length;
      renderPreview();
      modal.classList.add("hidden");
      showAlert(`Đã cắt & chèn hình từ trang ${pageNum} trực tiếp vào nội dung đề Word!`, "success");
    });
  }

  function init() {
    hydrateConfigAndDonate();
    renderToolPoll();
    renderFeedbackHistory();
    initFeedbackForm();
    initCropperModal();
    checkServerAiStatus();

    // Render hero comparison math via KaTeX
    const heroShowcase = $("heroMathShowcase");
    if (heroShowcase) {
      heroShowcase.innerHTML = renderInlineMarkdownWithMath(
        "**Câu 1:** Trong các số $\\frac{21}{10}; \\sqrt{0,16}; \\sqrt{\\frac{9}{49}}$ và góc $\\widehat{xOz} = 60^\\circ$, tập hợp $\\mathbb{Q}, \\mathbb{R}, \\mathbb{Z}$ đều xuất thẳng thành *Word Equation* chỉnh sửa từng chữ số!"
      );
    }

    // Restore saved Gemini key locally
    try {
      const savedKey = localStorage.getItem("dhtc_gemini_key");
      if (savedKey) $("geminiKeyInput").value = savedKey;
    } catch (_) {}

    // Sample buttons
    $("heroDemoBtn").addEventListener("click", loadSampleExam);
    $("loadSampleBtn").addEventListener("click", loadSampleExam);

    // File input & Drag-Drop
    const dropZone = $("dropZone");
    $("pdfFileInput").addEventListener("change", (e) => {
      if (e.target.files && e.target.files[0]) handlePdfFile(e.target.files[0]);
    });

    ["dragenter", "dragover"].forEach((evt) => {
      dropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropZone.classList.add("drag-over");
      });
    });
    ["dragleave", "drop"].forEach((evt) => {
      dropZone.addEventListener(evt, (e) => {
        e.preventDefault();
        dropZone.classList.remove("drag-over");
      });
    });
    dropZone.addEventListener("drop", (e) => {
      const f = e.dataTransfer?.files?.[0];
      if (f) handlePdfFile(f);
    });

    $("clearPdfBtn").addEventListener("click", () => {
      state.pdfDoc = null;
      state.pdfFileName = "";
      state.totalPages = 0;
      state.capturedPageImages = [];
      $("pdfFileInput").value = "";
      $("pdfMetaPanel").classList.add("hidden");
      $("convertBtn").disabled = true;
      $("openCropperBtn").disabled = true;
      $("convertHint").textContent = "Hãy chọn file PDF ở Bước 1 hoặc bấm 'Nạp Đề Mẫu Toán 7' để xem thử.";
      setProgress(null);
      showAlert("");
    });

    // Quick page range chips & live range inputs
    $("pageStartInput").addEventListener("input", updateRangeHint);
    $("pageEndInput").addEventListener("input", updateRangeHint);

    document.querySelectorAll(".chip-btn[data-range]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!state.totalPages) return;
        const r = btn.dataset.range;
        $("pageStartInput").value = 1;
        if (r === "1-3") $("pageEndInput").value = Math.min(3, state.totalPages);
        else if (r === "1-10") $("pageEndInput").value = Math.min(10, state.totalPages);
        else $("pageEndInput").value = Math.min(200, state.totalPages);
        updateRangeHint();
      });
    });

    // Conversion mode radios
    document.querySelectorAll('input[name="convertMode"]').forEach((radio) => {
      radio.addEventListener("change", () => {
        const isAi = radio.value === "ai" && radio.checked;
        $("modeCardAi").classList.toggle("selected", isAi);
        $("modeCardOffline").classList.toggle("selected", !isAi);
        $("aiKeyPanel").classList.toggle("hidden", !isAi);
      });
    });

    // Key visibility & save
    $("toggleKeyVisBtn").addEventListener("click", () => {
      const inp = $("geminiKeyInput");
      const hidden = inp.type === "password";
      inp.type = hidden ? "text" : "password";
      $("toggleKeyVisBtn").textContent = hidden ? "Ẩn" : "Hiện";
    });

    $("saveKeyBtn").addEventListener("click", () => {
      const val = $("geminiKeyInput").value.trim();
      try {
        if (val) localStorage.setItem("dhtc_gemini_key", val);
        else localStorage.removeItem("dhtc_gemini_key");
      } catch (_) {}
      $("saveKeyBtn").textContent = val ? "Đã lưu ✓" : "Đã xóa";
      setTimeout(() => { $("saveKeyBtn").textContent = "Lưu Key"; }, 2000);
    });

    // Convert & cancel
    $("convertBtn").addEventListener("click", runConversion);
    $("cancelConvertBtn").addEventListener("click", () => {
      if (state.abortController) state.abortController.abort();
    });

    // Editor live preview (debounced for smooth editing on 50+ page exams) + quick math inserts
    let previewTimer = null;
    $("markdownEditor").addEventListener("input", () => {
      clearTimeout(previewTimer);
      previewTimer = setTimeout(renderPreview, 220);
    });

    document.querySelectorAll(".tool-chip[data-insert]").forEach((chip) => {
      chip.addEventListener("click", () => {
        const ta = $("markdownEditor");
        const ins = chip.dataset.insert;
        const start = ta.selectionStart ?? ta.value.length;
        const end = ta.selectionEnd ?? ta.value.length;
        ta.value = ta.value.slice(0, start) + ins + ta.value.slice(end);
        ta.focus();
        ta.selectionStart = ta.selectionEnd = start + ins.length;
        renderPreview();
      });
    });

    // Copy & Download DOCX
    $("copyTextBtn").addEventListener("click", async () => {
      const txt = $("markdownEditor").value;
      if (!txt.trim()) return;
      try {
        await navigator.clipboard.writeText(txt);
        $("copyTextBtn").textContent = "Đã sao chép ✓";
        setTimeout(() => { $("copyTextBtn").textContent = "Sao chép văn bản"; }, 2000);
      } catch (_) {}
    });

    $("downloadDocxBtn").addEventListener("click", downloadWordDocx);

    // Optional URL param ?demo=1 preloads the Grade 7 sample exam cleanly for instant sharing/testing
    try {
      const params = new URLSearchParams(window.location.search);
      if (params.get("demo") === "1") {
        ensureSampleGeometryFigure().then(() => {
          $("markdownEditor").value = SAMPLE_MATH7_MARKDOWN;
          $("outputFileName").value = "De_Mau_Toan_7_Chinh_Sua_Duoc";
          renderPreview();
        });
      }
    } catch (_) {}
  }

  document.addEventListener("DOMContentLoaded", init);
})();
