# Cấu trúc hoạt động · Wings Tower · Điều hành xây dựng

Tài liệu này mô tả hệ thống đang chạy thật (dự án WT0607, fit-out tầng 06–07 HQ Wings Tower), luồng dữ liệu, các tab Google Sheet và cách các thành phần liên kết với nhau. Người mới (hoặc một trợ lý lập trình như Codex) đọc tệp này trước, sau đó đọc `AGENTS.md`.

## 1. Bức tranh tổng thể

```
Người dùng (trình duyệt)
   │  google.script.run
   ▼
PHẦN GIAO DIỆN  · Apps Script "Wings · Điều hành xây dựng"  (chạy bằng tài khoản người dùng)
   │  src/ui/Ui.gs + Index.html + Client.html + Logic.gs (bản sao chạy trong trình duyệt)
   │  POST {API_KEY, ID token của người dùng}
   ▼
PHẦN DỮ LIỆU   · Apps Script "Wings · Dữ liệu" gắn với Sheet (chạy bằng tài khoản chủ Sheet)
   │  src/data/DataApi.gs (cổng doPost, xác minh token) → src/data/Code.gs (đọc/ghi, quyền, khóa, nhật ký)
   │  + Logic.gs (cùng quy tắc nghiệp vụ)
   ▼
Google Sheet "Wings - Điều hành xây dựng - Database"  +  thư mục Drive "Hồ sơ"
```

- Sheet và Drive **không chia sẻ** cho 2NT hay IWG. Mọi người chỉ thấy dữ liệu qua phần mềm, đã lọc theo vai trò.
- Quyền vào: email có dòng `active` trong tab `ThanhVien`. Vai trò: `cdt` chủ đầu tư, `qlda` ban QLDA, `gs` giám sát, `tk` thiết kế, `nt` nhà thầu (có `scope` = nhóm việc), `mh` mua hàng, `hq` đơn vị vận hành, `admin` quản trị. Một người có thể nhiều vai trò, viết `cdt+admin`.
- **Một nguồn quy tắc:** `src/shared/Logic.gs` là hàm thuần (không gọi Google). Nó được đóng gói vào cả hai phần và được nhúng vào trình duyệt (`logicSource()`), nên máy chủ và giao diện tính giống nhau.

## 2. Luồng một thao tác

1. Trình duyệt gọi `bootstrap(pid)` → phần dữ liệu đọc mọi tab của dự án thành một đối tượng trạng thái `S`, lọc theo vai trò (`viewFor_`) rồi trả về.
2. Giao diện vẽ toàn bộ từ `S` (không gọi máy chủ khi lọc/chuyển tab).
3. Khi ghi: `act(action,args)` → `api(action,pid,args)` ở phần dữ liệu → khóa ghi (`LockService`) → đọc lại `S` → hàm nghiệp vụ trong `Logic.gs` kiểm quyền và sửa `S` → `saveState_` ghi lại đúng các tab bị ảnh hưởng → thêm nhật ký có chuỗi băm (`NhatKy`) → trả `S` mới cho giao diện.

Các `action` hiện có (`Code.gs` hàm `api`): `resolve`, `issue`, `receive`, `defect`, `saveWeights`, `addObject`, `proposeChange`, `logSave`, `todoSave`, `stageAccept`, `upload`, `verify`, `verifyAudit`.

## 3. Các tab Sheet và khóa liên kết

Mọi tab dữ liệu có cột `projectId` (ví dụ `WT0607`). Cột của từng tab khai báo ở `TABLES` đầu `src/data/Code.gs`.

