// Static Pine Crossing mesh shading. Input from hd.py, RGB24 to stdout.
#include <cmath>
#include <cstdio>
#include <vector>
#include <algorithm>
#include <thread>
#include <atomic>
using namespace std;
struct V{float x,y,z;
V operator+(V b)const{return {x+b.x,y+b.y,z+b.z};}
V operator-(V b)const{return {x-b.x,y-b.y,z-b.z};}
V operator*(float b)const{return {x*b,y*b,z*b};}
float dot(V b)const{return x*b.x+y*b.y+z*b.z;}
};
struct M{float a[16];V operator*(V p)const{
return {p.x*a[0]+p.y*a[1]+p.z*a[2]+a[3],p.x*a[4]+p.y*a[5]+p.z*a[6]+a[7],p.x*a[8]+p.y*a[9]+p.z*a[10]+a[11]};}};
struct P{V p,c;};
struct Tri{V n;P v[3];};
struct Mesh{int lit;vector<Tri>tris;};
struct Projected{V p[3];Tri t;float lum;};
const int S=6144;vector<float> shadow(S*S,-1e6);
V sun;
V light(V p){return {S*.5f+174*(p.x-p.z*sun.x/sun.z),S*.5f+174*(p.y-p.z*sun.y/sun.z),p.z};}
template<class Func> void pixels(V *v,int x0,int x1,int y0,int y1,Func fn){
 V a=v[0],b=v[1],c=v[2];float det=(b.x-a.x)*(c.y-a.y)-(c.x-a.x)*(b.y-a.y);
 if(fabs(det)<1e-7)return;
 x0=max(x0,(int)floor(min({a.x,b.x,c.x})));x1=min(x1,(int)ceil(max({a.x,b.x,c.x})));
 y0=max(y0,(int)floor(min({a.y,b.y,c.y})));y1=min(y1,(int)ceil(max({a.y,b.y,c.y})));
 float ux=(c.y-a.y)/det,uy=(a.x-c.x)/det,vx=(a.y-b.y)/det,vy=(b.x-a.x)/det;
 for(int y=y0;y<y1;y++)for(int x=x0;x<x1;x++){
 float u=(x+.5f-a.x)*ux+(y+.5f-a.y)*uy,v=(x+.5f-a.x)*vx+(y+.5f-a.y)*vy,w=1-u-v;
 if(u>=0&&v>=0&&w>=0)fn(x,y,w,u,v);
 }}
