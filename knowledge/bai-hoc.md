# Bài học

Rút ra từ số liệu và chẩn đoán. Mỗi mục: ngày | video/nguồn | bài học | áp dụng thế nào. `bien-kich`, `dong-goi`, `chien-luoc` đọc file này trước khi làm.

| Ngày | Nguồn | Bài học | Áp dụng |
|---|---|---|---|
| 2026-10-27 | 3 kênh đối thủ hoạt hình | Video thắng thường đến sớm; thắng thì làm phần tiếp ngay, dừng khi view giảm liên tiếp | `chien-luoc` ưu tiên phần tiếp cho video có tỷ lệ view/sub > 5x |
| 2026-10-27 | Ifverse 500 IQ | Hook "Not X. Not Y. [cực đoan]." + cảnh cụ thể trước khi nêu tiền đề; kết mở sang phần 2 | `bien-kich` thử cho chuỗi "What If AI…" / "2035" |
| 2026-10-27 | Ifverse | 7–9 phút có chương + phụ đề làm tay nhiều ngôn ngữ + bản gộp FULL MOVIE | `xuat-ban` thêm chương và phụ đề; gộp chuỗi 3 phần |
| 2026-10-27 | Video 6x-QGiyJvwk | Kênh 0 sub đừng dùng Premiere; luôn xuất 1080p; danh mục Film & Animation | `xuat-ban` thêm vào checklist upload |
| 2026-10-27 | Video 6x-QGiyJvwk | Chữ trên thumbnail lặp tiêu đề + cảnh vui không gây tò mò → CTR 2,7–3,7% | `dong-goi` tránh lặp tiêu đề, dùng xung đột/tò mò |
| 2026-10-28 | Thumbnail kênh hoạt hình ngách này thắng nhờ: nền tối, 1 ánh sáng màu, mặt cận cảm xúc mạnh, mối đe dọa phát sáng, chữ 1–3 từ có dấu chấm | research/thumbnail-doi-thu/README.md | Áp dụng cho mọi thumbnail; màu phát sáng của kênh = cam (AI) |
| 2026-10-28 | 42 thumbnail 3 kênh đối thủ (research/thumbnail-doi-thu/2026-10-28/) | Thumbnail thắng: khoảnh khắc đóng băng ai cũng nhận ra + con số/giờ cụ thể + 1 nguồn sáng màu là mối đe doạ + chữ 1–3 từ; ảnh rối (giao diện, nhiều khung) và dùng lại ảnh cũ thì thua | dong-goi áp dụng 8 quy tắc trong PHAN-TICH.md; A/B khác ý tưởng chứ không chỉ khác màu |
| 2026-10-28 | 3 video top của đối thủ (research/cach-dung-doi-thu/2026-10-28/) | Đối thủ dựng: nền tối + 1 màu phát sáng cho lực đối lập, cảnh 3–4 giây, cận cảnh chèn đều, bộ đếm cố định, câu đầu lặp lại ở cuối, màn kết 10–12 giây | Dựng video After AI theo 10 điều trong PHAN-TICH.md |
| 2026-10-28 | Video 3 "5 Days Until AI Took My Job" | Kịch bản video 3 trùng gần hết video 2 (cùng Milo dân văn phòng, NOVA thay chỗ, sa thải, học điều khiển AI) mà Claude không cảnh báo trước khi viết và dựng | bien-kich: trước khi viết, so tiền đề, cảnh chính và kết với mọi video đã làm trong videos/log.md; trùng từ 2 thứ trở lên thì báo người dùng trước |
| 2026-10-29 | Tag 43 video đối thủ (research/tu-khoa/2026-10-29-tag-doi-thu-vs-after-ai.md) | Tag không quyết định view: video 5,3 Tr của Day One không có tag; cùng bộ tag mà view Ifverse dao động 27 N–4,6 Tr. View đến từ đề xuất, do CTR và giữ chân quyết định | Tag chỉ cần 10–15 theo khung cố định; dồn sức vào thumbnail, tiêu đề theo công thức, 30 giây đầu; mô tả mở bằng "X is a short animated film about…" và 3–5 hashtag; không gắn tag tên kênh khác |
| 2026-10-29 | Video glnDekiUTEc | Video bị bật giới hạn 18+ (do phía kênh đặt) nên YouTube không hiển thị cho ai, 0 lượt hiển thị | Sau mỗi lần tải lên phải kiểm tra ageRestriction = NONE; đã thêm vào CLAUDE.md |
| 2026-10-29 | So sánh kênh mới của đối thủ | Kênh mới vẫn nổ được khi: đi ké một video viral cùng kiểu, chủ đề cảm xúc cho khán giả lớn, tiêu đề 1–3 từ hoặc câu "You" ngắn, đăng dày; kênh đổi tên từ HinPham mang tín hiệu cũ lẫn lộn | Đưa AI vào góc tự cải thiện bản thân (AI Is Making You Lazy.), thử tiêu đề kiểu phim ngắn, tăng tần suất + Shorts |
| 2026-10-29 | Short 2 (pajamas) | Claude tự tải lên và hẹn giờ Short 2 khi người dùng chỉ nói "làm đi" chung chung; người dùng không đồng ý | Chỉ đăng nội dung khi người dùng nêu đích danh video đó; hỏi lại riêng cho từng việc đăng |
| 2026-10-29 | Tải banner Tuesday Glitch | Khi cửa sổ Safari bị thu nhỏ hoặc người dùng đang dùng app khác (document.visibilityState = hidden), Studio không mở hộp cắt ảnh, nên tải ảnh âm thầm thất bại dù publish "thành công" | Trước khi tải ảnh lên Studio, kiểm tra `document.visibilityState === 'visible'`; nếu hidden thì bỏ thu nhỏ cửa sổ hoặc hỏi người dùng nhường Safari 1 phút |
| 2026-10-29 | Tải video Tuesday Glitch | Công cụ file_upload của Chrome giới hạn 10 MB; tải video lớn bằng Safari: chia base64 thành phần 4 MB đưa vào `window.__vu`, ghép thành File gán cho input của hộp tải lên. Lên lịch: bấm ngày trong lịch (.calendar-month/.calendar-day), gõ giờ rồi Enter. A/B test thumbnail cần xác minh tính năng nâng cao | Dùng `scripts/safari/studio_upload.py` cho mọi lần tải sau |
| 2026-10-29 | Tải Shorts After AI | Safari có nhiều tài khoản Google; Studio After AI chỉ mở được với `?authuser=1` (không có thì báo "không có quyền"). Mặc định "không dành cho trẻ em" không tự chọn, hộp tải lên kẹt ở bước Chi tiết | Dùng `studio_upload.py --authuser 1`; script nay tự chọn NOT_MFK; luôn kiểm tra `mfkSettings.effectiveMfk` sau khi tải |
| 2026-10-30 | Kênh After AI (data/analytics/2026-10-30-kenh-after-ai-report.md) | Kênh 0 sub: Short được feed đẩy ngay (S2 324 view/2 giờ) còn video dài kẹt ở cửa CTR (6 view từ 267 lượt hiển thị, CTR 2,3%); view Shorts không tự sang video dài nếu không gắn Related video | Mỗi Short khi công khai gắn Related video sang video dài liên quan; không video dài nào được công khai khi chưa có thumbnail riêng; không kết luận format trước khi có 5 video đủ 7 ngày |

