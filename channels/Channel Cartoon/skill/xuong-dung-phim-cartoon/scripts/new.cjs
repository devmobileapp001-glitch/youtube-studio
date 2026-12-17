// 2026-12-14 · If Kungfu · Create a film project without replacing any existing files.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process')
const [target,style='court']=process.argv.slice(2)
if(!target)throw Error('node new.cjs <new-project> [court|pavilion]')
const out=path.resolve(target),skill=id=>path.resolve(__dirname,'../skills',id)
execFileSync(process.execPath,[path.join(skill('dung-boi-canh-3d'),'scripts/create.cjs'),out,style],{stdio:'inherit'})
fs.cpSync(path.join(skill('ve-nhan-vat-svg'),'assets'),path.join(out,'actors'),{recursive:true})
fs.cpSync(path.join(skill('dao-dien-camera'),'assets'),out,{recursive:true,errorOnExist:true,force:false})
for(const [id,file] of Object.entries({'dao-cu-tuong-tac':'props.js','dong-bo-loi-thoai':'dialogue.py','mo-phong-moi-truong':'wind.js','do-hoa-minh-hoa':'graphics.js','dien-xuat-nhan-vat':'acting.js','bien-dao-hanh-dong':'motion.js','hieu-ung-vfx':'effects.js','anh-sang-chinh-mau':'lighting.js','am-thanh-long-tieng':'mix.py','kiem-tra-video':'qa.py'})){
 fs.copyFileSync(path.join(skill(id),'scripts',file),path.join(out,file),fs.constants.COPYFILE_EXCL)
}
console.log('cd '+JSON.stringify(out)+' && node film.cjs review')
