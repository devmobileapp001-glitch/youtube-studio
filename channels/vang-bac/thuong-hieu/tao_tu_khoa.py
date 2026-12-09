import csv,os,unicodedata
G=[]
def add(nhom,items): G.append((nhom,[i.strip() for i in items]))
def x(bases,mods,fmt='{b} {m}'): return [fmt.format(b=b,m=m) for b in bases for m in mods]
add('Giá hằng ngày', x(['giá vàng','giá bạc','giá vàng SJC','giá vàng nhẫn','giá vàng miếng','giá bạc miếng','giá vàng 9999'],['hôm nay','mới nhất','sáng nay','chiều nay','hôm qua','tuần này','tháng này','trong nước']))
add('Cây và chỉ', x(['giá vàng 1 chỉ','giá vàng 1 cây','giá vàng 5 chỉ','giá vàng nhẫn 1 chỉ','giá vàng SJC 1 cây','giá bạc 1 lượng'],['hôm nay','bao nhiêu tiền','tiền Việt','mua vào','bán ra'])+['1 cây vàng bằng mấy chỉ','1 chỉ vàng bao nhiêu gam','1 lượng vàng bao nhiêu gam','1 ounce vàng bằng bao nhiêu chỉ','1 cây vàng bao nhiêu ounce','đổi ounce ra chỉ vàng','quy đổi giá vàng thế giới ra tiền Việt','cách tính giá vàng theo chỉ','cách tính giá vàng theo cây','1 kg bạc bằng bao nhiêu lượng'])
add('Phân tích', x(['phân tích','nhận định','dự báo','đánh giá','cập nhật'],['giá vàng','giá bạc','giá vàng hôm nay','giá vàng tuần tới','giá vàng tháng tới','giá vàng thế giới','giá vàng SJC','giá vàng nhẫn','thị trường vàng','thị trường bạc','xu hướng vàng','giá vàng cuối năm']))
add('Tăng giảm và rủi ro', x(['giá vàng','giá bạc','vàng SJC','vàng nhẫn'],['tăng hay giảm','vì sao tăng','vì sao giảm','có giảm nữa không','có tăng nữa không','giảm sâu','tăng mạnh','biến động','rủi ro giảm giá','đỉnh lịch sử'])+['nguy cơ vàng giảm giá','nguy cơ vàng tăng nóng','rủi ro khi mua vàng','rủi ro khi mua bạc','mua vàng đỉnh lỗ bao nhiêu','đu đỉnh vàng','vàng lao dốc','vàng hồi phục','bạc lao dốc','bạc bật tăng'])
add('Mua bán', ['chênh lệch giá vàng mua bán','chênh lệch giá bạc mua bán','giá vàng mua vào bán ra','mua vàng bị lỗ','cách tính lỗ lãi khi mua vàng','mua vàng bao lâu thì hòa vốn','có nên hiểu giá mua vào là gì','giá bán ra là gì','bán vàng cần lưu ý gì','bán vàng mất hóa đơn','bán vàng khác tiệm có được không','tiền công vàng nhẫn','mua vàng lần đầu','kinh nghiệm mua vàng','kinh nghiệm bán vàng','lưu ý khi mua vàng nhẫn','lưu ý khi mua vàng miếng','lưu ý khi mua bạc miếng','mua vàng ở đâu cần hỏi gì','thanh toán mua vàng không dùng tiền mặt','thuế chuyển nhượng vàng miếng','mua vàng để dành','tích trữ vàng','tích trữ bạc','vàng nhẫn hay vàng miếng','vàng hay bạc','vàng hay gửi tiết kiệm','mua vàng dài hạn','mua vàng ngắn hạn','xếp hàng mua vàng'])
add('Trong nước và thế giới', x(['chênh lệch giá vàng','khoảng cách giá vàng'],['trong nước và thế giới','SJC và thế giới','vàng nhẫn và thế giới','vàng miếng và vàng nhẫn','giữa các thương hiệu'])+['vì sao vàng SJC đắt hơn thế giới','vì sao vàng Việt Nam đắt hơn thế giới','giá vàng thế giới quy đổi','giá vàng thế giới hôm nay','giá vàng thế giới tiền Việt','giá bạc thế giới hôm nay','giá bạc thế giới tiền Việt','biểu đồ giá vàng thế giới','biểu đồ giá bạc thế giới','lịch sử giá vàng','lịch sử giá vàng SJC','lịch sử giá bạc','giá vàng 10 năm qua','giá vàng năm ngoái','tỷ giá và giá vàng','Nghị định 232 về vàng','Nghị định 390 kinh doanh vàng','độc quyền vàng miếng','nhập khẩu vàng nguyên liệu','sàn vàng quốc gia','Ngân hàng Nhà nước và giá vàng','nguồn cung vàng miếng'])
add('Yếu tố tác động', x(['giá vàng và','giá bạc và'],['lãi suất Fed','đồng đô la','lạm phát Mỹ','chiến tranh','giá dầu','chứng khoán','lãi suất ngân hàng','tỷ giá USD','kinh tế thế giới','ngân hàng trung ương'])+['Fed tăng lãi suất vàng ra sao','Fed giảm lãi suất vàng ra sao','họp Fed và giá vàng','báo cáo việc làm Mỹ và giá vàng','CPI Mỹ và giá vàng','PCE và giá vàng','chỉ số đô la DXY','lợi suất trái phiếu Mỹ','ngân hàng trung ương mua vàng','Trung Quốc mua vàng','quỹ ETF vàng','dòng tiền vào vàng','Hội đồng Vàng thế giới','dự báo vàng của Goldman Sachs','eo biển Hormuz và giá vàng','địa chính trị và giá vàng','vàng là tài sản trú ẩn','nhu cầu bạc công nghiệp','bạc và pin mặt trời','tỷ lệ giá vàng và bạc'])
add('Câu hỏi người xem', ['giá vàng sắp tới ra sao','giá vàng thời gian tới','giá vàng đi đâu về đâu','giá bạc sắp tới ra sao','vàng còn tăng không','vàng bao giờ giảm','bạc có tiềm năng không','mua vàng lúc này rủi ro gì','giữ vàng hay bán cần xem gì','giá vàng ngày mai thế nào','vì sao giá vàng lên xuống','ai quyết định giá vàng','giá vàng được tính thế nào','giá bạc được tính thế nào','tại sao giá mua và bán vàng khác nhau','vàng SJC là gì','vàng 9999 là gì','vàng 24K và 18K khác gì','bạc 999 là gì','bạc thỏi và bạc trang sức'])
add('Định dạng và kênh', x(['giải thích giá vàng','video phân tích giá vàng','video phân tích giá bạc','kiến thức vàng'],['dễ hiểu','bằng biểu đồ','bằng số liệu','cho người mới'])+['que soi vàng bạc','que soi vàng','soi giá vàng','soi giá bạc','vàng bạc dễ hiểu','tin vàng bạc','bản tin vàng bạc','thị trường vàng Việt Nam','thị trường bạc Việt Nam','kinh tế dễ hiểu'])
seen=set(); rows=[]
for n,items in G:
    for k in items:
        if k=='có nên hiểu giá mua vào là gì': k='giá mua vào là gì'
        if k.lower() not in seen: seen.add(k.lower()); rows.append((k,n))
