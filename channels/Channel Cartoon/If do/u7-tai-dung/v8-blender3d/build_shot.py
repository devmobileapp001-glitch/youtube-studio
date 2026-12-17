# build_shot.py — v8: dựng shot 02:40 bằng Blender 3D thật + ảnh thiết kế Codex
# Chạy: Blender -b -P build_shot.py -- <thư mục ra> [F0 F1]
import bpy, bmesh, math, sys, os
import numpy as np
from mathutils import Vector, Euler

HERE = os.path.dirname(os.path.abspath(__file__))
TEX = os.path.join(HERE, 'tex')
argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
OUT = argv[0] if argv else os.path.join(HERE, 'out')
F0 = int(argv[1]) if len(argv) > 1 else 1
F1 = int(argv[2]) if len(argv) > 2 else 93
FPS = 30

def lin(c):  # sRGB -> tuyến tính
    return tuple((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
def hexc(h):
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4))

# ---------- dọn cảnh ----------
bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
try:
    sc.render.engine = 'BLENDER_EEVEE'
except TypeError:
    sc.render.engine = 'BLENDER_EEVEE_NEXT'
sc.render.resolution_x, sc.render.resolution_y = 1920, 1080
sc.render.fps = FPS
sc.frame_start, sc.frame_end = F0, F1
sc.view_settings.view_transform = 'Standard'
sc.view_settings.look = 'None'
sc.eevee.taa_render_samples = 32
try: sc.eevee.use_shadows = True
except Exception: pass
sc.render.image_settings.file_format = 'PNG'
sc.render.filepath = os.path.join(OUT, 'f_')
world = bpy.data.worlds.new('W'); sc.world = world
world.use_nodes = True
world.node_tree.nodes['Background'].inputs[1].default_value = 0.0

def img(name):
    p = os.path.join(TEX, name)
    im = bpy.data.images.load(p, check_existing=True)
    im.alpha_mode = 'STRAIGHT'
    return im

def sock(node, name, typ=None, out=False):
    for s in (node.outputs if out else node.inputs):
        if s.name == name and (typ is None or s.type == typ) and s.enabled:
            return s
    raise KeyError(name)