## 31/10/2026 — Himi Music, Er89kDbiZAU: "đề xuất cao" không cứu được video sai khán giả
- YouTube đẩy 4,9 N hiển thị trong 2 ngày đầu (cạnh video bóng đá vì dính hình tượng IShowSpeed), nhưng CTR 3,1% và giữ chân 21% → thuật toán ngừng đẩy sau ~48 giờ. Hiển thị cao chỉ là *cơ hội*, không phải view.
- Thay thumbnail cùng concept (28/10) không đổi CTR (3,2% → 3,1%). CTR thấp thì phải đổi concept/lời hứa trên thumbnail, không chỉ chỉnh chữ hay màu.
- Nội dung phải khớp nhóm khán giả mà YouTube sẽ ghép video vào. Parody người nổi tiếng kéo nhầm khán giả của người đó; nhân vật riêng + thể loại rõ ("sad love song") được ghép đúng người xem MV nhạc hơn.
- Cửa sổ sửa chữa là 48 giờ đầu: phải đo CTR/giữ chân ở mốc 48 giờ và phản ứng ngay, qua đợt đẩy đầu là gần như hết cơ hội.

## 2026-10-31 · A/B thumbnail và giữ chân (podcast Creator Insider, `research/video/Au_x7IRClH4.md`)
- YouTube xếp hạng theo **thời gian xem**, không theo CTR: đọc A/B theo watch time; ảnh câu click mà người xem bỏ sớm là thua.
- **30 giây đầu phải trả lời lời hứa của thumbnail và tiêu đề** (trên trang chủ video tự phát, thumbnail biến mất ngay).
- Kênh nhỏ: **test 2 ảnh mạnh** thay vì 3 có một ảnh yếu; không test mọi video; có ảnh thắng thì chốt.
- Sau khoảng 1 tháng, test lại thumbnail video cũ bằng kiểu khác hẳn. Khi Studio có A/B cho Shorts: thử 2–3 hook.
- Áp dụng từng kênh: `channels/after-ai/ap-dung-podcast-ab-2026-10-31.md`, `channels/himi-music/ap-dung-podcast-ab-2026-10-31.md`, `~/Video CatGun/cat-heroes-golden-bell-ads/ap-dung-podcast-ab-2026-10-31.md`, Tuesday Glitch: `channels/tuesday-glitch/thumbnail-gpt/ket-qua/AB-TEST.md`.

