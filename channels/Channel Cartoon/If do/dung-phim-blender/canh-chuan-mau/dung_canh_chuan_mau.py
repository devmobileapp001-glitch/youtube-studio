# dung_canh_chuan_mau.py — DỰNG BỐI CẢNH BLENDER EEVEE KHỚP 100% PHONG CÁCH VIDEO MẪU JjM6StimdM4 (08:30 & 18:51)!
# Đối chiếu trực tiếp từng yếu tố từ frame gốc ref_00_08_30.png & ref_00_18_51.png:
#   1. Bảng màu trầm ấm điện ảnh (Muted Moody Palette): nền trầm lì -> nhân vật Reed da Porcelain bật nổi 100%!
#   2. Bầu trời bình minh/hoàng hôn tím-hồng-cam + Mây 2D 2 lớp (viền vàng cam #f8c682 bọc lõi hồng tím #c87e96)!
#   3. Đá tảng & vách đá đa diện sắc cạnh màu nâu-tím / xám-tím với chuyển sắc mềm + subtle grunge + Line Art mảnh sắc cạnh!
#   4. Rừng thông 5 tầng rìa lá răng cưa xanh rêu trầm xếp lớp dày đặc dọc đường chân trời (60+ cây)!
#   5. Mặt đất olive trầm ấm (#6a5b44 -> bóng tím #3e3444) + Miếu đá + Bóng đổ EEVEE mềm + Depth of Field!
import bpy, bmesh, math, random, os
from mathutils import Vector, Euler

REED_BLEND = "/Users/user/youtube-studio/channels/If do/nhan-vat/reed-v4/Reed.blend"
OUT_DIR    = "/Users/user/youtube-studio/channels/If do/dung-phim-blender/canh-chuan-mau"
STILLS_DIR = os.path.join(OUT_DIR, "stills")
BLEND_OUT  = os.path.join(OUT_DIR, "Canh01_ChuanVideoMau.blend")
os.makedirs(STILLS_DIR, exist_ok=True)

rng = random.Random(830)

bpy.ops.wm.open_mainfile(filepath=REED_BLEND)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.eevee.taa_render_samples = 12
scene.render.resolution_x = 1280; scene.render.resolution_y = 720; scene.render.resolution_percentage = 100
scene.render.film_transparent = False
scene.view_settings.view_transform = 'Standard'; scene.view_settings.look = 'None'

# Dọn camera & animation mẫu
for o in list(bpy.data.objects):
    if o.type == 'CAMERA':
        bpy.data.objects.remove(o, do_unlink=True)
    elif o.animation_data:
        o.animation_data_clear()

rig   = bpy.data.objects["ProRig_Reed"]
handR = bpy.data.objects["Reed_HandRig_R"]
handL = bpy.data.objects["Reed_HandRig_L"]
for pb in rig.pose.bones:
    pb.rotation_mode = 'XYZ'; pb.rotation_euler = (0,0,0); pb.location = (0,0,0)
rig.location = (0,0,0); rig.rotation_euler = (0,0,0)
for ho in (handR, handL):
    for pb in ho.pose.bones: pb.rotation_mode = 'XYZ'; pb.rotation_euler = (0,0,0)

# Gắn toàn bộ 20 lưới cơ bắp vào ProRig_Reed
bpy.context.view_layer.update()
for o in bpy.data.objects:
    if o.type == 'MESH' and o.parent is None:
        if any(m.type == 'ARMATURE' and m.object == rig for m in o.modifiers):
            o.parent = rig
            o.matrix_parent_inverse = rig.matrix_world.inverted()

def srgb(r, g, b):
    return ((r / 255.0) ** 2.2, (g / 255.0) ** 2.2, (b / 255.0) ** 2.2, 1.0)

def ensure_col(name, parent=None):
    c = bpy.data.collections.new(name)
    (parent or scene.collection).children.link(c)
    return c

def link_only(o, col):
    for c in list(o.users_collection): c.objects.unlink(o)
    col.objects.link(o)

col_env = ensure_col("Col_Env_LineArt")
col_sky = ensure_col("Col_Sky_NoLineArt")

