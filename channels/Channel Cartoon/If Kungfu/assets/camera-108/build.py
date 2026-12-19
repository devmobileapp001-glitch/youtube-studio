# ngày 2026-12-17 | loại bộ chọn camera | nguồn If Kungfu | tags camera | tóm tắt Tạo thư viện và kiểm tra cấu hình Three.js
from pathlib import Path
import json,csv,math,subprocess,shutil
base=Path(__file__).resolve().parent
film=base.parents[1]/'videos/camera-3d'
skill=Path.home()/'.codex/skills/dung-boi-canh-3d/references'
groups=dict(A='Góc máy cơ bản',M='Chuyển động cơ bản',B='Bố cục mở rộng',D='Đường máy nâng cao',F='Diễn xuất và chi tiết',T='Chuyển cảnh và nhịp dựng')
rows=[]
def add(group,title,goal,guide,check,shot=None,clip=None,status=None):
 key=group+str(1+sum(x['id'][0]==group for x in rows)).zfill(2)
 if shot:
  shot.update(id=key,move=title,intent=goal)
  shot.setdefault('seconds',2.5);shot.setdefault('transition','cut')
 rows.append(dict(id=key,group=groups[group],title=title,goal=goal,guide=guide,check=check,status=status or ('Cấu hình máy' if shot else 'Hướng dẫn dựng'),shot=shot,clip=clip))
def st(eye,target,fov=37,**kw):
 return dict(path=eye if isinstance(eye[0],list) else [eye],**({'aimPath':target} if isinstance(target[0],list) else {'target':target}),fov=fov,**kw)
def arc(a,b,r,y=1.25,aim=1.1,count=7):
 return st([[round(math.sin(t)*r,4),y,round(math.cos(t)*r,4)] for t in [math.radians(a+(b-a)*j/(count-1)) for j in range(count)]],[0,aim,0],38)
H=[0,1.1,0];E=[.05,2.08,0]
def table(file,n):
 return [[c.strip() for c in l.strip('|').split('|')] for l in (skill/file).read_text().splitlines() if l.startswith('|')][2:n+2]
a=[st([9,13,11],H,51),st([4,3,5],H,46),st([0,1.4,5],[0,1.4,0],40),st([.35,2.07,0],[4,2,0],54),st([.5,1.14,4],H,38),st([0,1.1,3.6],H,42),st([.7,.19,3.4],H,45),st([2.9,.76,1.5],H,46),st([3,4,3],H,42),st([.93,6,.48],H,46),st([-.93,2.05,.53],[1.42,1.94,-.18],33),st([2,1.67,3],[0,1.6,0],34),st([1.39,2.11,.32],E,26),st([2,1.4,3],H,43,roll=6)]
for i,(title,g,c) in enumerate(table('goc-may.md',14)):
 add('A',title,title,g,c,a[i],{0:1,4:9,8:12,10:2,12:3}.get(i))
m=[st([2,1.27,3],H,42),st([0,1.6,4],[[-3,1.6,0],[0,1.6,-1],[3,1.6,0]],49),st([2,1.25,1],[[0,.25,0],E],27),st([[3,2,1],[1.36,2,.45]],E,31),st([[1.3,2,.6],[4,2,2]],[[0,2,0],H],37),st([[-1.6,1.3,4],[1.6,1.3,4]],[[-1.6,1.3,0],[1.6,1.3,0]],45),st([[2,.45,2],[2,2.4,2]],[[0,.45,0],[0,2.4,0]],32),st([[4,9,9],[2,4,6],[1,1.6,4]],H,44,seconds=4),arc(-26,26,4),dict(arc(0,220,4,count=17),seconds=8)]
for eye,off in [([-3,1.66,.5],[.5,1.37,0]),([3,1.68,.2],[0,1.64,0]),([0,1.21,4],[.45,1.18,0])]:
 m.append(dict(track='Kian',focus='Kian',path=[eye],offset=off,fov=40,ease='linear'))