## 2026-11-01 — GSAP + SVG transform tĩnh (lần 2, dạng khác)
GSAP đọc `transform="translate(x,y)"` tĩnh và tự tách thành x/y khi tween (nên tween `scale`/`rotation` kèm `svgOrigin` thì GIỮ được vị trí). Nhưng `fromTo` có `{x:0}`/`{y:0}` sẽ ÉP x/y về 0 → phần tử nhảy về góc màn hình (dính ở pilot zeus-24h: mây S3/S7, 3 xe rung báo động). Quy tắc: với phần tử có translate tĩnh, hoặc bọc group con để tween, hoặc fromTo từ ĐÚNG tọa độ gốc (vd `{y:760},{y:754}`).

## 2026-11-01 — Tải phụ đề .srt lên Studio bằng Safari (Himi Music)
Quy trình đã chạy được (trang `/video/<id>/translations`):
1. **authuser bị rụng khi tải thẳng URL video**: `location.href = ".../video/<id>/translations?authuser=1"` sẽ mất param → rơi về tài khoản 0 (ytcfg.CHANNEL_ID sai). Cách đúng: tải `/channel/<id>?authuser=1` (giữ được param), kiểm tra `ytcfg.data_.CHANNEL_ID`, rồi điều hướng nội bộ SPA bằng `history.pushState + dispatchEvent(new PopStateEvent("popstate"))`. Trên trang video, xác minh kênh bằng `el.video.channelId` (ytcfg có thể stale).
2. Nút "Tải lên theo cách thủ công"/"Chỉnh sửa phụ đề" **không ăn fire()**. Gọi thẳng method Polymer: `all(document,"ytgn-video-languages-section")[0].openEditDialog()` → mở editor `ytve-editor` (~8 giây).
3. Nếu `openEditDialog()` im lặng: kiểm tra `sec.uploadDialogDisabled` — true nghĩa là video chưa có ngôn ngữ mặc định. Sửa bằng `all(document,"ytgn-video-translations-section")[0].updateAudioLanguage("en-US")` (đồng bộ, hiệu lực ngay).
4. Trong editor: menu `#more-actions-menu` → item `tp-yt-paper-item[test-id=upload]` → radio "Có thông tin thời gian" → trước khi bấm "Tiếp tục", patch `HTMLInputElement.prototype.click` để bắt input file (`#captions-file-loader`) thay vì mở hộp chọn file của macOS → gán File (.srt base64 → Uint8Array → DataTransfer) + dispatch `change`. Cue hiện trên timeline (`ytve-captions-marker-container`, đếm = số cue) → `ytcp-button#publish-button`.
5. "Ngôn ngữ video" của video tải bằng studio_upload.py KHÔNG tự có — phải đặt tay (edit → Hiện thêm → Ngôn ngữ video). Nên thêm bước này vào mọi lần upload sau.