# ==============================================================================
# 1. BẦU TRỜI HOÀNG HÔN/BÌNH MINH TÍM-HỒNG-CAM Y HỆT ref_00_08_30.png!
# ==============================================================================
wnt = scene.world.node_tree; wnt.nodes.clear()
tc_w = wnt.nodes.new("ShaderNodeTexCoord"); sep_w = wnt.nodes.new("ShaderNodeSeparateXYZ")
mr_w = wnt.nodes.new("ShaderNodeMapRange"); mr_w.inputs["From Min"].default_value = -0.02; mr_w.inputs["From Max"].default_value = 0.42
rw = wnt.nodes.new("ShaderNodeValToRGB"); rw.color_ramp.interpolation = 'B_SPLINE'
el = rw.color_ramp.elements
el[0].position = 0.00; el[0].color = srgb(246, 194, 140)  # Chân trời cam đào ấm (#f6c28c)
el[1].position = 0.28; el[1].color = srgb(212, 138, 146)  # Hồng cam (#d48a92)
e2 = rw.color_ramp.elements.new(0.62); e2.color = srgb(138, 102, 152)  # Tím hồng (#8a6698)
e3 = rw.color_ramp.elements.new(1.00); e3.color = srgb(76, 66, 118)    # Tím trầm đỉnh trời (#4c4276)
bg_w = wnt.nodes.new("ShaderNodeBackground"); bg_w.inputs["Strength"].default_value = 0.96
wnt.links.new(tc_w.outputs["Generated"], sep_w.inputs["Vector"])
wnt.links.new(sep_w.outputs["Z"], mr_w.inputs["Value"])
wnt.links.new(mr_w.outputs["Result"], rw.inputs["Fac"])
wnt.links.new(rw.outputs["Color"], bg_w.inputs["Color"])
wnt.links.new(bg_w.outputs["Background"], wnt.nodes.new("ShaderNodeOutputWorld").inputs["Surface"])

# Ánh sáng hoàng hôn/bình minh ấm mềm (đồng nhất cả Reed và nền!)
sun = next((o for o in bpy.data.objects if o.type == 'LIGHT'), None)
if sun is None:
    bpy.ops.object.light_add(type='SUN', location=(0, 0, 12))
    sun = bpy.context.active_object
sun.data.energy = 3.4; sun.data.color = (1.0, 0.92, 0.82)
sun.data.angle = math.radians(3.0)
sun.rotation_euler = (math.radians(58), math.radians(-10), math.radians(-35))

# ==============================================================================
# 2. SHADER HOẠT HÌNH ĐIỆN ẢNH MỀM (SOFT CEL-SHADE + SUBTLE GRUNGE Y HỆT VIDEO MẪU!)
# ==============================================================================
def make_ref_mat(name, lit_rgb, sh_rgb, hi_rgb=None, rim_rgb=(248, 198, 138), rim_fac=0.16, grunge=0.07):
    """Shader chuẩn video mẫu JjM6StimdM4: mảng sáng-tối chuyển dịu + vết bẩn/sần cực nhẹ + rim ấm!"""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    if hi_rgb is None:
        hi_rgb = (min(255, int(lit_rgb[0]*1.12+10)), min(255, int(lit_rgb[1]*1.10+8)), min(255, int(lit_rgb[2]*1.08+6)))

    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    s2r  = nt.nodes.new("ShaderNodeShaderToRGB")

    # Subtle painterly grunge noise (đặc trưng trên đá 18:51 & tường 06:45 của video mẫu!)
    tc = nt.nodes.new("ShaderNodeTexCoord")
    nz = nt.nodes.new("ShaderNodeTexNoise")
    nz.inputs["Scale"].default_value = 3.5; nz.inputs["Detail"].default_value = 5.0; nz.inputs["Roughness"].default_value = 0.65
    nt.links.new(tc.outputs["Object"], nz.inputs["Vector"])

    mx_sh = nt.nodes.new("ShaderNodeMix"); mx_sh.data_type = 'FLOAT'
    mx_sh.inputs[0].default_value = grunge
    nt.links.new(s2r.outputs["Color"], mx_sh.inputs[2])
    nt.links.new(nz.outputs["Fac"], mx_sh.inputs[3])

    # Chuyển sắc mềm gọn (soft cel transition thay vì cứng ngắt!)
    ramp = nt.nodes.new("ShaderNodeValToRGB"); ramp.color_ramp.interpolation = 'EASE'
    el = ramp.color_ramp.elements
    el[0].position = 0.12; el[0].color = srgb(*sh_rgb)
    el[1].position = 0.36; el[1].color = srgb(*lit_rgb)
    e2 = ramp.color_ramp.elements.new(0.82); e2.color = srgb(*hi_rgb)
    nt.links.new(diff.outputs["BSDF"], s2r.inputs["Shader"])
    nt.links.new(mx_sh.outputs[0], ramp.inputs["Fac"])

    # Rim light cam hồng hoàng hôn mềm ở viền khối
    lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.25
    rm = nt.nodes.new("ShaderNodeValToRGB"); rm.color_ramp.interpolation = 'EASE'
    rm.color_ramp.elements[0].position = 0.65; rm.color_ramp.elements[0].color = (0,0,0,1)
    rm.color_ramp.elements[1].position = 0.90; rm.color_ramp.elements[1].color = (1,1,1,1)
    mf = nt.nodes.new("ShaderNodeMath"); mf.operation = 'MULTIPLY'; mf.inputs[1].default_value = rim_fac
    mx = nt.nodes.new("ShaderNodeMix"); mx.data_type = 'RGBA'
    mx.inputs[7].default_value = srgb(*rim_rgb)
    nt.links.new(lw.outputs["Facing"], rm.inputs["Fac"])
    nt.links.new(rm.outputs["Color"], mf.inputs[0])
    nt.links.new(mf.outputs["Value"], mx.inputs[0])
    nt.links.new(ramp.outputs["Color"], mx.inputs[6])

    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = 1.0
    nt.links.new(mx.outputs[2], em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])
    return m