m.extend([st([[-2,1.65,3],[.6,1.65,3]],[[0,1.55,0],[.5,1.55,0]],37,startAim=.44),st([[2,1.65,.87],[1.52,1.9,.65]],[[.55,1.56,.2],[.25,1.94,0]],26),st([1.6,2,.22],E,43,endFov=18),st([[1.55,2.08,0],[3.05,2.08,0]],E,40,endFov=round(math.degrees(2*math.atan(.5*math.tan(math.radians(20)))),3)),st([1.8,1.8,.6],[0,1.72,0],36,roll=-8,endRoll=8),st([0,1.5,3],[[-3,1.5,0],[0,1.5,-1],[3,1.5,0]],54,seconds=.625,holdIn=3,holdOut=4)])
for i,(title,g,c) in enumerate(table('duong-may.md',19)):
 add('M',title,c.split('. ')[0],g,c.partition('. ')[2] or 'So lại khung đầu, giữa và cuối.',m[i],{2:8,3:3,4:14,7:1,8:9,14:10,15:11,16:15,17:12}.get(i))
def series(group,txt,arr):
 lines=txt.strip().splitlines()
 assert len(lines)==len(arr),(group,len(lines),len(arr))
 for line,s in zip(lines,arr):add(group,*line.split('|'),s)