## 2026-11-06 — Tải phụ đề .srt bằng trình duyệt trong Claude (không cần Safari)
Tải `/video/<id>/translations` (không cần authuser; đã đăng nhập tài khoản chủ kênh trong khung), xác minh `ytgn-video-translations-section.video.channelId`. `openEditDialog()` không có: bấm thật nút "Chỉnh sửa phụ đề" bằng computer click → menu ⋮ → "Tải tệp lên" (patch `HTMLInputElement.prototype.click` trước để bắt input file) → "Có thông tin thời gian" → Tiếp tục → gán File base64 + `change` → đếm 40 `ytve-captions-marker-container` → bấm Xuất bản.

## 2026-11-04 — Kiểm tra trùng tiêu đề trước khi chốt đề (Tuesday Glitch)
Ngách "what if" đang bị hàng loạt kênh AI mới lập clone **nguyên văn tiêu đề** của video vừa nổ. Đo thực tế 04/11: cụm 6 kênh cùng tiêu đề "What If You Got $1 Every Time Someone Thought About You?" — tất cả 0–57 view; cụm "What If Your Luck Doubled Every Day?" — 3 clone được 4, 7, 13 view, trong khi bản gốc Jeremy Bearimy đạt 442 N.

**Quy tắc:** trước khi chốt tiêu đề, tìm **chính xác** tiêu đề (trong ngoặc kép) trên YouTube. Nếu ≥2 kênh mới cùng tiêu đề trong 7 ngày, hoặc đã có một video cùng tiêu đề >50 N view, thì đổi cách diễn đạt: giữ từ khóa, thêm góc riêng + con số cụ thể.

**Bài học thứ hai:** với kênh 0 sub, feed Shorts là kênh phân phối duy nhất không cần người đăng ký. Shorts phải đăng **liên tục mỗi ngày** và nằm sát sau video dài, không được xếp sau 2 tuần.

## 2026-11-22 — Podcast hình tĩnh 9–10 phút và podcast sách hiện không có view (The Quiet Within)
Người dùng nhận xét (22/11) sau hai đợt quét: dạng podcast này hiện đang không có lượt xem. Khớp với số đo: kênh tóm tắt sách tiếng Anh mới lập đa số dưới 1 N view; chưa tìm thấy kênh một hình tĩnh nào có view cao; view lớn chỉ ở kênh cũ hoặc ngoài tiếng Anh (`research/tu-khoa/2026-11-22-podcast-sach-book-summary.md`).
**Quy tắc:** chưa đầu tư thêm vào "một hình tĩnh + giọng đọc" làm hướng chính; nếu thử thì thêm hình chuyển động hoặc người dẫn có mặt, và chỉ làm sau khi người dùng chốt.
- Sửa lỗi 22/11/2026: CPI yoy 4,08% (tính lệch 13 tháng vì FRED thiếu CPI 10/2025) → đúng là 3,72% (tháng 9), tháng 10 +0,35% m/m, annualized 3 tháng 5,7%. Luôn kiểm tra khoảng trống chuỗi FRED (tháng thiếu) trước khi tính yoy bằng chỉ số vị trí; tính theo ngày.

## 2026-11-22 — AI Studio TTS có hạn mức miễn phí theo ngày
Sau khoảng 30 lần tạo giọng trong một ngày (nhiều bản kịch bản thử), AI Studio báo "Quota limit reached" và mời nâng cấp. Không nâng cấp (quy tắc studio).
**Quy tắc:** chốt kịch bản bằng chữ trước, chỉ tạo giọng khi người dùng đã duyệt lời; thử phong cách giọng bằng 1 đoạn ngắn, không đọc cả kịch bản mỗi lần sửa. Dấu hiệu hết hạn mức: `audio.src` rỗng và các khối TIMEOUT liên tiếp.

