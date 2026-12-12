# Wings Tower · Điều hành xây dựng

Phần mềm điều hành thi công cho chủ đầu tư, chạy trên **Google Apps Script**, dữ liệu nằm trong **Google Sheet**, tệp hồ sơ nằm trong **Google Drive**. Không cần máy chủ riêng.

- Dữ liệu: Sheet “Wings - Điều hành xây dựng - Database” (mã trong `src/data/Code.gs`, biến `DB_ID`).
- Tệp hồ sơ: thư mục Drive “Wings - Điều hành xây dựng - Hồ sơ” (tự tạo lần chạy đầu), mỗi tệp kèm mã SHA-256.
- Đăng nhập: tài khoản Google. Chỉ email **có dòng đang hoạt động trong tab `ThanhVien`** mới vào được.
- **Sheet và thư mục Hồ sơ KHÔNG chia sẻ cho nhà thầu (2NT) hay đơn vị vận hành (IWG).** Họ chỉ thấy phần được phép, qua phần mềm.

## Kiến trúc: 2 phần Apps Script

```
Trình duyệt ──google.script.run──► PHẦN GIAO DIỆN (chạy bằng tài khoản người dùng)
                                     │  chỉ biết email người dùng, không đọc Sheet
                                     │  POST {API_KEY, mã đăng nhập Google (ID token)}
                                     ▼
                                   PHẦN DỮ LIỆU (chạy bằng tài khoản chủ Sheet)
                                     │  hỏi Google xác minh token → email thật
                                     │  kiểm ThanhVien, lọc theo vai trò, khóa ghi, nhật ký băm
                                     ▼
                                   Google Sheet + Drive (chỉ chủ sở hữu và người Wings)
```

| Thư mục | Nội dung |
|---|---|
| `src/shared/Logic.gs` | Quy tắc nghiệp vụ thuần (tiến độ có trọng số, quyết định, phát hành, giao hàng, lỗi, cảnh báo, kiểm thử T01–T15). Dùng chung cho máy chủ và trình duyệt. |
| `src/data/Code.gs` | Đọc/ghi Sheet, kiểm quyền, khóa ghi đồng thời (409), nhật ký chuỗi băm, tải tệp lên Drive. |
| `src/data/DataApi.gs` | Cổng `doPost`: kiểm API_KEY, xác minh ID token, tải tệp về sau khi kiểm quyền. |
| `src/ui/Ui.gs` | Trang web và chuyển tiếp lệnh sang phần dữ liệu. |
| `src/ui/Index.html`, `Client.html`, `Denied.html` | Giao diện (giữ thiết kế dashboard gốc, logo Wings Group, HQ · IWG, 2NT). |
| `test/run.js` | Kiểm thử nghiệm thu phần logic. |
| `test/server.js` + `test/gas-mock.js` | Chạy thử cả 2 phần trên môi trường Apps Script giả: quyền, token, 409, ghi/đọc bền, tệp, nhật ký. |
| `dev/build-preview.js` | Bản xem thử giao diện chạy trong trình duyệt. |
| `tools/build.js` | Gom mã thành `dist/data` và `dist/ui` để đẩy bằng clasp. |

## Cài đặt lần đầu (khoảng 20 phút, làm bằng tài khoản chủ Sheet)

**A. Phần dữ liệu**
1. Mở Sheet dữ liệu → **Tiện ích mở rộng → Apps Script**. Đặt tên “Wings · Dữ liệu”.
2. Tạo tệp và dán nội dung từ `dist/data/` (chạy `npm run build`): `Logic.gs`, `Code.gs`, `DataApi.gs`, `appsscript.json` (bật “Hiện tệp kê khai” trong Cài đặt dự án).
3. Chạy hàm `runTests` → cấp quyền → nhật ký báo 12/12 đạt.
4. Chạy hàm `setupApiKey` → chép giá trị `API_KEY` trong nhật ký.
5. **Triển khai → Ứng dụng web**: Thực thi với tư cách **Tôi**; Ai có quyền truy cập **Bất kỳ ai**. Chép đường dẫn `/exec`.

