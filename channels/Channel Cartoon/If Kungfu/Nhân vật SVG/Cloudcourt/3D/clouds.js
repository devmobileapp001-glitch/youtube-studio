// Periodic multiscale 3D field shared by the web volume and the GLB preview.
function weather(){
 const N=128,D=new Float32Array(N**3)
 let seed=427
 const rand=()=>((seed=seed*16807%2147483647)/2147483647)
 for(let n=4;n<=128;n*=2){
  const f=Float32Array.from({length:n**3},rand),mask=n-1
  const t=Float32Array.from({length:N},(_,i)=>{let v=i*n/N%1;return v*v*(3-2*v)})
  const amp=.451*(4/n)**.80
  let l=0
  for(let z=0;z<N;z++){
   let k=z*n/N|0,Z=k*n*n,Z1=((k+1)&mask)*n*n
   for(let y=0;y<N;y++){
    let j=y*n/N|0,Y=j*n,Y1=((j+1)&mask)*n
    for(let x=0;x<N;x++){
     let i=x*n/N|0,h=(i+1)&mask,a=t[x],b=t[y],c=t[z]
     const lo=((1-a)*f[Z+Y+i]+a*f[Z+Y+h])*(1-b)+((1-a)*f[Z+Y1+i]+a*f[Z+Y1+h])*b
     const hi=((1-a)*f[Z1+Y+i]+a*f[Z1+Y+h])*(1-b)+((1-a)*f[Z1+Y1+i]+a*f[Z1+Y1+h])*b
     D[l++]+=amp*((1-c)*lo+c*hi)
    }
   }
  }
 }
 return Uint8Array.from(D,v=>Math.min(255,Math.max(0,Math.round(v*255))))
}
function cloudPass(T,R,scene,cam){
 const tex=new T.Data3DTexture(weather(),128,128,128)
 tex.format=T.RedFormat;tex.minFilter=tex.magFilter=T.LinearFilter
 tex.wrapS=tex.wrapT=tex.wrapR=T.RepeatWrapping;tex.needsUpdate=true
 const target=new T.WebGLRenderTarget(1,1,{samples:4,depthTexture:new T.DepthTexture(1,1)})
 target.texture.colorSpace=T.SRGBColorSpace
 const composite=new T.Scene(),ortho=new T.OrthographicCamera(-1,1,1,-1,0,1)
 const mat=new T.ShaderMaterial({
  uniforms:{field:{value:tex},backgroundMap:{value:target.texture},depthMap:{value:target.depthTexture},invProj:{value:cam.projectionMatrixInverse},worldMat:{value:cam.matrixWorld}},
  depthTest:false,depthWrite:false,
  vertexShader:`varying vec2 vUv;
   void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,
  fragmentShader:`
   uniform highp sampler3D field;
   uniform sampler2D backgroundMap,depthMap;
   uniform mat4 invProj,worldMat;
   varying vec2 vUv;
   float n(vec3 p){return texture(field,p).r;}
   float density(vec3 p,bool upper){
    float h=upper?(p.y-17.)/6.8:(p.y+8.)/7.6;
    vec3 q=p*(upper?vec3(.010,.017,.012):vec3(.017,.024,.018));
    float bank=n(q)+.32*(n(q*3.81+.18)-.5)+.145*(n(q*10.7)-.5);
    float fade=upper?smoothstep(32.,45.,length(p.xz)):1.;
    float curve=upper?max(h*.23,-h*.52):abs(h)*.225;
    fade*=upper?1.-smoothstep(23.,25.,p.y):1.-smoothstep(-3.5,-.6,p.y);
    return clamp((bank-(upper?.448:.348)-curve)*5.1,0.,1.)*fade;
   }
   vec3 sunDir=normalize(vec3(-.23,.29,-1.));
   vec4 march(vec3 eye,vec3 dir,float limit,bool upper){
    vec2 bounds=upper?vec2(13.,25.):vec2(-16.,.4);
    vec2 t=(bounds-eye.y)/dir.y;
    float start=max(0.,min(t.x,t.y)),end=min(limit,max(t.x,t.y));
    if(end<=start)return vec4(0.);
    float stride=(end-start)/56.;
    float jitter=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
    float trans=1.;vec3 sum=vec3(0.);
    float glow=pow(max(dot(dir,sunDir),0.),12.);
    for(int i=0;i<56;i++){
     float d=start+(float(i)+jitter)*stride;
     vec3 p=eye+d*dir;
     float den=density(p,upper);
     if(den<.004)continue;
     float occ=.67*den+.66*density(p+sunDir*.92,upper)+.71*density(p+sunDir*2.65,upper)+.53*density(p+sunDir*5.7,upper);
     float light=exp(-1.43*occ);
     float level=upper?smoothstep(13.,22.,p.y):smoothstep(-12.,-2.,p.y);
     vec3 shade=mix(vec3(.255,.22,.38),vec3(.9,.62,.57),.14+.66*level);
     vec3 lit=mix(shade,vec3(1.29,1.03,.79),light);
     lit+=vec3(1.,.71,.4)*glow*(.10+.44*light);
     lit=mix(lit,vec3(1.,.759,.60),smoothstep(26.,120.,d)*.45);
     float a=1.-exp(-den*stride*(upper?.76:1.13));
     sum+=trans*a*lit;trans*=1.-a;
     if(trans<.007)break;
    }
    return vec4(sum,1.-trans);
   }
   void main(){
    vec4 q=invProj*vec4(vUv*2.-1.,texture2D(depthMap,vUv).r*2.-1.,1.);
    vec3 ray=mat3(worldMat)*(q.xyz/q.w),dir=normalize(ray),eye=worldMat[3].xyz;
    vec3 base=texture2D(backgroundMap,vUv).rgb;
    float farT=min(length(ray),114.);
    vec4 sea=march(eye,dir,farT,false);
    vec4 cumulus=march(eye,dir,farT,true);
    base=sea.rgb+base*(1.-sea.a);
    gl_FragColor=vec4(cumulus.rgb+base*(1.-cumulus.a),1.);
    #include <colorspace_fragment>
   }`})
 composite.add(new T.Mesh(new T.PlaneGeometry(2,2),mat))
 const size=new T.Vector2()
 return ()=>{
  R.getDrawingBufferSize(size);target.setSize(size.x,size.y)
  R.setRenderTarget(target);R.render(scene,cam)
  R.setRenderTarget(null);R.render(composite,ortho)
 }
}