## 2026-11-23 — Lấy được file nhạc Lyria
Lyria Studio (app trong iframe khác domain) không tải file được trong khung trình duyệt. Cách chạy được: AI Studio → chọn mô hình nhóm **Music** → trang `aistudio.google.com/new_music?model=...` → nhập mô tả, bấm Generate → `document.querySelector('audio').src` là data URL MP3 → POST về bộ nhận cục bộ (cổng 18799). Nhạc nền dưới giọng đọc: để thấp (khoảng −24 dB dưới giọng, −16 dB ở khoảng nghỉ); người dùng chê bản −14/−4 dB là "to quá lố".

## 2026-11-23 — PantheonIF "The Red Threads": kịch bản nhạt
Người dùng chê kịch bản "chả có gì đặc biệt", đoán video flop. Nguyên nhân tự nhận: năng lực (thấy sợi chỉ đỏ) không có luật/cái giá, không leo thang, không có lựa chọn khó; twist "người bị bỏ qua lại thích mình" đoán trước được; kết bằng cảnh nhảy, quá an toàn.
**Quy tắc:** trước khi viết kịch bản what-if, đặt (1) luật + cái giá của năng lực, (2) 3 nấc leo thang mỗi nấc to hơn, (3) một lựa chọn đau, (4) twist khán giả không đoán được; so từng mục với video đối thủ nhiều view cùng ý tưởng.

## 2026-11-25 — PantheonIF: cách đối thủ viết what-if (5 video)
Nguồn: `channels/pantheonif/research/kich-ban-doi-thu/2026-11-25-phan-tich-cach-viet.md`.
- Mở bằng một cảnh đang xảy ra, rồi nói luật trong 1 câu có số so sánh ("Most people have 10 charisma. You have 500.").
- Hook hứa trước 3 mốc ("By day 9… day 18… day 28…") và kết bằng một nghịch lý.
- Thử nhỏ, đời thường trước; leo thang 3 nấc có số; cái giá phải chạm vào một người có tên.
- Cao trào dùng chính luật để tự gỡ. Cảnh kết soi gương cảnh mở, trả lại mọi chi tiết đã cài.
- Mỗi hồi chèn 1 sự thật khoa học ngắn. Câu hỏi cuối bắt người xem chọn phe A hoặc B, gắn với một cảnh trong video.
- 2026-11-25: Codex CLI báo "Your workspace is out of credits" khi tạo ảnh → không mua thêm; ghép thumbnail từ ảnh đã có (make_thumbs_v3.py).
- 2026-11-25: Thumbnail kiểu ẩn dụ/câu đố (T4: IT STARTED HERE, SAME CAUSE?, WHAT ENDS JAN 10?) bị người dùng chê "khó hiểu quá" → thumbnail phải hiểu ngay trong 1 giây: chủ thể to, chữ nói thẳng chủ đề, nhãn rõ vật.
- 2026-11-25: Gói đóng gói (agent dong-goi) trôi khỏi ý tưởng gốc (vd 7 Signs thành "Why Are Gold, Bitcoin…") → người dùng chê. Tiêu đề/thumbnail phải bám đúng ý tưởng và tên video người dùng đã chọn (series dự báo 2027, domino, đếm ngược).

## 2026-12-04 — PantheonIF crush-clothes-vanished v3 → v4
- Kiểm tra va chạm từng bỏ qua quần chúng (`guest*`) và không kiểm hai người đứng chồng nhau. Sau khi bật hai kiểm tra này, phát hiện thêm 1.260 lỗi: người đi xuyên lều/bàn/cột cổng, Bo và Cleo đi xuyên nhau.
- Gán một tư thế tay cố định cho cả cảnh làm nhân vật giơ tay suốt. Đã thay bằng chu kỳ cử chỉ, mặc định tay buông xuôi hoặc đặt trên đùi (`liveArms` trong film3/actors.mjs).
- Chân nối thẳng vào hai điểm hông cách xa nhau làm lộ khe hở dưới gấu áo. Đã vẽ thêm phần hông và đũng phía sau chân và thân (`pelvis()`).
- Cảnh cận vẽ tay riêng lệch chuẩn component. Cảnh tiếp xúc tay phải dùng tay của rig và khóa cùng điểm nắm.

