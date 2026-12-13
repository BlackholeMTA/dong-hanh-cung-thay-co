/**
 * Cấu hình trung tâm cho website "Đồng Hành Cùng Thầy Cô"
 * Toàn bộ thông tin Donate VietQR, liên hệ và Webhook góp ý đọc từ file này.
 */
window.TEACHER_SITE_CONFIG = {
  brand: {
    siteName: "Đồng Hành Cùng Thầy Cô",
    tagline: "Kho công cụ giáo dục miễn phí 100% — Giúp thầy cô bớt vất vả soạn đề, dạy học nhẹ nhàng hơn",
    authorName: "Đội ngũ Đồng Hành Cùng Thầy Cô",
    zaloPhone: "0981088307",
    displayPhone: "0843 091 784",
    email: "thaiduong31101999@gmail.com"
  },
  donate: {
    bankId: "TCB",
    bankDisplayName: "Techcombank",
    accountNo: "838631101999",
    accountName: "DO VAN HOANG",
    defaultMemo: "UNG HO THAY CO"
  },
  // Dán link Web App Google Apps Script (xem automation/google_apps_script_feedback.gs) để tự lưu góp ý vào Google Sheets + báo Telegram.
  // Nếu để trống "", form vẫn lưu cục bộ và mở nhanh Zalo/Email soạn sẵn cho thầy cô gửi góp ý.
  feedbackWebhookUrl: ""
};

window.TeacherHelpers = {
  getVietQrUrl(amount, memo) {
    const d = window.TEACHER_SITE_CONFIG.donate;
    const info = encodeURIComponent(memo || d.defaultMemo || "UNG HO THAY CO");
    const name = encodeURIComponent(d.accountName || "");
    const amt = Math.max(0, Math.round(Number(amount) || 0));
    const amtQuery = amt > 0 ? `amount=${amt}&` : "";
    return `https://img.vietqr.io/image/${d.bankId}-${d.accountNo}-compact2.png?${amtQuery}addInfo=${info}&accountName=${name}`;
  },
  getZaloUrl() {
    const phone = (window.TEACHER_SITE_CONFIG.brand.zaloPhone || "").replace(/\D/g, "");
    return `https://zalo.me/${phone}`;
  }
};
