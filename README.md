# AOV Randomizer – Full Database starter (2026-12-23)

Fan-made static website for friendly Arena of Valor matches. Deploy with GitHub Pages.

## Included in this update

- 129 hero base-form entries seeded from the current Garena Vietnam hero catalogue (no skins).
- 112 equipment and component entries extracted from the official Garena Vietnam equipment catalogue.
- 88 Arcana entries, 9 support spells, 31 enchantment entries, and 5 game modes from the current official gameplay catalogues.
- 4 generic seasonal challenge modifiers and an official update/news feed.
- 11 wheels, including a seasonal wheel.
- GitHub Actions workflow to refresh official catalogues and attempt to resolve official image URLs weekly, plus manual dispatch.
- Player defaults: Quang, Đạt, Kiệt.

## Important accuracy notes

This is a dated data snapshot, not a guaranteed live game API. The official Garena Vietnam pages are the primary sources. Direct image URLs are intentionally not fabricated: the updater attempts to read image URLs from the official pages and only writes images it can actually discover. If a card has no image yet, it displays an AOV placeholder and links to the relevant official catalogue.

Hero class labels are curated starter metadata. Hero lane assignments are left blank unless individually verified; Smart Random uses the selected class and falls back when there is no verified lane mapping. Review lane and class metadata against the in-game client before treating the randomizer as competitive-role authority.

The seasonal wheel contains generic challenge rules and official update headlines; it does not claim that every limited-time event is currently available. Check the live client and official notices.

## Install / update on GitHub

1. Extract this ZIP.
2. Upload and replace the project files at the root of your `AOV-Randomizer` repository. Keep `data/` and `.github/workflows/` folders.
3. Commit changes.
4. Open **Actions** and confirm `Pages` deploy completes.
5. The `Refresh official AOV data` workflow runs weekly (Monday 04:17 UTC) or manually from Actions → Refresh official AOV data → Run workflow.

## Local test

Run `python -m http.server 8000` in this folder, then open `http://localhost:8000`.

## Data files

- `data/heroes.json` – base heroes, role tags, unverified lane metadata, image URL if available.
- `data/items.json` – equipment and components.
- `data/runes.json` – Arcana.
- `data/spells.json` – support spells.
- `data/enchantments.json` – enchantments.
- `data/modes.json` – game modes.
- `data/seasons.json` – seasonal challenge wheel.
- `data/updates.json` – official dated update notices.
- `data/sources.json` – provenance and limitations.

## Official sources

- https://lienquan.garena.vn/
- https://lienquan.garena.vn/hoc-vien/trang-bi/
- https://lienquan.garena.vn/hoc-vien/bang-ngoc/
- https://lienquan.garena.vn/hoc-vien/phu-tro/
- https://lienquan.garena.vn/hoc-vien/phu-hieu/
- https://lienquan.garena.vn/hoc-vien/che-do-choi/

Unofficial fan project; not affiliated with Garena or TiMi Studio Group.


## AOV Randomizer v1.4 – giao diện tinh gọn
- Đã bỏ vòng quay và thư viện Ngọc, Phù hiệu, Chế độ đấu.
- Giữ Tướng, Trang bị, Phép bổ trợ, thử thách thường và thử thách theo mùa.
- Bảng kết quả chuyển sang 2 cột trên desktop, thẻ lớn hơn, ảnh tướng 76px; trên mobile xếp 1 cột.


### v1.4.1 – Ảnh chân dung tướng
- Bổ sung tự động ghép ảnh chân dung mặc định cho danh sách tướng từ dữ liệu công khai có URL ảnh gốc trên máy chủ Garena.
- Ưu tiên ảnh mặc định, không lấy ảnh trang phục; ảnh hiển thị trong thư viện tướng và kết quả random.
- Nếu nguồn ảnh ngoài không tải được hoặc không tìm thấy tướng tương ứng, giao diện hiển thị ô AOV dự phòng.
- Nguồn dữ liệu ảnh: https://github.com/MLuc24/lien-quan-data (dự án cộng đồng, không liên kết với Garena); ảnh được tải từ lienquan.garena.vn.

## v1.4.3 – Lane balance & wider Smart Random (2026-12-24)
- Batch randomization now avoids assigning the same lane twice while distinct lanes remain available.
- Batch randomization always keeps lane → class → hero consistent, even if the Smart Random toggle is off.
- Expanded secondary/flex lane tags for commonly played off-role picks, while keeping unusual picks out of unrelated lanes.
- Lane flex data is curated and should be reviewed after major balance patches; it is not a live in-game telemetry feed.