### 2026-12-05 — PantheonIF 2D: 10 quy tắc chống tái lỗi từ `crush-clothes-vanished-0c` (v4→v11)
- Cấm tự chế `p._legs` (`gaitLegs`/`seated`) hay hack `pelvis()` bằng `destination-over`; luôn dùng `person()` + `anim8()` + `sitPose()` chuẩn `char2d.js` để hông–chân–thân khớp 100%, không trượt chân, không xuyên ghế.
- Ngồi ghế/sofa đặt `z` đúng giữa mặt đệm, góc `seatDir` 3/4 so với camera; lớp mền/chăn phủ đặt `z` hẳn phía trước người ngồi để không bao giờ xuyên mền.
- Hiệu ứng khuôn mặt (`flush`, `nosebleed`, `emote`) phải bọc trong phép biến đổi đầu/thân (`yOff`, `bodyRot`, `shift`, `hipX`, `torsoRot`), theo đúng `faceYaw`/`down` của `head.js` và clip tròn đầu `R * .97`.
- Làm mờ thân mất quần áo (`bareVeil`/`blur`) đẩy lên sát vai/cổ (`-0.06H`), blur 2 pass dày (`max(12, 0.21H)`) giữ mặt sắc nét.
- Nối cảnh liền mạch tọa độ đầu–cuối (không giật ngược lại trên cầu), bỏ quay lại nhìn thừa, luôn có chuyển động sống động toàn cục (`liveSway`, `headDrift`, `headNod`, dao động tay vi mô).
- Phụ đề tối đa 2 dòng cân bằng với hộp nền căn giữa theo `measureText`; âm thanh bỏ white noise thô/tanh gắt/bước chân quần chúng để sạch rè; xuất `1.25×` render trực tiếp `SPEED=1.25` + `atempo=1.25` giữ cao độ + quy đổi chương & `.srt`.
- Đã cập nhật vào `.claude/skills/dung-phim-pantheon/SKILL.md`, `.claude/skills/dung-phim-pantheon/references/quy-tac-dung-va-kiem-tra.md` và `channels/pantheonif/bo-cong-cu/nhan-vat-2d/QUY-TAC-DUNG-VA-KIEM-TRA.md`.

## 2026-12-05 · Kịch bản ghi thời lượng nhưng thiếu lời (PantheonIF)
- 4 kịch bản "11:30" chỉ có ~490–590 từ lời nói (~3,5 phút giọng đọc). Phát hiện khi tạo giọng edge-tts: 53 câu = 199 giây.
- Luật mới khi viết/duyệt kịch bản: **đếm số từ lời nói** (VO + thoại) ngay lúc duyệt. Mục tiêu ≈ 125–135 từ/phút thời lượng (9–10 phút ≈ 1.150–1.300 từ), chừa 4–8 giây hành động không lời mỗi nhịp. Không để >25% thời lượng không có lời.

## 2026-12-07 · PantheonIF drama2d: hội trường (auditorium)
- Không đặt nhân vật/quần chúng đứng trong vùng dãy ghế: hàng ghế z = 1.6–8.42 (`AUD.rowZ`), hai khối ghế |x| ≥ 1.57. Chỗ đứng hợp lệ: lối đi giữa |x| < 1.4, và sàn trước sân khấu z 8.45–10 nhưng bậc thang chiếm |x| < 0.9, z 8.6–10.
- Khán giả ngồi: dùng bóng người có sẵn của set. Quần chúng thật ngồi `seat` khi máy quay đặt phía sau khán phòng bị vẽ đè lên lưng ghế (hàng < 8 nằm trong ảnh nền, không sắp lớp được). Chỉ dùng ghế thật khi máy quay nhìn từ sân khấu xuống.
- Kiểm va chạm báo 0 lỗi vẫn không bắt được lỗi này: phải xem ảnh khung rộng.

