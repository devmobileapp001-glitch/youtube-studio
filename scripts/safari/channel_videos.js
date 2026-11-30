// Đọc tất cả video đang hiện trên tab /videos của một kênh: id, tiêu đề, lượt xem, thời gian đăng, độ dài
(() => {
  const out = [], seen = new Set();
  document.querySelectorAll('ytd-rich-item-renderer, ytd-grid-video-renderer, yt-lockup-view-model').forEach(r => {
    const a = r.querySelector('a[href*="/watch?v="]'); if (!a) return;
    const m = a.href.match(/v=([\w-]{11})/); if (!m || seen.has(m[1])) return; seen.add(m[1]);
    const lines = r.innerText.split('\n').map(s => s.trim()).filter(Boolean);
    const title = (r.querySelector('#video-title, h3, [title]')||{}).textContent?.trim() || lines.find(s => s.length > 12) || '';
    const views = lines.find(s => /views?|lượt xem/i.test(s) || /^[\d.,]+\s*(N|Tr|K|M|B|Tỷ)?$/.test(s)) || '';
    const age = lines.find(s => /ago|trước/i.test(s)) || '';
    const dur = lines.find(s => /^\d{1,2}:\d{2}(:\d{2})?$/.test(s)) || '';
    out.push({ id: m[1], title, views, age, dur });
  });
  return JSON.stringify(out);
})()
