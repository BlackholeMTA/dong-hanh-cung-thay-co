/**
 * LaTeX -> Microsoft Word Native OMML (<m:oMath>) Compiler
 * Zero-dependency recursive-descent parser built for Vietnamese Math/Physics/Chemistry exams.
 * Produces real editable Word Equation objects (<m:f>, <m:rad>, <m:sSup>, <m:sSub>, <m:d>, <m:acc>, <m:nary>, <m:m>).
 */
window.LatexToOmml = (() => {
  "use strict";

  const SYMBOLS = {
    alpha: "α", beta: "β", gamma: "γ", delta: "δ", epsilon: "ε", varepsilon: "ε",
    zeta: "ζ", eta: "η", theta: "θ", vartheta: "ϑ", iota: "ι", kappa: "κ",
    lambda: "λ", mu: "μ", nu: "ν", xi: "ξ", pi: "π", varpi: "ϖ", rho: "ρ",
    sigma: "σ", tau: "τ", upsilon: "υ", phi: "ϕ", varphi: "φ", chi: "χ",
    psi: "ψ", omega: "ω",
    Gamma: "Γ", Delta: "Δ", Theta: "Θ", Lambda: "Λ", Xi: "Ξ", Pi: "Π",
    Sigma: "Σ", Phi: "Φ", Psi: "Ψ", Omega: "Ω",
    pm: "±", mp: "∓", times: "×", cdot: "·", div: "÷", ast: "∗", star: "⋆",
    le: "≤", leq: "≤", ge: "≥", geq: "≥", ne: "≠", neq: "≠", approx: "≈",
    equiv: "≡", sim: "∼", simeq: "≃", cong: "≅", propto: "∝",
    in: "∈", notin: "∉", ni: "∋", subset: "⊂", subseteq: "⊆", supset: "⊃", supseteq: "⊇",
    cup: "∪", cap: "∩", emptyset: "∅", varnothing: "∅", setminus: "∖",
    forall: "∀", exists: "∃", neg: "¬", lnot: "¬", land: "∧", lor: "∨",
    infty: "∞", partial: "∂", nabla: "∇", circ: "∘", degree: "°",
    perp: "⊥", bot: "⊥", parallel: " // ", angle: "∠", triangle: "△",
    nsubset: "⊄", nsubseteq: "⊈", nmid: "∤", mid: "∣",
    rightarrow: "→", to: "→", leftarrow: "←", leftrightarrow: "↔",
    Rightarrow: "⇒", Leftarrow: "⇐", Leftrightarrow: "⇔", iff: "⇔", implies: "⇒",
    mapsto: "↦", ldots: "…", cdots: "⋯", dots: "…", vdots: "⋮", ddots: "⋱",
    prime: "′", because: "∵", therefore: "∴",
    quad: "  ", qquad: "    ", ",": " ", ";": " ", ":": " ", "!": "", " ": " ",
    "{": "{", "}": "}", "%": "%", "&": "&", "#": "#", "_": "_", "|": "∥"
  };

  const BLACKBOARD = {
    N: "ℕ", Z: "ℤ", Q: "ℚ", R: "ℝ", C: "ℂ", P: "ℙ", H: "ℍ"
  };

  const FUNCTIONS = new Set([
    "sin", "cos", "tan", "cot", "sec", "csc", "arcsin", "arccos", "arctan",
    "sinh", "cosh", "tanh", "log", "ln", "lg", "exp", "lim", "max", "min",
    "sup", "inf", "det", "gcd", "lcm", "mod", "deg", "arg"
  ]);

  const NARY_OPS = {
    int: "∫", iint: "∬", iiint: "∭", oint: "∮",
    sum: "∑", prod: "∏", bigcup: "⋃", bigcap: "⋂"
  };

  const ACCENTS = {
    hat: "\u0302",
    widehat: "\u0302",
    tilde: "\u0303",
    widetilde: "\u0303",
    vec: "\u20D7",
    overrightarrow: "\u20D7",
    dot: "\u0307",
    ddot: "\u0308",
    acute: "\u0301",
    grave: "\u0300",
    breve: "\u0306",
    check: "\u030C"
  };

  function xmlEsc(s) {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&apos;");
  }

  function mRun(text, normal = false, runOpts = {}) {
    if (!text) return "";
    const rPr = normal ? `<m:rPr><m:nor/></m:rPr>` : "";
    const font = runOpts.font || "Cambria Math";
    const szTag = runOpts.sz ? `<w:sz w:val="${runOpts.sz}"/><w:szCs w:val="${runOpts.sz}"/>` : "";
    const wRPr = `<w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/>${szTag}</w:rPr>`;
    return `<m:r>${rPr}${wRPr}<m:t xml:space="preserve">${xmlEsc(text)}</m:t></m:r>`;
  }

  function tokenize(src) {
    const tokens = [];
    let i = 0;
    const s = String(src || "").trim();
    while (i < s.length) {
      const ch = s[i];
      if (/\s/.test(ch)) {
        i++;
        continue;
      }
      if (ch === "\\") {
        if (i + 1 < s.length && s[i + 1] === "\\") {
          tokens.push({ type: "newline", val: "\\\\" });
          i += 2;
          continue;
        }
        if (i + 1 < s.length && !/[a-zA-Z]/.test(s[i + 1])) {
          tokens.push({ type: "cmd", val: s[i + 1] });
          i += 2;
          continue;
        }
        let j = i + 1;
        while (j < s.length && /[a-zA-Z]/.test(s[j])) j++;
        tokens.push({ type: "cmd", val: s.slice(i + 1, j) });
        i = j;
        continue;
      }
      if ("{}[]^_&".includes(ch)) {
        tokens.push({ type: ch, val: ch });
        i++;
        continue;
      }
      if (ch === "'") {
        let primes = "";
        while (i < s.length && s[i] === "'") { primes += "′"; i++; }
        tokens.push({ type: "char", val: primes });
        continue;
      }
      tokens.push({ type: "char", val: ch });
      i++;
    }
    return tokens;
  }

  function parseToOmml(latex, opts = {}) {
    const tokens = tokenize(latex);
    const basePt = Number(opts.fontSizePt) || 13;
    const isDisplay = Boolean(opts.isDisplay);
    let fracDepth = 0;
    let pos = 0;

    function curSzHalfPt() {
      // Microsoft Word OMML scales inline (<m:oMath>) fraction numerator/denominator down by
      // Cambria Math's scriptPercentScaleDown (~70.7%). Compensate by / 0.71 so inline fractions
      // visually match 100% the height of surrounding 13pt body numbers (identical to MathType/PDF!).
      // Display math (<m:oMathPara>) already renders top-level fractions at 100%.
      if (fracDepth === 0) return Math.round(basePt * 2);
      if (isDisplay && fracDepth === 1) return Math.round(basePt * 2);
      return Math.round((basePt / 0.71) * 2);
    }

    function curRunOpts() {
      return { sz: curSzHalfPt() };
    }

    function ctrlPrXml(szVal) {
      const sz = szVal || curSzHalfPt();
      return `<m:ctrlPr><w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math" w:cs="Cambria Math"/><w:sz w:val="${sz}"/><w:szCs w:val="${sz}"/></w:rPr></m:ctrlPr>`;
    }

    function run(text, normal = false, extra = null) {
      return mRun(text, normal, extra ? { ...curRunOpts(), ...extra } : curRunOpts());
    }

    function peek(offset = 0) {
      return tokens[pos + offset] || null;
    }
    function next() {
      return tokens[pos++] || null;
    }

    function readRawGroup() {
      if (peek()?.type !== "{") {
        const t = next();
        return t ? t.val : "";
      }
      next(); // {
      let depth = 1;
      let out = "";
      while (pos < tokens.length && depth > 0) {
        const t = next();
        if (t.type === "{") { depth++; out += "{"; }
        else if (t.type === "}") { depth--; if (depth > 0) out += "}"; }
        else if (t.type === "cmd") out += (SYMBOLS[t.val] ?? t.val);
        else out += t.val;
      }
      return out;
    }

    function parseDelimChar() {
      const t = next();
      if (!t) return "";
      if (t.type === "char" && t.val === ".") return "";
      if (t.type === "cmd") {
        if (t.val === "{") return "{";
        if (t.val === "}") return "}";
        if (t.val === "|" || t.val === "Vert") return "‖";
        if (t.val === "vert") return "|";
        if (t.val === "langle") return "⟨";
        if (t.val === "rangle") return "⟩";
        if (t.val === "lfloor") return "⌊";
        if (t.val === "rfloor") return "⌋";
        if (t.val === "lceil") return "⌈";
        if (t.val === "rceil") return "⌉";
        return SYMBOLS[t.val] || "";
      }
      return t.val;
    }

    function parseGroupOrAtom() {
      const t = peek();
      if (!t) return "";
      if (t.type === "{") {
        next();
        const inner = parseExpr((tok) => tok.type === "}");
        if (peek()?.type === "}") next();
        return inner;
      }
      return parseAtom();
    }

    function parseBracketOpt() {
      if (peek()?.type !== "[") return null;
      next(); // [
      const inner = parseExpr((tok) => tok.type === "]");
      if (peek()?.type === "]") next();
      return inner;
    }

    function parseEnvironment(envName) {
      const rows = [];
      let curRow = [];
      while (pos < tokens.length) {
        if (peek()?.type === "cmd" && peek().val === "end") {
          next();
          readRawGroup();
          break;
        }
        const cell = parseExpr((tok) =>
          tok.type === "&" ||
          tok.type === "newline" ||
          (tok.type === "cmd" && tok.val === "end")
        );
        curRow.push(cell);
        if (peek()?.type === "&") {
          next();
        } else if (peek()?.type === "newline") {
          next();
          rows.push(curRow);
          curRow = [];
        } else if (peek()?.type === "cmd" && peek().val === "end") {
          rows.push(curRow);
          curRow = [];
        }
      }
      if (curRow.length && curRow.some((c) => c !== "")) rows.push(curRow);
      if (!rows.length) return "";

      const maxCols = Math.max(...rows.map((r) => r.length), 1);
      const mrs = rows.map((r) => {
        while (r.length < maxCols) r.push("");
        return `<m:mr>${r.map((c) => `<m:e>${c}</m:e>`).join("")}</m:mr>`;
      }).join("");
      const matrixXml = `<m:m><m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="${maxCols}"/><m:mcJc m:val="left"/></m:mcPr></m:mc></m:mcs></m:mPr>${mrs}</m:m>`;

      const delims = {
        cases: ["{", ""],
        pmatrix: ["(", ")"],
        bmatrix: ["[", "]"],
        Bmatrix: ["{", "}"],
        vmatrix: ["|", "|"],
        Vmatrix: ["‖", "‖"]
      }[envName];

      if (delims) {
        return `<m:d><m:dPr><m:begChr m:val="${xmlEsc(delims[0])}"/><m:endChr m:val="${xmlEsc(delims[1])}"/></m:dPr><m:e>${matrixXml}</m:e></m:d>`;
      }
      return matrixXml;
    }

    function parseAtom() {
      const t = peek();
      if (!t) return "";

      // Grouping braces
      if (t.type === "{") {
        next();
        const inner = parseExpr((tok) => tok.type === "}");
        if (peek()?.type === "}") next();
        return inner;
      }

      if (t.type === "cmd") {
        next();
        const cmd = t.val;

        if (cmd === "frac" || cmd === "dfrac" || cmd === "tfrac" || cmd === "cfrac") {
          const barCtrl = ctrlPrXml(Math.round(basePt * 2));
          fracDepth++;
          const num = parseGroupOrAtom();
          const den = parseGroupOrAtom();
          fracDepth--;
          return `<m:f><m:fPr><m:type m:val="bar"/>${barCtrl}</m:fPr><m:num>${num}</m:num><m:den>${den}</m:den></m:f>`;
        }

        if (cmd === "parallel") {
          // Vietnamese textbook parallel symbol: sleek Times New Roman '//' scaled slightly smaller (-2pt)
          // so it matches letter/number height instead of Cambria Math's oversized slash.
          const parSz = Math.max(18, Math.round((basePt - 2) * 2));
          return mRun(" // ", true, { font: "Times New Roman", sz: parSz });
        }

        if (cmd === "not") {
          const nxt = peek();
          if (nxt?.type === "cmd" && nxt.val === "in") { next(); return run("∉", true); }
          if (nxt?.type === "cmd" && nxt.val === "subset") { next(); return run("⊄", true); }
          if (nxt?.type === "char" && nxt.val === "=") { next(); return run("≠", true); }
          return run("¬", true);
        }

        if (cmd === "sqrt") {
          const radCtrl = ctrlPrXml();
          const deg = parseBracketOpt();
          const body = parseGroupOrAtom();
          if (deg !== null && deg !== "") {
            return `<m:rad><m:radPr>${radCtrl}</m:radPr><m:deg>${deg}</m:deg><m:e>${body}</m:e></m:rad>`;
          }
          return `<m:rad><m:radPr><m:degHide m:val="1"/>${radCtrl}</m:radPr><m:deg/><m:e>${body}</m:e></m:rad>`;
        }

        if (cmd === "left") {
          const beg = parseDelimChar();
          const inner = parseExpr((tok) => tok.type === "cmd" && tok.val === "right");
          let end = "";
          if (peek()?.type === "cmd" && peek().val === "right") {
            next();
            end = parseDelimChar();
          }
          return `<m:d><m:dPr><m:begChr m:val="${xmlEsc(beg)}"/><m:endChr m:val="${xmlEsc(end)}"/></m:dPr><m:e>${inner}</m:e></m:d>`;
        }

        if (cmd === "begin") {
          const env = readRawGroup();
          if (env === "array" && peek()?.type === "{") {
            readRawGroup(); // consume column specification like {ccc}
          }
          return parseEnvironment(env);
        }

        if (cmd === "text" || cmd === "textrm" || cmd === "mathrm" || cmd === "mbox" || cmd === "textbf") {
          const raw = readRawGroup();
          return run(raw, true);
        }

        if (cmd === "mathbb") {
          const raw = readRawGroup();
          const mapped = raw.split("").map((ch) => BLACKBOARD[ch] || ch).join("");
          return run(mapped, true);
        }

        if (cmd === "overline" || cmd === "bar") {
          const body = parseGroupOrAtom();
          return `<m:bar><m:barPr><m:pos m:val="top"/></m:barPr><m:e>${body}</m:e></m:bar>`;
        }

        if (cmd === "underline") {
          const body = parseGroupOrAtom();
          return `<m:bar><m:barPr><m:pos m:val="bot"/></m:barPr><m:e>${body}</m:e></m:bar>`;
        }

        if (ACCENTS[cmd]) {
          const body = parseGroupOrAtom();
          return `<m:acc><m:accPr><m:chr m:val="${ACCENTS[cmd]}"/></m:accPr><m:e>${body}</m:e></m:acc>`;
        }

        if (NARY_OPS[cmd]) {
          let sub = "", sup = "";
          for (let k = 0; k < 2; k++) {
            if (peek()?.type === "_") { next(); sub = parseGroupOrAtom(); }
            else if (peek()?.type === "^") { next(); sup = parseGroupOrAtom(); }
          }
          const subHide = sub ? "0" : "1";
          const supHide = sup ? "0" : "1";
          const e = parseItem();
          return `<m:nary><m:naryPr><m:chr m:val="${NARY_OPS[cmd]}"/><m:subHide m:val="${subHide}"/><m:supHide m:val="${supHide}"/></m:naryPr><m:sub>${sub}</m:sub><m:sup>${sup}</m:sup><m:e>${e}</m:e></m:nary>`;
        }

        if (FUNCTIONS.has(cmd)) {
          return run(cmd + " ", true);
        }

        if (cmd === "limits" || cmd === "displaystyle" || cmd === "textstyle" || cmd === "big" || cmd === "Big" || cmd === "bigg" || cmd === "Bigg") {
          return "";
        }

        if (SYMBOLS[cmd] !== undefined) {
          return run(SYMBOLS[cmd], true);
        }

        return run(cmd, true);
      }

      // Numbers: group digits and commas/decimals cleanly
      if (t.type === "char") {
        next();
        if (/[0-9]/.test(t.val)) {
          let numStr = t.val;
          while (peek()?.type === "char" && (/[0-9]/.test(peek().val) || ((peek().val === "," || peek().val === ".") && peek(1)?.type === "char" && /[0-9]/.test(peek(1).val)))) {
            numStr += next().val;
          }
          return run(numStr, true);
        }
        // Standard operators in normal math style
        if (t.val === "-") return run("−", true);
        if ("+=<>()[]|/:;,!.?".includes(t.val)) return run(t.val, true);
        return run(t.val, false);
      }

      if (t.type === "[" || t.type === "]") {
        next();
        return run(t.val, true);
      }

      next();
      return "";
    }

    function parseItem() {
      const base = parseAtom();
      if (!base) return "";
      let sub = null;
      let sup = null;
      for (let k = 0; k < 2; k++) {
        if (peek()?.type === "_" && sub === null) {
          next();
          sub = parseGroupOrAtom();
        } else if (peek()?.type === "^" && sup === null) {
          next();
          sup = parseGroupOrAtom();
        }
      }
      if (sub !== null && sup !== null) {
        return `<m:sSubSup><m:e>${base}</m:e><m:sub>${sub}</m:sub><m:sup>${sup}</m:sup></m:sSubSup>`;
      }
      if (sup !== null) {
        return `<m:sSup><m:e>${base}</m:e><m:sup>${sup}</m:sup></m:sSup>`;
      }
      if (sub !== null) {
        return `<m:sSub><m:e>${base}</m:e><m:sub>${sub}</m:sub></m:sSub>`;
      }
      return base;
    }

    function parseExpr(stopFn) {
      let xml = "";
      while (pos < tokens.length) {
        const t = peek();
        if (stopFn && stopFn(t)) break;
        if (t.type === "}" || t.type === "&" || t.type === "newline") break;
        if (t.type === "cmd" && (t.val === "right" || t.val === "end")) break;
        const part = parseItem();
        if (part) xml += part;
      }
      return xml;
    }

    return parseExpr(null);
  }

  function toOmmlInline(latex, opts = {}) {
    const inner = parseToOmml(latex, { ...opts, isDisplay: false });
    return `<m:oMath>${inner}</m:oMath>`;
  }

  function toOmmlBlock(latex, opts = {}) {
    const inner = parseToOmml(latex, { ...opts, isDisplay: true });
    return `<m:oMathPara><m:oMath>${inner}</m:oMath></m:oMathPara>`;
  }

  return { toOmmlInline, toOmmlBlock, parseToOmml, xmlEsc };
})();