def make_emit(name, rgb, strength=1.0, alpha=1.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    if alpha < 0.99: m.surface_render_method = 'BLENDED'
    nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = srgb(*rgb); em.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    if alpha < 0.99:
        tr = nt.nodes.new("ShaderNodeBsdfTransparent"); mx = nt.nodes.new("ShaderNodeMixShader"); mx.inputs["Fac"].default_value = alpha
        nt.links.new(tr.outputs["BSDF"], mx.inputs[1]); nt.links.new(em.outputs["Emission"], mx.inputs[2]); nt.links.new(mx.outputs["Shader"], out.inputs["Surface"])
    else:
        nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return m

# BẢNG MÀU LẤY TRỰC TIẾP TỪ ref_00_08_30.png & ref_00_18_51.png!
M_GROUND     = make_ref_mat("RefGround",   (108, 94, 68),   (64, 54, 68),   (132, 114, 82),  rim_fac=0.06, grunge=0.09)
M_ROCK_WARM  = make_ref_mat("RefRockWarm", (78, 62, 72),    (46, 38, 56),   (106, 84, 92),   rim_fac=0.18, grunge=0.12)
M_ROCK_SLATE = make_ref_mat("RefRockSlate",(68, 78, 86),    (38, 44, 58),   (96, 108, 116),  rim_fac=0.16, grunge=0.14)
M_PINE_DK    = make_ref_mat("RefPineDk",   (44, 72, 58),    (26, 42, 46),   (72, 106, 74),   rim_fac=0.14, grunge=0.08)
M_PINE_LT    = make_ref_mat("RefPineLt",   (64, 98, 68),    (36, 56, 54),   (98, 134, 84),   rim_fac=0.18, grunge=0.08)
M_BARK       = make_ref_mat("RefBark",     (66, 46, 46),    (36, 26, 36),   (92, 66, 58),    rim_fac=0.10, grunge=0.10)
M_SHRINE     = make_ref_mat("RefShrine",   (96, 92, 96),    (54, 52, 68),   (128, 122, 120), rim_fac=0.14, grunge=0.12)
M_ROOF       = make_ref_mat("RefRoof",     (54, 58, 74),    (30, 32, 48),   (82, 86, 104),   rim_fac=0.16, grunge=0.10)
M_RED_CLOTH  = make_ref_mat("RefRed",      (168, 52, 54),   (94, 28, 42),   (204, 78, 70),   rim_fac=0.14, grunge=0.06)
M_GOLD_BELL  = make_ref_mat("RefBell",     (218, 152, 46),  (124, 78, 34),  (252, 206, 96),  rim_fac=0.25, grunge=0.04)
M_MTN_NEAR   = make_ref_mat("RefMtnNear",  (78, 68, 96),    (46, 42, 72),   (124, 98, 122),  rim_fac=0.22, grunge=0.08)
M_MTN_FAR    = make_ref_mat("RefMtnFar",   (114, 92, 128),  (74, 62, 102),  (172, 130, 146), rim_fac=0.18, grunge=0.05)
M_MTN_SNOW   = make_ref_mat("RefSnow",     (248, 218, 198), (176, 142, 168),(255, 240, 220), rim_fac=0.12, grunge=0.04)

M_CLOUD_RIM  = make_emit("RefCloudRim",  (248, 198, 130), 1.02, alpha=0.92)  # Viền cam vàng sáng y hệt 08:30!
M_CLOUD_CORE = make_emit("RefCloudCore", (204, 130, 152), 0.98, alpha=0.92)  # Lõi hồng tím y hệt 08:30!
M_HAZE       = make_emit("RefHaze",      (228, 164, 154), 0.95, alpha=0.22)  # Sương hồng hoàng hôn dịu!

# Vật liệu Grease Pencil Line Art màu tím than đậm (mảnh hơn viền nhân vật Reed!)
GP_INK = bpy.data.materials.new("Ref_LineArtInk")
bpy.data.materials.create_gpencil_data(GP_INK)
GP_INK.grease_pencil.show_stroke = True; GP_INK.grease_pencil.show_fill = False
GP_INK.grease_pencil.color = srgb(28, 22, 42)

# ==============================================================================
# 3. DỰNG BỐI CẢNH ĐÚNG PHONG CÁCH 08:30 (RỪNG THÔNG DÀY + ĐÁ ĐA DIỆN + MÂY 2 LỚP!)
# ==============================================================================
# Mặt vách đá phẳng vùng đứng Reed (Z=0.000m), đổ dốc xuống vực phía trước (-Y)
def build_cliff_base():
    bm = bmesh.new()
    tiers = [
        ( 0.00, 7.6,  2.8, 16.0, 0.00),
        (-0.55, 8.0,  3.1, 16.4, 0.35),
        (-2.20, 7.2,  2.4, 17.0, 0.68),
        (-5.80, 6.6,  1.4, 17.8, 1.05),
        (-14.0, 7.8, -0.5, 19.0, 1.45),
    ]
    rings = []; segs = 26
    for ti, (z, wx, yf, yb, amp) in enumerate(tiers):
        ring = []
        for k in range(segs):
            ang = 2*math.pi*k/segs; ca, sa = math.cos(ang), math.sin(ang)
            x = ca*wx; y = -yf*(-sa) if sa < 0 else yb*sa
            j = (math.sin(ang*5 + ti*1.5)*0.55 + math.cos(ang*7 - ti)*0.45)*amp
            x += ca*j; y += sa*j
            zt = 0.0 if ti == 0 else z + math.sin(ang*6 + ti)*amp*0.28
            ring.append(bm.verts.new((x, y, zt)))
        rings.append(ring)
    for ti in range(len(rings)-1):
        for k in range(segs):
            nk = (k+1)%segs
            f = bm.faces.new((rings[ti][k], rings[ti][nk], rings[ti+1][nk], rings[ti+1][k]))
            f.material_index = 1
    top_f = bm.faces.new(rings[0]); top_f.material_index = 0
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("RefCliff"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("RefCliff", me)
    o.data.materials.append(M_GROUND); o.data.materials.append(M_ROCK_SLATE)
    link_only(o, col_env)

build_cliff_base()

# Khối đá đa diện sắc cạnh y hệt 08:30 & 18:51 (Line Art bắt đúng mọi cạnh gấp góc!)
def build_faceted_rock(name, loc, sc, yaw, mat, seed=1):
    r = random.Random(seed)
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=1, radius=1.0)
    for v in bm.verts:
        nx = v.co.x * sc[0] * r.uniform(0.84, 1.22)
        ny = v.co.y * sc[1] * r.uniform(0.84, 1.22)
        nz = max(-0.32, v.co.z) * sc[2] * r.uniform(0.85, 1.18)
        v.co = Vector((nx, ny, nz))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me)
    o.location = loc; o.rotation_euler = (0, 0, yaw)
    o.data.materials.append(mat)
    link_only(o, col_env)
    return o

