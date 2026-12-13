/**
 * Cloudflare Worker cho website "Đồng Hành Cùng Thầy Cô"
 * - Phục vụ toàn bộ file tĩnh qua env.ASSETS (miễn phí 100%).
 * - Hỗ trợ NHIỀU Google Gemini API Key miễn phí cùng lúc:
 *     + Dán nhiều key vào 1 Secret `GEMINI_API_KEY` (ngăn cách bằng dấu phẩy `,` hoặc xuống dòng)
 *     + HOẶC thêm nhiều Secret riêng: `GEMINI_API_KEY_1`, `GEMINI_API_KEY_2`, ..., `GEMINI_API_KEY_10`
 *   Hệ thống tự chia tải ngẫu nhiên và tự động nhảy sang key tiếp theo nếu 1 key chạm giới hạn phút (429/503).
 */
function jsonResp(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Cache-Control": "no-store"
    }
  });
}

function collectGeminiKeys(env) {
  const pool = [];
  const pushSplit = (raw) => {
    if (!raw) return;
    String(raw)
      .split(/[\s,;]+/)
      .map((k) => k.trim())
      .filter((k) => k.length >= 20)
      .forEach((k) => {
        if (!pool.includes(k)) pool.push(k);
      });
  };

  pushSplit(env.GEMINI_API_KEY);
  pushSplit(env.GEMINI_API_KEYS);
  for (let i = 1; i <= 10; i++) {
    pushSplit(env[`GEMINI_API_KEY_${i}`]);
  }
  return pool;
}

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

const GEMINI_MODELS = [
  "gemini-3.5-flash-lite",
  "gemini-flash-latest",
  "gemini-3-flash-preview"
];

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/ai-ocr/status" && request.method === "GET") {
      const keys = collectGeminiKeys(env);
      return jsonResp({
        ready: keys.length > 0,
        keyPoolSize: keys.length,
        engine: GEMINI_MODELS[0],
        colo: request.cf?.colo || "unknown",
        country: request.cf?.country || "unknown"
      });
    }

    if (url.pathname === "/api/ai-ocr" && request.method === "POST") {
      const keys = collectGeminiKeys(env);
      if (!keys.length) {
        return jsonResp(
          { error: "Máy chủ chưa bật GEMINI_API_KEY. Thầy cô hãy nhập Google Gemini API Key miễn phí của riêng mình hoặc chọn Chế độ Nhanh Offline." },
          503
        );
      }

      let body;
      try {
        body = await request.json();
      } catch (_) {
        return jsonResp({ error: "Dữ liệu gửi lên không hợp lệ." }, 400);
      }

      const imageBase64 = String(body?.imageBase64 || "");
      const mimeType = body?.mimeType === "image/png" ? "image/png" : "image/jpeg";
      const pageNum = Math.max(1, Math.min(500, Number(body?.pageNum) || 1));
      const stripHeaderFooter = Boolean(body?.stripHeaderFooter);

      if (!imageBase64 || imageBase64.length > 4_800_000) {
        return jsonResp({ error: "Ảnh trang PDF trống hoặc vượt quá kích thước an toàn (tối đa ~3,5 MB/trang)." }, 413);
      }

      const payloadStr = JSON.stringify({
        contents: [{
          parts: [
            { text: buildMathOcrPrompt(stripHeaderFooter, pageNum) },
            { inline_data: { mime_type: mimeType, data: imageBase64 } }
          ]
        }],
        generationConfig: {
          temperature: 0.1,
          maxOutputTokens: 8192
        }
      });

      // Optional official Cloudflare AI Gateway base URL (e.g. https://gateway.ai.cloudflare.com/v1/<acc>/<gw>/google-ai-studio)
      const apiBase = (env.GEMINI_API_BASE && String(env.GEMINI_API_BASE).trim().replace(/\/+$/, "")) || "https://generativelanguage.googleapis.com";
      const colo = request.cf?.colo || "unknown";

      // Random start index to balance traffic evenly across all configured keys,
      // with automatic model fallback + key failover on 404 / 429 / 503 / 500 / 403.
      const startIdx = Math.floor(Math.random() * keys.length);
      let lastStatus = 502;
      let lastErrorMsg = "Không kết nối được Gemini AI";
      let locationBlocked = false;

      for (const modelName of GEMINI_MODELS) {
        let modelUnavailable = false;
        for (let attempt = 0; attempt < keys.length; attempt++) {
          const apiKey = keys[(startIdx + attempt) % keys.length];
          const endpoint = `${apiBase}/v1beta/models/${modelName}:generateContent?key=${encodeURIComponent(apiKey)}`;

          try {
            const upstream = await fetch(endpoint, {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: payloadStr
            });
            const data = await upstream.json().catch(() => ({}));

            if (upstream.ok) {
              const text = (data?.candidates?.[0]?.content?.parts || [])
                .map((p) => p.text || "")
                .join("\n")
                .trim();
              return jsonResp({ text, model: modelName, colo });
            }

            lastStatus = upstream.status;
            lastErrorMsg = data?.error?.message || `HTTP ${upstream.status}`;

            if (/user location is not supported/i.test(lastErrorMsg)) {
              locationBlocked = true;
              break;
            }

            if (upstream.status === 404 || /no longer available|not found/i.test(lastErrorMsg)) {
              modelUnavailable = true;
              break; // move immediately to next model in GEMINI_MODELS
            }

            const shouldFailover =
              upstream.status === 429 ||
              upstream.status === 503 ||
              upstream.status === 500 ||
              upstream.status === 403 ||
              upstream.status === 400;
            if (!shouldFailover) break;
          } catch (err) {
            lastStatus = 502;
            lastErrorMsg = String(err?.message || err);
          }
        }
        if (locationBlocked) break;
        // If current model only hit 429 across all keys, try next model too in case it has separate free quota
        if (!modelUnavailable && lastStatus !== 429 && lastStatus !== 503) break;
      }

      if (locationBlocked) {
        return jsonResp(
          {
            error: `Máy chủ biên (${colo}) tạm thời không thuộc vùng Google AI hỗ trợ. Thầy cô vui lòng tắt VPN (nếu đang bật) và tải lại trang, hoặc nhập Gemini API Key miễn phí của riêng thầy cô ở Bước 2 (chạy trực tiếp từ mạng Việt Nam không bị chặn vùng)!`,
            code: "LOCATION_NOT_SUPPORTED",
            colo
          },
          400
        );
      }

      return jsonResp(
        {
          error: lastStatus === 429
            ? `Cả ${keys.length} kênh AI miễn phí đều tạm chạm giới hạn phút do đang đông thầy cô truy cập (${lastErrorMsg}). Thầy cô đợi 30–60 giây rồi bấm lại, hoặc dán Key cá nhân miễn phí nhé.`
            : `Gemini AI tạm bận (${lastErrorMsg}). Thầy cô thử lại sau ít giây hoặc chọn Chế độ Nhanh Offline.`
        },
        lastStatus === 429 ? 429 : 502
      );
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Not Found", { status: 404 });
  }
};
