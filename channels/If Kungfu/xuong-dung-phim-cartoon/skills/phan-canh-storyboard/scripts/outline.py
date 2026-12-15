"""Convert estimated 170 wpm cue boundaries to a contiguous frame budget."""
import csv,sys
def seconds(stamp):
 m,s=map(int,stamp.split(':'))
 if m<0 or not 0<=s<60:raise ValueError(stamp)
 return m*60+s
def main(source,target,fps):
 if fps<=0:raise ValueError(fps)
 rows=[];cursor=0;seen=set()
 with open(source,encoding='utf-8-sig') as stream:
  for r in csv.DictReader(stream):
   key='s%02d'%int(r['scene'])
   a,b=[seconds(r[k+'_170wpm'])*fps for k in ['start','end']]
   if a!=cursor or b<=a or key in seen:raise ValueError(key)
   rows.append([key,r['name'],int(r['words']),fps,a,b-1,b-a])
   cursor=b;seen.add(key)
 if not rows:raise ValueError('Empty outline')
 with open(target,'x',encoding='utf-8-sig',newline='') as out:
  w=csv.writer(out);w.writerow(['scene','name','words','fps','first_frame','last_frame','estimated_frames']);w.writerows(rows)
 print(len(rows),'scenes',cursor,'frames')
if __name__=='__main__':main(sys.argv[1],sys.argv[2],int(sys.argv[3]) if len(sys.argv)>3 else 24)