series('B','''
Toàn đôi cân bằng|So lực hai đấu thủ|Chia hai người ở 1/3 và 2/3, tâm giữa là khoảng giao đòn.|Thấy chân cả hai và không chồng tay.
Tam giác ba người|Xác lập ai dẫn nhóm|Người chính tới trước nửa bước, hai người kia lùi so le.|Không để ba đầu cùng cao độ trên hình.
Đơn sạch|Đọc lời đáp riêng tư|Dời máy qua vai đến khi không còn người nghe trong khung.|Nhìn đúng phía người vừa nói.
Nghiêng đúng 90 độ|Đọc đường quyền theo phương ngang|Đặt ống kính vuông góc hướng +X, ngang ngực.|Nắm tay tách khỏi má khi duỗi.
Sau lưng đối xứng|Giấu biểu cảm để tạo chờ đợi|Đứng trên trục sống lưng, để lộ cổng phía xa.|Đường cột không mọc từ đầu.
Cận ba phần tư mặt|Đọc mắt và khối gò má|Lệch trục mặt 35 độ, lấy từ vai lên.|Mắt xa còn thấy rõ.
Góc cao qua vai|Đọc vật trong tay|Từ sau vai nhìn xuống tay phía trước ngực.|Đạo cụ tách khỏi đường hàm.
Khung từ đùi lên|Thấy tay sẵn sàng rút vũ khí|Lấy từ giữa đùi và chừa biên cho hai khuỷu.|Không cắt đúng gối hoặc cổ tay.
Khung nửa người|Quan sát kỹ thuật thủ|Lấy từ thắt lưng lên và để khoảng trên tóc.|Hai nắm tay còn đủ biên.
Khung âm phía trước|Gợi mối đe dọa chưa xuất hiện|Đưa người về trái, dành 60% chiều ngang theo hướng nhìn.|Không lấp khoảng trống bằng đồ vật sáng.
Chặn khoảng nhìn|Gây cảm giác bị ép sát|Để nhân vật sát mép họ đang nhìn trong 1 giây.|Đổi lại khung thoáng khi họ thoát vây.
Hai lớp chủ thể|So phản ứng gần và xa|Một người sát trái tiền cảnh, người kia đứng lệch phải phía sau.|Cả hai đường mắt đọc được.
Khung phản chiếu|Tiết lộ người phía sau qua gương|Canh góc phản xạ với mặt gương đã dựng, giấu máy khỏi phản chiếu.|Cần vật liệu gương thật hoặc camera phụ.
Bóng đổ kể chuyện|Báo trước đối thủ|Nhìn chéo xuống mặt đất, cho bóng đến trước người.|Bật đổ bóng và thử góc nắng.
Bóng người ngược sáng|Nhấn hình dáng tư thế|Đặt nguồn sáng phía sau, tách hai cánh tay khỏi thân.|Kiểm tra hình đen trắng còn đọc được.
Khung sát mặt nước|Đối chiếu vật thật và ảnh soi|Giữ đường nước giữa khung, hạ máy còn 20 cm.|Cần mặt nước phản chiếu, tránh xuyên mặt phẳng.
Xuyên giữa hai đấu thủ|Bộc lộ nhân vật thứ ba|Hai vai làm biên, để người mới đến ở giữa khe.|Khe phải rộng hơn mặt người ở xa.
Phối cảnh cưỡng bức|Làm vật gần trông khổng lồ|Đặt đạo cụ cách máy 0,5 m, nhân vật cách hơn 4 m, khóa vị trí.|Đối chiếu đường tiếp xúc và bóng ở khung cuối.
''',[st([0,1.2,4.7],H,35),st([1,2,5.2],H,36),st([1.87,2,.59],[.21,1.87,0],30),st([0,1.61,2.25],[.51,1.61,0],39),st([-4,1.42,0],H,40),st([1.17,2.1,.79],E,27),st([-.71,2.56,.67],[.55,1.51,.21],34),st([2.7,1.5,.87],[0,1.49,0],35),st([2.36,1.75,.56],[0,1.73,0],32),st([.2,1.34,3.9],[1.35,1.13,0],40),st([0,1.9,2.1],[-.71,1.9,0],29,seconds=1),st([2.3,1.69,2.2],[0,1.63,0],44),st([1.6,1.96,1.21],[0,1.84,0],38),st([1.45,2.4,1.1],[-.3,0,0],42),st([-.5,.96,4],H,39),st([.42,.2,4],[0,.2,0],59),st([0,1.66,4.8],[0,1.66,-1.7],32),st([1.84,.7,3.47],H,62)])
series('D','''
Lướt chữ S|Băng qua hàng cột|Đặt hai điểm bẻ hướng khác phía, giữ đích cuối ở giữa.|Soi chỗ đổi cong để tránh quẹt cột.
Xoắn ốc tiến vào|Siết dần khoảng cách|Giảm bán kính theo góc quay, giữ mắt làm tâm.|Giảm tốc gần mặt.
Đường xoắn nâng cao|Từ chân lên toàn sân|Tăng Y đều khi xoay quanh tâm, giữ bán kính.|Kiểm tra mái gần ở đỉnh đường.
Lượn vượt đầu|Đổi từ mặt sang lưng|Leo qua vai lệch tâm rồi hạ phía sau.|Có đổi trục, cần mốc nền liên tục.
Cú bổ nhào|Rơi theo vật từ trên cao|Lao chéo xuống và hãm trước mặt đất.|Giữ máy trên sàn và chừa khoảng hãm.
Lướt ngang rồi hãm|Dừng đúng lúc phát hiện kẻ địch|Tăng tốc ban đầu, giảm đều rồi giữ 10 khung.|Không vượt qua điểm cần nhìn.
Cú bật lùi|Phản ứng với cú chấn động|Lùi nhanh dưới nửa giây rồi dừng ở toàn thân.|Không cắt mất bàn chân khi hãm.
Trượt ngược hướng chạy|Nhấn tốc độ đối đầu|Di chuyển máy từ phải sang trái khi người chạy sang phải.|Cần diễn viên chạy, giữ khoảnh khắc gặp ở giữa.
Đuổi bắt kịp|Bắt đầu xa sau lưng và áp sát|Cho máy đi nhanh hơn người, giảm dần khoảng cách theo trục X.|Áp dụng cho Kian đi theo +X.
Vượt lên trước|Từ theo lưng sang thấy mặt|Bám gốc diễn viên rồi vượt qua một bên vai.|Không cho đường máy cắt thân người.
Rời nhân vật|Để người vượt khỏi khung|Máy chậm dần phía sau, tiếp tục ngắm mốc họ vừa rời.|Cần diễn viên rời mốc trong nửa sau.
Lượn hình số tám|Nối hai tâm hành động|Quét hai vòng lệch nhau, hạ tốc ở giao điểm.|Soi trục và khoảng cách ở điểm giao.
Quét dọc nhanh|Đổi từ mặt sàn sang mái|Giữ máy cố định, ngước nhanh trong khoảng 10 khung.|Cắt khi vệt đứng cùng chiều.
Nâng thẳng rồi chúi|Thấy đội hình sau lưng|Nâng dọc, chờ một nhịp trước khi cúi đích ngắm.|Tránh mắt máy nằm thẳng trên đích.
Lắc hồi lực|Nhấn một điểm va chạm|Dịch 4 cm theo hướng chịu lực rồi bật lại với biên nhỏ hơn.|Chỉ dùng một nhịp, tránh rung liên tục.
Đảo chiều có điểm dừng|Đổi ý giữa lúc tiến|Tiến sát rồi lùi trên đường chéo khác sau khi thấy manh mối.|Đặt khúc cua đủ rộng để không giật.
Pan bù khi trượt|Giữ mặt ở giữa trong khi nền trôi|Dịch máy ngang, luôn hướng về một điểm cố định.|So kích thước mặt ở đầu và giữa.
Đi chéo qua khe thấp|Từ dưới vật cản vào không gian mở|Giữ thấp tới khi qua khe, sau đó nâng và đổi đích.|Đo chiều cao khe và thử ở giữa đường.
''',[
st([[-1,1.4,7],[1,1.5,5],[-1,1.42,3],[.6,1.6,2]],[0,1.52,0],48,seconds=5),
st([[-3,2,2],[0,2,2.85],[1.8,2,1.27],[1.37,2,.06]],E,34,seconds=4),
st([[0,.34,4],[2.83,1.56,2.83],[4,2.8,0],[2.83,4.1,-2.83],[0,5.4,-4]],H,44,seconds=6),
st([[3,1.95,1.45],[1.76,3.7,1.45],[0,4.2,1.45],[-1.9,3.3,1.45],[-3,1.9,1.45]],H,45,seconds=5),
st([[7,11,6],[4,4,4],[2.4,1,2.8],[1.5,.45,3]],H,54,seconds=3.5,ease='out'),
st([[-3,1.6,3],[0,1.6,3]],[[-3,1.6,0],[0,1.6,0]],41,ease='out',holdOut=10),
st([[1.65,1.8,.4],[3.75,1.2,1]],[[0,1.78,0],H],40,ease='out',seconds=.75,holdOut=7),
st([[1.5,1.25,4],[-1.5,1.25,4]],[[1.5,1.25,0],[-1.5,1.25,0]],39,ease='linear'),
dict(track='Kian',path=[[-5,1.5,1],[-2.4,1.5,.7]],focus='Kian',offset=[0,1.6,0],fov=34,ease='out'),
dict(track='Kian',path=[[-2,1.7,2],[0,1.66,2.3],[2.25,1.75,1.8]],focus='Kian',offset=[0,1.69,0],fov=34,seconds=4),
st([[-3,1.6,2],[-1.4,1.6,2]],[0,1.5,0],44,ease='out'),
st([[0,1.5,4],[-1.6,1.5,5],[-3.2,1.5,4],[-1.6,1.5,3],[0,1.5,4],[1.6,1.5,5],[3.2,1.5,4],[1.6,1.5,3],[0,1.5,4]],H,44,seconds=10,ease='linear'),
st([1,.9,3],[[1,.03,1.7],[1,1.2,0],[1,5,1]],45,seconds=.75,holdIn=4,holdOut=4),
st([[.5,1.6,2.45],[.5,6.2,2.45]],[[0,1.73,0],[0,.25,0]],42,startAim=.33,seconds=3.5),
st([[0,1.55,3],[.04,1.52,3.09],[-.02,1.56,2.99],[.01,1.55,3.01],[0,1.55,3]],[0,1.55,0],38,seconds=.625,holdOut=3),
st([[3,1.82,2],[1.46,1.87,1],[1,1.88,1.47],[1,1.79,3.4]],[0,1.76,0],36,seconds=4),
st([[-1.2,2,2.5],[1.2,2,2.5]],E,27),
st([[-2,.34,6],[0,.34,4],[1,1.17,3],[1.45,1.64,2.55]],[[0,.55,0],[0,1.65,0]],49,startAim=.38,seconds=4)])
k=json.load(open(film/'film.json'))['shots']
def detail(title,goal,guide,check,idx,s=None):
 p=dict(s or k[idx-1]);p.pop('join',None);p.pop('title',None);p.pop('blend',None);p.update(transition='cut')
 add('F',title,goal,guide,check,p,idx,'Nét sâu riêng' if idx==10 and s is None else 'Cấu hình máy')
