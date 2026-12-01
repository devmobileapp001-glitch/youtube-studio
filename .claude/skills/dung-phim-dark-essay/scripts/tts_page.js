// Dán NGUYÊN file này vào trang https://aistudio.google.com/generate-speech (javascript_tool), sau khi đã:
// chọn giọng Neno, đặt Style, và chạy tts_recv.py. Lấy các câu còn thiếu từ bộ nhận, đọc lần lượt, gửi file về.
// Xem tiến độ: JSON.stringify(window.__prog.slice(-3)). Dừng: window.__stop=true. Gặp QUOTA: đổi tài khoản Google rồi dán lại (chỉ đọc câu còn thiếu).
window.sleep = ms => new Promise(r => setTimeout(r, ms));
window.genLine = async (id, text) => {
  const t = document.querySelector('[aria-label="Speech block text"]'); if (!t) return id + ': no textarea';
  const prev = document.querySelector('audio')?.src || '';
  Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value').set.call(t, text);
  t.dispatchEvent(new Event('input', {bubbles: true})); t.dispatchEvent(new Event('change', {bubbles: true}));
  await sleep(600);
  const run = [...document.querySelectorAll('button')].find(b => /^Run/.test(b.innerText.trim())); if (!run) return id + ': no run';
  run.click(); let last = '', stable = 0;
  for (let k = 0; k < 120; k++) {
    await sleep(2000);
    if (/Quota limit/.test(document.body.innerText)) return id + ': QUOTA';
    const s = document.querySelector('audio')?.src || '';
    if (s !== prev && s.length > 30000) { if (s === last) { if (++stable >= 3) break; } else { stable = 0; last = s; } }
  }
  if (!last) return id + ': timeout';
  const r = await fetch(`http://127.0.0.1:18799/${id}.wav`, {method: 'POST', body: last});
  return id + ': ' + r.status;
};
window.__prog = []; window.__stop = false;
(async () => {
  const L = await (await fetch('http://127.0.0.1:18799/lines.json')).json();
  window.__prog.push('todo ' + L.length);
  for (const [id, t] of L) {
    if (window.__stop) break;
    let r; try { r = await genLine(id, t); } catch (e) { r = id + ': err ' + e; }
    if (/QUOTA/.test(r)) { window.__prog.push(r); break; }
    if (!/ 200/.test(r)) { await sleep(5000); try { r = await genLine(id, t); } catch (e) { r = id + ': err2 ' + e; } }
    window.__prog.push(r);
  }
  window.__prog.push('DONE');
})();
'started'