## 2026-12-08 · Dựng phim Three.js: kiểm duyệt dàn cảnh (rút từ file mẫu dung-phim-toon-threejs)
- Shot qua vai chỉ đúng khi hai nhân vật **đã quay vào nhau**. Nếu cả hai nhìn ra phía máy thì chỉ thấy lưng.
- Shot đối trong đối thoại: dùng qua vai ngược lại, **cùng phía trục 180°**. Đừng đặt máy "trước mặt" một người khi người kia đứng đối diện, vì máy sẽ xuyên đầu người kia.
- Khi người đang xoay, đừng cho động tác tay quanh đầu (vẫy, gãi): tay sẽ che mặt. Làm xong động tác tay rồi mới xoay.
- Góc thấp giữa bãi trống chỉ ra trời. Muốn dùng góc thấp phải có vật cao phía sau.
- Bối cảnh dọc 9:16 cần đủ 3 lớp: tiền cảnh sát máy, trung cảnh 1–3 m sau nhân vật, hậu cảnh. Mặt đất cần chi tiết (cỏ, đá lát, vũng nước). Mốc: shot đã duyệt có ~49% trời và đất trơn, 15–17 khối bối cảnh.
- Mẫu u7: mọi con số trong lời dẫn được vẽ thành nét phấn **trong không gian 3D**, vẽ dần khớp lời; cắt trung bình 1,53 s/shot; khoảng 20% cận chi tiết.

## 2026-12-09: hook Earth's Defender (toon Three.js, kênh If do)
- Phông vẽ (Codex) ghép trụ 360° phải giấu chỗ nối và mép: xoay chỗ nối ra 2 bên, hoà mép trên vào màu trời, đất nối liền chân phông. Người dùng nhìn ra ngay chỗ lặp gương và dải trống.
- Dáng đi là chi tiết người xem soi kỹ nhất: thân phải quay theo hướng đi, tay ngược chân, gối co, gót–mũi. Dùng 1 bộ đi bộ chung (`engine/walk.js`), kiểm bằng cảnh thử nhìn ngang trước khi render cả phim.
- Hiệu ứng phép thuật cần nhiều lớp (lõi, vệt cuộn, vòng ký tự, hạt, sóng xung kích); một khối trụ trơn bị chê "chưa đẹp".
- Người dùng thích nhân vật nhỏ hơn trong khung (máy xa ×1,44). Kéo máy lùi phải kiểm vật cản phía sau máy (lan can, tường).
- Kiểm kết quả kiểm duyệt từng cảnh trước khi ghép và tự mở video; đừng mở bản thiếu cảnh.
- Người dùng đặt chuẩn cao cho chuyển động và đồ vật: khối hộp trơn (xe buýt, máy lạnh) và nhân vật đứng im/động tác chậm đều bị coi là "robot", "sơ sài". Ngay từ bản đầu phải có cử động nền, lấy đà–vượt đích, cắt 1,5–2,5 s/shot và đồ vật nhiều bộ phận thật.

## 2026-12-09 · Toon Three.js (If do, Earth's Defender P1 bản 2)
- Người dùng soi cơ khí đồ vật: bánh xe sai trục/không lăn bị bắt lỗi ngay. Xe chạy → `rollWheels`, soi ảnh tĩnh góc thấp thấy bánh.
- Cảnh hành động cao trào (chặn xe, thiên thạch vào khiên) phải "bung bùng nổ": dùng `impactBurst` + rung máy + âm thanh nhiều lớp. Hiệu ứng nhẹ bị chê yếu.
- Muốn tăng tốc render thì đo trước: nghẽn ở khâu chụp khung (94%), không ở vẽ. Giảm siêu lấy mẫu ss 3 → 2 nhanh ~1,7×, còn thêm luồng hay đổi JPEG gần như không giúp.
- (09/12, tối) Thử hướng B (bỏ chụp màn hình) → chậm hơn 3–7×, đã gỡ. Bài học: đo với 1 luồng mới thấy đúng chỗ nghẽn; số "chụp chiếm 94%" trước đó là sai vì thời gian chờ GPU bị tính vào khâu chụp. Nút cổ chai thật là GPU (siêu lấy mẫu + shader viền).