# ---------- vật liệu ----------
def material(name, color=None, image=None, uv=True, tint=(0.62, 0.55, 0.80), toon=True,
             alpha=False, mapping=None, haze=0.0, haze_col=(0.85, 0.64, 0.71)):
    """Toon 2 bậc: vùng khuất = màu × tint (tím lạnh). color/tint là sRGB."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; N = nt.nodes; L = nt.links; N.clear()
    out = N.new('ShaderNodeOutputMaterial')
    emi = N.new('ShaderNodeEmission')
    if image is not None:
        tx = N.new('ShaderNodeTexImage'); tx.image = image; tx.interpolation = 'Cubic'
        if mapping is not None:
            tc = N.new('ShaderNodeTexCoord'); mp = N.new('ShaderNodeMapping')
            mp.inputs['Scale'].default_value = mapping
            L.new(sock(tc, 'Object', out=True), mp.inputs['Vector'])
            L.new(mp.outputs['Vector'], tx.inputs['Vector'])
            tx.extension = 'REPEAT'
        else:
            tx.extension = 'EXTEND'
        base = tx.outputs['Color']
    else:
        rgb = N.new('ShaderNodeRGB'); rgb.outputs[0].default_value = (*lin(color), 1)
        base = rgb.outputs[0]
    col = base
    if toon:
        dif = N.new('ShaderNodeBsdfDiffuse')
        s2r = N.new('ShaderNodeShaderToRGB'); L.new(dif.outputs[0], s2r.inputs[0])
        bw = N.new('ShaderNodeRGBToBW'); L.new(s2r.outputs['Color'], bw.inputs[0])
        ramp = N.new('ShaderNodeValToRGB'); ramp.color_ramp.interpolation = 'CONSTANT'
        ramp.color_ramp.elements[0].position = 0.0
        ramp.color_ramp.elements[0].color = (*lin(tint), 1)
        ramp.color_ramp.elements[1].position = 0.04
        ramp.color_ramp.elements[1].color = (1, 1, 1, 1)
        L.new(bw.outputs[0], ramp.inputs[0])
        mul = N.new('ShaderNodeVectorMath'); mul.operation = 'MULTIPLY'
        L.new(base, mul.inputs[0]); L.new(ramp.outputs['Color'], mul.inputs[1])
        col = mul.outputs[0]
    if haze > 0:
        hz = N.new('ShaderNodeMix'); hz.data_type = 'RGBA'
        hz.inputs[0].default_value = haze
        L.new(col, sock(hz, 'A', 'RGBA')); sock(hz, 'B', 'RGBA').default_value = (*lin(haze_col), 1)
        col = sock(hz, 'Result', 'RGBA', out=True)
    L.new(col, emi.inputs['Color'])
    if alpha and image is not None:
        tr = N.new('ShaderNodeBsdfTransparent'); mix = N.new('ShaderNodeMixShader')
        L.new(tx.outputs['Alpha'], mix.inputs[0])
        L.new(tr.outputs[0], mix.inputs[1]); L.new(emi.outputs[0], mix.inputs[2])
        L.new(mix.outputs[0], out.inputs['Surface'])
        try: m.surface_render_method = 'DITHERED'
        except Exception: m.blend_method = 'HASHED'
    else:
        L.new(emi.outputs[0], out.inputs['Surface'])
    return m

def ink_mat():
    m = bpy.data.materials.new('ink'); m.use_nodes = True
    N = m.node_tree.nodes; N.clear()
    o = N.new('ShaderNodeOutputMaterial'); e = N.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = (*lin(hexc('#3a2433')), 1)
    # viền không được đổ bóng lên chính khối của nó
    lp = N.new('ShaderNodeLightPath'); tr = N.new('ShaderNodeBsdfTransparent'); mx = N.new('ShaderNodeMixShader')
    Lk = m.node_tree.links
    Lk.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); Lk.new(e.outputs[0], mx.inputs[1]); Lk.new(tr.outputs[0], mx.inputs[2])
    Lk.new(mx.outputs[0], o.inputs['Surface'])
    try: m.surface_render_method = 'DITHERED'
    except Exception: pass
    m.use_backface_culling = True
    try: m.use_backface_culling_shadow = True
    except Exception: pass
    return m
INK = ink_mat()

def outline(ob, th=0.012):
    ob.data.materials.append(INK)
    md = ob.modifiers.new('ink', 'SOLIDIFY')
    md.thickness = th; md.offset = 1; md.use_flip_normals = True
    md.material_offset = len(ob.data.materials) - 1
    md.use_rim = False
    md.use_quality_normals = True

def link(ob):
    sc.collection.objects.link(ob); return ob

def card(name, image_name, height, loc, rot_z=0.0, toon=False, haze=0.0, shadow=False):
    """Tấm ảnh thiết kế (nền trong suốt) đứng thẳng, chân ở z của loc."""
    im = img(image_name); w, h = im.size
    W = height * w / h
    me = bpy.data.meshes.new(name)
    me.from_pydata([(-W/2, 0, 0), (W/2, 0, 0), (W/2, 0, height), (-W/2, 0, height)], [], [(0, 1, 2, 3)])
    uvl = me.uv_layers.new()
    for i, uv in enumerate([(0, 0), (1, 0), (1, 1), (0, 1)]): uvl.data[i].uv = uv
    ob = link(bpy.data.objects.new(name, me))
    ob.location = loc; ob.rotation_euler = (0, 0, rot_z)
    ob.data.materials.append(material(name + '_m', image=im, toon=toon, alpha=True, haze=haze))
    ob.visible_shadow = shadow
    return ob

# ---------- máy quay + nắng ----------
cam_d = bpy.data.cameras.new('cam'); cam_d.lens = 40; cam_d.sensor_width = 36
cam_d.clip_start = 0.1; cam_d.clip_end = 400
cam = link(bpy.data.objects.new('cam', cam_d)); sc.camera = cam
cam.rotation_euler = (math.radians(88.5), 0, 0)
for f, lens, x in [(1, 40.0, 0.0), (93, 41.7, 0.06)]:
    cam_d.lens = lens; cam_d.keyframe_insert('lens', frame=f)
    cam.location = (x, -16.0, 2.3); cam.keyframe_insert('location', frame=f)
for fc in cam_d.animation_data.action.fcurves if cam_d.animation_data.action and hasattr(cam_d.animation_data.action, 'fcurves') else []:
    for k in fc.keyframe_points: k.interpolation = 'LINEAR'

ldir = Vector((0.87, 0.50, -0.16)).normalized()   # hướng tia nắng (đi tới)
sun_d = bpy.data.lights.new('sun', 'SUN'); sun_d.energy = 6.0; sun_d.angle = math.radians(0.6)
try: sun_d.shadow_maximum_resolution = 0.002
except Exception: pass
sun = link(bpy.data.objects.new('sun', sun_d))
sun.rotation_euler = (-ldir).to_track_quat('Z', 'Y').to_euler()

# ---------- trời ----------
sky = card('sky', 'sky.png', 52.0, (0, 80, -5.8))
sky.scale = (1.0, 1, 1)

# ---------- mặt đất ----------
me = bpy.data.meshes.new('ground')
me.from_pydata([(-60, -30, 0), (60, -30, 0), (60, 14, 0), (-60, 14, 0)], [], [(0, 1, 2, 3)])
ground = link(bpy.data.objects.new('ground', me))
ground.data.materials.append(material('ground_m', image=img('ground.png'), mapping=(0.22, 0.22, 0.22),
                                      tint=(0.80, 0.70, 0.88)))
# mép cao nguyên: dải cỏ xa
me = bpy.data.meshes.new('edge')
me.from_pydata([(-60, 13.9, 0), (60, 13.9, 0), (60, 14.2, 0.18), (-60, 14.2, 0.18)], [], [(0, 1, 2, 3)])
edge = link(bpy.data.objects.new('edge', me))
edge.data.materials.append(material('edge_m', color=hexc('#c99a8f'), tint=(0.8, 0.7, 0.88)))

# ---------- tảng đá: lưới 3D dựng từ 2 góc nhìn (trước + cạnh) ----------
def alpha_of(image):
    w, h = image.size
    px = np.empty(w * h * 4, dtype=np.float32); image.pixels.foreach_get(px)
    return px.reshape(h, w, 4)[::-1, :, 3]       # hàng 0 = trên cùng
imF, imS = img('stone_0.png'), img('stone_1.png')
aF, aS = alpha_of(imF) > 0.5, alpha_of(imS) > 0.5
WF, H = imF.size[0], imF.size[1]; WS = imS.size[0]
rows = np.where(aF.any(1))[0]; rtop, rbot = rows[0], rows[-1]
SZ = 5.0 / (rbot - rtop)          # mét / pixel
SXF, SYS = SZ * 1.40, SZ * 1.70    # giãn ngang cho giống tỉ lệ khối đá gốc
XC, YC = 1.05, 0.0
cxF = (np.where(aF[rbot - 5])[0].min() + np.where(aF[rbot - 5])[0].max()) / 2
cyS = (np.where(aS[rbot - 5])[0].min() + np.where(aS[rbot - 5])[0].max()) / 2
def wx(col): return (col - cxF) * SXF + XC
def wy(col): return (col - cyS) * SYS + YC
def ucol_x(x): return ((x - XC) / SXF + cxF) / WF
def ucol_y(y): return ((y - YC) / SYS + cyS) / WS

bm = bmesh.new(); uvl = bm.loops.layers.uv.new()
rings = []
sample_rows = list(np.linspace(rtop + 14, rbot, 40).astype(int))
for r in sample_rows:
    fx = np.where(aF[r])[0]; sy = np.where(aS[r])[0]
    if len(fx) < 2 or len(sy) < 2: continue
    xl, xr = wx(fx.min()), wx(fx.max()); y0, y1 = wy(sy.min()), wy(sy.max())
    c = min(0.14, 0.18 * (xr - xl), 0.18 * (y1 - y0))
    z = (rbot - r) * SZ
    pts = [(xl + c, y0), (xr - c, y0), (xr, y0 + c), (xr, y1 - c), (xr - c, y1), (xl + c, y1), (xl, y1 - c), (xl, y0 + c)]
    rings.append(([bm.verts.new((x, y, z)) for x, y in pts], r))
rings.reverse()   # từ dưới lên
FACE_KIND = ['F', 'C', 'S', 'C', 'B', 'C', 'S', 'C']
for (ra, rowa), (rb, rowb) in zip(rings[:-1], rings[1:]):
    for k in range(8):
        k2 = (k + 1) % 8
        f = bm.faces.new((ra[k], ra[k2], rb[k2], rb[k]))
        kind = FACE_KIND[k]
        f.material_index = 0 if kind in 'FB' else 1
        for lp in f.loops:
            v = lp.vert.co; row = rowa if lp.vert in ra else rowb
            vv = 1 - row / H
            if kind in 'FB': u = ucol_x(v.x)
            else: u = ucol_y(v.y)
            lp[uvl].uv = (u, vv)
# nắp trên
top, trow = rings[-1]
cen = bm.verts.new((sum(v.co.x for v in top) / 8, sum(v.co.y for v in top) / 8, top[0].co.z + 0.05))
for k in range(8):
    f = bm.faces.new((top[k], top[(k + 1) % 8], cen)); f.material_index = 0
    for lp in f.loops:
        lp[uvl].uv = (ucol_x(lp.vert.co.x), 1 - (trow + 6) / H)
bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
bm.normal_update()
print('STONE front normal', [tuple(round(c,2) for c in f.normal) for f in bm.faces if f.material_index==0][:3])
me = bpy.data.meshes.new('stone'); bm.to_mesh(me); bm.free()
for p in me.polygons: p.use_smooth = False
stone = link(bpy.data.objects.new('stone', me))
stone.rotation_euler = (0, 0, math.radians(-24))
stone.data.materials.append(material('stone_front', image=imF, tint=(0.52, 0.48, 0.74)))
stone.data.materials.append(material('stone_side', image=imS, tint=(0.60, 0.54, 0.80)))
outline(stone, 0.035)

# ---------- cây, nhà, tre: tấm ảnh thiết kế đặt trong không gian 3D ----------
card('tree', 'tree_0.png', 4.9, (-4.3, 1.2, -0.05), haze=0.04)
hf = card('house_front', 'house_0.png', 3.6, (-8.6, 5.0, 0), haze=0.12)
hw = 3.6 * img('house_0.png').size[0] / img('house_0.png').size[1]
hs_h = 3.6 * img('house_1.png').size[1] / img('house_0.png').size[1]
hs = card('house_side', 'house_1.png', hs_h, (-8.6 + hw / 2 - 0.25, 5.0 + 1.6, 0), rot_z=math.radians(90), haze=0.12)
for i, (x, y, hgt, flip) in enumerate([(-9.5, 10.5, 10.5, 1), (-6.6, 12.0, 11.5, -1), (-12.5, 9.0, 11, 1), (-3.8, 14.0, 9.5, 1)]):
    b = card(f'bamboo{i}', 'bamboo_0.png', hgt, (x, y, -0.1), haze=0.30 + 0.04 * i)
    b.scale.x = flip

# bóng tre ngoài khung (không hiện trên hình, chỉ đổ bóng vệt dài qua tiền cảnh)
for i, (x, y) in enumerate([(-15, -13.5), (-15.5, -11.2), (-14.6, -9.0), (-16, -7.4), (-15, -5.2), (-17, -15.5)]):
    bpy.ops.mesh.primitive_cylinder_add(radius=0.12, depth=12, location=(x, y, 6))
    o = bpy.context.active_object; o.name = f'bamboo_shadow{i}'
    o.visible_camera = False

# ---------- nhân vật (thiết kế riêng, theo sheet Codex) ----------
SKIN, TOP, JEANS, METAL, SHOE = hexc('#ece4f2'), hexc('#2f8a62'), hexc('#26305a'), hexc('#6f6b78'), hexc('#f4f2f4')
M = {k: material('hero_' + k, color=c, tint=(0.66, 0.58, 0.84)) for k, c in
     [('skin', SKIN), ('top', TOP), ('jeans', JEANS), ('metal', METAL), ('shoe', SHOE)]}

def empty(name, parent=None, loc=(0, 0, 0)):
    e = link(bpy.data.objects.new(name, None)); e.empty_display_size = 0.05
    e.parent = parent; e.location = loc; return e

def mesh_obj(name, bm, mat, parent, loc=(0, 0, 0), th=0.016):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = link(bpy.data.objects.new(name, me)); o.parent = parent; o.location = loc
    o.data.materials.append(mat); outline(o, th); return o

def capsule(L, r0, r1=None, seg=20):
    """Ống bo tròn hai đầu, chạy từ (0,0,0) xuống (0,0,-L)."""
    r1 = r0 if r1 is None else r1
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=False, segments=seg, radius1=r0, radius2=r1, depth=L,
                          matrix=__import__('mathutils').Matrix.Translation((0, 0, -L / 2)))
    for r, z in [(r0, 0), (r1, -L)]:
        bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=12, radius=r,
                                  matrix=__import__('mathutils').Matrix.Translation((0, 0, z)))
    return bm

def ellipsoid(sx, sy, sz, cz=0.0, cy=0.0):
    from mathutils import Matrix
    bm = bmesh.new()
    mat = Matrix.Translation((0, cy, cz)) @ Matrix.Diagonal((sx, sy, sz, 1))
    bmesh.ops.create_uvsphere(bm, u_segments=28, v_segments=16, radius=1.0, matrix=mat)
    return bm

root = empty('hero_root'); root.scale = (0.92, 0.92, 0.92)
pelvis = empty('pelvis', root, (0, 0, 0.90))
mesh_obj('hips', ellipsoid(0.17, 0.12, 0.11, 0.0), M['jeans'], pelvis)
mesh_obj('torso', ellipsoid(0.17, 0.115, 0.27, 0.27), M['top'], pelvis)
mesh_obj('chest', ellipsoid(0.19, 0.125, 0.13, 0.40, -0.01), M['top'], pelvis)
mesh_obj('neck', capsule(0.14, 0.055), M['skin'], pelvis, (0, 0, 0.64))
mesh_obj('traps', ellipsoid(0.16, 0.08, 0.05, 0.505), M['skin'], pelvis)

# đầu: hình cầu, mặt trước/sau lấy từ sheet nhân vật (chiếu theo hướng nhìn)
headP = empty('head', pelvis, (0, 0, 0.70))
bm = bmesh.new(); R = 0.19
bmesh.ops.create_uvsphere(bm, u_segments=48, v_segments=32, radius=R)
uvl = bm.loops.layers.uv.new()
imH0, imH2 = img('hero_0.png'), img('hero_2.png')
def face_uv(img_, x, z, mirror):
    w, h = img_.size; a = alpha_of(img_) > 0.5
    rowsH = np.where(a.any(1))[0]; t = rowsH[0]
    cols = np.where(a[t + 90])[0]; cx = (cols.min() + cols.max()) / 2
    rad = (cols.max() - cols.min()) / 2 * 0.90
    cy = t + (cols.max() - cols.min()) / 2
    return cx, cy, rad, w, h
cx, cy, rad, w, h = face_uv(imH0, 0, 0, False)
rad /= 0.90   # bán kính đầu thật trong ảnh
# dải băng đỏ: đo hàng có pixel đỏ trong vùng đầu
_px = np.empty(w * h * 4, dtype=np.float32); imH0.pixels.foreach_get(_px)
_px = _px.reshape(h, w, 4)[::-1]
_hd = _px[int(cy - rad):int(cy + rad), int(cx - rad):int(cx + rad)]
_red = (_hd[..., 0] > 0.55) & (_hd[..., 1] < 0.35) & (_hd[..., 2] < 0.35) & (_hd[..., 3] > 0.5)
_rr = np.where(_red.sum(1) > _red.shape[1] * 0.3)[0]
BAND_TOP = (rad - _rr.min()) / rad * R; BAND_BOT = (rad - _rr.max()) / rad * R
print('BAND', BAND_TOP, BAND_BOT)
COSF = math.cos(math.radians(50))
for f in bm.faces:
    n = f.calc_center_median().normalized()
    front = (-n.y) > COSF and not (BAND_BOT - 0.01 < f.calc_center_median().z < BAND_TOP + 0.01)
    f.material_index = 0 if front else 1
    for lp in f.loops:
        v = lp.vert.co
        lp[uvl].uv = ((cx + v.x / R * rad) / w, 1 - (cy - v.z / R * rad) / h)
me = bpy.data.meshes.new('headm'); bm.to_mesh(me); bm.free()
for p in me.polygons: p.use_smooth = True
head = link(bpy.data.objects.new('headm', me)); head.parent = headP
head.data.materials.append(material('face_front', image=imH0, tint=(0.70, 0.62, 0.86)))
head.data.materials.append(M['skin'])
# băng đầu: dải cầu hơi phồng ra ngoài
bmb = bmesh.new()
bmesh.ops.create_uvsphere(bmb, u_segments=48, v_segments=40, radius=R * 1.035)
for vv in [v for v in bmb.verts if not (BAND_BOT <= v.co.z <= BAND_TOP)]:
    pass
bmesh.ops.delete(bmb, geom=[f for f in bmb.faces if not all(BAND_BOT * 1.03 <= v.co.z <= BAND_TOP * 1.03 for v in f.verts)], context='FACES')
mesh_obj('headband', bmb, material('band', color=hexc('#c8323c'), tint=(0.62, 0.5, 0.78)), headP, th=0.012)
outline(head, 0.016)

def arm(side):
    sh = empty(f'shoulder{side}', pelvis, (0.215 * side, 0, 0.47))
    mesh_obj(f'delt{side}', ellipsoid(0.065, 0.065, 0.06, -0.02), M['skin'], sh)
    mesh_obj(f'upper{side}', capsule(0.29, 0.058, 0.046), M['skin'], sh)
    el = empty(f'elbow{side}', sh, (0, 0, -0.29))
    mesh_obj(f'fore{side}', capsule(0.25, 0.048, 0.038), M['skin'], el)
    cyl = bmesh.new()
    bmesh.ops.create_cone(cyl, cap_ends=True, segments=20, radius1=0.058, radius2=0.058, depth=0.075,
                          matrix=__import__('mathutils').Matrix.Translation((0, 0, -0.215)))
    mesh_obj(f'wristw{side}', cyl, M['metal'], el)
    mesh_obj(f'fist{side}', ellipsoid(0.05, 0.055, 0.06, -0.30), M['skin'], el)
    return sh, el
def leg(side):
    hp = empty(f'hip{side}', pelvis, (0.09 * side, 0, -0.02))
    mesh_obj(f'thigh{side}', capsule(0.42, 0.082, 0.062), M['jeans'], hp)
    kn = empty(f'knee{side}', hp, (0, 0, -0.42))
    mesh_obj(f'shin{side}', capsule(0.36, 0.062, 0.055), M['jeans'], kn)
    cyl = bmesh.new()
    bmesh.ops.create_cone(cyl, cap_ends=True, segments=20, radius1=0.07, radius2=0.07, depth=0.08,
                          matrix=__import__('mathutils').Matrix.Translation((0, 0, -0.33)))
    mesh_obj(f'anklew{side}', cyl, M['metal'], kn)
    mesh_obj(f'shoe{side}', ellipsoid(0.062, 0.13, 0.055, -0.415, -0.045), M['shoe'], kn)
    return hp, kn
shR, elR = arm(-1)   # tay phía máy quay (vươn về tảng đá)
shL, elL = arm(1)
hpA, knA = leg(1)
hpB, knB = leg(-1)

# ---------- chuyển động ----------
def ss(a, b, t):
    u = min(1, max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u)
L1, L2, ANK = 0.42, 0.38, 0.075
def ik(ty, tz):
    """Trả (góc đùi, góc gối) quanh trục X; ty dương = phía sau (+Y), đầu gối gập ra trước (-Y)."""
    D = min(math.hypot(ty, tz), L1 + L2 - 1e-4)
    th = math.atan2(ty, -tz)
    b = math.acos(max(-1, min(1, (L1 * L1 + D * D - L2 * L2) / (2 * L1 * D))))
    d = math.acos(max(-1, min(1, (L2 * L2 + D * D - L1 * L1) / (2 * L2 * D))))
    return th - b, b + d
# bàn chân: (vị trí dọc hướng đi f, bắt đầu nhấc, đặt xuống)
STEPS = {'A': [(0.00, 0.05, 0.70, 0.48)], 'B': [(0.24, 0.70, 1.35, 0.60)]}
def foot(k, t):
    f0 = STEPS[k][0][0]; f = f0; lift = 0
    for (fs, a, b, fe) in STEPS[k]:
        if t <= a: break
        u = ss(a, b, t); f = fs + (fe - fs) * u
        if a < t < b: lift = 0.075 * math.sin(math.pi * (t - a) / (b - a))
    return f, lift
start = Vector((-2.30, -1.80, 0)); YAW0, YAW1 = 58.0, 76.0
for fr in range(1, 94):
    t = (fr - 1) / FPS
    fa, la = foot('A', t); fb, lb = foot('B', t)
    walk = ss(0.0, 1.45, t)
    pf = (fa + fb) / 2 + 0.03
    yaw = math.radians(YAW0 + (YAW1 - YAW0) * ss(1.4, 2.2, t))
    root.location = start; root.rotation_euler = (0, 0, math.radians(YAW0))
    bob = 0.02 * (1 - math.cos(4 * math.pi * min(t, 1.35) / 1.35)) / 2 if t < 1.35 else 0
    pelvis.location = (0, -pf, 0.90 - bob)
    pelvis.rotation_euler = (0, 0, yaw - math.radians(YAW0))
    for (k, hp, kn, side, ff, lf) in [('A', hpA, knA, 1, fa, la), ('B', hpB, knB, -1, fb, lb)]:
        hip_z = 0.90 - bob - 0.02
        ty = -(ff - pf)          # mục tiêu theo trục Y cục bộ (ra trước = -Y)
        tz = (ANK + lf) - hip_z
        a1, a2 = ik(ty, tz)
        hp.rotation_euler = (a1, 0, 0); kn.rotation_euler = (a2, 0, 0)
        hp.keyframe_insert('rotation_euler', frame=fr); kn.keyframe_insert('rotation_euler', frame=fr)
    sw = 0.28 * math.sin(math.pi * (fa - fb) / 0.36) * (1 - ss(1.3, 1.6, t))
    reach = ss(1.55, 2.15, t)
    shR.rotation_euler = (-sw * (1 - reach) + (-1.42) * reach, 0, math.radians(-8) * reach)
    elR.rotation_euler = (-0.35 * (1 - reach) - 0.05 * reach, 0, 0)
    shL.rotation_euler = (sw * 0.9 + 0.10 * reach, 0, math.radians(4))
    elL.rotation_euler = (-0.45 - 0.2 * reach, 0, 0)
    headP.rotation_euler = (math.radians(-4 * reach), 0, math.radians(6 * reach))
    for o in (root, pelvis, shR, elR, shL, elL, headP):
        for p in ('location', 'rotation_euler'):
            o.keyframe_insert(p, frame=fr)

# ---------- cánh hoa rơi ----------
import random
random.seed(7)
pet_m = material('petal', color=hexc('#f2a9b9'), tint=(0.75, 0.6, 0.85))
pet_m.use_backface_culling = False
for i in range(16):
    me = bpy.data.meshes.new(f'petal{i}')
    me.from_pydata([(-0.035, 0, 0), (0, 0, 0.022), (0.035, 0, 0), (0, 0, -0.022)], [], [(0, 1, 2, 3)])
    o = link(bpy.data.objects.new(f'petal{i}', me)); o.data.materials.append(pet_m)
    x0, y0, z0 = random.uniform(-6, 3), random.uniform(-6, 1), random.uniform(2.5, 6)
    vx, vz = random.uniform(0.3, 0.8), random.uniform(-0.9, -0.5)
    ph = random.uniform(0, 6.28)
    for fr in range(1, 94, 3):
        t = (fr - 1) / FPS
        o.location = (x0 + vx * t + 0.15 * math.sin(2.2 * t + ph), y0, z0 + vz * t)
        o.rotation_euler = (ph + 3 * t, 0.5 * math.sin(t * 4 + ph), ph * 2 + 2 * t)
        o.keyframe_insert('location', frame=fr); o.keyframe_insert('rotation_euler', frame=fr)

os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'shot_v8.blend'))
if '--still' in sys.argv:
    for fr in (F0, F1):
        sc.frame_set(fr); sc.render.filepath = os.path.join(OUT, f'still_{fr:03d}.png')
        bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