float glow(V p,float r){float t=max(0.f,1-sqrtf(p.dot(p))/r);return t*t*(3-2*t);}
unsigned char lut[65536];
int main(int argc,char**argv){
 int W=atoi(argv[1]),H=W*9/16,start=atoi(argv[2]),end=atoi(argv[3]),N=atoi(argv[4]);
 for(int i=0;i<65536;i++){float x=i/65535.f;lut[i]=roundf(255*(x<.0031308?12.92*x:1.055*powf(x,1/2.4f)-.055));}
 FILE*f=fopen("/tmp/pine-model.bin","rb");if(!f)return 1;
 auto read=[&](auto &t){if(fread(&t,sizeof(t),1,f)!=1)exit(2);};
 read(sun);int count;read(count);vector<Mesh> objs(count);
 for(auto &m:objs){read(m.lit);int n;read(n);m.tris.resize(n);for(auto&t:m.tris)read(t);}
 vector<unsigned char> result(W*H*3);
 for(int frame=1;frame<=end;frame++){
 M cam;read(cam);vector<Projected> all;all.reserve(72000);
 constexpr int B=96;int nx=(W+B-1)/B,ny=(H+B-1)/B;
 vector<vector<int>> bins(nx*ny);
 for(auto &mesh:objs){M model;read(model);if(frame<start)continue;
 for(auto tri:mesh.tris){
  Projected q;V v[3],ls[3];bool fail=false;
  for(int j=0;j<3;j++){auto&p=tri.v[j].p;p=model*p;v[j]=cam*p;ls[j]=light(p);}
  if(frame==start&&mesh.lit)pixels(ls,0,S,0,S,[&](int x,int y,float a,float b,float c){auto &z=shadow[y*S+x];z=max(z,a*ls[0].z+b*ls[1].z+c*ls[2].z);});
  P clipped[6];int len=0;
  for(int j=0;j<3;j++){
   int h=(j+1)%3;P a=tri.v[j],b=tri.v[h];
   bool front=v[j].z<-.1f;
   if(front)clipped[len++]=a;
   if(front!=(v[h].z<-.1f)){
    float u=(-.1f-v[j].z)/(v[h].z-v[j].z);
    clipped[len++]={a.p+(b.p-a.p)*u,a.c+(b.c-a.c)*u};
   }
  }
  for(int piece=1;piece+1<len;piece++){
  tri.v[0]=clipped[0];tri.v[1]=clipped[piece];tri.v[2]=clipped[piece+1];
  for(int j=0;j<3;j++){v[j]=cam*tri.v[j].p;float d=-1/v[j].z;if(d<=0){fail=true;break;}q.p[j]={(.5f+v[j].x*d*28/36)*W*N,(H*.5f-v[j].y*d*W*28/36)*N,d};}
  if(fail)continue;
  q.t=tri;q.lum=mesh.lit?max(0.f,tri.n.dot(sun))*.81169f:-1.f;
  int i=all.size();all.push_back(q);
  V a=q.p[0],b=q.p[1],c=q.p[2];
  for(int y=max(0,int(min({a.y,b.y,c.y})/(B*N)));y<=min(ny-1,int(max({a.y,b.y,c.y})/(B*N)));y++)
  for(int x=max(0,int(min({a.x,b.x,c.x})/(B*N)));x<=min(nx-1,int(max({a.x,b.x,c.x})/(B*N)));x++)bins[y*nx+x].push_back(i);
 }}}
 if(frame<start)continue;
 atomic<int> next=0;
 auto worker=[&](){
 int D=B*N;vector<float>z(D*D);vector<V> col(D*D);
 while(true){int k=next++;if(k>=nx*ny)break;int x0=k%nx*D,y0=k/nx*D;
 fill(z.begin(),z.end(),0);fill(col.begin(),col.end(),V{});
 for(int i:bins[k]){
 auto &q=all[i];auto*p=q.t.v;
 pixels(q.p,x0,x0+D,y0,y0+D,[&](int x,int y,float a,float b,float c){
  int pos=(y-y0)*D+x-x0;
  a*=q.p[0].z;b*=q.p[1].z;c*=q.p[2].z;float d=a+b+c;if(d<=z[pos])return;z[pos]=d;
  a/=d;b/=d;c/=d;
  V color=p[0].c*a+p[1].c*b+p[2].c*c;
  if(q.lum>=0){V m=p[0].p*a+p[1].p*b+p[2].p*c;V s=light(m);
   float l=q.lum;if(s.x>=0&&s.y>=0&&s.x<S&&s.y<S&&shadow[int(s.y)*S+int(s.x)]>s.z+.014f)l=0;
   float g=glow(m-V{0,.55f,1.85f},2.63f)+glow(m-V{1.11f,-2.2f,1.4f},1.63f)+glow(m-V{-1.11f,-2.2f,1.4f},1.63f);
   color=V{color.x*(.48f+l),color.y*(.48f+l*.66f),color.z*(.48f+l*.52f)}+V{.49,.15,.018}*(.48f*g);
  }col[pos]=color;
 });}
 for(int y=0;y<D&&y+y0<H*N;y+=N)for(int x=0;x<D&&x+x0<W*N;x+=N){
 V sum={};for(int j=0;j<N;j++)for(int h=0;h<N;h++)sum=sum+col[(y+j)*D+x+h];
 int o=3*((y+y0)/N*W+(x+x0)/N);for(float v:{sum.x,sum.y,sum.z})result[o++]=lut[min(65535,int(v*(65535.f/(N*N))))];
 }}};
 vector<thread> pool;for(int i=0;i<7;i++)pool.emplace_back(worker);for(auto&t:pool)t.join();
 fwrite(result.data(),1,result.size(),stdout);fprintf(stderr,"%d\n",frame);
 }}
