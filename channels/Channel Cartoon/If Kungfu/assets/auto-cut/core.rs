// Frame Studio • 2026-12-17 • deterministic scene planner • offline wasm32
mod blocking;
use std::{cell::RefCell,fmt::Write};
thread_local! {
    static INPUT: RefCell<Vec<u8>> = RefCell::new(Vec::new());
    static OUTPUT: RefCell<String> = RefCell::new(String::new());
}
#[no_mangle]
pub extern "C" fn reserve(n:usize)->*mut u8{
    INPUT.with(|v| {let mut v=v.borrow_mut();v.resize(n,0);v.as_mut_ptr()})
}
#[no_mangle]
pub extern "C" fn size()->usize{OUTPUT.with(|v|v.borrow().len())}
fn fold(s:&str)->String{
    let mut buf=String::new();
    for ch in s.to_lowercase().chars(){
        buf.push(match ch {
            'à'|'á'|'ả'|'ã'|'ạ'|'ă'|'ắ'|'ằ'|'ẳ'|'ẵ'|'ặ'|'â'|'ấ'|'ầ'|'ẩ'|'ẫ'|'ậ'=>'a',
            'è'|'é'|'ẻ'|'ẽ'|'ẹ'|'ê'|'ế'|'ề'|'ể'|'ễ'|'ệ'=>'e',
            'ì'|'í'|'ỉ'|'ĩ'|'ị'=>'i',
            'ò'|'ó'|'ỏ'|'õ'|'ọ'|'ô'|'ố'|'ồ'|'ổ'|'ỗ'|'ộ'|'ơ'|'ớ'|'ờ'|'ở'|'ỡ'|'ợ'=>'o',
            'ù'|'ú'|'ủ'|'ũ'|'ụ'|'ư'|'ứ'|'ừ'|'ử'|'ữ'|'ự'=>'u',
            'ỳ'|'ý'|'ỷ'|'ỹ'|'ỵ'=>'y','đ'=>'d',c if c.is_alphanumeric()=>c,_=>' '
        });
    }
    format!(" {} ",buf.split_whitespace().collect::<Vec<_>>().join(" "))
}
fn score(sentence:&str,keys:&str)->usize{
    keys.split(';').map(|k|fold(k)).filter(|k|k.len()>2&&sentence.contains(k))
        .map(|k|k.len()).max().unwrap_or(0)
}
fn analyse(input:&str,speed:u32,by_line:u32)->String{
    let (text,files)=input.split_once('\0').unwrap_or((input,""));
    let shots:Vec<_>=include_str!("shots.tsv").lines().map(|s|s.split('|').collect::<Vec<_>>()).collect();
    let sounds:Vec<_>=include_str!("sfx.tsv").lines().map(|s|s.split('|').collect::<Vec<_>>()).collect();
    let mut out=String::new();
    let mut count=0;
    let mut music=[0usize;4];
    let mut begin=0;
    let mut cast=blocking::Cast::default();
    let mut place=0;
    let mut it=text.char_indices().peekable();
    while let Some((i,c))=it.next(){
        let next=it.peek().map(|p|p.1);
        if next.is_some() && c!='\n' && (by_line==1 || !".!?;。！？".contains(c) || !next.unwrap().is_whitespace()){continue}
        let end=i+c.len_utf8();
        let line=text[begin..end].trim();
        begin=end;
        if !line.chars().any(|c|c.is_alphanumeric()){continue}
        count+=1;
        if count>48{return "LIMIT".to_owned()}
        let sentence=fold(line);
        let mut pick=if count==1{16}else{[21,18,23,17,24][count%5]};
        let mut best=0;
        for (j,s) in shots.iter().enumerate(){
            let n=score(&sentence,s[4]);
            if n>best{best=n;pick=j}
        }
        for (j,name) in files.lines().enumerate(){
            let k=fold(name);
            if k.len()<6||matches!(k.as_str()," film "|" camera "|" master "|" picture "|" video "|" clip "|" demo "){continue}
            if sentence.contains(&k)&&k.len()>best{best=k.len();pick=shots.len()+j}
        }
        let last_place=place;
        if score(&sentence,"hải vân;đình mây;mist")>0{place=1}
        else if score(&sentence,"vân đài;sân võ;dojo;courtyard")>0{place=0}
        let named=cast.read(&sentence,last_place!=place);
        let actor=cast.lead;
        let other=cast.other;
        let right=cast.right as usize;
        let action=[12,13,4,5,6,7,2,3,10,14,15,1,8,9,11,0].iter().copied()
            .filter(|&i|score(&sentence,shots[i][4])>0).max_by_key(|&i|score(&sentence,shots[i][4]));
        let faceoff=other!=0 && score(&sentence,"đối mặt;face to face")>0 && !line.to_lowercase().contains("đôi mắt");
        let motion=if other!=0 && score(&sentence,"tung cú đấm;đấm thẳng;đấm vào;đấm trúng;tung đòn;phản đòn;phản công;punches;strikes")>0{12}
            else if other!=0 && score(&sentence,"thế thủ;thủ thế;vào tấn;guard")>0{7}
            else if faceoff{0}
            else if score(&sentence,"chạy;lao tới;run;runs;sprint")>0{17}
            else if score(&sentence,"đi bộ;đi tới;đi qua;đi dọc;walk;walks")>0{16}
            else{action.unwrap_or(0)};
        let reaction=blocking::response(&sentence,motion);
        let angle=if other!=0{blocking::camera(&sentence,motion)}else if score(&sentence,"toàn cảnh;wide shot")>0{0}
            else if score(&sentence,"góc cao;từ trên cao;overhead")>0{11}
            else if score(&sentence,"qua vai;over the shoulder")>0{1}
            else if score(&sentence,"vòng cung;xoay quanh;orbit")>0{8}
            else if score(&sentence,"cận mặt;close up")>0{2}
            else if motion>=16{16}else{motion};
        let known=(other!=0 && score(&sentence,"đối mặt;đứng trước;face to face;né;đỡ;phản đòn")>0)||action.is_some()||motion>=16||score(&sentence,"đứng;vân đài;hải vân;toàn cảnh;stands")>0;
        let mut fx=("-",0.0);let mut top=0;
        for s in &sounds{
            let n=score(&sentence,s[2]);
            if n>top{top=n;fx=(s[0],s[1].parse::<f64>().unwrap())}
        }
        if other!=0 && motion==12 {fx=match reaction{2=>("V14",0.32),3=>("V06",0.46),4=>("V01",0.46),_=>("V12",0.36)}}
        for (j,keys) in ["nhẹ nhàng;yên bình;bình minh;calm","căng thẳng;bóng tối;đêm;sợ;ánh mắt;tim đập;danger","đấm;đá xoay;xuất quyền;đánh nhau;ra đòn;nổ súng;fight;punch;punches;attack","buồn;khóc;chia tay;nước mắt;sad"].iter().enumerate(){
            if score(&sentence,keys)>0{music[j]+=1}
        }
        let base=if other!=0{if motion==12{1.45}else{2.15}}else if pick<shots.len(){let s=&shots[pick];s[3].parse::<f64>().unwrap()-s[2].parse::<f64>().unwrap()}else{3.0};
        let pace=match speed{1=>0.8,2=>1.23,_=>1.0};
        let d=(base.max(line.split_whitespace().count() as f64/3.5)*pace).clamp(base*0.5,base*2.);
        let line=line.replace(['\r','\t']," ");
        writeln!(out,"{pick}\t{d:.3}\t{}\t{}\t{}\t{actor}\t{place}\t{motion}\t{angle}\t{known}\t{other}\t{reaction}\t{right}\t{named}\t{line}",fx.0,fx.1,best).unwrap();
    }
    let genre=(0..4).max_by_key(|i|music[*i]).unwrap();
    let track=if music[genre]==0{"A005"}else{["A005","A007","A011","A002"][genre]};
    format!("{track}\n{out}")
}
#[no_mangle]
pub extern "C" fn plan(speed:u32,by_line:u32)->*const u8{
    INPUT.with(|v|OUTPUT.with(|o|{
        let mut out=o.borrow_mut();
        *out=analyse(std::str::from_utf8(&v.borrow()).unwrap_or(""),speed,by_line);
        out.as_ptr()
    }))
}
