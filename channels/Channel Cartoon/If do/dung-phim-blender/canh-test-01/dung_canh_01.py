# dung_canh_01.py — Dựng Cảnh 1 chuẩn 100% theo de-xuat-boi-canh-va-hieu-ung.md (If do · Reed Jade VII)
# Sử dụng đầy đủ bộ thư viện tái sử dụng trong dung-phim-blender/lib/:
#   - Toon Shader đồng bộ màu với Reed + Đèn EEVEE chung + Bóng tiếp xúc chân
#   - Grease Pencil Line Art (viền nền mảnh hơn viền Reed, bắt đúng cạnh sắc đá/miếu/núi!)
#   - Geometry Nodes rải rừng thông khối, đá góc cạnh, bụi cỏ & mảnh vỡ nổ núi!
#   - Mây 2D đặt nhiều tầng độ sâu trong không gian 3D
#   - Depth of Field (lấy nét vào mắt khi quay cận) + Compositor Fog Glow + Grease Pencil Energy Burst!
import bpy, math, os, sys
from mathutils import Vector, Euler

LIB_DIR = "/Users/user/youtube-studio/channels/If do/dung-phim-blender/lib"
if LIB_DIR not in sys.path:
    sys.path.insert(0, LIB_DIR)

import vat_lieu, anh_sang_va_comp, tai_san_3d, hieu_ung_gp

REED_BLEND = "/Users/user/youtube-studio/channels/If do/nhan-vat/reed-v4/Reed.blend"
OUT_DIR    = "/Users/user/youtube-studio/channels/If do/dung-phim-blender/canh-test-01"
STILLS_DIR = os.path.join(OUT_DIR, "stills")
FRAMES_DIR = os.path.join(OUT_DIR, "frames")
BLEND_OUT  = os.path.join(OUT_DIR, "Canh01_ChuanIfDo.blend")
os.makedirs(STILLS_DIR, exist_ok=True)
os.makedirs(FRAMES_DIR, exist_ok=True)

MODE = "stills"
if "--" in sys.argv:
    args = sys.argv[sys.argv.index("--") + 1:]
    if args: MODE = args[0]

bpy.ops.wm.open_mainfile(filepath=REED_BLEND)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.eevee.taa_render_samples = 4 if MODE == "anim" else 8
scene.render.resolution_x = 1280; scene.render.resolution_y = 720; scene.render.resolution_percentage = 100
scene.render.fps = 24; scene.frame_start = 1; scene.frame_end = 288  # 12.0s @ 24fps (audio 0:48 -> 1:00)
scene.render.film_transparent = False
scene.view_settings.view_transform = 'Standard'; scene.view_settings.look = 'None'

# Dọn camera & animation mẫu trong Reed.blend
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

# Gắn 20 lưới nét cơ bắp (Pec, Deltoid, Abdominal...) vào ProRig_Reed để không bị kéo nét khi xoay/dịch chuyển!
bpy.context.view_layer.update()
for o in bpy.data.objects:
    if o.type == 'MESH' and o.parent is None:
        if any(m.type == 'ARMATURE' and m.object == rig for m in o.modifiers):
            o.parent = rig
            o.matrix_parent_inverse = rig.matrix_world.inverted()

# ==============================================================================
# 1. KHỞI TẠO COLLECTION, BẢNG MÀU, ÁNH SÁNG, LINE ART & COMPOSITOR
# ==============================================================================
col_env    = tai_san_3d.ensure_collection("Col_Env_LineArt")
col_sky    = tai_san_3d.ensure_collection("Col_Sky_Clouds2D")
col_fx     = tai_san_3d.ensure_collection("Col_FX")
col_assets = tai_san_3d.ensure_collection("Col_Assets_GN")
col_rocks  = tai_san_3d.ensure_collection("Col_Asset_Rocks", col_assets)
col_pines  = tai_san_3d.ensure_collection("Col_Asset_Pines", col_assets)
col_grass  = tai_san_3d.ensure_collection("Col_Asset_Grass", col_assets)
col_assets.hide_viewport = True; col_assets.hide_render = True