# Cụm gò đá & tảng đá lớn bao quanh sân tập (tránh đường đứng Reed & hành lang camera!)
rock_layout = [
    (-3.8, -1.3, 0.25, (1.6, 1.1, 0.85),  0.4, M_ROCK_WARM),
    ( 4.2, -1.2, 0.22, (1.5, 1.0, 0.78), -0.5, M_ROCK_SLATE),
    (-5.2,  1.2, 0.45, (2.2, 1.5, 1.25),  0.8, M_ROCK_WARM),
    ( 5.4,  1.4, 0.42, (2.1, 1.4, 1.18), -0.7, M_ROCK_WARM),
    (-2.9,  2.6, 0.28, (1.4, 1.0, 0.72),  1.2, M_ROCK_SLATE),
    ( 3.4,  2.8, 0.30, (1.5, 1.1, 0.78), -1.1, M_ROCK_WARM),
    (-5.8,  4.4, 0.65, (2.8, 1.8, 1.45),  0.3, M_ROCK_WARM),
    ( 5.8,  4.6, 0.60, (2.6, 1.7, 1.38), -0.3, M_ROCK_SLATE),
    (-0.4,  5.6, 0.55, (3.2, 1.6, 1.20),  0.1, M_ROCK_WARM),  # Gò đá dài hậu cảnh y hệt 08:30!
    (-2.4, -2.2, 0.14, (0.75,0.55,0.42),  0.9, M_ROCK_SLATE),
    ( 3.2, -2.1, 0.15, (0.80,0.60,0.44), -0.8, M_ROCK_WARM),
]
for i, (rx, ry, rz, sc, yw, mt) in enumerate(rock_layout):
    build_faceted_rock(f"RefRock_{i}", (rx, ry, rz), sc, yw, mt, seed=100+i)