def nod(s): return ''.join(c for c in unicodedata.normalize('NFD',s.replace('đ','d').replace('Đ','D')) if unicodedata.category(c)!='Mn')
print('có dấu:',len(rows))
for k,n in list(rows):
    if len(rows)>=500: break
    u=nod(k)
    if u.lower() not in seen: seen.add(u.lower()); rows.append((u,'Không dấu'))
rows=rows[:500]; assert len(rows)==500
H=os.path.dirname(os.path.abspath(__file__))
with open(H+'/tu-khoa-500.csv','w',encoding='utf-8-sig',newline='') as f:
    w=csv.writer(f); w.writerow(['stt','keyword','group']); w.writerows((i,k,n) for i,(k,n) in enumerate(rows,1))
field=''
for k in ['que soi vàng bạc','phân tích giá vàng','phân tích giá bạc','giá vàng hôm nay','giá bạc hôm nay','dự báo giá vàng','nhận định giá vàng','giá vàng 1 chỉ','giá vàng 1 cây','vàng SJC','vàng nhẫn','bạc miếng','giá vàng thế giới','giá vàng tăng hay giảm','chênh lệch giá vàng','lãi suất Fed','mua vàng','giá bạc thế giới','thị trường vàng','tỷ lệ vàng bạc','vàng 9999']:
    if len(field+k+', ')<=500: field+=k+', '
field=field.rstrip(', ')
dl=os.path.expanduser('~/Downloads/que-soi-vang-bac-3-video')
with open(dl+'/tu-khoa-500.txt','w',encoding='utf-8') as f:
    f.write(f'Ô TỪ KHÓA KÊNH (YouTube giới hạn 500 ký tự), {len(field)} ký tự:\n{field}\n\n500 TỪ KHÓA THEO NHÓM (dùng để chọn đề tài, tiêu đề, tag)\n')
    last=None
    for k,n in rows:
        if n!=last: f.write(f'\n## {n}\n'); last=n
        f.write(k+'\n')
import shutil; shutil.copy(H+'/tu-khoa-500.csv',dl+'/tu-khoa-500.csv')
from collections import Counter
print(Counter(n for k,n in rows)); print(len(field)); print(field)