## 2026-12-11 · Phông Codex trụ: vạch mực ở vành trên + đường nối ảnh
- Vành trên phông trụ (`backdrop`) giáp nền trời trống → shader viền vẽ một vòng cung mực trên trời. Sửa: `skyDome(S, bd)` trong `videos/earth-defender-p2-v7/v7-kit.js` = nửa vòm dẹt cùng bán kính, cùng lớp ID backdrop, cùng màu trời (tiếp tuyến liền với thành phông). Không dùng vòm cầu xa (nhảy độ sâu → vẫn có vạch) hay đánh dấu fx.
- Máy quay far = 200 m: vành phông/vòm phải nằm trong 200 m (phông r 150 thì `copies ≥ 3`; vòm dẹt flat 0,4).
- `copies` lẻ + MirroredRepeat → 1 đường nối gãy ảnh. Luôn dùng `copies` chẵn.
- Đặt hiệu ứng bám tay trong `S.post` (sau khi giải IK); đo tư thế ra đòn trong setup bằng `punchCombo(...); kai.update()`.

## 2026-12-11 · Toon Three.js: bay + nắm đấm + nối phông biển
- Tư thế bay: đặt thân theo vector vận tốc (yaw + nghiêng mũi), xoay quanh HÔNG chứ không quanh chân, nếu không thân lệch khỏi quỹ đạo/xuyên khung cửa (`superFly` trong v7-kit.js).
- Bay xuyên cửa sổ: phải bỏ song cửa (gắn vào cánh mở) — `check` bắt được "thân xuyên cửa sổ".
- Nắm đấm: ngón cái phải gập ôm ngang trước ngón trỏ–giữa (abduction âm, đối 1,25); để ngón cái dạng ra nhìn như ra hiệu xin đi nhờ. Kiểm bằng máy cận bám `hand.root.localToWorld` trong S.post.
- Nối phông biển: ĐO chân trời ảnh bằng numpy (đừng đoán), rồi đặt sương đúng màu nước sát chân trời → biển 3D tan vào ảnh.
- (11/12) Đã dùng `rotateX`/`superFly` thì mỗi khung phải đặt lại CẢ 3 trục `root.rotation.set(0, yaw, 0)`, không chỉ `.y`; nếu không, độ nghiêng còn sót lại làm nhân vật ngã ngửa ở các cảnh sau. Kiểm bằng máy nhìn ngang + nhìn từ trên.
- (11/12, Toon Three.js) Ẩn người trong cảnh: dùng `root.visible = false` (bộ kiểm bỏ qua), không hạ xuống y = -50 (bị báo lún đất hàng loạt). Máy bám người đã ẩn → shot trống: soi ảnh tổng duyệt.
- (11/12) `impactBurst` lớn (scale ≥ 3) có quầng sprite ~30 m và vòng sóng ống dày > 1 m: máy nằm trong đó thì hiện tấm xám mờ cắt thẳng. Đã sửa trong fx.js (kiểm trong S.post). Tìm lỗi kiểu này: ẩn lần lượt `scene.children[i]` rồi đo một điểm ảnh.
- (11/12) Đích tay IK của quần chúng: tính từ vai thật `a.S` và hướng ra ngoài `sign(a.S.x - vaiKia.S.x)`; KHÔNG dùng `sign(a.S.x)`. Người đứng lệch tâm có thân lệch nên 2 vai cùng dấu, hai tay kéo về một phía thành tư thế "dab"/che mặt.
- (11/12) Người nằm bị thương: đặt `leg.ctl.foot` rõ ràng cho cả 2 chân; máy `eyes()` sẽ chui vào đầu người nằm, nên tự đặt máy phía trên mặt.

## 2026-12-12 · If Kungfu · SVG thuần vs Blender
- Clip 7 s (168 khung) dựng toàn SVG + render resvg 7 luồng: ~12 s tổng; cùng clip nhân vật SVG + phông Blender EEVEE: ~230 s. Phông Blender chiếm gần hết thời gian.
- resvg panic (geom.rs:27) khi đường thẳng đứng/ngang có `opacity` (bbox rộng 0) → dùng `stroke-opacity`.
- Tay/chân liền mạch trong SVG: vẽ toàn bộ lớp viền trước rồi lớp màu (hợp khối), che viền gốc ngón bằng mask, gradient da theo toạ độ thật dùng chung thân–tay.