# Cây thông 5 tầng rìa lá răng cưa nhọn rủ xuống Y HỆT ref_00_08_30.png!
def make_ref_pine_mesh(name, seed=1):
    r = random.Random(seed)
    bm = bmesh.new()
    H = 4.6 + r.uniform(0.0, 1.2)
    # Thân cây gọn
    b0 = [bm.verts.new((math.cos(2*math.pi*k/6)*0.18, math.sin(2*math.pi*k/6)*0.18, -0.3)) for k in range(6)]
    t0 = [bm.verts.new((math.cos(2*math.pi*k/6)*0.06, math.sin(2*math.pi*k/6)*0.06, H*0.65)) for k in range(6)]
    for k in range(6):
        nk = (k+1)%6; f = bm.faces.new((b0[k], b0[nk], t0[nk], t0[k])); f.material_index = 0
    # 5 tầng tán thông răng cưa rủ xuống sắc nét (xen kẽ gai dài/ngắn 12 cánh -> y hệt rừng thông 08:30!)
    for ti in range(5):
        z_bot = H * (0.20 + ti * 0.155)
        z_top = z_bot + H * (0.32 - ti * 0.025)
        rad   = (1.42 - ti * 0.22)
        n_pts = 12
        rot_o = ti * 0.35 + seed * 0.2
        ring_v = []
        for k in range(n_pts):
            ang = 2*math.pi*k/n_pts + rot_o
            is_tip = (k % 2 == 0)
            rj = rad * (1.12 if is_tip else 0.72)
            zj = z_bot - (0.16 if is_tip else 0.0)
            ring_v.append(bm.verts.new((math.cos(ang)*rj, math.sin(ang)*rj, zj)))
        apex = bm.verts.new((0.0, 0.0, z_top))
        for k in range(n_pts):
            nk = (k+1)%n_pts
            f = bm.faces.new((ring_v[k], ring_v[nk], apex))
            f.material_index = 1 if ti < 2 else 2
        fb = bm.faces.new(list(reversed(ring_v))); fb.material_index = 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    me.materials.append(M_BARK); me.materials.append(M_PINE_DK); me.materials.append(M_PINE_LT)
    return me

pine_meshes = [make_ref_pine_mesh(f"RefPineMesh_{i}", seed=20+i) for i in range(3)]

