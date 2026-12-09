// Chèn tư liệu thật vào engine HyperFrames/canvas của film (index.html). Dán SAU khai báo SH/shot, TRƯỚC `SH.sort(...)`.
// 1) khung video: <film>/clips/real-<k>/f_001.jpg... và CLIPN["real-<k>"]=N trong clips.js
// 2) ảnh tĩnh: <film>/images/<k>.jpg, nạp bằng IMG[k] (thêm vào danh sách tải ảnh)
const REAL=[ // id = câu bắt đầu; off = lệch giây; dur = số giây; kind 'v' video | 'p' ảnh
  // {id:'e1',off:0,dur:3.4,k:'tau-dau-bien',kind:'v',label:'Cảnh minh họa: tàu chở dầu'},
  // {id:'b1',off:0,dur:3.0,k:'eccles-building',kind:'p',label:'Ảnh tư liệu: Cục Dự trữ Liên bang Mỹ'},
];
function realOverlay(t){const o=REAL.find(o=>{const a=S[o.id].a-.15+(o.off||0);o._a=a;return t>=a&&t<a+o.dur});if(!o)return false;
  const p=t-o._a,fade=Math.min(seg(p,0,.25),1-seg(p,o.dur-.25,o.dur)),W2=W,H2=H;
  X.save();X.fillStyle='#0B0C0F';X.fillRect(0,0,W,H);X.globalAlpha=fade;X.filter='saturate(.88) contrast(1.04) sepia(.12) brightness(.96)';
  if(o.kind==='p'){const im=IMG[o.k];if(im){const z=1.04+.06*p/o.dur,s=Math.max(W/im.width,H/im.height)*z,w=im.width*s,h=im.height*s;X.drawImage(im,(W-w)/2-12*p,(H-h)/2,w,h)}}
  else{const im=frame('real-'+o.k,Math.min(p+(o.from||0),8.9));if(im)X.drawImage(im,0,0,W,H)}
  X.filter='none';const g=X.createLinearGradient(0,H*.62,0,H);g.addColorStop(0,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.55)');X.fillStyle=g;X.fillRect(0,H*.62,W,H*.38);
  X.restore();return true}
// 3) trong draw(t): bọc lệnh gọi cảnh bằng if(!realOverlay(t)). Khi chèn bằng script, BỎ các dòng chú thích
//    trước rồi mới thay chuỗi, để không thay nhầm vào chú thích. from = bỏ qua mấy giây đầu clip (tránh mở bằng khung tối).
// 4) phụ đề, chuyển cảnh mờ và logo giữ nguyên vì vẽ sau. Nhãn đặt góc trên phải để không đè phụ đề.
// 5) không phủ lên câu ngắn đang có biểu đồ/phép tính: mỗi đoạn chèn nên chừa ít nhất ~2 giây hình gốc.
