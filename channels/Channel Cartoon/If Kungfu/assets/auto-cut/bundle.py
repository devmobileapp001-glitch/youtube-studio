from pathlib import Path
import json,base64,sys
d=Path(sys.argv[1])
if (d/'edit.js').read_text().find('// Frame Studio • script-to-timeline.')>=0:
 raise SystemExit('Đã tích hợp. Dùng refresh.py để cập nhật.')
sources={'k':('assets/auto-cut','Kian.mp4'),'v':('research/camera-van-dai','9-duong-may.mp4'),'y':('videos/van-dai-camera','Film.mp4'),'m':('assets/master-yun','master-yun.mp4')}
shots=[]
for row in Path('shots.tsv').read_text().splitlines():
 title,key,a,b,keywords=row.split('|')
 shots.append([title,*sources[key],float(a),float(b)])
def patch(file,pairs):
 p=d/file;s=p.read_text()
 for old,new in pairs:
  assert s.count(old)==1,old
  s=s.replace(old,new)
 p.write_text(s)
patch('index.html',[('<dialog id="tags">',Path('dialog.html').read_text()+'<dialog id="tags">'),('<section class="pool">','<section class="pool"><button id="autoOpen">✦　Dựng từ kịch bản</button>'),('<span id="message">','<button id="autoSrt" hidden title="Tải phụ đề riêng theo timeline">↓ SRT</button><span id="message">')])
patch('app.js',[
 ("const areas=[","ic.auto=ic.scripts\nlet autoRequest=null\nconst areas=["),
 ("home:'Tổng quan',","auto:'Dựng từ kịch bản',home:'Tổng quan',"),
 ("['scripts','pending','cut'","['scripts','auto','pending','cut'"),
 ("(k==='sounds'?'sounds':'nav')","(k==='sounds'?'sounds':k==='auto'?'auto':'nav')"),
 ("+btn('nav','Mở bàn dựng','cut','btn primary','cut')","+btn('nav','Bàn dựng','cut','btn','cut')+btn('auto','Dựng từ kịch bản','scripts','btn primary')"),
 ("if(showing===channel&&!requestedSource&&!wantAudio)return true","if(showing===channel&&!requestedSource&&!wantAudio&&!autoRequest)return true\n const request=autoRequest;autoRequest=null"),
 ("await editor.show(owner,src,audio)","await editor.show(owner,src,audio)\n  if(request&&!bench.hidden)await editor.scriptPanel(request.text)"),
 ("if(isFilm&&x.variants?.length)meta+=", "if(isScript)meta+=btn('fromScript','Dựng từ kịch bản','cut','btn primary')\n if(isFilm&&x.variants?.length)meta+="),
 ("const commands={","""const commands={
 auto:()=>{autoRequest={};go('cut')},
 fromScript:()=>{autoRequest={text:$('#text').value};modal.close();go('cut')},"""),
 ("if(location.hash==='#cast')", "if(location.hash==='#auto'){tab='cut';autoRequest={}}\nif(location.hash==='#cast')"),
 ("'hashchange',()=>{if(editorLink())","'hashchange',()=>{if(location.hash==='#auto')return commands.auto();if(editorLink())")])
patch('edit.js',[
 ("const source=src&&asset(src)","const source=src&&asset(src)"),
 ("const label=c=>asset(c.src)?.name||'Thiếu nguồn'","const label=c=>c.scene||asset(c.src)?.name||'Thiếu nguồn'"),
 ("$('name').value=project.name;", "$('autoSrt').hidden=!project.clips.some(c=>c.caption);$('name').value=project.name;"),
 ("inputs(['in','out','speed','gain','fadeIn','fadeOut',...(audio?['start']:[])])+","""(c.caption!==undefined?'<label>Phụ đề SRT<textarea id="captionEdit" rows="2">'+esc(c.caption)+'</textarea></label>':'')+inputs(['in','out','speed','gain','fadeIn','fadeOut',...(audio?['start']:[])])+"""),
 ("box.querySelectorAll('[data-key]').forEach","if($('captionEdit'))$('captionEdit').onchange=e=>edit(()=>c.caption=e.target.value)\n box.querySelectorAll('[data-key]').forEach")])
with (d/'edit.js').open('a') as f:
 f.write('\n'+Path('auto.js').read_text().replace('__WASM__',base64.b64encode(Path('core.wasm').read_bytes()).decode()).replace('__SOURCES__',json.dumps(shots,ensure_ascii=False)).replace('__SAMPLE__',json.dumps(Path('sample.txt').read_text().strip(),ensure_ascii=False)))
with (d/'edit.css').open('a') as f:f.write('\n'+Path('auto.css').read_text()+'''
#autoOpen{margin:10px 12px 0;background:#1c413e;color:#90f6db;border:1px solid #2a615b}
#autoSrt{padding:3px 9px;color:#8ce4d6}
''')
with (d/'INDEX.md').open('a') as f:f.write('\n- [Dựng từ kịch bản](http://127.0.0.1:4178/#auto) · [Mã Rust, trình dựng JS và hướng dẫn](../channels/Channel%20Cartoon/If%20Kungfu/assets/auto-cut/INDEX.md) · Bản nháp cục bộ, ghép video và âm thanh có sẵn.\n')