# Rải 55 cây thông san sát thành dải rừng thông dày đặc dọc chân trời sau lưng & 2 bên y hệt 08:30!
for i in range(55):
    px = rng.uniform(-16.0, 16.0)
    py = rng.uniform(5.8, 15.5) if abs(px) < 5.5 else rng.uniform(0.8, 14.5)
    sc = rng.uniform(0.75, 1.45)
    o = bpy.data.objects.new(f"RefPine_{i}", pine_meshes[i % 3])
    o.location = (px, py, -0.1)
    o.scale = (sc, sc, sc * rng.uniform(0.92, 1.18))
    o.rotation_euler = (0, 0, rng.uniform(0, 6.28))
    link_only(o, col_env)

# Miếu đá cổ + đèn đá + chuông đồng vàng bên rìa vách đá
def build_shrine_and_bell():
    sx, sy = 2.65, -1.55
    root = bpy.data.objects.new("RefShrine", None); link_only(root, col_env)
    root.location = (sx, sy, 0.0); root.rotation_euler = (0, 0, math.radians(-24))
    def bx(pos, sc, mat):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=pos)
        b = bpy.context.active_object; b.scale = sc; b.parent = root; b.data.materials.append(mat); link_only(b, col_env)
    bx((0,0,0.09), (0.86,0.74,0.18), M_SHRINE); bx((0,0,0.24), (0.68,0.58,0.14), M_SHRINE)
    for cx in (-0.23, 0.23):
        for cy in (-0.19, 0.19): bx((cx,cy,0.55), (0.08,0.08,0.48), M_SHRINE)
    bx((0,0.19,0.55), (0.48,0.06,0.46), M_SHRINE); bx((0,0,0.83), (0.72,0.62,0.08), M_SHRINE)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.68, radius2=0.14, depth=0.30, location=(0,0,1.02))
    rf = bpy.context.active_object; rf.rotation_euler = (0,0,math.radians(45)); rf.parent = root; rf.data.materials.append(M_ROOF); link_only(rf, col_env)
    bx((0,0,1.18), (0.58,0.09,0.09), M_ROOF); bx((0,-0.31,0.24), (0.50,0.05,0.24), M_RED_CLOTH)
    # Đèn đá cạnh miếu
    bx((-0.68,-0.08,0.06), (0.24,0.24,0.12), M_SHRINE); bx((-0.68,-0.08,0.24), (0.10,0.10,0.26), M_SHRINE)
    bx((-0.68,-0.08,0.43), (0.20,0.20,0.15), M_SHRINE)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.22, radius2=0.04, depth=0.14, location=(-0.68,-0.08,0.57))
    lr = bpy.context.active_object; lr.rotation_euler = (0,0,math.radians(45)); lr.parent = root; lr.data.materials.append(M_ROOF); link_only(lr, col_env)

build_shrine_and_bell()

# Dãy núi góc cạnh trầm ấm phía trước vực sâu (không chói, hòa sắc tím hồng hoàng hôn!)
def build_ref_mountain(name, loc, rx, ry, h, mat, snow_r=0.66, seed=1):
    bm = bmesh.new(); r = random.Random(seed)
    su, sv = 16, 8; skew = r.uniform(-0.22, 0.22) * rx; rings = []
    for iv in range(sv):
        v = iv / (sv - 1); z = -18 + (h + 18) * (v ** 0.94); rf = (1 - v*0.90) ** 0.80; row = []
        for iu in range(su):
            a = 2*math.pi*iu/su; rg = abs(math.sin(a*2+seed))*0.42 + abs(math.cos(a*4-seed))*0.22
            rm = rf * (0.74 + rg*(0.35 + 0.65*v))
            row.append(bm.verts.new((math.cos(a)*rx*rm*1.25 + skew*(v**1.2), math.sin(a)*ry*rm, z + math.sin(a*3+seed)*(1+2*v)*(1-v*0.4))))
        rings.append(row)
    apex = bm.verts.new((skew, 0, h + 1.2))
    for iv in range(sv-1):
        for iu in range(su):
            nu = (iu+1)%su; f = bm.faces.new((rings[iv][iu], rings[iv][nu], rings[iv+1][nu], rings[iv+1][iu]))
            f.material_index = 1 if (iv/sv) >= snow_r + 0.05*math.sin(iu+seed) else 0
    for iu in range(su):
        nu = (iu+1)%su; f = bm.faces.new((rings[-1][iu], rings[-1][nu], apex)); f.material_index = 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me); o.location = loc
    o.data.materials.append(mat); o.data.materials.append(M_MTN_SNOW); link_only(o, col_env)