| Tab | Nội dung | Khóa | Liên kết tới |
|---|---|---|---|
| `DuAn` | Dự án: ngày bắt đầu lịch `ganttStart`, mốc gốc, dự báo bàn giao, `weightsLocked` | `id` | mọi tab qua `projectId` |
| `ThanhVien` | Email, vai trò, phạm vi | `email` | quyền |
| `DoiTuong` | **Hạng mục BOQ** (44 nhóm, mã `T6/T7-XD/NT/ME-…`), tầng, nhóm việc, % thực tế/kế hoạch, tỷ trọng `w` | `id` (o1…), `code` | `PhienBan.obj`, `ThayDoi.obj`, `DonHang.obj`, `Loi.obj`, `TepHoSo.obj`, `SoThayDoi.obj` |
| `PhienBan` | Phiên bản thông số từng hạng mục; bản `00` chứa "Giá trị BOQ (trước VAT)" | `obj`+`rev` | `DoiTuong` |
| `TienDo` | Lịch: `TONG` + **10 giai đoạn nghiệm thu NT01–NT10**; cột b=gốc, c=hiện hành, a=thực tế (ghi khi nghiệm thu), f=dự báo; số là **ngày thứ mấy tính từ `ganttStart`** | `id` | hạng mục qua `stagesOf()` |
| `SoThayDoi` | **Sổ thay đổi theo tầng/khu vực** (TD01…) từ mail, biên bản họp | `id` | `obj` (hạng mục, tùy chọn), `boq`, `supersededBy` (TD khác), `mailUrl` |
| `VatLieu` | **Lịch sử chọn vật liệu, mẫu, màu** (VL001…): mỗi dòng là một mốc của một hạng mục, gom theo `key`; dòng ngày mới nhất là đang áp dụng. Chỉ đọc trên app | `id`, `key` | `ref` (TD/VC), `link` (tài liệu), `photos` (mã HA, cách nhau dấu phẩy → HinhAnh), `stage` (giai đoạn: Đề xuất, Trình mẫu, Duyệt, Mockup, Sản xuất, Lắp đặt, Nghiệm thu; trống = suy từ trạng thái) |
| `LuaChon` | **Đợt chọn tranh** (LC001…): một thư mục Drive ảnh, số tranh cần chọn, hạn; Chủ đầu tư / Ban QLDA mở và chốt. Mở đợt thêm mốc Chờ chọn vào VatLieu; chốt thêm ảnh Mẫu duyệt (HinhAnh, dùng thẳng tệp trong thư mục) + mốc Đã chốt | `id` | `key` (= key VatLieu), `folderId`, `chosen` (id tệp Drive) |
| `PhieuChon` | Lựa chọn của từng người trong một đợt (một dòng / người / đợt, chọn lại thì thay) | `round`, `email` | `picks` (id tệp Drive) |
| `ViecCho` | **Việc đang chờ** (VC01…): ai đang nợ, hạn | `id` | `related` chứa mã TD |
| `HopDong` | Các điều khoản hợp đồng 2NT | `key` | — |
| `ChiPhi` | Ngân sách / cam kết / đã trả (đơn vị đồng) | `code` | — |
| `ThayDoi`, `QuyetDinh`, `PhuongAn` | Phiếu sửa đổi chính thức (CR) gắn hạng mục, quyết định chọn phương án | `id` | `obj`, `dec` |
| `DonHang`, `NhanHang`, `Loi` | Đơn hàng, giao nhận, lỗi | `id` | `obj`, `po` |
| `TepHoSo` | Tệp trên Drive, có SHA-256 | `id` | `obj` |
| `NhatKy` | Nhật ký mọi thao tác ghi, chuỗi băm chống sửa | `seq` | — |
| `CaiDat` | Thiết lập (thư mục Drive, phiên bản cài đặt) | `key` | — |

## 4. Lớp liên kết (hàm trong `Logic.gs`)

Dữ liệu thật đến từ mail theo **tầng + khu vực**, còn BOQ theo **hạng mục**. Lớp liên kết nối hai cách ghi này mà không bắt người dùng gõ mã:

| Hàm | Nối | Quy tắc |
|---|---|---|
| `stagesOf(o)` | hạng mục → giai đoạn | Sàn T6: GĐ1+GĐ5+GĐ7; sàn T7: GĐ5+GĐ7; vách, trần: GĐ2+GĐ4; cửa: GĐ6; cơ điện (`-ME-`): GĐ3+GĐ8; nội thất (`-NT-`): GĐ9; mọi hạng mục: GĐ10. Cột `stage` trên `DoiTuong` (nếu thêm) ghi đè. |
| `logObjs(S,r)` | dòng sổ thay đổi → hạng mục | Có `obj` thì dùng `obj` (gắn tay luôn thắng). Không có thì tự gắn theo tầng (`06`, `07`, `06+07`) và nhóm việc (sàn/thảm/vinyl, vách, trần, cửa, nội thất/vật liệu, MEP/điện). |
| `logsOfObj`, `stagesOfLog`, `logsOfStage` | chiều ngược lại | dùng `logObjs` |
| `refIds(text)`, `todosOfLog` | việc chờ ⇄ sổ thay đổi | đọc mã `TDxx`/`VCxx` trong cột `related`, `supersededBy` |
| `boqValue(o)` | hạng mục → giá trị BOQ | từ `PhienBan` bản 00 |
| `schedStatus`, `stageList` | lịch → trạng thái | ngày hiện tại so với cột c và a của `TienDo` |
| `realAlerts` | mọi thứ → cảnh báo | việc quá hạn, giai đoạn quá lịch chưa biên bản, Wings chưa trả lời quá 3 ngày, ảnh hưởng MEP chưa chốt, có thể phát sinh chi phí |

