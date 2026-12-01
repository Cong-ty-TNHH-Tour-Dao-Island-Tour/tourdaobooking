// Chép từ đợt E khung gốc 30/11/2026 (01/12: OUT mặc định đổi thư mục): đặt OUT mặc định ra NGOÀI kho trước khi thư viện gốc (dp-lib, vc-lib, a2-cdp) đọc biến — dp-lib mặc định ghi vào
// docs/evidence/2026-09-29-adr-0049 nên bản chép nào nhập dp-lib bằng `import` tĩnh đều nhập tệp này TRƯỚC (thứ tự nạp của ESM theo thứ tự import).
process.env.OUT ??= "/tmp/cai-dat-lap-don";