pal = vat_lieu.create_palette_mountain()
anh_sang_va_comp.setup_world_sunrise(scene)
anh_sang_va_comp.setup_eevee_sun(scene, energy=3.5, rot_rad=(0.95, 0.0, -0.58))
anh_sang_va_comp.setup_compositor_glow(scene)

# Tạo các mẫu 3D tái sử dụng & phân nhóm cho Geometry Nodes
assets = tai_san_3d.build_reusable_assets(pal, col_assets)
for o in assets["rocks"]: tai_san_3d.link_only(o, col_rocks)
for o in assets["pines"]: tai_san_3d.link_only(o, col_pines)
for o in assets["grass"]: tai_san_3d.link_only(o, col_grass)

# ==============================================================================
# 2. DỰNG BỐI CẢNH FULL 3D + GEOMETRY NODES RẢI ĐÁ, CỎ, RỪNG THÔNG + MÂY 2D!
# ==============================================================================
cliff = tai_san_3d.build_faceted_cliff(pal, col_env)
# Geometry Nodes rải tự động đá tảng góc cạnh + bụi cỏ (chừa sạch bán kính 3.8m quanh Reed & đường camera!)
tai_san_3d.add_gn_scatter(cliff, "Scatter_Rocks", col_rocks, density=0.26, min_dist=1.65, scale_min=0.55, scale_max=1.15, clear_center=(0.6, 0.4), clear_rad=3.8, seed=101)
tai_san_3d.add_gn_scatter(cliff, "Scatter_Grass", col_grass, density=2.80, min_dist=0.55, scale_min=0.70, scale_max=1.35, clear_center=(0.0, -0.5), clear_rad=2.2, seed=202)

# Tạo 2 dải đất rừng thông bên trái/phải & hậu cảnh rồi dùng Geometry Nodes rải rừng thông dạng khối (như video mẫu 08:30!)
bpy.ops.mesh.primitive_plane_add(size=1.0, location=(0.0, 9.5, -0.02))
forest_pad = bpy.context.active_object; forest_pad.name = "Forest_Ground"
forest_pad.scale = (26.0, 11.0, 1.0)
forest_pad.data.materials.append(pal["cliff_top"])
tai_san_3d.link_only(forest_pad, col_env)
tai_san_3d.add_gn_scatter(forest_pad, "Scatter_Pines", col_pines, density=0.28, min_dist=2.8, scale_min=0.85, scale_max=1.45, clear_center=(0.0, 2.0), clear_rad=4.2, seed=303)

# Thêm 2 cây thông điểm nhấn 2 bên rìa vách đá (giữ hành lang camera thông thoáng 100%)
for idx, (px, py, sc, rz) in enumerate([(-6.4, 0.8, 1.25, 0.4), (6.6, 1.2, 1.18, 1.9), (-5.2, 4.4, 1.12, 2.8), (5.4, 4.6, 1.15, 0.9)]):
    src = assets["pines"][idx % len(assets["pines"])]
    dup = src.copy(); dup.data = src.data.copy()
    dup.name = f"HeroPine_{idx}"; dup.location = (px, py, 0.0)
    dup.scale = (sc, sc, sc); dup.rotation_euler = (0, 0, rz)
    tai_san_3d.link_only(dup, col_env)

# Miếu đá cổ 3D bên phải vách đá
tai_san_3d.build_shrine(pal, col_env, loc=(2.65, -1.65, 0.0), yaw_deg=-26.0)

# Dãy núi 3D ít đa giác sắc cạnh (Line Art vẽ sống núi sắc nét!)
target_mtn = tai_san_3d.build_faceted_mountain("TargetMtn", (0.0, -84.0, 0.0), 22.0, 18.0, 36.0, pal["mtn_target"], pal["snow"], col_env, snow_ratio=0.62, seed=99)
mtn_specs = [
    (-46, -70, 26, 22, 34, pal["mtn_near"], 0.66, 11),
    ( 48, -68, 28, 22, 36, pal["mtn_near"], 0.66, 12),
    (-82, -50, 30, 24, 38, pal["mtn_near"], 0.70, 13),
    ( 84, -48, 32, 24, 40, pal["mtn_near"], 0.70, 14),
    (-28, -124, 38, 26, 46, pal["mtn_mid"], 0.56, 21),
    ( 34, -128, 40, 28, 48, pal["mtn_mid"], 0.56, 22),
    (  0, -150, 48, 30, 52, pal["mtn_mid"], 0.52, 25),
]
for i, (mx, my, rx, ry, h, mat, sr, sd) in enumerate(mtn_specs):
    tai_san_3d.build_faceted_mountain(f"Mtn_{i}", (mx, my, -2.0), rx, ry, h, mat, pal["snow"], col_env, snow_ratio=sr, seed=sd)

