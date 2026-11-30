# BÀI LÀM – ĐÁNH GIÁ NĂNG LỰC FRONTEND (K24)

- **Mã đề:** 04
- **Họ tên:** Nguyễn Dương Phương Trang
- **Lớp:** CNTT2
- **Link repository:** https://github.com/NguyenDuongPhuongTrang/K24-CNTT2_Frontend_DanhGiaNangLuc
- **Hệ điều hành (Windows/macOS):** Windows
- **Mã commit P2 đã nộp trước phút 90 (gõ `git log --oneline -1`):** 414a16b (HEAD -> main, origin/main) P2
- **Phiên bản Node.js (gõ `node -v`):** v26.13.1

## 4.1. Giao diện danh sách sản phẩm

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin. Đánh dấu `[x]` vào các mục đã làm để tự kiểm tra.

- [x] 4.1.1. Bố cục trang
- [x] 4.1.2. Bảng sản phẩm
- [x] 4.1.3. Định dạng dữ liệu
- [x] 4.1.4. Hiển thị trên điện thoại

## 4.2. Thêm, sửa, xoá sản phẩm qua API

> Pha 1 – mức AI-0 (không dùng AI).

> Chấm trực tiếp trên mã nguồn thư mục homechef_admin.

- [x] 4.2.1. Tải danh sách
- [x] 4.2.2. Form thêm sản phẩm
- [x] 4.2.3. Gửi form
- [x] 4.2.4. Sửa sản phẩm
- [x] 4.2.5. Xoá sản phẩm

## 4.3. Tìm kiếm, lọc và phân trang

> Pha 2 – mức AI-2 (được dùng AI, ghi nhật ký ở Mục 4.3.5).

> Mục 4.3.1 đến 4.3.3 và ý c của Mục 4.3.4 chấm trực tiếp trên mã nguồn.

- [x] 4.3.1. Tìm kiếm và lọc
- [x] 4.3.2. Phân trang
- [x] 4.3.3. Đồng bộ URL

### 4.3.4. Phản biện mã do AI sinh

#### a) Thao tác làm danh sách hiển thị sai

Các bước thao tác:

```text
1. Khởi động mock API chậm: npm run api:cham
2. Mở trang danh sách sản phẩm.
3. Gõ nhanh vào ô tìm kiếm từ khoá "noi" (request sẽ bị trễ 2,5 giây).
4. Ngay lập tức xoá "noi" và gõ tiếp từ khoá khác, ví dụ "dao" (request này trả về nhanh hơn, khoảng 0,1 giây).
5. Chờ vài giây để cả hai request hoàn thành.
```

Kết quả hiển thị:

```text
Danh sách hiển thị kết quả của từ khoá "noi" (request cũ, chậm hơn nhưng
hoàn thành sau) ghi đè lên kết quả của từ khoá "dao" (request mới hơn nhưng
hoàn thành trước). Người dùng thấy sản phẩm liên quan đến "noi" dù ô tìm
kiếm đang hiển thị "dao".
```

Kết quả đúng:

```text
Danh sách phải hiển thị kết quả của từ khoá "dao" vì đó là từ khoá người
dùng nhập sau cùng. Request cũ hơn ("noi") phải bị bỏ qua hoặc huỷ.
```

#### b) Vì sao hook hiển thị sai

Hook `useProductSearch_ai.js` dùng `async/await` bên trong `useEffect` nhưng **không có cơ chế huỷ request** (không dùng `AbortController`) và **không kiểm tra xem response có còn hợp lệ không**. Khi người dùng gõ nhanh, nhiều request được gửi đồng thời; request nào **hoàn thành sau cùng** sẽ ghi đè state cuối cùng — đây là lỗi _race condition_ kinh điển. Vì API chậm (`api:cham`) khiến request của từ khoá cũ ("noi") trả về **sau** request mới hơn ("dao"), kết quả cũ ghi đè kết quả mới, hiển thị sai với từ khoá người dùng đang thấy.

#### c) Hook đã sửa

> Chấm trực tiếp trên file src/hooks/useProductSearch.js và trang danh sách.

### 4.3.5. Nhật ký dùng AI (giữ – sửa – loại bỏ)

| Lần | Câu lệnh chính gửi cho AI | Đoạn mã hoặc ý AI đưa ra (file) | Quyết định (giữ/sửa/loại bỏ) | Lý do | Bằng chứng kiểm chứng (chạy thử gì, kết quả) |
|---|---|---|---|---|---|
| 1 | "Viết custom hook tải danh sách sản phẩm theo từ khoá, danh mục, trạng thái và trang có dùng AbortController để huỷ request cũ" | `src/hooks/useProductSearch.js` — hook dùng `AbortController`, cleanup trong `useEffect`, bắt `CanceledError` để không set state khi bị huỷ | Giữ (có chỉnh sửa nhỏ) | Logic AbortController đúng; chỉnh thêm điều kiện `!controller.signal.aborted` trong `finally` để không tắt loading khi request đã bị huỷ; đổi tên tham số sang object destructuring cho rõ ràng | Chạy `npm run api:cham`, gõ nhanh "noi" rồi "dao" → danh sách luôn hiển thị kết quả "dao", không bị ghi đè bởi response "noi" trả về muộn |
| 2 | "Viết giao diện ProductList với ô tìm kiếm debounce 450ms, dropdown lọc danh mục và trạng thái, phân trang 15 sản phẩm/trang, đồng bộ tham số lên URL" | `src/pages/ProductList.jsx` — cấu trúc tổng thể với `parseSearch`, `pushUrl`, `useRef` debounce, pagination, useEffect đồng bộ Back/Forward | Giữ (có chỉnh sửa) | Giữ cấu trúc parseSearch và pushUrl; sửa lại logic `handleRetry` cho phù hợp; đảm bảo `location.search` được giữ lại khi navigate sau xoá sản phẩm; thêm aria-label cho accessibility | Chạy `npm run dev` + `npm run api`, mở `/products?q=dao&page=2`, kiểm tra ô tìm kiếm hiển thị "dao", trang hiển thị 2; bấm Back/Forward → state khớp URL |


