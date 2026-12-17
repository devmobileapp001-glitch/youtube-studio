# Kiểm tra đi và chạy

Trục Y hướng lên, nhân vật tiến theo +X. Chu kỳ gồm hai bước. Trong cycles, stride là quãng đường mỗi chu kỳ, hz là số chu kỳ mỗi giây, stance là phần chu kỳ một chân tì đất. Vận tốc bằng stride nhân hz. Đổi nhịp bằng cách đổi thời gian của cả chuyển động. Nếu hệ thống bên ngoài tự di chuyển root, dùng travel false và dịch đúng vận tốc dọc trục tiến.

- Đi bộ cần chuyển trọng lượng từ chân sau sang chân trước, có pha hai chân cùng chịu lực. Cho gót chạm trước, đặt đế, nhấc gót, đẩy mũi. Hông cao khi chân trụ đi qua dưới thân.
- Chạy có thời gian bay giữa hai lần tiếp đất, gót thu về trước khi cẳng chân vung ra. Khuỷu gập nhiều hơn đi bộ. Dùng dấu của vị trí hai cổ tay so với hai cổ chân để bắt lỗi vung tay cùng chân. Kiểm tra thêm bằng mắt vì các điểm đổi hướng có độ trễ.
- footAt tính bàn chân tương đối với thân. Trong pha trụ, trừ đúng quãng đường thân đi. support lấy độ cao từ ba khối đế. arc bù độ lăn. Nếu thay giày trong phần sides, cập nhật cả support và mẫu hình học trong check.mjs. Khi hông vượt tầm hai đoạn chân, hạ hông mượt trước khi giải gối.
- check.mjs lấy 240 mẫu mỗi chu kỳ. maxRollingResidual là sai số ngang mỗi bước lấy mẫu đã trừ phần lăn hợp lệ, maxSoleGap là khoảng hở lớn nhất lúc tì. minSoleY âm cho biết lún sàn. Đơn vị theo model. segmentError đo độ thay đổi chiều dài chi. loopError so sánh vị trí cổ chân đầu và cuối chu kỳ trong khung cục bộ. Bài kiểm tra không đo tất cả va chạm hoặc độ tự nhiên thị giác.
- Với GLB tại chỗ, dịch nhóm ngoài theo vận tốc. Nếu thay đổi độ lớn model thì nhân thêm cùng hệ số vào quãng đường. Chạy lại ở tốc độ thật sau khi soi chậm để nhận biết nhún quá mức, đổi hướng gấp và mất cân bằng.
