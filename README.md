# ScoreTrack 📊 — Điểm của Anna

PWA theo dõi điểm & tính điểm trung bình (HK1, HK2, cả năm), chạy offline trên iPhone, đồng bộ qua Supabase (dùng chung project + tài khoản với CardTrack).

## Cách tính
- TB môn HK = Σ(điểm × hệ số) / Σ(hệ số **của các ô có điểm**). Ô trống không tính.
- TB môn cả năm = (HK1×1 + HK2×2) / 3
- TB HK = trung bình các TB môn · TB cả năm = (TB HK1×1 + TB HK2×2) / 3
- Mặc định TT22: TX×1, GK×2, CK×3; tất cả TB làm tròn 2 chữ số thập phân.
- Hệ số sửa được: theo năm học (Cài đặt → Hệ số) và riêng từng môn (Cài đặt → Môn học → Sửa).

## Cài lần đầu
1. Supabase (project CardTrack) → SQL Editor → chạy `supabase/schema.sql`.
2. Tạo repo `ddchuong/anna-scoretrack` trên GitHub (public), rồi trong thư mục này:
   ```powershell
   git init; git branch -M main
   git remote add origin https://github.com/ddchuong/anna-scoretrack.git
   .\deploy.ps1
   ```
3. GitHub → Settings → Pages → Source: `main` / root → Save.
4. iPhone: mở https://ddchuong.github.io/anna-scoretrack/ bằng **Safari** → Share → **Add to Home Screen**.
5. Trong app: Cài đặt → Đồng bộ → đăng nhập bằng tài khoản CardTrack.

## Deploy bản mới
Sửa `ScoreTrack.html` → chạy `.\deploy.ps1` (bump cache sw.js, sinh index.html, commit & push). App trên iPhone sẽ hiện "🔄 Có bản mới".
