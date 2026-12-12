# Wings Tower · Điều hành xây dựng

Phần mềm điều hành thi công cho chủ đầu tư, chạy trên **Google Apps Script**, dữ liệu nằm trong **Google Sheet**, tệp hồ sơ nằm trong **Google Drive**. Không cần máy chủ riêng.

- Dữ liệu: Sheet “Wings - Điều hành xây dựng - Database” (mã trong `src/Code.gs`, biến `DB_ID`).
- Tệp hồ sơ: thư mục Drive “Wings - Điều hành xây dựng - Hồ sơ” (tự tạo lần chạy đầu), mỗi tệp kèm mã SHA-256.
- Đăng nhập: tài khoản Google. Chỉ người **được chia sẻ Sheet** và **có dòng đang hoạt động trong tab `ThanhVien`** mới vào được.

## Cấu trúc

| Tệp | Nội dung |
|---|---|
| `src/Logic.gs` | Quy tắc nghiệp vụ thuần (tiến độ có trọng số, quyết định, phát hành, giao hàng, lỗi, cảnh báo, kiểm thử T01–T15). Dùng chung cho máy chủ và trình duyệt. |
| `src/Code.gs` | Máy chủ: kiểm quyền, khóa ghi đồng thời (409), đọc/ghi Sheet, nhật ký có chuỗi băm, tải tệp lên Drive. |
| `src/Index.html` | Bố cục và giao diện (giữ thiết kế dashboard gốc, logo Wings Group, HQ · IWG, 2NT). |
| `src/Client.html` | Mã giao diện: gọi máy chủ qua `google.script.run`. |
| `src/Denied.html` | Trang báo “chưa được cấp quyền”. |
| `test/run.js` | Chạy kiểm thử nghiệm thu logic bằng Node. |
| `dev/build-preview.js` | Dựng bản xem thử chạy trong trình duyệt với máy chủ giả. |

## Cài đặt lần đầu (khoảng 15 phút)

1. Mở Sheet dữ liệu → **Tiện ích mở rộng → Apps Script** (hoặc tạo dự án Apps Script độc lập tại script.google.com).
2. Tạo các tệp đúng tên như thư mục `src/` và dán nội dung vào (hoặc dùng `clasp push`, xem dưới).
3. Trong Apps Script: **Cài đặt dự án → Hiện tệp kê khai `appsscript.json`**, dán nội dung `src/appsscript.json`.
4. Chọn hàm `runTests` → **Chạy** → cấp quyền. Nhật ký phải báo 12/12 đạt. Lần chạy này cũng tạo các tab dữ liệu và thư mục Drive.
5. **Triển khai → Tùy chọn triển khai mới → Ứng dụng web**:
   - Thực thi với tư cách: **Người dùng truy cập ứng dụng web**
   - Ai có quyền truy cập: **Bất kỳ ai có Tài khoản Google**
6. Mở đường dẫn ứng dụng web. Người sở hữu Sheet được tự thêm làm **Chủ đầu tư + quản trị**.
7. (Tùy chọn) Bấm **Nạp lại dữ liệu minh họa** để có dự án DEMO giống bản demo.

## Thêm người dùng

1. Chia sẻ **Sheet dữ liệu** và **thư mục Hồ sơ trên Drive** cho email đó với quyền **Người chỉnh sửa** (cần vì ứng dụng chạy bằng chính tài khoản người dùng).
2. Thêm một dòng vào tab `ThanhVien`:

| email | name | role | scope | active | note |
|---|---|---|---|---|---|
| ten@congty.vn | Nguyễn Văn A | qlda | | TRUE | |
| doi-co-dien@2nt.vn | 2NT · Cơ điện | nt | Cơ điện | TRUE | chỉ thấy bộ môn Cơ điện |

Vai trò `role`: `cdt` Chủ đầu tư / lãnh đạo · `qlda` Ban QLDA · `tk` Thiết kế · `nt` Nhà thầu (giới hạn theo `scope`, nhiều bộ môn cách nhau dấu phẩy) · `gs` Giám sát / QA · `mh` Mua hàng · `qs` QS / Kế toán · `hq` Đơn vị vận hành (HQ) · `admin` Quản trị.

Ai không có trong `ThanhVien` hoặc `active` khác TRUE sẽ thấy trang “Chưa được cấp quyền”, kể cả khi được chia sẻ Sheet.

> Rủi ro đã chấp nhận: người được chia sẻ Sheet có thể sửa trực tiếp trong Sheet. Giảm thiểu: lịch sử phiên bản của Google Sheet, và tab `NhatKy` có chuỗi băm SHA-256 (nút “Kiểm chuỗi nhật ký” trong màn Kiểm thử báo dòng bị sửa hoặc xóa).

## Làm việc với mã nguồn (clasp)

```bash
npm i -g @google/clasp
clasp login
cp .clasp.json.example .clasp.json   # điền scriptId của dự án Apps Script
npm test                             # kiểm thử logic
npm run preview                      # dựng dist/preview.html để xem thử
clasp push                           # đẩy mã lên Apps Script
clasp deploy -i <deploymentId> -d "mô tả"   # cập nhật bản đang chạy, giữ nguyên đường dẫn
```

## Quy tắc chính đã cài

- Tiến độ gói = Σ(trọng số × % hoàn thành) / Σ trọng số; thiếu trọng số thì báo “Chưa đủ dữ liệu”, không tự chia.
- Quyết định chỉ Chủ đầu tư ghi; phải có lý do; hai người duyệt cùng lúc thì người sau nhận 409.
- Phê duyệt không tự đổi bản hiện hành; phải **Phát hành** (CĐT hoặc QLDA). Chi phí phát sinh chỉ ghi một lần.
- Giao hàng: số đạt + số loại phải bằng số nhận.
- Lỗi: nhà thầu ghi ảnh sau sửa, chỉ giám sát kiểm tra lại và đóng lỗi; còn lỗi mở thì chặn bàn giao.
- Nhà thầu chỉ thấy bộ môn của mình, không thấy giá và danh sách quyết định (lọc ở máy chủ, không chỉ ẩn trên giao diện).
- Tệp tải lên: tối đa 15 MB, lưu Drive kèm SHA-256; khi xác minh, máy chủ băm lại và từ chối nếu tệp đã bị thay.
