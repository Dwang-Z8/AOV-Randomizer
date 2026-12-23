# AOV Randomizer

Website fan-made chạy hoàn toàn ở phía trình duyệt, phù hợp triển khai miễn phí bằng GitHub Pages.

## Có gì trong bản 1.0
- 3 người chơi có thể đổi tên.
- Vòng quay Lane → Class → lọc Hero → Build → Item → Spell → Arcana → Enchantment → Challenge → Mode.
- Smart Random lọc tướng theo class và lane (dựa trên metadata trong `data/heroes.json`).
- Lịch sử trận và tên người chơi lưu trong LocalStorage của trình duyệt.
- Thư viện tìm kiếm tướng / trang bị / ngọc / phép / phù hiệu / chế độ.
- Responsive cho điện thoại và máy tính.

## Chạy thử trên máy
Mở `index.html` bằng trình duyệt. Nếu trình duyệt chặn `fetch()` khi mở file trực tiếp, chạy local server:
```bash
python -m http.server 8000
```
Sau đó mở `http://localhost:8000`.

## Đưa lên GitHub Pages
1. Đăng nhập GitHub và tạo repository mới, ví dụ `aov-randomizer`.
2. Giải nén ZIP này.
3. Upload toàn bộ nội dung bên trong thư mục `aov-randomizer` lên repository (các file `index.html`, `app.js`, `styles.css`, thư mục `data/`, `.github/` phải ở thư mục gốc).
4. Vào **Settings → Pages**.
5. Ở **Build and deployment**, chọn **Deploy from a branch**.
6. Chọn branch `main`, folder `/ (root)`, bấm **Save**.
7. Chờ GitHub Actions/Pages deploy xong. Website sẽ có địa chỉ dạng `https://TEN-GITHUB.github.io/aov-randomizer/`.

## Cập nhật dữ liệu game
Các file JSON trong `data/` là nguồn dữ liệu của website:
- `heroes.json`: `id`, `name`, `classes` (mảng), `lanes` (mảng), `image` (URL ảnh).
- `items.json`: `name`, `category`, `image`.
- `runes.json`, `spells.json`, `enchantments.json`, `modes.json`: mỗi mục tối thiểu có `name`, có thể có `image`.

Ví dụ một hero:
```json
{
  "id": "example-hero",
  "name": "Tên tướng",
  "classes": ["Đấu sĩ", "Đỡ đòn"],
  "lanes": ["Caesar Lane", "Trợ thủ"],
  "image": "https://example.com/hero.png"
}
```
**Quan trọng:** Bản ZIP khởi đầu chỉ có dữ liệu mẫu minh họa, không phải danh sách đầy đủ hoặc đã xác minh phiên bản Liên Quân Việt Nam 2026. Hãy bổ sung/đối chiếu danh sách hiện hành trước khi dùng chế độ Smart Random như một nguồn chính xác. Mỗi hero nên có `classes` và `lanes` đúng với cách nhóm bạn chấp nhận chơi.

## Lưu ý logic
- Lane và Class được quay trước.
- Hero wheel lọc dựa trên `classes` và `lanes` của dữ liệu.
- Nếu không có tướng phù hợp lane + class, app sẽ báo không có tướng phù hợp (không tự ý bịa kết quả).
- Dữ liệu, lịch sử và tên người chơi hiện lưu cục bộ trên từng trình duyệt; không tự đồng bộ giữa thiết bị của ba người.
- Không có API chính thức công khai được tích hợp. Cập nhật dữ liệu tự động qua mạng chưa được bật; nút ↻ tải lại các JSON đã deploy.

## Tùy chỉnh
Sửa `data/*.json` bằng trình soạn thảo văn bản hoặc VS Code. Commit/push thay đổi lên GitHub, GitHub Pages sẽ cập nhật website.