detail('Ánh mắt dò xét','Mắt đi trước đầu','Cho đồng tử chuyển trước 3–5 khung rồi quay đầu.','Tròng mắt không chìm vào da.',3,st([1,2.09,.17],E,16))
detail('Chớp mắt đổi ý','Chuyển từ ngạc nhiên sang cảnh giác','Khép mi 2 khung, mở trong 3 khung, hạ mày.','Kiểm tra đường mi lúc khép.',4)
detail('Siết nắm đấm','Tích lực từ các đốt ngón','Khép bốn ngón trước, ngón cái đặt ngoài rồi giữ.','Không xuyên ngón, thấy cổ tay.',5)
detail('Gót chạm đất','Đánh dấu thời điểm đặt chân','Đuổi theo giày rồi hãm trước khi trọng lượng dồn xuống.','Căn tiếng vào khung tiếp đất.',6)
detail('Mở chân đế','Giải thích sức đẩy từ chân sau','Nhìn từ gót sau, giữ mũi trước trong nền.','Không để hai bàn chân nhập làm một.',7)
detail('Nâng tay thủ','Theo đường khuỷu lên ngực','Nâng từ hông, đón khuỷu tay trước khi nắm tay dừng.','Tránh cắt đúng khuỷu ở cuối.',8,st([[.6,1.05,1.46],[.6,1.57,1.46]],[[.1,1.06,.25],[.35,1.52,.22]],36))
detail('Khoảng hở thế thủ','Đọc khoảng trống giữa hai găng','Ngắm dọc đường đánh, giữ thấy mũi và cằm.','Hai găng không che cả hai mắt.',9,st([1.85,1.73,.26],[.35,1.72,.04],38))
detail('Chuyển nét tay lên mắt','Đổi chú ý từ lực sang ý định','Nội suy mặt phẳng nét từ găng tới mắt trong 25 khung, xem direct.js của Kian.','Cần bộ đệm độ sâu, chỉ đổi hướng ngắm sẽ không đổi nét.',10)
detail('Nín thở','Tạo khoảng im trước đòn','Giữ mặt gần, nhắm mắt 12–16 khung, mở trước chuyển góc.','Đừng cắt trước khi mắt mở.',11)
detail('Đường truyền lực','Thấy chân trụ và vai trong cùng khung','Từ góc cao xiên, xoay nhẹ khung theo vai.','Thấy hai mũi giày, không để đầu che tay.',12)
detail('Đón cú đấm','Đọc điểm dừng đòn thẳng','Dời khung theo hướng đánh trước khi tay duỗi hết.','Chừa khoảng trống sau nắm tay.',13)
detail('Thu quyền','Bộc lộ tay còn lại đang bảo vệ mặt','Bắt đầu ở nắm tay đã duỗi, lùi theo nhịp co khuỷu.','Không cho găng xuyên cằm.',14)
detail('Nhả căng chân mày','Kết thúc xung đột','Giữ cỡ mặt, buông mày, cho mắt chớp một lần.','So cỡ đầu ở hai đầu đường máy.',15)
detail('Buông tay sau đòn','Cho thấy nhân vật trở về bình tĩnh','Đón bàn tay hạ từ ngực tới hông, giữ khi ngón tay mở.','Cần nhịp tay 31,75–34,5 giây của Kian.',16,st([[1,1.63,1.3],[.9,.99,1.25]],[[.55,1.58,.24],[.15,.78,.41]],32,seconds=2.75))
detail('Xoay vai phát lực','Cho thấy vai dẫn cẳng tay','Đặt ngang vai từ phía sau chếch, giữ cổ áo làm mốc.','Soi đường may khi vai xoay.',13,st([-.85,1.91,1.1],[.19,1.63,.27],26))
detail('Chùng gối','Đọc lúc hạ trọng tâm','Máy tĩnh ngang đầu gối, giữ sàn làm chuẩn.','Khớp gối gập đúng phía.',6,st([.58,.51,1.94],[.32,.53,.12],36))
detail('Cú đấm hướng ống kính','Tạo cảm giác người xem đứng trước đòn','Dùng góc rộng, đặt máy ngoài tầm nắm tay và lệch 15 cm.','Kiểm tra khoảng hở với mặt phẳng cắt gần.',13,st([1.98,1.67,.38],[.5,1.66,.14],57))
detail('Khóa một mắt','Nhấn khoảnh khắc phát hiện chi tiết','Chỉ lấy một mắt và chân mày, giữ yên sau khi liếc.','Xem ở độ phân giải cuối, tránh lộ mép hình học.',4,st([.58,2.102,.07],[.17,2.1,.051],8))
transitions="""Cắt thẳng|Giữ nhịp thật|Đổi máy ở khung kế tiếp, blend 0.|Giữ trục, đổi rõ cỡ cảnh.
Chồng mờ|Gợi thời gian trôi|Hòa hai hình trong 12 khung.|Xem giữa đoạn để tránh chồng mắt.
Qua đen|Ngắt chương|Hạ sáng rồi lên hình trong 15 khung.|Giữ âm nền nếu vẫn cùng nơi.
Cắt theo động tác|Nối hai góc cùng một hành động|Cắt giữa pha vung tay, tiếp tục đúng pha ở góc mới.|Không lặp điểm chạm.
Nối hướng nhìn|Cho thấy điều vừa được phát hiện|Giữ ánh nhìn 4 khung rồi cắt sang vật ở cùng hướng.|Kiểm tra trái phải.
Đảo góc hội thoại|Chuyển sang người nghe|Luân phiên hai máy phía cùng trục, đổi vai gần.|Hai nhân vật nhìn vào nhau.
Nối hình dạng|Liên kết hai địa điểm|Đặt hai hình tròn cùng tâm và cỡ rồi cắt.|So đường viền hai khung.
Nối theo màu|Dẫn mắt bằng màu chủ đạo|Cho vật đỏ chiếm hình rồi mở bằng mảng đỏ ở cảnh mới.|So độ sáng hai bên.
Cắt nhảy thời gian|Rút ngắn việc lặp|Giữ khuôn hình, bỏ một đoạn giữa hai tư thế rõ khác biệt.|Dùng có chủ đích để người xem nhận ra thời gian nhảy.
Cắt xen chi tiết|Chỉ ra manh mối|Chèn cận vật 12–24 khung giữa hai toàn cảnh.|Vật đúng tay khi trở lại.
Cắt sang phản ứng|Nhấn hệ quả cảm xúc|Rời nguyên nhân ngay sau tiếng động, giữ gương mặt người nghe.|Chừa thời gian cho biểu cảm đổi.
Dựng song song|Theo hai tuyến đồng thời|Cắt A–B–A, giảm dần độ dài khi hai tuyến hội tụ.|Cho mỗi nơi một mốc riêng.
Cắt đột ngột tương phản|Đổi mạnh cường độ|Từ im tĩnh sang hành động lớn trong một khung.|Đo lại mức âm thanh.
Nối bằng vật che|Giấu đường cắt|Cho cột phủ kín hình, mở phía bên kia cùng vận tốc.|Kiểm tra mép phủ đủ bốn góc.
Nối quét máy|Nối hai nơi cùng hướng|Cắt ở đỉnh vận tốc của hai cú M19.|Cần khớp hướng và độ nhòe.
Đóng mở mống mắt|Khoanh điểm chú ý|Thu mặt nạ tròn về chi tiết rồi mở sang cảnh mới trong 18 khung.|Cần mặt nạ hậu kỳ.
Quét màn hình|Đổi không gian theo hướng|Dùng biên di động từ trái sang phải trong 10 khung.|Cần lớp ghép và cảnh thứ hai.
Chớp trắng|Nhấn chớp sáng duy nhất|Nâng sáng ngắn rồi hạ dần trong 8 khung.|Tránh nháy lặp, kiểm soát sáng.
Âm đến trước hình • J-cut|Dẫn đến nơi mới|Mở âm cảnh sau sớm 8 khung rồi mới đổi hình.|Tách lớp âm khỏi hình.
Âm kéo qua cảnh • L-cut|Giữ cảm xúc câu trước|Để giọng cũ tiếp tục 12 khung trên phản ứng mới.|Tránh chồng lời.
Dừng hình cuối cảnh|Đóng khoảnh khắc quyết định|Giữ khung trúng đòn 10 khung rồi cắt.|Phải giữ cả diễn xuất, không chỉ dừng máy.""".splitlines()
for i,line in enumerate(transitions):
 shot=st([2,1.52,3],H,41,transition=['cut','dissolve','dip'][i],blend=[0,12,15][i]) if i<3 else None
 add('T',*line.split('|'),shot,clip={0:3,1:16,2:12}.get(i),status='Cú đến' if shot else 'Dựng nhiều cú' if i<15 else 'Hậu kỳ')
