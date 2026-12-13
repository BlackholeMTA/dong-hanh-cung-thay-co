/**
 * Cloudflare Worker cho website "Đồng Hành Cùng Thầy Cô"
 * - Phục vụ toàn bộ file tĩnh qua env.ASSETS (miễn phí 100%).
 * - Tùy chọn: nếu cấu hình Secret `GEMINI_API_KEY` trên Cloudflare Workers Dashboard,
 *   cung cấp thêm endpoint POST /api/ai-ocr để giáo viên chuyển PDF Toán AI 1 chạm không cần tự nhập Key.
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

function buildMathOcrPrompt(stripHeaderFooter, pageNum) {
  return `Bạn là chuyên gia số hóa đề thi Toán, Lý, Hóa Việt Nam sang Markdown + LaTeX sạch để biên dịch trực tiếp thành Microsoft Word Equation (OMML).

NHIỆM VỤ: Chuyển chính xác 100% nội dung trong ảnh trang ${pageNum} thành văn bản Markdown tiếng Việt chuẩn dấu + công thức LaTeX chuẩn.

QUY TẮC BẮT BUỘC:
1. Mọi công thức toán học (phân số \\frac{a}{b}, căn bậc hai \\sqrt{...}, căn bậc n \\sqrt[n]{...}, số mũ x^{2}, chỉ số x_{1}, trị tuyệt đối |2x-3|, góc \\widehat{xOz}, \\widehat{A}, độ ^\\circ, tam giác \\Delta ABC, song song \\parallel, vuông góc \\perp, tập hợp \\mathbb{N}, \\mathbb{Z}, \\mathbb{Q}, \\mathbb{R}, hệ phương trình \\begin{cases}...\\end{cases}) PHẢI bọc trong dấu $...$ (công thức cùng dòng) hoặc $$...$$ (công thức đứng riêng 1 dòng).
2. Không bao giờ tách tử số và mẫu số xuống 2 dòng; mọi phân số phải viết gọn là $\\frac{tử}{mẫu}$.
3. Nếu có bảng thống kê/bảng số liệu, trình bày bằng bảng Markdown chuẩn (| Cột 1 | Cột 2 | ...).
4. Giữ nguyên đánh số câu (ví dụ **Câu 1:**, **Bài 21 (1,5 điểm):**) và các phương án **A.**, **B.**, **C.**, **D.**.
5. Nếu trang có HÌNH VẼ HÌNH HỌC, BIỂU ĐỒ, hoặc HÌNH MINH HỌA (không phải bảng số liệu chữ), HÃY ĐÁNH DẤU TỌA ĐỘ CẮT HÌNH bằng đúng 1 dòng ngay tại vị trí hình xuất hiện trong câu hỏi theo cú pháp:
   ![Hình minh họa trang ${pageNum}](crop:p${pageNum}:ymin,xmin,ymax,xmax)
   trong đó ymin, xmin, ymax, xmax là số nguyên từ 0 đến 1000 (tỷ lệ theo chiều cao/rộng trang, lấy dư rộng một chút để không mất chữ nhãn trên hình vẽ hay biểu đồ).
${stripHeaderFooter ? "6. BỎ QUA các dòng tiêu đề đầu trang (Header) và chân trang (Footer) chứa tên trung tâm/số điện thoại/bản quyền lặp lại trên mép trên và mép dưới trang." : "6. Giữ đầy đủ mọi dòng văn bản trên trang."}
7. CHỈ trả về đúng nội dung Markdown + LaTeX đã chuyển, KHÔNG thêm lời mở đầu, KHÔNG bọc trong khung \`\`\`markdown.`;
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (url.pathname === "/api/ai-ocr/status" && request.method === "GET") {
      return jsonResp({
        ready: Boolean(env.GEMINI_API_KEY && String(env.GEMINI_API_KEY).trim()),
        engine: "gemini-2.5-flash"
      });
    }

    if (url.pathname === "/api/ai-ocr" && request.method === "POST") {
      const apiKey = env.GEMINI_API_KEY && String(env.GEMINI_API_KEY).trim();
      if (!apiKey) {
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

      const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
      const upstream = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: buildMathOcrPrompt(stripHeaderFooter, pageNum) },
              { inline_data: { mime_type: mimeType, data: imageBase64 } }
            ]
          }],
          generationConfig: {
            temperature: 0.1,
            maxOutputTokens: 4096
          }
        })
      });

      const data = await upstream.json().catch(() => ({}));
      if (!upstream.ok) {
        const msg = data?.error?.message || `HTTP ${upstream.status}`;
        return jsonResp({ error: `Gemini AI tạm bận hoặc vượt hạn mức miễn phí (${msg}). Thầy cô có thể đợi 1 phút hoặc dán Key cá nhân miễn phí.` }, upstream.status === 429 ? 429 : 502);
      }

      const text = (data?.candidates?.[0]?.content?.parts || [])
        .map((p) => p.text || "")
        .join("\n")
        .trim();

      return jsonResp({ text });
    }

    if (env.ASSETS) {
      return env.ASSETS.fetch(request);
    }
    return new Response("Not Found", { status: 404 });
  }
};
