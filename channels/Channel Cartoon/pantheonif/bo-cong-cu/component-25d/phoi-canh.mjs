const minus = (a, b) => a.map((n, i) => n - b[i]);
const dot = (a, b) => a.reduce((sum, n, i) => sum + n * b[i], 0);
const unit = v => { const length = Math.hypot(...v); return v.map(n => n / length); };
const cross = ([a,b,c], [d,e,f]) => [b*f-c*e, c*d-a*f, a*e-b*d];

export function perspective({eye, at, lens = 0.8, flat = 0, focus = 2}, width, height) {
  const forward = unit(minus(at, eye));
  const right = unit([forward[2], 0, -forward[0]]);
  const up = cross(forward, right);
  const focal = height * lens;
  const toView = point => {
    const local = minus(point, eye);
    return [dot(local, right), dot(local, up), dot(local, forward)];
  };
  const project = ([x,y,z]) => {
    const ppm = focal / (z * (1 - flat) + focus * flat);
    return { x: width / 2 + x * ppm, y: height / 2 - y * ppm, depth: z, ppm };
  };
  return {
    eye, toView, project,
    point(p) { const t = toView(p); return t[2] >= .08 ? project(t) : null; },
  };
}

export function shade(hex, t) {
  return '#' + hex.slice(1).match(/../g).map(code => {
    return Math.round(Math.max(0, Math.min(255, parseInt(code,16) * t))).toString(16).padStart(2,'0');
  }).join('');
}

function clipNear(points, near = .08) {
  const result = [];
  for (let i = 0; i < points.length; i++) {
    const a = points[i], b = points[(i+1) % points.length];
    if (a[2] >= near) result.push(a);
    if ((a[2] >= near) !== (b[2] >= near)) {
      const t = (near-a[2])/(b[2]-a[2]);
      result.push(a.map((n,j)=>n+(b[j]-n)*t));
    }
  }
  return result;
}

export function path(c, points) {
  c.beginPath(); c.moveTo(points[0].x, points[0].y);
  for (const p of points.slice(1)) c.lineTo(p.x,p.y);
  c.closePath();
}

export function layer(c, camera) {
  const list = [];
  function face(points, col, {edge, lit, alpha=1, bias=0} = {}) {
    const view = clipNear(points.map(camera.toView));
    if (view.length < 3) return;
    const depth = view.reduce((s,p)=>s+p[2],0)/view.length + bias;
    list.push({depth, draw() {
      const points = view.map(camera.project);
      path(c, points);
      c.globalAlpha = alpha;
      const top = Math.min(...points.map(p=>p.y)), bot = Math.max(...points.map(p=>p.y));
      if (lit && bot-top>2) {
        const grad = c.createLinearGradient(0,top,0,bot);
        grad.addColorStop(0,lit); grad.addColorStop(1,col); c.fillStyle=grad;
      } else c.fillStyle=col;
      c.fill();
      if (edge) { c.strokeStyle=edge; c.lineWidth=.9; c.stroke(); }
      c.globalAlpha=1;
    }});
  }
  function box([x,z,X,Z], y, Y, color, options = {}) {
    const p = (x,y,z) => [x,y,z];
    const [ex,ey,ez] = camera.eye;
    const defEdge = options.edge !== undefined ? options.edge : ((options.alpha ?? 1) >= .95 ? 'rgba(15,22,34,.16)' : undefined);
    const surface = (pts, factor) => {
      face(pts, shade(color,factor*.86), {
        lit: shade(color,factor*1.08), alpha: options.alpha, edge: defEdge,
      });
    };
    if (ey > Y) surface([p(x,Y,z),p(X,Y,z),p(X,Y,Z),p(x,Y,Z)],1.18);
    if (ey < y) surface([p(x,y,z),p(X,y,z),p(X,y,Z),p(x,y,Z)],.64);
    if (ex < x) surface([p(x,y,z),p(x,y,Z),p(x,Y,Z),p(x,Y,z)],1.07);
    if (ex > X) surface([p(X,y,z),p(X,y,Z),p(X,Y,Z),p(X,Y,z)],.77);
    if (ez < z) surface([p(x,y,z),p(X,y,z),p(X,Y,z),p(x,Y,z)],.96);
    if (ez > Z) surface([p(x,y,Z),p(X,y,Z),p(X,Y,Z),p(x,Y,Z)],.84);
  }
  function line(a,b,col,width=.02) {
    const p=camera.point(a), q=camera.point(b);
    if (!p || !q) return;
    list.push({depth:(p.depth+q.depth)/2-.005,draw(){
      c.beginPath(); c.moveTo(p.x,p.y); c.lineTo(q.x,q.y);
      c.lineWidth=Math.max(.8,(p.ppm+q.ppm)*width/2); c.strokeStyle=col; c.lineCap='round'; c.stroke();
    }});
  }
  function drawAt(point, fn, bias = 0) {
    const pixel = camera.point(point);
    if (pixel) list.push({depth:pixel.depth + bias,draw:()=>fn(pixel)});
  }
  function group(points, build, bias=0) {
    const view = clipNear(points.map(camera.toView));
    if (view.length < 3) return;
    const depth = view.reduce((sum,p)=>sum+p[2],0)/view.length+bias;
    const detail = layer(c,camera);
    build(detail);
    list.push({depth,draw:()=>detail.flush(false)});
  }
  return {context:c,camera,face,box,line,drawAt,group,flush(order=true) {
    if(order)list.sort((a,b)=>b.depth-a.depth);
    list.forEach(item=>item.draw());
    list.length=0;
  }};
}