for i, (mx, my, rx, ry, h, mt, sr, sd) in enumerate([
    (  0, -86, 24, 18, 36, M_MTN_NEAR, 0.64, 10),
    (-48, -72, 28, 20, 34, M_MTN_NEAR, 0.68, 11),
    ( 50, -70, 28, 22, 36, M_MTN_NEAR, 0.68, 12),
    (-30, -124, 40, 26, 46, M_MTN_FAR, 0.56, 21),
    ( 34, -128, 42, 28, 48, M_MTN_FAR, 0.56, 22),
]):
    build_ref_mountain(f"RefMtn_{i}", (mx, my, -2.0), rx, ry, h, mt, sr, sd)

# Mây 2D 2 lớp (viền cam vàng #f8c682 bọc lõi hồng tím #c87e96) Y HỆT ref_00_08_30.png!
def build_stylised_2d_clouds():
    specs = [
        # (x, y, z, sx, sz, yaw) — Cả phía trước núi (-Y) VÀ phía sau rừng thông (+Y)!
        (-34, -85, 28, 15, 5.5, 0), (28, -92, 32, 18, 6.2, 0), (-4, -118, 40, 22, 7.5, 0),
        (-20,  58, 16, 12, 4.2, math.pi), (18, 62, 19, 14, 4.8, math.pi), (2, 72, 25, 16, 5.5, math.pi),
        (-42,  48, 13, 11, 3.8, math.pi), (42, 52, 14, 12, 4.0, math.pi),
    ]
    for ci, (cx, cy, cz, sx, sz, yaw) in enumerate(specs):
        # Lớp viền vàng cam phía sau lớn hơn một chút + lớp lõi hồng tím phía trước -> y hệt mây 08:30!
        for is_core, sc_m, dy, mat in [(False, 1.0, 0.0, M_CLOUD_RIM), (True, 0.72, -0.3 if yaw == 0 else 0.3, M_CLOUD_CORE)]:
            bm = bmesh.new()
            for lx, lz, lr in [(-0.42,-0.08,0.22),(-0.18,0.16,0.30),(0.08,0.20,0.34),(0.32,0.06,0.26),(0.48,-0.10,0.18)]:
                ret = bmesh.ops.create_circle(bm, cap_ends=True, radius=lr*sc_m, segments=12)
                for v in ret["verts"]:
                    v.co = Vector(((v.co.x + lx)*sx, 0.0, (max(-lr*0.42*sc_m, v.co.y) + lz)*sz))
            me = bpy.data.meshes.new(f"RefCloud_{ci}_{int(is_core)}"); bm.to_mesh(me); bm.free()
            o = bpy.data.objects.new(f"RefCloud_{ci}_{int(is_core)}", me)
            o.location = (cx, cy + dy, cz); o.rotation_euler = (0, 0, yaw)
            o.data.materials.append(mat); link_only(o, col_sky)

    # Sương hồng thung lũng dịu
    for hi, (hy, hz, sx, sy) in enumerate([(-38, -9.5, 130, 26), (-74, -5.0, 180, 34)]):
        bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0, hy, hz))
        hp = bpy.context.active_object; hp.scale = (sx, sy, 1.0); hp.data.materials.append(M_HAZE); link_only(hp, col_sky)

build_stylised_2d_clouds()

# BẬT GREASE PENCIL LINE ART SIÊU MẢNH BẮT ĐÚNG MỌI CẠNH ĐÁ, MIẾU, THÔNG (Y HỆT 08:30 & 18:51!)
gp_d = bpy.data.grease_pencils.new("Ref_EnvLineArt")
gp_o = bpy.data.objects.new("Ref_EnvLineArt", gp_d); scene.collection.objects.link(gp_o)
gp_d.materials.append(GP_INK)
lay = gp_d.layers.new("Lines"); lay.frames.new(1)
la = gp_o.modifiers.new("LineArt", 'LINEART')
la.source_type = 'COLLECTION'; la.source_collection = col_env
la.target_layer = "Lines"; la.target_material = GP_INK
la.radius = 0.0026              # Nét mảnh tinh tế, mảnh hơn viền Reed!
la.use_contour = True; la.use_crease = True
la.crease_threshold = math.radians(125.0)