# Lớp mây 2D đặt ở nhiều khoảng cách trong không gian 3D (col_sky -> KHÔNG Line Art!)
tai_san_3d.build_2d_cloud_layers(pal, col_sky)

# BẬT GREASE PENCIL LINE ART CHO TOÀN BỘ BỐI CẢNH (Nét mảnh 0.0032 < viền nhân vật Reed!)
anh_sang_va_comp.setup_env_lineart(scene, col_env, pal["gp_env_ink"], radius=0.0032, crease_deg=118.0)

# ==============================================================================
# 3. HIỆU ỨNG GREASE PENCIL (TIA NĂNG LƯỢNG) + GEOMETRY NODES (MẢNH VỠ NỔ NÚI)
# ==============================================================================
gp_burst = hieu_ung_gp.make_gp_energy_burst("GP_PunchEnergy", pal, col_fx, loc=(-0.12, -1.52, 1.24))
gn_debris = hieu_ung_gp.make_gn_debris_explosion("GN_MtnDebris", pal, col_fx, origin=(0, -84, 12), count=32, seed=77)

bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.22, location=(-0.12, -1.52, 1.24))
fx_plasma = bpy.context.active_object; fx_plasma.data.materials.append(pal["plasma"]); tai_san_3d.link_only(fx_plasma, col_fx)

bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=0.55, radius2=2.6, depth=1.0, location=(0,-2,1.24))
fx_spear = bpy.context.active_object; fx_spear.rotation_euler = (math.radians(90), 0, 0)
fx_spear.data.materials.append(pal["wave"]); tai_san_3d.link_only(fx_spear, col_fx)

fx_rings = []
for i in range(5):
    bpy.ops.mesh.primitive_torus_add(major_radius=1.0, minor_radius=0.06, location=(0,-2,1.24))
    ro = bpy.context.active_object; ro.rotation_euler = (math.radians(90), 0, 0)
    ro.data.materials.append(pal["wave"]); tai_san_3d.link_only(ro, col_fx)
    fx_rings.append(ro)

# 10 đám khói bụi cel-shaded ở núi nổ
fx_smoke = []
import random
rng_s = random.Random(55)
for i in range(10):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=rng_s.uniform(6.0, 12.0), location=(0, -84, 10))
    sp = bpy.context.active_object; sp.data.materials.append(pal["dust"]); tai_san_3d.link_only(sp, col_env)
    fx_smoke.append((sp, Vector((rng_s.uniform(-18, 18), -84 + rng_s.uniform(-10, 10), rng_s.uniform(6, 26))), rng_s.uniform(0.0, 0.45)))

# ==============================================================================
# 4. CHUYỂN ĐỘNG REED JADE VII + CAMERA 3D (4 CÚ CẮT NHANH + DEPTH OF FIELD!)
# ==============================================================================
cam_d = bpy.data.cameras.new("IfDo_Cam"); cam_d.lens = 35.0; cam_d.clip_end = 500.0
cam_o = bpy.data.objects.new("IfDo_Cam", cam_d); scene.collection.objects.link(cam_o); scene.camera = cam_o

def set_b(name, rx, ry, rz, f):
    pb = rig.pose.bones[name]
    pb.rotation_euler = Euler((math.radians(rx), math.radians(ry), math.radians(rz)), 'XYZ')
    pb.keyframe_insert("rotation_euler", frame=f)

