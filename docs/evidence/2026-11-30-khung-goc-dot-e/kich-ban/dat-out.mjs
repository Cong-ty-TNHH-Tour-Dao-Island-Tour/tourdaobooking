// Đợt E khung gốc 30/11/2026: đặt OUT mặc định ra NGOÀI kho trước khi thư viện gốc (dp-lib, vc-lib, a2-cdp) đọc biến — dp-lib mặc định ghi vào
// docs/evidence/2026-09-29-adr-0049 nên bản chép nào nhập dp-lib bằng `import` tĩnh đều nhập tệp này TRƯỚC (thứ tự nạp của ESM theo thứ tự import).
process.env.OUT ??= "/tmp/khung-goc-dot-e";