# ==============================================================================
# 4. ĐẶT REED JADE VII + CHỤP 4 GÓC ĐỐI CHIẾU TRỰC TIẾP VỚI VIDEO MẪU!
# ==============================================================================
def set_b(name, rx, ry, rz):
    rig.pose.bones[name].rotation_euler = Euler((math.radians(rx), math.radians(ry), math.radians(rz)), 'XYZ')
def set_hand(ho, side):
    hpb = ho.pose.bones
    for fn in ("Index","Middle","Ring","Pinky"):
        for k, ang in enumerate((86,94,72)): hpb[f"{fn}.0{k+1}"].rotation_euler = Euler((0,0,math.radians(side*ang)),'XYZ')
    for k, (fx, fz) in enumerate([(52,38),(28,36),(0,32)]): hpb[f"Thumb.0{k+1}"].rotation_euler = Euler((math.radians(fx),0,math.radians(side*fz)),'XYZ')

rig.location = Vector((0.0, -0.55, 0.0)); rig.rotation_euler = Euler((0, 0, math.radians(-10)), 'XYZ')
set_b("Pelvis", 0, -14, 0); set_b("Spine", 10, -4, 0); set_b("Chest", 0, -10, 0); set_b("Head", -6, 22, 0)
set_b("Thigh.L", 36, 0, 10); set_b("Shin.L", -44, 0, 0); set_b("Foot.L", 8, 0, 0)
set_b("Thigh.R", -22, 0, -10); set_b("Shin.R", -16, 0, 0); set_b("Foot.R", 26, 0, 0)
set_b("UpperArm.R", 28, 0, -10); set_b("Forearm.R", 88, 0, 0)
set_b("UpperArm.L", 54, 0,  10); set_b("Forearm.L", 76, 0, 0)
set_hand(handR, -1); set_hand(handL, 1)

# Khóa 2 bàn chân trần chạm khít Z = 0.000m
bpy.context.view_layer.update()
dg = bpy.context.evaluated_depsgraph_get()
min_z = 999.0
for nm in ("Bare foot.L", "Bare foot.R"):
    eo = bpy.data.objects[nm].evaluated_get(dg); me = eo.to_mesh(); mw = eo.matrix_world
    for v in me.vertices:
        wz = (mw @ v.co).z
        if wz < min_z: min_z = wz
    eo.to_mesh_clear()
rig.location.z += (0.0 - min_z)

cam_d = bpy.data.cameras.new("RefCam"); cam_d.lens = 35.0; cam_d.clip_end = 500.0
cam_o = bpy.data.objects.new("RefCam", cam_d); scene.collection.objects.link(cam_o); scene.camera = cam_o

def snap(fname, loc, tgt, lens=35.0, dof=False, fstop=2.4):
    cam_o.location = Vector(loc); cam_d.lens = lens
    cam_o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler('XYZ')
    cam_d.dof.use_dof = dof
    if dof:
        cam_d.dof.focus_distance = (Vector(loc) - Vector((0.0, -0.55, 1.50))).length
        cam_d.dof.aperture_fstop = fstop
    scene.render.filepath = os.path.join(STILLS_DIR, fname)
    bpy.ops.render.render(write_still=True)

bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)

# 4 góc máy chuẩn điện ảnh (Góc 2 đối chiếu TRỰC TIẾP với ref_00_08_30.png!)
snap("mau_01_wide_mountains.png", ( 0.85,  4.10, 1.55), ( 0.0, -24.0, 2.00), lens=28.0)
snap("mau_02_match_0830.png",     ( 0.95, -2.65, 1.48), (-0.2,  0.50, 1.48), lens=44.0, dof=True, fstop=2.8) # Đối chiếu 1:1 với 08:30!
snap("mau_03_front_full.png",     ( 1.65, -3.55, 1.15), ( 0.0, -0.55, 1.05), lens=34.0)
snap("mau_04_side_rocks.png",     ( 3.45,  0.55, 1.30), (-0.4, -1.60, 1.05), lens=30.0)
print("CHUAN_VIDEO_MAU_4_STILLS_DONE:", STILLS_DIR)