assert len(rows)==len(set(r['id'] for r in rows))==108
meta='''---
ngày: 2026-12-17
loại: Thư viện camera
nguồn: Skill Đạo diễn camera và If Kungfu
tags: [camera, Three.js, Kian]
tóm tắt: 108 mục tra cứu gồm góc, đường máy, chi tiết diễn xuất và chuyển cảnh.
---
# Thư viện 108 kỹ thuật và tình huống quay

Xem [JSON](camera-108.json) để lấy trường shot và [CSV](camera-108.csv) để lọc theo nhóm. 90 mục có cấu hình. 18 mục T04–T21 là hướng dẫn dựng. Đây là các cách sử dụng và phối hợp kỹ thuật. Rig vẫn chỉ nhận cut, dissolve, dip. Mỗi mục có mã ổn định.

Đơn vị mét, Y lên, Kian cao khoảng 2,3 m hướng +X ở gốc. Dùng 24 fps. Thay Kian trong track và focus, đổi vị trí và tỉ lệ theo cảnh. Cú có track dùng độ lệch thế giới, cần nhân vật di chuyển. Cú có props hoặc nhiều người cần bố trí thêm. T02 và T03 cần một cú trước. Dữ liệu shot không chứa diễn xuất. F08 cần bộ đệm độ sâu và bộ dựng riêng của Kian. Clip liên quan chỉ minh họa nhịp nhân vật hoặc nguyên lý, có thể khác đường máy mẫu.

Khi được yêu cầu một cú máy, tìm mã, đọc guide và check, lấy shot nếu có, đổi id nếu dùng lặp. Dùng node camera-audit.cjs film.json rồi kiểm tra ảnh đầu, giữa, cuối và hai phía điểm cắt. Không coi kiểm tra số là duyệt hình.

'''
p=Path('camera-108')
p.with_suffix('.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
with p.with_suffix('.csv').open('w',encoding='utf-8-sig') as out:
 w=csv.DictWriter(out,fieldnames=rows[0]);w.writeheader()
 for r in rows:w.writerow({**r,'shot':json.dumps(r['shot'],ensure_ascii=False) if r['shot'] else ''})
with p.with_suffix('.md').open('w') as out:
 out.write(meta)
 for r in rows:
  if r['id'].endswith('01'):out.write('\n## '+r['group']+'\n')
  out.write('\n### {id} · {title}\n\n'.format(**r))
  for label,key in [('Ý đồ','goal'),('Dựng','guide'),('Kiểm tra','check')]:
   if r[key]!=r['title']:out.write('- **'+label+'** · '+r[key].rstrip('.')+'.\n')
  out.write('- '+r['status']+'\n')
print(len(rows),sum(bool(r['shot']) for r in rows))
times=[0]
for s in k:times.append(times[-1]+s['seconds'])
Path('Camera.html').write_text(Path('viewer.txt').read_text().replace('CATALOG',json.dumps(rows,ensure_ascii=False)).replace('MARKS',json.dumps(times)))