def set_hand(ho, side, f, mode_h="fist"):
    hpb = ho.pose.bones
    fist = 1.0 if mode_h == "fist" else (0.0 if mode_h == "open" else 0.25)
    for fn, r_a, f_a, sp in [("Index",(14,18,12),(86,94,72),-4),("Middle",(22,26,16),(86,94,72),-1),("Ring",(32,36,22),(86,94,72),2),("Pinky",(42,44,26),(86,94,72),5)]:
        for k in range(3):
            ang = r_a[k]*(1-fist) + f_a[k]*fist
            b = hpb[f"{fn}.0{k+1}"]; b.rotation_euler = Euler((math.radians(sp*(1-fist*0.7) if k==0 else 0),0,math.radians(side*ang)),'XYZ')
            b.keyframe_insert("rotation_euler", frame=f)
    for k, (rx, rz, fx, fz) in enumerate([(14,20,52,38),(0,18,28,36),(0,14,0,32)]):
        b = hpb[f"Thumb.0{k+1}"]; b.rotation_euler = Euler((math.radians(rx*(1-fist)+fx*fist),0,math.radians(side*(rz*(1-fist)+fz*fist))),'XYZ')
        b.keyframe_insert("rotation_euler", frame=f)

def sm(a, b, x):
    t = max(0.0, min(1.0, (x - a) / max(1e-6, b - a)))
    return t * t * (3 - 2 * t)

def expo(x):
    t = max(0.0, min(1.0, x))
    return 1.0 if t >= 1.0 else 1.0 - (2.0 ** (-10.0 * t))

def approx_gz(thR_x, snR_x, thL_x, snL_x):
    def lh(th_d, sn_d):
        a1 = math.radians(th_d); a2 = math.radians(th_d + sn_d)
        return 0.36 * math.cos(a1) + 0.36 * math.cos(a2)
    return -(0.72 - max(lh(thR_x, snR_x), lh(thL_x, snL_x)))