Trên giao diện, mọi mã (TD, VC, mã hạng mục, GĐ) đều bấm được và đưa tới đúng chỗ: dải 10 giai đoạn lọc bảng hạng mục; hồ sơ hạng mục có ô **Liên kết** (giai đoạn, giá trị BOQ, dòng sổ, việc chờ); sổ thay đổi có cột hạng mục/giai đoạn/việc chờ; cảnh báo bấm vào đối tượng; Chi phí có bảng giá trị BOQ theo tầng × nhóm việc, bấm để lọc.

## 5. Màn hình

| Tab giao diện | Hàm vẽ (`Client.html`) | Dữ liệu |
|---|---|---|
| Điều hành | `renderStages`, `renderHero`, `renderDecisions`, `renderStrip`, bảng hạng mục trong `render()` | TienDo, DoiTuong, ViecCho, SoThayDoi, ChiPhi |
| Sổ thay đổi & việc chờ | `renderLog`, `openLogForm`, `linkCell` | SoThayDoi, ViecCho, HopDong |
| Vật liệu & mẫu | `renderMat`, `matGroups` | VatLieu |
| Tiến độ 10 giai đoạn | `renderGantt` | TienDo |
| Chi phí & thanh toán | `renderCost`, `renderBoq` | ChiPhi, PhienBan |
| Ma trận tầng × nhóm việc | `renderMatrix`, `cellStatus` | DoiTuong |
| Cảnh báo | `renderAlerts`, `alerts`/`realAlerts` | tất cả |
| Kiểm thử (quản trị) | `runTests` | dữ liệu mẫu trong bộ nhớ |
| Hồ sơ hạng mục (ngăn bên phải) | `openObj` | mọi bảng gắn `obj` |

Chế độ "giai đoạn đầu" (`earlyMode`): khi chưa hạng mục nào có % thực tế, chưa có đơn hàng, chưa có lỗi, trang Điều hành dùng lịch, việc chờ, sổ thay đổi và hợp đồng thay cho % khối lượng.

## 6. Mã nguồn

| Tệp | Vai trò |
|---|---|
| `src/shared/Logic.gs` | Toàn bộ quy tắc nghiệp vụ và lớp liên kết. Thêm hàm mới thì `LOGIC_FUNCS.push(...)` để trình duyệt nhận được. |
| `src/data/Code.gs` | Lược đồ `TABLES`, đọc trạng thái `loadState_`, ghi `saveState_`, lọc theo vai trò `viewFor_`, cổng `api`, tải tệp. |
| `src/data/DataApi.gs` | `doPost`: kiểm `API_KEY`, xác minh ID token Google, gọi `bootstrap`/`api`/`fileGet`. |
| `src/ui/Ui.gs` | `doGet` trả trang; `bootstrap`/`api`/`fileGet` chuyển tiếp sang phần dữ liệu. |
| `src/ui/Index.html` | Khung HTML + CSS + logo. |
| `src/ui/Client.html` | Toàn bộ JavaScript giao diện. |
| `test/run.js` | Kiểm thử logic (T01–T15 + dữ liệu thật). |
| `test/server.js`, `test/gas-mock.js` | Chạy cả hai phần trên Apps Script giả: quyền, token, ghi Sheet, nhật ký. |
| `dev/build-preview.js` | Bản xem thử giao diện với dữ liệu giả, không cần Google. |
| `tools/build.js`, `tools/single.js` | Đóng gói ra `dist/data`, `dist/ui`, và bản một tệp `dist/single/{data,ui}.gs` để dán vào trình soạn Apps Script. |

## 7. Việc còn để ngỏ

- Chưa có % khối lượng thực tế theo hạng mục, đơn hàng, lỗi: chờ báo cáo tuần/biên bản từ 2NT.
- Quy tắc tự gắn `logObjs` là gần đúng. Khi cần chính xác, Ban QLDA điền cột `obj` (mã `o..` hoặc mã hạng mục) trên dòng sổ.
- Chưa có cột `stage` trên `DoiTuong`. Nếu muốn gắn giai đoạn bằng tay, thêm cột này vào `TABLES.DoiTuong` và Sheet.