**B. Phần giao diện**
1. Vào script.google.com → **Dự án mới**, đặt tên “Wings · Điều hành xây dựng”.
2. Dán các tệp từ `dist/ui/`: `Logic.gs`, `Ui.gs`, `Index.html`, `Client.html`, `Denied.html`, `appsscript.json`.
3. **Cài đặt dự án → Thuộc tính tập lệnh**: thêm `DATA_URL` = đường dẫn `/exec` ở bước A5, `API_KEY` = giá trị ở bước A4.
4. Chạy hàm `showAudience` → chép giá trị `UI_AUDIENCE`, dán vào **Thuộc tính tập lệnh của phần dữ liệu** (khóa để chỉ chấp nhận đăng nhập từ đúng ứng dụng này).
5. **Triển khai → Ứng dụng web**: Thực thi với tư cách **Người dùng truy cập ứng dụng web**; Ai có quyền truy cập **Bất kỳ ai có Tài khoản Google**.
6. Gửi đường dẫn phần giao diện cho mọi người. Lần đầu mỗi người bấm “Cho phép” để ứng dụng biết email của họ (không có quyền đọc Drive hay Sheet của họ).

Chủ Sheet mở lần đầu sẽ tự thành **Chủ đầu tư + quản trị**. Bấm **Nạp lại dữ liệu minh họa** nếu muốn có dự án DEMO.

## Thêm người dùng

Chỉ cần thêm một dòng vào tab `ThanhVien` của Sheet (không chia sẻ Sheet):

| email | name | role | scope | active | note |
|---|---|---|---|---|---|
| ten@congty.vn | Nguyễn Văn A | qlda | | TRUE | |
| doi-co-dien@2nt.vn | 2NT · Cơ điện | nt | Cơ điện | TRUE | chỉ thấy bộ môn Cơ điện |

Vai trò `role`: `cdt` Chủ đầu tư / lãnh đạo · `qlda` Ban QLDA · `tk` Thiết kế · `nt` Nhà thầu (giới hạn theo `scope`, nhiều bộ môn cách nhau dấu phẩy, để trống = không thấy gì) · `gs` Giám sát / QA · `mh` Mua hàng · `qs` QS / Kế toán · `hq` Đơn vị vận hành (HQ) · `admin` Quản trị. Đổi `active` thành FALSE để khóa người đã nghỉ.

Người phía Wings cần sửa số liệu trực tiếp (QLDA, QS) có thể được chia sẻ Sheet; mọi sửa tay vẫn để lại lịch sử phiên bản của Google Sheet, còn tab `NhatKy` có chuỗi băm SHA-256 (nút “Kiểm chuỗi nhật ký” báo dòng bị sửa hoặc xóa).

## Làm việc với mã nguồn

```bash
npm i -g @google/clasp && clasp login
cp clasp/data.json.example clasp/data.json   # điền scriptId phần dữ liệu
cp clasp/ui.json.example clasp/ui.json       # điền scriptId phần giao diện
npm test            # kiểm thử logic + máy chủ giả
npm run preview     # dựng dist/preview.html
npm run push        # gom mã và đẩy cả 2 phần
```
Sau khi đẩy, vào **Triển khai → Quản lý triển khai → sửa → Phiên bản mới** để cập nhật mà giữ nguyên đường dẫn.

## Quy tắc chính đã cài

- Tiến độ gói = Σ(trọng số × % hoàn thành) / Σ trọng số; thiếu trọng số thì báo “Chưa đủ dữ liệu”, không tự chia.
- Quyết định chỉ Chủ đầu tư ghi; phải có lý do; hai người duyệt cùng lúc thì người sau nhận 409.
- Phê duyệt không tự đổi bản hiện hành; phải **Phát hành** (CĐT hoặc QLDA). Chi phí phát sinh chỉ ghi một lần.
- Giao hàng: số đạt + số loại phải bằng số nhận.
- Lỗi: nhà thầu ghi ảnh sau sửa, chỉ giám sát kiểm tra lại và đóng lỗi; còn lỗi mở thì chặn bàn giao.
- Nhà thầu chỉ thấy bộ môn của mình, không thấy giá và danh sách quyết định (lọc ở máy chủ, không chỉ ẩn trên giao diện).
- Tệp tải lên: tối đa 15 MB, lưu Drive kèm SHA-256; tải về đi qua phần dữ liệu sau khi kiểm quyền; khi xác minh, máy chủ băm lại và từ chối nếu tệp đã bị thay.
