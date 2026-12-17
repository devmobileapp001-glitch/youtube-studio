# build_u8.py — dựng lại kiểu nhân vật u8 bằng Blender: đầu cầu 3D + mặt 2D vẽ từng khung,
# tóc là vỏ 3D có gai, quần áo khối đơn giản, viền mực, toon mềm; diễn: chớp mắt, ngạc nhiên,
# cười, vẫy tay, chỉ tay, nhún người.
# Chạy: Blender -b -P build_u8.py -- <thư mục ra> <thư mục mặt> [F0 F1] [--still]
import bpy, bmesh, math, sys, os, random
from mathutils import Vector, Matrix

argv = sys.argv[sys.argv.index('--') + 1:]
OUT, FACES = argv[0], argv[1]
F0 = int(argv[2]) if len(argv) > 2 and argv[2].isdigit() else 1
F1 = int(argv[3]) if len(argv) > 3 and argv[3].isdigit() else 90
FPS, NF = 30, 90

def lin(c): return tuple((x / 12.92) if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c)
def hexc(h): h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4))
def ss(a, b, t):
    u = min(1, max(0, (t - a) / (b - a))); return u * u * (3 - 2 * u)

bpy.ops.wm.read_factory_settings(use_empty=True)
sc = bpy.context.scene
try: sc.render.engine = 'BLENDER_EEVEE'
except TypeError: sc.render.engine = 'BLENDER_EEVEE_NEXT'
sc.render.resolution_x, sc.render.resolution_y = 1080, 1920
sc.render.fps = FPS; sc.frame_start, sc.frame_end = F0, F1
sc.view_settings.view_transform = 'Standard'
sc.eevee.taa_render_samples = 48
sc.render.image_settings.file_format = 'PNG'
sc.render.filepath = os.path.join(OUT, 'f_')

# ---------- trời (gradient theo hướng nhìn) ----------
world = bpy.data.worlds.new('W'); sc.world = world; world.use_nodes = True
N = world.node_tree.nodes; Lk = world.node_tree.links
bg = N['Background']; tc = N.new('ShaderNodeTexCoord'); sep = N.new('ShaderNodeSeparateXYZ')
ramp = N.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = (*lin(hexc('#a9d4f0')), 1)
ramp.color_ramp.elements[1].position = 0.45; ramp.color_ramp.elements[1].color = (*lin(hexc('#4f9be0')), 1)
Lk.new(tc.outputs['Generated'], sep.inputs[0]); Lk.new(sep.outputs['Z'], ramp.inputs[0])
Lk.new(ramp.outputs[0], bg.inputs['Color']); bg.inputs['Strength'].default_value = 1.0
# trời sáng khi nhìn trực tiếp, nhưng chiếu sáng môi trường yếu để vùng khuất hiện rõ
lpw = N.new('ShaderNodeLightPath'); bg2 = N.new('ShaderNodeBackground'); mxw = N.new('ShaderNodeMixShader')
Lk.new(ramp.outputs[0], bg2.inputs['Color']); bg2.inputs['Strength'].default_value = 0.12
Lk.new(lpw.outputs['Is Camera Ray'], mxw.inputs[0]); Lk.new(bg2.outputs[0], mxw.inputs[1]); Lk.new(bg.outputs[0], mxw.inputs[2])
Lk.new(mxw.outputs[0], N['World Output'].inputs['Surface'])

def sock(node, name, typ=None, out=False):
    for s in (node.outputs if out else node.inputs):
        if s.name == name and (typ is None or s.type == typ) and s.enabled: return s
    raise KeyError(name)

