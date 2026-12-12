# Hướng dẫn cho trợ lý lập trình (Codex, Claude…)

Đọc theo thứ tự: `ARCHITECTURE.md` → `src/shared/Logic.gs` → `src/data/Code.gs` (phần `TABLES`, `loadState_`, `saveState_`, `api`) → `src/ui/Client.html` (`render`, `renderStages`, `renderLog`, `openObj`) → `test/run.js`, `test/server.js`.

## Ngôn ngữ và người dùng
- Giao diện, thông báo lỗi, tài liệu, commit: **tiếng Việt**.
- Người dùng chính là chủ đầu tư; viết câu đầy đủ, rõ ràng, tránh thuật ngữ lập trình trên giao diện.

## Ràng buộc kỹ thuật
- Mã chạy trên **Google Apps Script (V8)**. `Logic.gs` và `Code.gs` viết kiểu ES5 (`var`, `function`), vì `Logic.gs` còn được chuyển thành chuỗi và nhúng vào trình duyệt. `Client.html` được dùng ES2017.
- `Logic.gs` phải **thuần**: không gọi `SpreadsheetApp`, `DriveApp`, … Hàm mới phải `LOGIC_FUNCS.push(fn)`. Không đặt hàm (regex, closure) vào `LOGIC_CONSTS` vì chỉ được chuyển bằng JSON.
- Thêm cột Sheet: sửa `TABLES` trong `Code.gs`, thêm cột ở Sheet thật **ở cuối**, cập nhật bảng ở `ARCHITECTURE.md`.
- Thêm thao tác ghi: viết hàm trong `Logic.gs` trả `{code,msg}` (200/403/404/409/422), tự kiểm quyền bằng `hasRole`, gọi `audit(...)`; thêm `case` trong `api` của `Code.gs` kèm danh sách tab cần ghi; thêm `case` giả trong `dev/build-preview.js`; thêm kiểm thử trong `test/server.js`.
- Không bao giờ ghi thẳng dữ liệu thật để thử. Dùng `test/*` hoặc bản xem thử.
- Không đưa `API_KEY`, `DATA_URL` vào repo. Chúng chỉ nằm trong khối `WINGS_CONFIG` ở đầu tệp đã cài trên Apps Script.

## Lệnh
```
npm test                    # logic + máy chủ giả, phải 0 lỗi
node tools/build.js && node tools/single.js   # ra dist/single/data.gs, dist/single/ui.gs
node dev/build-preview.js > dist/preview.html  # xem thử giao diện, chọn dự án WT0607
```

## Triển khai (chỉ chủ Sheet làm)
- Hai dự án Apps Script cài dạng **một tệp** (`dist/single/*.gs`) có khối `WINGS_CONFIG` ở đầu. Cập nhật = thay phần mã sau khối cấu hình, lưu, rồi **Triển khai → Quản lý → sửa → Phiên bản mới**. Đường dẫn ứng dụng giữ nguyên.
- Phần giao diện cần cập nhật khi đổi `Client.html`, `Index.html`, `Ui.gs` hoặc `Logic.gs`. Phần dữ liệu cần cập nhật khi đổi `Code.gs`, `DataApi.gs`, hoặc hàm `Logic.gs` mà máy chủ dùng (thao tác ghi, `viewFor_`).
- Sau khi lưu, kiểm tra lại ứng dụng: lần tạo phiên bản đầu đôi khi lấy mã trước khi lưu xong; nếu thấy mã cũ thì tạo phiên bản mới lần nữa.

## Quy ước dữ liệu
- Ngày dạng `dd/mm/yyyy`. Tiền lưu bằng đồng (số nguyên), hiển thị triệu/tỷ.
- Mã: dự án `WT0607`; hạng mục `o1…` + mã BOQ `T6-XD-A1`; sổ thay đổi `TD01…`; việc chờ `VC01…`; giai đoạn `NT01…NT10` (hiển thị GĐ1…GĐ10).
- Lịch trong `TienDo` lưu **số ngày tính từ `DuAn.ganttStart`** (02/11/2026 = ngày 1).