# Timeline 12.0s (khớp 0:48 -> 1:00 của part1-mix-v1.wav; cú đấm nổ lúc t = 4.85s = audio 52.85s!)
for f in range(1, 289):
    t = (f - 1) / 24.0; br = math.sin(t * 2.5)
    if t < 2.6:       shot = 1  # 0:48.0 - 0:50.6: Toàn cảnh vách đá 3D + Line Art + vào thế gồng lực
    elif t < 4.85:    shot = 2  # 0:50.6 - 0:52.85: Cận cảnh Reed xóa phông DoF lấy nét mắt + rung tụ lực
    elif t < 5.55:    shot = 3  # 0:52.85 - 0:53.55: Tung cú đấm + Grease Pencil Energy Burst + Fog Glow!
    else:             shot = 4  # 0:53.55 - 1:00.0: Qua vai nhìn đỉnh núi nổ tung (Geometry Nodes Debris + Smoke)!

    # Animation Reed
    if t < 4.85:
        u = sm(0.0, 2.8, t); tense = math.sin(t * 32.0) * 0.006 if t > 2.6 else 0.0
        pel = [0, -14-10*u, 0]; sp = [8+5*u + br, -4-6*u, 0]; ch = [0, -10-12*u, 0]; hd = [-8, 22+28*u, 0]
        thL = [34+8*u, 0, 10]; snL = [-42-8*u, 0, 0]; ftL = [10, 0, 0]
        thR = [-20-4*u, 0, -10]; snR = [-16-8*u, 0, 0]; ftR = [26, 0, 0]
        uaR = [28*(1-u)-36*u, 0, -10*(1-u)-10*u]; faR = [88*(1-u)+102*u, 0, 0]
        uaL = [54*(1-u)+82*u, 0,  10*(1-u)-14*u]; faL = [76*(1-u)+14*u, 0, 0]
        hmR = "fist"; hmL = "open"
        rloc = Vector((tense, -0.55 + 0.08*u, approx_gz(thR[0], snR[0], thL[0], snL[0])))
    else:
        u = expo((t - 4.85) / 0.12) if t < 5.05 else 1.0
        pel = [0, -24*(1-u)+12*u, 0]; sp = [13+5*u, -10*(1-u)+8*u, 0]; ch = [0, -22*(1-u)+12*u, 0]; hd = [-10, 50*(1-u)-28*u, 0]
        thL = [42+8*u, 0, 10]; snL = [-50-6*u, 0, 0]; ftL = [10, 0, 0]
        thR = [-24-10*u, 0, -10]; snR = [-24-8*u, 0, 0]; ftR = [34, 0, 0]
        uaR = [-36*(1-u)+92*u, 0, -10*(1-u)+16*u]; faR = [102*(1-u)+4*u, -72*u, 0]
        uaL = [82*(1-u)-38*u, 0, -14*(1-u)+12*u]; faL = [14*(1-u)+112*u, 0, 0]
        hmR = "fist"; hmL = "fist"
        rloc = Vector((0.0, -0.47 - 0.22*u, approx_gz(thR[0], snR[0], thL[0], snL[0])))

    rig.location = rloc; rig.keyframe_insert("location", frame=f)
    set_b("Pelvis",*pel,f); set_b("Spine",*sp,f); set_b("Chest",*ch,f); set_b("Head",*hd,f)
    set_b("UpperArm.R",*uaR,f); set_b("Forearm.R",*faR,f); set_b("UpperArm.L",*uaL,f); set_b("Forearm.L",*faL,f)
    set_b("Thigh.R",*thR,f); set_b("Shin.R",*snR,f); set_b("Foot.R",*ftR,f)
    set_b("Thigh.L",*thL,f); set_b("Shin.L",*snL,f); set_b("Foot.L",*ftL,f)
    set_hand(handR,-1,f,hmR); set_hand(handL,1,f,hmL)

    # Camera 3D + Depth of Field (xóa phông lấy nét mắt khi quay cận!)
    if shot == 1:
        u1 = t / 2.6
        cloc = Vector((2.6 - 0.3*u1, 3.6 - 0.4*u1, 1.55))
        ctgt = Vector((0.0, -14.0, 1.45))
        lens = 28.0 + 2.0*u1; roll = 0.0; use_dof = False; fdist = 5.0; fstop = 8.0
    elif shot == 2:
        u2 = (t - 2.6) / 2.25; shk = 0.012 * u2
        cloc = Vector((0.85 - 0.25*u2 + math.sin(f*3.1)*shk, -2.85 + 0.35*u2, 1.52 + math.cos(f*2.7)*shk))
        ctgt = Vector((0.0, -0.55, 1.46))
        lens = 48.0 + 12.0*u2; roll = -2.5*u2; use_dof = True
        fdist = (cloc - Vector((0.0, -0.55, 1.55))).length; fstop = 2.0  # Xóa phông mượt lấy nét đúng mắt Reed!
    elif shot == 3:
        u3 = (t - 4.85) / 0.70; shk = 0.08 * max(0.0, 1.0 - u3)
        cloc = Vector((3.45 + math.sin(f*3.5)*shk, 0.45 - 0.35*u3, 1.28 + math.cos(f*2.9)*shk))
        ctgt = Vector((-0.15, -1.65 - 1.2*u3, 1.18))
        lens = 28.0; roll = -4.0; use_dof = False; fdist = 4.0; fstop = 8.0
    else:
        u4 = (t - 5.55) / 6.45; shk = 0.14 * max(0.0, 1.0 - u4*2.2)
        cloc = Vector((1.75 + 0.45*u4 + math.sin(f*2.7)*shk, 2.55 + 0.40*u4, 2.15 + math.cos(f*3.3)*shk*0.6))
        ctgt = Vector((0.0, -68.0, 9.5))
        lens = 26.0 + 2.0*u4; roll = 0.0; use_dof = False; fdist = 10.0; fstop = 8.0

    cam_d.lens = lens; cam_d.keyframe_insert("lens", frame=f)
    cam_d.dof.use_dof = use_dof; cam_d.dof.keyframe_insert("use_dof", frame=f)
    cam_d.dof.focus_distance = fdist; cam_d.dof.keyframe_insert("focus_distance", frame=f)
    cam_d.dof.aperture_fstop = fstop; cam_d.dof.keyframe_insert("aperture_fstop", frame=f)
    cam_o.location = cloc
    q = (ctgt - cloc).to_track_quat('-Z', 'Y')
    if abs(roll) > 0.01: q = q @ Euler((0, 0, math.radians(roll)), 'XYZ').to_quaternion()
    cam_o.rotation_euler = q.to_euler('XYZ')
    cam_o.keyframe_insert("location", frame=f); cam_o.keyframe_insert("rotation_euler", frame=f)

    # Hiệu ứng Grease Pencil + Plasma + Sóng âm (t = 4.85s)
    if 4.85 <= t <= 5.20:
        pu = (t - 4.85) / 0.35; ps = math.sin(pu * math.pi) * 1.45
        fx_plasma.scale = (ps, ps, ps)
        gp_burst.scale = (ps*0.95, ps*0.95, ps*0.95)
        gp_burst.rotation_euler = (0, (t - 4.85)*12.0, 0)
    else:
        fx_plasma.scale = (0.001, 0.001, 0.001); gp_burst.scale = (0.001, 0.001, 0.001)
    fx_plasma.keyframe_insert("scale", frame=f)
    gp_burst.keyframe_insert("scale", frame=f); gp_burst.keyframe_insert("rotation_euler", frame=f)

    if 4.85 <= t <= 5.95:
        su = (t - 4.85) / 0.50; dist = min(84.0, su * 84.0); fade = max(0.01, 1.0 - max(0.0, (t - 5.35)/0.6))
        fx_spear.location = (-0.12, -1.6 - dist*0.5, 1.24); fx_spear.scale = (fade, fade, max(0.1, dist))
    else:
        fx_spear.scale = (0.001, 0.001, 0.001)
    fx_spear.keyframe_insert("location", frame=f); fx_spear.keyframe_insert("scale", frame=f)

    for idx, ro in enumerate(fx_rings):
        t0 = 4.86 + idx * 0.07
        if t0 <= t <= t0 + 1.3:
            ru = (t - t0) / 1.3; ro.location = (-0.12, -1.7 - ru*42.0, 1.24)
            sc = (0.6 + ru*(8.5 + idx*1.5)) * max(0.05, 1.0 - ru*0.55); ro.scale = (sc, sc, max(0.2, 1.3-ru))
        else:
            ro.scale = (0.001, 0.001, 0.001)
        ro.keyframe_insert("location", frame=f); ro.keyframe_insert("scale", frame=f)

    # Núi nổ tung (t = 5.35s) + Geometry Nodes Debris + Khói bụi
    if t < 5.35: target_mtn.scale = (1.0, 1.0, 1.0)
    else:
        eu = min(1.0, (t - 5.35)/0.95); target_mtn.scale = (1.0+0.2*eu, 1.0+0.2*eu, max(0.001, 1.0-eu))
    target_mtn.keyframe_insert("scale", frame=f)

    if t >= 5.35:
        dt = t - 5.35
        ds = min(2.4, 0.15 + dt * 0.85) * max(0.01, 1.0 - max(0.0, dt - 3.5)/3.5)
        gn_debris.scale = (ds, ds, ds)
        gn_debris.location = (0, -84, 12 + dt*3.5 - 0.65*dt*dt)
        gn_debris.rotation_euler = (dt*0.4, dt*0.25, dt*0.6)
    else:
        gn_debris.scale = (0.001, 0.001, 0.001)
    gn_debris.keyframe_insert("location", frame=f); gn_debris.keyframe_insert("rotation_euler", frame=f); gn_debris.keyframe_insert("scale", frame=f)

    for sp_o, p0, delay in fx_smoke:
        t0 = 5.35 + delay
        if t >= t0:
            dt = t - t0; sc = min(2.4, 0.2 + dt*0.55) * max(0.05, 1.0 - max(0, dt-4.5)/4.5)
            sp_o.location = p0 + Vector((0, 0, dt*1.3)); sp_o.scale = (sc, sc, sc)
        else:
            sp_o.scale = (0.001, 0.001, 0.001)
        sp_o.keyframe_insert("location", frame=f); sp_o.keyframe_insert("scale", frame=f)

bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)

if MODE == "stills":
    for kf in [24, 96, 121, 168]:
        scene.frame_set(kf)
        scene.render.filepath = os.path.join(STILLS_DIR, f"c01_f{kf:04d}.png")
        bpy.ops.render.render(write_still=True)
    print("CANH01_CHUAN_STILLS_DONE:", STILLS_DIR)
else:
    scene.frame_step = 2
    scene.render.filepath = os.path.join(FRAMES_DIR, "frame_")
    bpy.ops.render.render(animation=True)
    print("CANH01_CHUAN_ANIM_DONE:", FRAMES_DIR)