def toon(name, color, shade=(0.74, 0.70, 0.90), soft=0.10, face_seq=None):
    """Toon mềm: vùng sáng = màu, vùng khuất = màu × tím nhạt, chuyển tiếp hơi mềm như bản gốc."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; Nn = nt.nodes; L = nt.links; Nn.clear()
    out = Nn.new('ShaderNodeOutputMaterial'); emi = Nn.new('ShaderNodeEmission')
    dif = Nn.new('ShaderNodeBsdfDiffuse'); s2r = Nn.new('ShaderNodeShaderToRGB')
    L.new(dif.outputs[0], s2r.inputs[0])
    bw = Nn.new('ShaderNodeRGBToBW'); L.new(s2r.outputs['Color'], bw.inputs[0])
    rp = Nn.new('ShaderNodeValToRGB'); rp.color_ramp.interpolation = 'EASE'
    rp.color_ramp.elements[0].position = 0.18; rp.color_ramp.elements[0].color = (*lin(shade), 1)
    rp.color_ramp.elements[1].position = 0.18 + soft; rp.color_ramp.elements[1].color = (1, 1, 1, 1)
    L.new(bw.outputs[0], rp.inputs[0])
    rgb = Nn.new('ShaderNodeRGB'); rgb.outputs[0].default_value = (*lin(color), 1)
    base = rgb.outputs[0]
    if face_seq:
        im = bpy.data.images.load(face_seq); im.source = 'SEQUENCE'; im.alpha_mode = 'STRAIGHT'
        tx = Nn.new('ShaderNodeTexImage'); tx.image = im; tx.extension = 'CLIP'
        tx.image_user.frame_duration = NF; tx.image_user.frame_start = 1
        tx.image_user.use_auto_refresh = True; tx.image_user.use_cyclic = False
        mx = Nn.new('ShaderNodeMix'); mx.data_type = 'RGBA'
        L.new(tx.outputs['Alpha'], mx.inputs[0]); L.new(base, sock(mx, 'A', 'RGBA'))
        L.new(tx.outputs['Color'], sock(mx, 'B', 'RGBA'))
        base = sock(mx, 'Result', 'RGBA', out=True)
    mul = Nn.new('ShaderNodeVectorMath'); mul.operation = 'MULTIPLY'
    L.new(base, mul.inputs[0]); L.new(rp.outputs['Color'], mul.inputs[1])
    L.new(mul.outputs[0], emi.inputs['Color']); L.new(emi.outputs[0], out.inputs['Surface'])
    return m

def ink_mat():
    m = bpy.data.materials.new('ink'); m.use_nodes = True
    Nn = m.node_tree.nodes; Nn.clear(); L = m.node_tree.links
    o = Nn.new('ShaderNodeOutputMaterial'); e = Nn.new('ShaderNodeEmission')
    e.inputs['Color'].default_value = (*lin(hexc('#1f1820')), 1)
    lp = Nn.new('ShaderNodeLightPath'); tr = Nn.new('ShaderNodeBsdfTransparent'); mx = Nn.new('ShaderNodeMixShader')
    L.new(lp.outputs['Is Shadow Ray'], mx.inputs[0]); L.new(e.outputs[0], mx.inputs[1]); L.new(tr.outputs[0], mx.inputs[2])
    L.new(mx.outputs[0], o.inputs['Surface'])
    try: m.surface_render_method = 'DITHERED'
    except Exception: pass
    m.use_backface_culling = True
    return m
INK = ink_mat()
def clear_mat():
    m = bpy.data.materials.new('clear'); m.use_nodes = True
    Nn = m.node_tree.nodes; Nn.clear()
    o = Nn.new('ShaderNodeOutputMaterial'); tr = Nn.new('ShaderNodeBsdfTransparent')
    m.node_tree.links.new(tr.outputs[0], o.inputs['Surface'])
    try: m.surface_render_method = 'DITHERED'
    except Exception: pass
    return m
CLEAR = clear_mat()

def link(ob): sc.collection.objects.link(ob); return ob
def outline(ob, th):
    ob.data.materials.append(INK)
    md = ob.modifiers.new('ink', 'SOLIDIFY'); md.thickness = th; md.offset = 1
    md.use_flip_normals = True; md.material_offset = len(ob.data.materials) - 1; md.use_rim = False

def empty(name, parent=None, loc=(0, 0, 0)):
    e = link(bpy.data.objects.new(name, None)); e.empty_display_size = 0.04
    e.parent = parent; e.location = loc; return e

def mesh_obj(name, bm, mat, parent, loc=(0, 0, 0), th=0.012, smooth=True):
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = smooth
    o = link(bpy.data.objects.new(name, me)); o.parent = parent; o.location = loc
    o.data.materials.append(mat)
    if th: outline(o, th)
    return o

def capsule(L, r0, r1=None, seg=20):
    r1 = r0 if r1 is None else r1; bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=False, segments=seg, radius1=r0, radius2=r1, depth=L,
                          matrix=Matrix.Translation((0, 0, -L / 2)))
    for r, z in [(r0, 0), (r1, -L)]:
        bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=12, radius=r, matrix=Matrix.Translation((0, 0, z)))
    return bm

def ellipsoid(sx, sy, sz, c=(0, 0, 0), seg=28):
    bm = bmesh.new()
    bmesh.ops.create_uvsphere(bm, u_segments=seg, v_segments=16, radius=1.0,
                              matrix=Matrix.Translation(c) @ Matrix.Diagonal((sx, sy, sz, 1)))
    return bm

def box(sx, sy, sz, c=(0, 0, 0)):
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1.0, matrix=Matrix.Translation(c) @ Matrix.Diagonal((sx, sy, sz, 1)))
    return bm


def limb_profile(prof, u):
    for (u0, r0), (u1, r1) in zip(prof[:-1], prof[1:]):
        if u <= u1:
            w = (u - u0) / max(1e-6, u1 - u0); w = w * w * (3 - 2 * w)
            return r0 + (r1 - r0) * w
    return prof[-1][1]

def limb(name, parent, target, L1, L2, prof, k, mats, cuff_u, seg=32, rings=64, root_obj=None):
    """Ống tay/chân liền mạch: 2 xương (trên/dưới), xương dưới luôn hướng về 'target' (cổ tay/cổ chân).
    Trọng số trộn mềm quanh khuỷu/gối nên chỗ gập cong tròn, không lộ khớp."""
    L = L1 + L2; ue = L1 / L
    ad = bpy.data.armatures.new(name + '_rig'); ao = link(bpy.data.objects.new(name + '_rig', ad)); ao.parent = parent
    bpy.context.view_layer.objects.active = ao; bpy.ops.object.mode_set(mode='EDIT')
    b1 = ad.edit_bones.new('up'); b1.head = (0, 0, 0); b1.tail = (0, 0, -L1)
    b2 = ad.edit_bones.new('lo'); b2.head = (0, 0, -L1); b2.tail = (0, 0, -L); b2.parent = b1; b2.use_connect = True
    bpy.ops.object.mode_set(mode='OBJECT')
    cns = ao.pose.bones['lo'].constraints.new('DAMPED_TRACK'); cns.target = target; cns.track_axis = 'TRACK_Y'
    bm = bmesh.new(); ring_list = []; us = []
    r0 = prof[0][1] * k
    for j in range(5, 0, -1):          # chỏm tròn ở vai/hông
        a = j / 5 * math.pi / 2
        ring_list.append([bm.verts.new((r0 * math.cos(a) * math.cos(2 * math.pi * i / seg),
                                        r0 * math.cos(a) * math.sin(2 * math.pi * i / seg), r0 * math.sin(a) * 0.7))
                          for i in range(seg)]); us.extend([0.0] * seg)
    for i in range(rings + 1):
        u = i / rings; r = limb_profile(prof, u) * k; z = -L * u
        ring_list.append([bm.verts.new((r * math.cos(2 * math.pi * q / seg), r * math.sin(2 * math.pi * q / seg), z))
                          for q in range(seg)]); us.extend([u] * seg)
    for ra, rb in zip(ring_list[:-1], ring_list[1:]):
        for q in range(seg):
            f = bm.faces.new((ra[q], ra[(q + 1) % seg], rb[(q + 1) % seg], rb[q]))
            zc = -sum(v.co.z for v in f.verts) / 4 / L
            f.material_index = 1 if zc > cuff_u else (2 if zc < 0.12 else 0)
            f.smooth = True
    c = bm.verts.new((0, 0, -L)); us.append(1.0)
    for q in range(seg):
        f = bm.faces.new((ring_list[-1][(q + 1) % seg], ring_list[-1][q], c)); f.material_index = 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = link(bpy.data.objects.new(name, me)); o.parent = ao
    for m in mats: o.data.materials.append(m)
    o.data.materials.append(mats[0])        # ô 2: phần gốc (cùng màu), viền của nó sẽ trong suốt
    g1 = o.vertex_groups.new(name='up'); g2 = o.vertex_groups.new(name='lo')
    for vi, u in enumerate(us):
        w = min(1, max(0, (u - (ue - 0.07)) / 0.14)); w = w * w * (3 - 2 * w)
        g1.add([vi], 1 - w, 'REPLACE'); g2.add([vi], w, 'REPLACE')
    md = o.modifiers.new('rig', 'ARMATURE'); md.object = ao; md.use_deform_preserve_volume = True
    # chỗ nối với thân: (1) mượn pháp tuyến của thân để bóng sáng-tối chảy liền từ thân sang tay/chân,
    # (2) viền mực mờ dần về 0 ở gốc để không có vòng viền quanh vai/hông
    gb = o.vertex_groups.new(name='blend'); gi = o.vertex_groups.new(name='ink')
    for vi, u in enumerate(us):
        wb = 1 - min(1, max(0, (u - 0.03) / 0.12)); wb = wb * wb * (3 - 2 * wb)
        wi = min(1, max(0, (u - 0.12) / 0.20)); wi = wi * wi * (3 - 2 * wi)
        gb.add([vi], wb, 'REPLACE'); gi.add([vi], wi, 'REPLACE')
    if root_obj is not None:
        dt = o.modifiers.new('seam', 'DATA_TRANSFER'); dt.object = root_obj
        dt.use_loop_data = True; dt.data_types_loops = {'CUSTOM_NORMAL'}
        dt.loop_mapping = 'POLYINTERP_LNORPROJ'; dt.vertex_group = 'blend'; dt.mix_factor = 1.0
        dt.use_object_transform = True
    outline(o, 0.012)                       # thêm INK ở ô 3, material_offset = 3
    o.data.materials.append(INK); o.data.materials.append(CLEAR)   # ô 4 (viền cổ tay), ô 5 (viền gốc: trong suốt)
    sol = o.modifiers['ink']; sol.vertex_group = 'ink'; sol.thickness_vertex_group = 0.3
    return o

def build_hand(name, hand, s, k, mat):
    """Bàn tay hoạt hình: lòng bàn tay bo tròn, 4 ngón 2 đốt, ngón cái; mọi ngón gập được."""
    mesh_obj(name + 'palm', ellipsoid(0.021 * k, 0.040 * k, 0.040 * k, (0, 0, -0.036 * k)), mat, hand, th=0.008)
    fingers = []
    for i, (fy, l1, l2) in enumerate([(-0.026, 0.030, 0.024), (-0.009, 0.033, 0.026), (0.009, 0.031, 0.024), (0.025, 0.025, 0.020)]):
        f1 = empty(name + f'_f{i}a', hand, (0, fy * k, -0.068 * k))
        mesh_obj(name + f'f{i}a', capsule(l1 * k, 0.0125 * k, 0.0118 * k, 14), mat, f1, th=0.006)
        f2 = empty(name + f'_f{i}b', f1, (0, 0, -l1 * k))
        mesh_obj(name + f'f{i}b', capsule(l2 * k, 0.0118 * k, 0.011 * k, 14), mat, f2, th=0.006)
        f1.rotation_euler = (math.radians((i - 1.5) * 5), 0, 0)
        fingers.append((f1, f2))
    t1 = empty(name + '_tha', hand, (-s * 0.008 * k, -0.034 * k, -0.026 * k))
    mesh_obj(name + 'tha', capsule(0.026 * k, 0.014 * k, 0.012 * k, 14), mat, t1, th=0.006)
    t2 = empty(name + '_thb', t1, (0, 0, -0.026 * k))
    mesh_obj(name + 'thb', capsule(0.02 * k, 0.012 * k, 0.011 * k, 14), mat, t2, th=0.006)
    return dict(fingers=fingers, thumb=(t1, t2), s=s)

HAND_POSES = {'relaxed': ([0.35, 0.45, 0.55, 0.65], 0.3), 'open': ([0.05, 0.03, 0.08, 0.12], 0.0),
              'point': ([0.0, 1.55, 1.6, 1.5], 0.9), 'fist': ([1.5, 1.55, 1.6, 1.5], 0.9), 'cup': ([0.25, 0.3, 0.35, 0.4], 0.2)}
def set_hand(hd, mix, fr):
    """mix: danh sách (tên tư thế, trọng số) cộng lại = 1 → trộn mượt giữa các kiểu tay."""
    s = hd['s']
    curls = [sum(HAND_POSES[n][0][i] * w for n, w in mix) for i in range(4)]
    th = sum(HAND_POSES[n][1] * w for n, w in mix)
    for i, ((f1, f2), c) in enumerate(zip(hd['fingers'], curls)):
        f1.rotation_euler = (math.radians((i - 1.5) * 5), s * c, 0)
        f2.rotation_euler = (0, s * c * 1.15, 0)
        f1.keyframe_insert('rotation_euler', frame=fr); f2.keyframe_insert('rotation_euler', frame=fr)
    t1, t2 = hd['thumb']
    t1.rotation_euler = (-0.75 + 0.3 * th, s * (0.35 + 0.6 * th), 0); t2.rotation_euler = (0, s * 0.5 * th, 0)
    t1.keyframe_insert('rotation_euler', frame=fr); t2.keyframe_insert('rotation_euler', frame=fr)

# ---------- nhân vật ----------
SKIN = hexc('#f3f0f4')

def character(name, H, shirt, pants, hair, face_png, style):
    """Nhân vật kiểu u8: đầu cầu to (~37% chiều cao), mặt 2D, tóc vỏ 3D, tay chân ống mảnh."""
    k = H / 1.2
    root = empty(name)
    pelvis = empty(name + '_pelvis', root, (0, 0, 0.46 * k))
    spine = empty(name + '_spine', pelvis, (0, 0, 0.02 * k))
    M = dict(skin=toon(name + 'skin', SKIN), shirt=toon(name + 'shirt', shirt), pants=toon(name + 'pants', pants),
             hair=toon(name + 'hair', hair, shade=(0.70, 0.62, 0.80)), shoe=toon(name + 'shoe', hexc('#3a2c2a')))
    # thân: áo len hình trống, cổ áo
    torso = mesh_obj(name + 'torso', ellipsoid(0.15 * k, 0.11 * k, 0.17 * k, (0, 0, 0.13 * k), seg=48), M['shirt'], spine)
    hips = None
    if style == 'girl':
        bm = bmesh.new()
        bmesh.ops.create_cone(bm, cap_ends=True, segments=24, radius1=0.20 * k, radius2=0.12 * k, depth=0.20 * k,
                              matrix=Matrix.Translation((0, 0, -0.06 * k)))
        mesh_obj(name + 'skirt', bm, M['pants'], pelvis)
    else:
        hips = mesh_obj(name + 'hips', ellipsoid(0.135 * k, 0.10 * k, 0.075 * k, (0, 0, -0.015 * k), seg=48), M['pants'], pelvis)
    bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=False, segments=24, radius1=0.075 * k, radius2=0.06 * k, depth=0.03 * k,
                          matrix=Matrix.Translation((0, 0, 0.29 * k)))
    mesh_obj(name + 'collar', bm, toon(name + 'collar', hexc('#f1eee8')), spine, th=0.008)
    # đầu
    R = 0.225 * k
    neckE = empty(name + '_neck', spine, (0, 0, 0.30 * k))
    head = empty(name + '_head', neckE, (0, 0, R * 0.92))
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=56, v_segments=36, radius=R)
    uvl = bm.loops.layers.uv.new()
    for f in bm.faces:
        for lp in f.loops:
            v = lp.vert.co
            if v.y < 0.02 * R:   # nửa trước: chiếu thẳng từ phía trước
                lp[uvl].uv = (0.5 + v.x / (2 * R), 0.5 + v.z / (2 * R))
            else:
                lp[uvl].uv = (-1, -1)
    hm = mesh_obj(name + 'headm', bm, toon(name + 'face', SKIN, face_seq=face_png), head, th=0.016)
    hm.scale = (1.0, 0.96, 0.98)
    # tóc: vỏ cầu phủ đỉnh + sau đầu, mép trán lượn; có gai/bím tuỳ kiểu
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=128, v_segments=84, radius=R * 1.05)
    kill = []
    for v in bm.verts:
        c = v.co / (R * 1.05)
        # giữ: phía trên đường trán (cao dần về trước), toàn bộ phía sau trên tai
        front = max(0.0, -c.y)
        limit = -0.15 + 0.62 * front + 0.10 * math.cos(c.x * 9) * front
        if style == 'girl': limit = -0.55 + 0.80 * front + 0.08 * math.cos(c.x * 7) * front
        if c.z < limit: kill.append(v)
    bmesh.ops.delete(bm, geom=kill, context='VERTS')
    # làm mượt chân tóc: kéo các đỉnh mép về đúng đường cong giới hạn (giữ trên mặt cầu)
    def lim(c):
        front = max(0.0, -c.y)
        if style == 'girl': return -0.55 + 0.80 * front + 0.08 * math.cos(c.x * 7) * front
        return -0.15 + 0.62 * front + 0.10 * math.cos(c.x * 9) * front
    Rh = R * 1.05
    for v in [v for v in bm.verts if v.is_boundary]:
        c = v.co / Rh
        az = math.atan2(c.y, c.x)
        for _ in range(8):
            z = max(-0.98, min(0.98, lim(c)))
            rr = math.sqrt(1 - z * z)
            c = Vector((rr * math.cos(az), rr * math.sin(az), z))
        v.co = c * Rh
    if style == 'boy':
        for i in range(7):   # gai tóc
            a = -0.9 + i * 0.3
            d = Vector((math.sin(a) * 0.55, 0.15 - 0.25 * math.cos(a * 2), 0.82)).normalized()
            q = d.to_track_quat('Z', 'Y').to_matrix().to_4x4()
            bmesh.ops.create_cone(bm, cap_ends=True, segments=6, radius1=0.055 * k, radius2=0.0, depth=0.13 * k,
                                  matrix=Matrix.Translation(d * R * 1.02) @ q @ Matrix.Translation((0, 0, 0.03 * k)))
    mesh_obj(name + 'hair', bm, M['hair'], head, th=0.014)
    if style == 'girl':
        for s in (-1, 1):   # hai bím tóc
            b = capsule(0.30 * k, 0.06 * k, 0.045 * k)
            o = mesh_obj(name + f'braid{s}', b, M['hair'], head, (s * R * 0.92, 0.05 * k, -0.05 * k), th=0.012)
            o.rotation_euler = (0.15, -s * 0.25, 0)
    # tay: ống liền một khối, gập mềm ở khuỷu (armature), cổ tay áo, bàn tay có 4 ngón + ngón cái
    arms = {}
    cuffM = toon(name + 'cuff', tuple(min(1, c * 1.12) for c in shirt))
    for s in (-1, 1):
        sh = empty(name + f'_sh{s}', spine, (s * 0.100 * k, 0, 0.212 * k))
        el = empty(name + f'_el{s}', sh, (0, 0, -0.18 * k))
        hand = empty(name + f'_hand{s}', el, (0, 0, -0.15 * k))
        prof = [(0, 0.050), (0.2, 0.047), (0.40, 0.043), (0.53, 0.035), (0.66, 0.037), (0.86, 0.031), (0.90, 0.030),
                (0.905, 0.036), (1.0, 0.035)]
        limb(name + f'arm{s}', sh, hand, 0.18 * k, 0.15 * k, prof, k, [M['shirt'], cuffM], 0.90, root_obj=torso)
        arms[s] = (sh, el, hand, build_hand(name + f'hand{s}', hand, s, k, M['skin']))
    # chân: ống liền, gối gập mềm, gấu quần/tất, giày có đế
    legs = {}
    for s in (-1, 1):
        hp = empty(name + f'_hp{s}', pelvis, (s * 0.062 * k, 0, -0.035 * k))
        kn = empty(name + f'_kn{s}', hp, (0, 0, -0.20 * k))
        ank = empty(name + f'_ank{s}', kn, (0, 0, -0.17 * k))
        if style == 'boy':
            prof = [(0, 0.060), (0.25, 0.054), (0.54, 0.043), (0.70, 0.045), (0.88, 0.040), (0.885, 0.046), (1.0, 0.046)]
            mats = [M['pants'], toon(name + 'pcuff', tuple(min(1, c * 1.15) for c in pants))]
        else:
            prof = [(0, 0.052), (0.25, 0.046), (0.54, 0.034), (0.70, 0.037), (0.86, 0.030), (0.865, 0.034), (1.0, 0.034)]
            mats = [M['skin'], toon(name + 'sock', hexc('#f6f3ee'))]
        limb(name + f'leg{s}', hp, ank, 0.20 * k, 0.17 * k, prof, k, mats, 0.88, root_obj=hips)
        mesh_obj(name + f'shoe{s}', ellipsoid(0.048 * k, 0.088 * k, 0.034 * k, (0, -0.028 * k, -0.022 * k)), M['shoe'], ank, th=0.010)
        mesh_obj(name + f'sole{s}', ellipsoid(0.054 * k, 0.096 * k, 0.013 * k, (0, -0.030 * k, -0.044 * k)),
                 toon(name + f'solem{s}', hexc('#ece6dc')), ank, th=0.008)
        mesh_obj(name + f'lace{s}', ellipsoid(0.022 * k, 0.03 * k, 0.008 * k, (0, -0.07 * k, 0.004 * k)),
                 toon(name + f'lacem{s}', hexc('#f4f1ea')), ank, th=0)
        legs[s] = (hp, kn)
    return dict(root=root, pelvis=pelvis, spine=spine, neck=neckE, head=head, arms=arms, legs=legs, k=k)

boy = character('boy', 1.25, hexc('#e3a52e'), hexc('#5b4636'), hexc('#3b2a26'), os.path.join(FACES, 'boy_0001.png'), 'boy')
girl = character('girl', 1.20, hexc('#7d5aa6'), hexc('#3f6f8f'), hexc('#d07a3c'), os.path.join(FACES, 'girl_0001.png'), 'girl')
boy['root'].location = (-0.30, 0, 0); boy['root'].rotation_euler = (0, 0, math.radians(8))
girl['root'].location = (0.62, 0.55, 0); girl['root'].rotation_euler = (0, 0, math.radians(-28))

def key(objs, fr):
    for o in objs:
        o.keyframe_insert('location', frame=fr); o.keyframe_insert('rotation_euler', frame=fr)
        o.keyframe_insert('scale', frame=fr)

def pose(c, fr, t, who):
    k = c['k']; P, S, Nk, Hd = c['pelvis'], c['spine'], c['neck'], c['head']
    breath = math.sin(t * 2 * math.pi * 0.8)
    shR, elR, hdR, HR = c['arms'][-1]; shL, elL, hdL, HL = c['arms'][1]
    if who == 'boy':
        sq = ss(0.50, 0.62, t) - ss(0.62, 0.74, t)            # nhún chuẩn bị trước khi giật mình
        jump = ss(0.62, 0.70, t) - ss(0.74, 0.95, t)
        laugh = ss(1.0, 1.15, t) - ss(1.9, 2.05, t)
        point = ss(2.0, 2.25, t)
        P.location = (0, 0, 0.46 * k - 0.035 * k * sq + 0.05 * k * jump + 0.012 * k * laugh * abs(math.sin(t * 18)))
        S.rotation_euler = (math.radians(-6 * jump + 5 * laugh * math.sin(t * 9) - 4 * point), 0, math.radians(2 * breath))
        Nk.rotation_euler = (math.radians(-10 * jump + 6 * laugh + 4 * point), math.radians(6 * laugh * math.sin(t * 9)), math.radians(4 * point))
        Hd.scale = (1 + 0.04 * sq, 1, 1 - 0.05 * sq + 0.03 * jump)
        # tay phải (phía -X): giật mình giơ lên -> vẫy -> hạ
        up = jump * 0.8 + laugh
        wave = math.sin(t * 16) * laugh
        shR.rotation_euler = (math.radians(-10 * up), math.radians(20 + 130 * laugh + 40 * jump), 0)
        elR.rotation_euler = (0, math.radians(25 * jump + 35 + 30 * wave) * (1 if laugh > 0.1 else 0.4), 0)
        # tay trái: chỉ thẳng về máy quay
        shL.rotation_euler = (math.radians(-35 * point - 15 * jump), math.radians(-12 - 25 * jump - 68 * point), 0)
        elL.rotation_euler = (math.radians(-25 * (1 - point) - 5), 0, 0)
        hdL.rotation_euler = (math.radians(-10 * point), math.radians(-25 * point), 0)
        hdR.rotation_euler = (0, math.radians(-15 * laugh * math.sin(t * 16 + 1)), math.radians(-90 * max(jump, laugh)))
        set_hand(HR, [('relaxed', 1 - max(jump, laugh)), ('open', max(jump, laugh))], fr)
        set_hand(HL, [('relaxed', 1 - point - 0.5 * jump * (1 - point)), ('point', point), ('open', 0.5 * jump * (1 - point))], fr)
    else:
        surprise = ss(0.75, 0.85, t) - ss(1.15, 1.3, t)
        laugh = ss(1.25, 1.4, t)
        P.location = (0, 0, 0.46 * k + 0.03 * k * surprise + 0.01 * k * laugh * abs(math.sin(t * 14)))
        S.rotation_euler = (math.radians(-5 * surprise + 8 * laugh), 0, math.radians(3 * breath - 6 * laugh))
        Nk.rotation_euler = (math.radians(-8 * surprise + 10 * laugh), math.radians(-8 * laugh), math.radians(14 - 6 * laugh))
        # hai tay: ngạc nhiên ôm má -> cười che miệng (tay phải), tay trái chống hông
        shR.rotation_euler = (math.radians(-60 * surprise - 70 * laugh), math.radians(12 + 10 * surprise), 0)
        elR.rotation_euler = (math.radians(-95 * surprise - 120 * laugh), 0, 0)
        shL.rotation_euler = (math.radians(-55 * surprise + 5 * laugh), math.radians(-25 - 15 * laugh), 0)
        elL.rotation_euler = (math.radians(-90 * surprise), math.radians(-60 * laugh), 0)
        hdR.rotation_euler = (math.radians(-20 * (surprise + laugh)), 0, 0)
        set_hand(HR, [('relaxed', 1 - min(1, surprise + laugh)), ('cup', min(1, surprise + laugh))], fr)
        set_hand(HL, [('relaxed', 1 - surprise - laugh * 0.6), ('open', surprise), ('fist', laugh * 0.6)], fr)
    # chân đứng (hơi khuỵu khi nhún)
    for s, (hp, kn) in c['legs'].items():
        bend = 0.0
        if who == 'boy': bend = 0.25 * (ss(0.50, 0.62, t) - ss(0.62, 0.74, t))
        hp.rotation_euler = (-bend, s * math.radians(-3), 0); kn.rotation_euler = (2 * bend, 0, 0)
        key([hp, kn], fr)
    for sh_, s_ in ((shR, -1), (shL, 1)):   # vai dời vào trong thân → mở tay ra thêm một chút
        sh_.rotation_euler.y += -s_ * math.radians(9)
    key([P, S, Nk, Hd, shR, elR, shL, elL, hdL, hdR], fr)

for fr in range(1, NF + 1):
    t = (fr - 1) / FPS
    pose(boy, fr, t, 'boy'); pose(girl, fr, t, 'girl')

# ---------- bối cảnh làng (đơn giản, sẽ mờ do DOF) ----------
G = {n: toon('env_' + n, hexc(c), shade=(0.78, 0.74, 0.92)) for n, c in
     [('ground', '#c9a26e'), ('grass', '#78b04a'), ('wall', '#f1e4c8'), ('beam', '#6b4428'), ('roof', '#e0782e'),
      ('roof2', '#c9542e'), ('tree', '#3f7f3e'), ('tree2', '#5c9a3a'), ('win', '#4c7fa8'), ('cloud', '#ffffff')]}
bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=60)
mesh_obj('ground', bm, G['ground'], None, th=0)
def house(x, y, rot, w=3.2, d=2.6, h=2.4, roof='roof'):
    e = empty(f'house{x}{y}', None, (x, y, 0)); e.rotation_euler = (0, 0, rot)
    mesh_obj('wall', box(w, d, h, (0, 0, h / 2)), G['wall'], e, th=0.02, smooth=False)
    for bx in (-w / 2 + 0.06, -w / 6, w / 6, w / 2 - 0.06):
        mesh_obj('beam', box(0.12, 0.05, h, (bx, -d / 2 - 0.02, h / 2)), G['beam'], e, th=0, smooth=False)
    mesh_obj('beamh', box(w, 0.05, 0.12, (0, -d / 2 - 0.02, h * 0.55)), G['beam'], e, th=0, smooth=False)
    for wx in (-w / 3, w / 3):
        mesh_obj('win', box(0.5, 0.05, 0.6, (wx, -d / 2 - 0.04, h * 0.32)), G['win'], e, th=0.01, smooth=False)
    bm = bmesh.new()
    rh = 1.5; ov = 0.3
    vs = [bm.verts.new(v) for v in [(-w / 2 - ov, -d / 2 - ov, h), (w / 2 + ov, -d / 2 - ov, h), (0, -d / 2 - ov, h + rh),
                                     (-w / 2 - ov, d / 2 + ov, h), (w / 2 + ov, d / 2 + ov, h), (0, d / 2 + ov, h + rh)]]
    for f in [(0, 1, 2), (3, 5, 4), (0, 2, 5, 3), (1, 4, 5, 2), (0, 3, 4, 1)]: bm.faces.new([vs[i] for i in f])
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    mesh_obj('roof', bm, G[roof], e, th=0.03, smooth=False)
    gable = bmesh.new()
    g = [gable.verts.new(v) for v in [(-w / 2, -d / 2 - 0.01, h), (w / 2, -d / 2 - 0.01, h), (0, -d / 2 - 0.01, h + rh - 0.2)]]
    gable.faces.new(g); mesh_obj('gable', gable, G['wall'], e, th=0, smooth=False)
random.seed(3)
for i, (x, y, r) in enumerate([(-4.2, 6.5, 0.25), (-0.4, 8.0, 0.0), (3.6, 7.2, -0.3), (7.2, 9.5, -0.5), (-7.5, 9.5, 0.5), (1.8, 13, 0.1)]):
    house(x, y, r, roof='roof' if i % 2 == 0 else 'roof2')
for i in range(26):
    x = random.uniform(-14, 14); y = random.uniform(12, 22)
    bm = bmesh.new(); hgt = random.uniform(2.5, 4.5)
    bmesh.ops.create_cone(bm, cap_ends=True, segments=10, radius1=hgt * 0.32, radius2=0, depth=hgt,
                          matrix=Matrix.Translation((0, 0, hgt / 2 + 0.6)))
    mesh_obj('tree', bm, G['tree' if i % 3 else 'tree2'], empty('t', None, (x, y, 0)), th=0.02, smooth=False)
for i, (x, z, s) in enumerate([(-6, 14, 3.0), (4, 16, 3.8)]):
    o = mesh_obj('cloud', ellipsoid(s, 0.8, s * 0.32), toon('cloud', hexc('#ffffff'), shade=(0.86, 0.9, 1.0)), None, (x, 40, z), th=0)

# ---------- ánh sáng + máy quay ----------
sun_d = bpy.data.lights.new('sun', 'SUN'); sun_d.energy = 4.0; sun_d.angle = math.radians(4)
sun = link(bpy.data.objects.new('sun', sun_d))
sun.rotation_euler = Vector((-0.55, 0.65, -0.55)).normalized().__neg__().to_track_quat('Z', 'Y').to_euler()
cd = bpy.data.cameras.new('cam'); cd.lens = 30; cd.sensor_fit = 'VERTICAL'; cd.sensor_height = 36
cd.dof.use_dof = True; cd.dof.aperture_fstop = 0.8; cd.dof.focus_object = boy['head']
cam = link(bpy.data.objects.new('cam', cd)); sc.camera = cam
for fr, loc, tgt in [(1, (0.30, -2.55, 0.62), (0.12, 0, 0.98)), (NF, (0.18, -2.25, 0.60), (0.05, 0, 0.98))]:
    cam.location = loc
    cam.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
    cam.keyframe_insert('location', frame=fr); cam.keyframe_insert('rotation_euler', frame=fr)

os.makedirs(OUT, exist_ok=True)
bpy.ops.wm.save_as_mainfile(filepath=os.path.join(OUT, 'u8_nhanvat.blend'))
if '--still' in sys.argv:
    for fr in (F0, F1):
        sc.frame_set(fr); sc.render.filepath = os.path.join(OUT, f'still_{fr:03d}.png')
        bpy.ops.render.render(write_still=True)
else:
    bpy.ops.render.render(animation=True)
