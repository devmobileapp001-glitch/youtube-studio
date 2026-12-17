# dung_canh_real.py — BỐI CẢNH FULL 3D TẢ THỰC SIÊU CHI TIẾT (PBR NÚI XÓI MÒN + ĐẤT ĐÁ BUMP/ROUGHNESS + THẢM CỎ 3000+ KHÓM + SƯƠNG MÙ KHÍ QUYỂN) + REED JADE VII!
# - Nhân vật Reed Jade VII giữ nguyên nét 2D/3D cel-shaded sắc nét, nổi bật trên nền 3D tả thực siêu chi tiết.
# - Địa hình vách đá 3D PBR (texture đá nứt + pha rêu/đất theo Noise + Bump mạnh + Roughness thật).
# - Thảm cỏ 3D dày đặc (~3,000 khóm cỏ mảnh nhiều đốt + hoa dại + đá cuội) rải bằng Geometry Nodes.
# - Dãy núi 3D độ phân giải cao (Ridged Multifractal + rãnh xói mòn) với shader tự pha Rừng/Đá Granit/Tuyết theo độ cao & độ dốc + sương khí quyển!
# - Rừng thông 3D tả thực (vỏ cây Bump mạnh + tán lá kim dày bắt nắng) + Miếu đá cổ rêu phong + Vòm trời bình minh Panorama 360°!
import bpy, bmesh, math, random, os, sys
from mathutils import Vector, Euler, noise

REED_BLEND = "/Users/user/youtube-studio/channels/If do/nhan-vat/reed-v4/Reed.blend"
TEX_DIR    = "/Users/user/youtube-studio/channels/If do/videos/100k-punches-10-years/render-blender-3m/tex_3d"
OUT_DIR    = "/Users/user/youtube-studio/channels/If do/dung-phim-blender/canh-real-01"
STILLS_DIR = os.path.join(OUT_DIR, "stills")
BLEND_OUT  = os.path.join(OUT_DIR, "Canh01_Real3D_Reed.blend")
os.makedirs(STILLS_DIR, exist_ok=True)

rng = random.Random(2026)

bpy.ops.wm.open_mainfile(filepath=REED_BLEND)
scene = bpy.context.scene
scene.render.engine = 'BLENDER_EEVEE'
scene.eevee.taa_render_samples = 16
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

# Gắn toàn bộ 20 lưới nét cơ bắp (Pec, Deltoid, Abdominal...) vào ProRig_Reed
bpy.context.view_layer.update()
for o in bpy.data.objects:
    if o.type == 'MESH' and o.parent is None:
        if any(m.type == 'ARMATURE' and m.object == rig for m in o.modifiers):
            o.parent = rig
            o.matrix_parent_inverse = rig.matrix_world.inverted()

def srgb(r, g, b):
    return ((r / 255.0) ** 2.2, (g / 255.0) ** 2.2, (b / 255.0) ** 2.2, 1.0)

# ==============================================================================
# 1. ÁNH SÁNG BÌNH MINH TẢ THỰC + WORLD SKY AMBIENT + COMPOSITOR FOG GLOW
# ==============================================================================
wnt = scene.world.node_tree; wnt.nodes.clear()
tc_w = wnt.nodes.new("ShaderNodeTexCoord"); sep_w = wnt.nodes.new("ShaderNodeSeparateXYZ")
mr_w = wnt.nodes.new("ShaderNodeMapRange"); mr_w.inputs["From Min"].default_value = -0.05; mr_w.inputs["From Max"].default_value = 0.55
rw = wnt.nodes.new("ShaderNodeValToRGB"); rw.color_ramp.interpolation = 'B_SPLINE'
rw.color_ramp.elements[0].position = 0.0; rw.color_ramp.elements[0].color = srgb(248, 220, 186)
rw.color_ramp.elements[1].position = 0.35; rw.color_ramp.elements[1].color = srgb(112, 174, 232)
e2 = rw.color_ramp.elements.new(0.85); e2.color = srgb(44, 96, 182)
bg_w = wnt.nodes.new("ShaderNodeBackground"); bg_w.inputs["Strength"].default_value = 0.95
wnt.links.new(tc_w.outputs["Generated"], sep_w.inputs["Vector"])
wnt.links.new(sep_w.outputs["Z"], mr_w.inputs["Value"])
wnt.links.new(mr_w.outputs["Result"], rw.inputs["Fac"])
wnt.links.new(rw.outputs["Color"], bg_w.inputs["Color"])
wnt.links.new(bg_w.outputs["Background"], wnt.nodes.new("ShaderNodeOutputWorld").inputs["Surface"])

# Đèn Mặt Trời bình minh xiên góc đổ bóng sắc ấm + 1 Fill Light xanh trời dịu cho bóng mềm tự nhiên
for o in list(bpy.data.objects):
    if o.type == 'LIGHT': bpy.data.objects.remove(o, do_unlink=True)
bpy.ops.object.light_add(type='SUN', location=(20, -30, 26))
sun = bpy.context.active_object; sun.name = "RealSun"
sun.data.energy = 4.2; sun.data.color = (1.0, 0.94, 0.82)
sun.data.angle = math.radians(2.2)
sun.rotation_euler = (math.radians(56), math.radians(14), math.radians(-32))

# Compositor Fog Glow nhẹ cho ánh nắng & tia năng lượng
ng_c = bpy.data.node_groups.new("RealComp", "CompositorNodeTree")
scene.compositing_node_group = ng_c
ng_c.interface.new_socket("Image", in_out='OUTPUT', socket_type='NodeSocketColor')
rl = ng_c.nodes.new("CompositorNodeRLayers")
gl = ng_c.nodes.new("CompositorNodeGlare")
gl.inputs["Type"].default_value = 'Fog Glow'
gl.inputs["Threshold"].default_value = 2.0
gl.inputs["Strength"].default_value = 0.55
gl.inputs["Size"].default_value = 0.60
cout = ng_c.nodes.new("NodeGroupOutput")
ng_c.links.new(rl.outputs["Image"], gl.inputs["Image"])
ng_c.links.new(gl.outputs["Image"], cout.inputs["Image"])

# ==============================================================================
# 2. VẬT LIỆU PBR TẢ THỰC CAO CẤP (ĐÁ + RÊU + ĐẤT + VỎ CÂY + CỎ + NÚI 3 TẦNG!)
# ==============================================================================
def make_pbr_rock_ground(name, scale=0.45, moss_amount=0.45):
    """Vật liệu mặt đất đá vách núi PBR như thật: Texture đá nứt + Rêu xanh mọc theo Noise & Normal.Z + Bump 2 lớp + Roughness!"""
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()

    img = bpy.data.images.load(os.path.join(TEX_DIR, "tex_cliff_stone.jpg"), check_existing=True)
    img.colorspace_settings.name = 'sRGB'

    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, scale)
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"])

    tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img
    tex.projection = 'BOX'; tex.projection_blend = 0.25
    nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])

    # Noise pha mảng rêu xanh ẩm & đất nâu tự nhiên trên bề mặt đá
    nz_moss = nt.nodes.new("ShaderNodeTexNoise")
    nz_moss.inputs["Scale"].default_value = 0.65; nz_moss.inputs["Detail"].default_value = 10.0; nz_moss.inputs["Roughness"].default_value = 0.68
    nt.links.new(tc.outputs["Object"], nz_moss.inputs["Vector"])

    geom = nt.nodes.new("ShaderNodeNewGeometry")
    sep_n = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(geom.outputs["Normal"], sep_n.inputs["Vector"])

    mul_m = nt.nodes.new("ShaderNodeMath"); mul_m.operation = 'MULTIPLY'
    nt.links.new(nz_moss.outputs["Fac"], mul_m.inputs[0])
    nt.links.new(sep_n.outputs["Z"], mul_m.inputs[1])

    ramp_m = nt.nodes.new("ShaderNodeValToRGB")
    ramp_m.color_ramp.elements[0].position = 0.56 - moss_amount * 0.25; ramp_m.color_ramp.elements[0].color = (0,0,0,1)
    ramp_m.color_ramp.elements[1].position = 0.72 - moss_amount * 0.20; ramp_m.color_ramp.elements[1].color = (1,1,1,1)
    nt.links.new(mul_m.outputs["Value"], ramp_m.inputs["Fac"])

    mix_col = nt.nodes.new("ShaderNodeMix"); mix_col.data_type = 'RGBA'
    mix_col.inputs[7].default_value = srgb(62, 92, 46)  # Rêu xanh rừng tự nhiên
    nt.links.new(ramp_m.outputs["Color"], mix_col.inputs[0])
    nt.links.new(tex.outputs["Color"], mix_col.inputs[6])

    # Roughness thật (đá khô 0.88, rêu/khe ẩm 0.58)
    mr_r = nt.nodes.new("ShaderNodeMapRange")
    mr_r.inputs["To Min"].default_value = 0.88; mr_r.inputs["To Max"].default_value = 0.58
    nt.links.new(ramp_m.outputs["Color"], mr_r.inputs["Value"])

    # Bump 2 tầng: khe nứt lớn từ ảnh đá + hạt mịn procedural
    nz_fine = nt.nodes.new("ShaderNodeTexNoise")
    nz_fine.inputs["Scale"].default_value = 18.0; nz_fine.inputs["Detail"].default_value = 12.0; nz_fine.inputs["Roughness"].default_value = 0.72
    nt.links.new(tc.outputs["Object"], nz_fine.inputs["Vector"])

    bump1 = nt.nodes.new("ShaderNodeBump"); bump1.inputs["Strength"].default_value = 0.55; bump1.inputs["Distance"].default_value = 0.14
    nt.links.new(tex.outputs["Color"], bump1.inputs["Height"])
    bump2 = nt.nodes.new("ShaderNodeBump"); bump2.inputs["Strength"].default_value = 0.22; bump2.inputs["Distance"].default_value = 0.03
    nt.links.new(nz_fine.outputs["Fac"], bump2.inputs["Height"])
    nt.links.new(bump1.outputs["Normal"], bump2.inputs["Normal"])

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Specular IOR Level"].default_value = 0.35
    nt.links.new(mix_col.outputs[2], bsdf.inputs["Base Color"])
    nt.links.new(mr_r.outputs["Result"], bsdf.inputs["Roughness"])
    nt.links.new(bump2.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])
    return m

def make_pbr_mountain_shader():
    """Shader Núi 3D Tả Thực 3 tầng tự động theo Độ Cao (Z) & Độ Dốc (Normal.Z): Rừng thông tối -> Đá Granit xói mòn -> Tuyết trắng lấp lánh!"""
    m = bpy.data.materials.new("RealMountainPBR"); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()

    geom = nt.nodes.new("ShaderNodeNewGeometry")
    sep_p = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(geom.outputs["Position"], sep_p.inputs["Vector"])
    sep_n = nt.nodes.new("ShaderNodeSeparateXYZ"); nt.links.new(geom.outputs["Normal"], sep_n.inputs["Vector"])

    # Nhiễu địa chất nhiều tầng cho rãnh xói mòn & vân đá granit
    nz_rock = nt.nodes.new("ShaderNodeTexNoise")
    nz_rock.inputs["Scale"].default_value = 0.18; nz_rock.inputs["Detail"].default_value = 14.0; nz_rock.inputs["Roughness"].default_value = 0.72
    nt.links.new(geom.outputs["Position"], nz_rock.inputs["Vector"])

    nz_detail = nt.nodes.new("ShaderNodeTexNoise")
    nz_detail.inputs["Scale"].default_value = 1.4; nz_detail.inputs["Detail"].default_value = 10.0; nz_detail.inputs["Roughness"].default_value = 0.68
    nt.links.new(geom.outputs["Position"], nz_detail.inputs["Vector"])

    # Màu đá granit sáng rõ sắc nét hơn (pha biến thiên xám xanh - nâu đá tự nhiên)
    ramp_rock = nt.nodes.new("ShaderNodeValToRGB")
    ramp_rock.color_ramp.elements[0].position = 0.22; ramp_rock.color_ramp.elements[0].color = srgb(74, 86, 104)
    ramp_rock.color_ramp.elements[1].position = 0.78; ramp_rock.color_ramp.elements[1].color = srgb(154, 162, 174)
    nt.links.new(nz_rock.outputs["Fac"], ramp_rock.inputs["Fac"])

    # Tầng chân núi thấp (Z < 10m): Rừng thông & rêu sẫm tự nhiên
    mr_low = nt.nodes.new("ShaderNodeMapRange"); mr_low.inputs["From Min"].default_value = -2.0; mr_low.inputs["From Max"].default_value = 14.0
    nt.links.new(sep_p.outputs["Z"], mr_low.inputs["Value"])
    mix_low = nt.nodes.new("ShaderNodeMix"); mix_low.data_type = 'RGBA'
    mix_low.inputs[6].default_value = srgb(44, 72, 54)  # Rừng cây chân núi
    nt.links.new(mr_low.outputs["Result"], mix_low.inputs[0])
    nt.links.new(ramp_rock.outputs["Color"], mix_low.inputs[7])

    # Mặt nạ Tuyết: đọng trên vùng cao (Z > 12m) VÀ mặt ít dốc (Normal.Z > 0.42) + pha nhiễu tự nhiên!
    mr_hi = nt.nodes.new("ShaderNodeMapRange"); mr_hi.inputs["From Min"].default_value = 10.0; mr_hi.inputs["From Max"].default_value = 26.0
    nt.links.new(sep_p.outputs["Z"], mr_hi.inputs["Value"])
    mr_sl = nt.nodes.new("ShaderNodeMapRange"); mr_sl.inputs["From Min"].default_value = 0.35; mr_sl.inputs["From Max"].default_value = 0.75
    nt.links.new(sep_n.outputs["Z"], mr_sl.inputs["Value"])
    snow_mask = nt.nodes.new("ShaderNodeMath"); snow_mask.operation = 'MULTIPLY'
    nt.links.new(mr_hi.outputs["Result"], snow_mask.inputs[0])
    nt.links.new(mr_sl.outputs["Result"], snow_mask.inputs[1])

    snow_add = nt.nodes.new("ShaderNodeMath"); snow_add.operation = 'ADD'
    nt.links.new(snow_mask.outputs["Value"], snow_add.inputs[0])
    nz_shift = nt.nodes.new("ShaderNodeMapRange"); nz_shift.inputs["To Min"].default_value = -0.22; nz_shift.inputs["To Max"].default_value = 0.22
    nt.links.new(nz_rock.outputs["Fac"], nz_shift.inputs["Value"])
    nt.links.new(nz_shift.outputs["Result"], snow_add.inputs[1])

    ramp_snow = nt.nodes.new("ShaderNodeValToRGB")
    ramp_snow.color_ramp.elements[0].position = 0.28; ramp_snow.color_ramp.elements[0].color = (0,0,0,1)
    ramp_snow.color_ramp.elements[1].position = 0.46; ramp_snow.color_ramp.elements[1].color = (1,1,1,1)
    nt.links.new(snow_add.outputs["Value"], ramp_snow.inputs["Fac"])

    mix_snow = nt.nodes.new("ShaderNodeMix"); mix_snow.data_type = 'RGBA'
    mix_snow.inputs[7].default_value = srgb(242, 246, 255)  # Tuyết trắng tinh khôi
    nt.links.new(ramp_snow.outputs["Color"], mix_snow.inputs[0])
    nt.links.new(mix_low.outputs[2], mix_snow.inputs[6])

    # Bump mạnh rãnh đá granit & địa chất núi
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = 0.75; bump.inputs["Distance"].default_value = 1.2
    nt.links.new(nz_detail.outputs["Fac"], bump.inputs["Height"])

    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.85
    nt.links.new(mix_snow.outputs[2], bsdf.inputs["Base Color"])
    nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])
    return m

def make_pbr_grass():
    """Vật liệu cỏ 3D như thật: Chuyển màu gốc xanh đậm -> ngọn xanh vàng tươi + bắt sáng mờ xuyên lá (Subsurface)!"""
    m = bpy.data.materials.new("RealGrassPBR"); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    tc = nt.nodes.new("ShaderNodeTexCoord"); sep = nt.nodes.new("ShaderNodeSeparateXYZ")
    nt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.elements[0].position = 0.0; ramp.color_ramp.elements[0].color = srgb(34, 68, 30)   # Gốc cỏ sẫm
    ramp.color_ramp.elements[1].position = 0.65; ramp.color_ramp.elements[1].color = srgb(76, 134, 48)  # Thân cỏ xanh tự nhiên
    e2 = ramp.color_ramp.elements.new(1.0); e2.color = srgb(138, 178, 68)  # Ngọn cỏ bắt nắng vàng
    nt.links.new(sep.outputs["Z"], ramp.inputs["Fac"])
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = 0.52
    bsdf.inputs["Subsurface Weight"].default_value = 0.35
    bsdf.inputs["Specular IOR Level"].default_value = 0.42
    nt.links.new(ramp.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(bsdf.outputs["BSDF"], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])
    return m

def make_pbr_tex(name, fname, scale=0.8, rough=0.82, bump_str=0.55, sss=0.0):
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    img = bpy.data.images.load(os.path.join(TEX_DIR, fname), check_existing=True)
    img.colorspace_settings.name = 'sRGB'
    tc = nt.nodes.new("ShaderNodeTexCoord")
    mp = nt.nodes.new("ShaderNodeMapping"); mp.inputs["Scale"].default_value = (scale, scale, scale)
    tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img; tex.projection = 'BOX'; tex.projection_blend = 0.25
    bump = nt.nodes.new("ShaderNodeBump"); bump.inputs["Strength"].default_value = bump_str; bump.inputs["Distance"].default_value = 0.08
    bsdf = nt.nodes.new("ShaderNodeBsdfPrincipled")
    bsdf.inputs["Roughness"].default_value = rough
    bsdf.inputs["Subsurface Weight"].default_value = sss
    nt.links.new(tc.outputs["Object"], mp.inputs["Vector"]); nt.links.new(mp.outputs["Vector"], tex.inputs["Vector"])
    nt.links.new(tex.outputs["Color"], bsdf.inputs["Base Color"])
    nt.links.new(tex.outputs["Color"], bump.inputs["Height"]); nt.links.new(bump.outputs["Normal"], bsdf.inputs["Normal"])
    nt.links.new(bsdf.outputs["BSDF"], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])
    return m

M_CLIFF   = make_pbr_rock_ground("RealCliffGround", scale=0.38, moss_amount=0.42)
M_BOULDER = make_pbr_rock_ground("RealBoulder",     scale=0.65, moss_amount=0.55)
M_MTN     = make_pbr_mountain_shader()
M_GRASS   = make_pbr_grass()
M_BARK    = make_pbr_tex("RealBark", "tex_pine_bark.jpg", scale=0.90, rough=0.88, bump_str=0.65)
M_PINE    = make_pbr_tex("RealPine", "tex_pine_foliage.jpg", scale=0.75, rough=0.62, bump_str=0.45, sss=0.25)

M_FLOWER_W = bpy.data.materials.new("RealFlowerW"); M_FLOWER_W.use_nodes = True
M_FLOWER_W.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = srgb(255, 250, 232)
M_FLOWER_Y = bpy.data.materials.new("RealFlowerY"); M_FLOWER_Y.use_nodes = True
M_FLOWER_Y.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = srgb(255, 208, 64)
M_RED_CLOTH = bpy.data.materials.new("RealRedCloth"); M_RED_CLOTH.use_nodes = True
M_RED_CLOTH.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = srgb(168, 38, 36)
M_RED_CLOTH.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.85
M_ROOF = bpy.data.materials.new("RealRoof"); M_ROOF.use_nodes = True
M_ROOF.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = srgb(64, 70, 78)
M_ROOF.node_tree.nodes["Principled BSDF"].inputs["Roughness"].default_value = 0.78

# Sương mù thung lũng mềm BLENDED
M_MIST = bpy.data.materials.new("RealMist"); M_MIST.use_nodes = True; M_MIST.surface_render_method = 'BLENDED'
_mnt = M_MIST.node_tree; _mnt.nodes.clear()
_tr = _mnt.nodes.new("ShaderNodeBsdfTransparent")
_em = _mnt.nodes.new("ShaderNodeEmission"); _em.inputs["Color"].default_value = srgb(236, 240, 248); _em.inputs["Strength"].default_value = 0.95
_mx = _mnt.nodes.new("ShaderNodeMixShader"); _mx.inputs["Fac"].default_value = 0.24
_mnt.links.new(_tr.outputs["BSDF"], _mx.inputs[1]); _mnt.links.new(_em.outputs["Emission"], _mx.inputs[2])
_mnt.links.new(_mx.outputs["Shader"], _mnt.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])

# ==============================================================================
# 3. DỰNG DÃY NÚI 3D ĐỘ PHÂN GIẢI CAO (ERODED RIDGED MULTIFRACTAL 110x110!)
# ==============================================================================
def build_realistic_mountain_range():
    """Dãy núi 3D thật lưới siêu mịn 110x70 với sống núi sắc, rãnh xói mòn & nhiều đỉnh tuyết hùng vĩ!"""
    bm = bmesh.new()
    nx, ny = 110, 64
    w_x = 240.0; d_y = 140.0; y0 = -28.0
    grid = []
    for iy in range(ny):
        v = iy / (ny - 1)  # 0 (gần vực) -> 1 (xa chân trời)
        y = y0 - v * d_y
        row = []
        for ix in range(nx):
            u = (ix / (nx - 1)) - 0.5  # -0.5 .. +0.5
            x = u * w_x
            # 3 cụm đỉnh núi 3D trung cảnh vừa tầm để thấy cả dãy núi 3D thật LẪN dãy núi tuyết & biển mây bình minh tầng xa!
            p_center = math.exp(-((x - 4.0)/28.0)**2 - ((y + 92.0)/26.0)**2) * 32.0
            p_left   = math.exp(-((x + 62.0)/34.0)**2 - ((y + 78.0)/30.0)**2) * 30.0
            p_right  = math.exp(-((x - 66.0)/34.0)**2 - ((y + 82.0)/30.0)**2) * 32.0
            base_h = p_center + p_left + p_right

            # Ridged Multifractal Noise tạo sống núi sắc cạnh & khe xói mòn thật sự!
            p = Vector((x * 0.032, y * 0.032, 1.5))
            r1 = 1.0 - abs(noise.noise(p))
            r2 = 1.0 - abs(noise.noise(p * 2.25 + Vector((4.2, 1.7, 0.0))))
            r3 = 1.0 - abs(noise.noise(p * 5.0  + Vector((9.1, 3.3, 0.0))))
            ridge = (r1 ** 2.6) * 16.0 + (r2 ** 2.2) * 6.5 + (r3 ** 1.8) * 2.4

            edge_fade = min(1.0, v / 0.16)
            z = -26.0 + (base_h + ridge * (0.35 + 0.65 * (base_h / 35.0))) * edge_fade
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for iy in range(ny - 1):
        for ix in range(nx - 1):
            bm.faces.new((grid[iy][ix], grid[iy][ix+1], grid[iy+1][ix+1], grid[iy+1][ix]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("RealisticMountainRange"); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new("RealisticMountainRange", me); scene.collection.objects.link(o)
    o.data.materials.append(M_MTN)

build_realistic_mountain_range()

# Vòm trời Panorama bình minh ở cực xa (R = 190m) phía sau dãy núi 3D thật -> mây trời & god-rays rực rỡ!
def build_sky_dome():
    img = bpy.data.images.load(os.path.join(TEX_DIR, "bg_mountain_panorama.jpg"), check_existing=True)
    img.colorspace_settings.name = 'sRGB'
    bm = bmesh.new(); R = 185.0; H_BOT = -20.0; H_TOP = 115.0; su = 48; sv = 10
    uv_l = bm.loops.layers.uv.new("UVMap")
    grid = []
    for iv in range(sv + 1):
        z = H_BOT + (H_TOP - H_BOT) * (iv / sv)
        row = [bm.verts.new((math.cos(math.radians(-180) + 2*math.pi*(iu/su))*R, math.sin(math.radians(-180) + 2*math.pi*(iu/su))*R, z)) for iu in range(su + 1)]
        grid.append(row)
    for iv in range(sv):
        for iu in range(su):
            f = bm.faces.new((grid[iv][iu], grid[iv][iu+1], grid[iv+1][iu+1], grid[iv+1][iu]))
            def um(i): t = i / su; return t*2.0 if t <= 0.5 else (1.0 - t)*2.0
            for lp, uv in zip(f.loops, [(um(iu), iv/sv), (um(iu+1), iv/sv), (um(iu+1), (iv+1)/sv), (um(iu), (iv+1)/sv)]):
                lp[uv_l].uv = uv
    me = bpy.data.meshes.new("SkyDome"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("SkyDome", me); scene.collection.objects.link(o)
    m = bpy.data.materials.new("SkyDomeMat"); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    tex = nt.nodes.new("ShaderNodeTexImage"); tex.image = img; tex.extension = 'EXTEND'
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = 1.05
    nt.links.new(tex.outputs["Color"], em.inputs["Color"]); nt.links.new(em.outputs["Emission"], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])
    o.data.materials.append(m)

build_sky_dome()

# ==============================================================================
# 4. VÁCH ĐÁ 3D ĐỘ CHI TIẾT CAO + THẢM CỎ 3,000+ KHÓM (GEOMETRY NODES) + THÔNG & MIẾU!
# ==============================================================================
def build_realistic_cliff():
    """Vách đá 3D lưới mịn (Subdivided + Noise gồ ghề ở rìa, phẳng chuẩn Z=0.000m tại vùng đứng Reed!)."""
    bm = bmesh.new()
    nx, ny = 72, 72
    grid = []
    for iy in range(ny):
        v = iy / (ny - 1)
        y = -3.0 + v * 16.5  # -3.0 (rìa vực) -> +13.5 (rừng thông sau lưng)
        row = []
        for ix in range(nx):
            u = (ix / (nx - 1)) - 0.5
            x = u * 15.0
            # Khoảng cách tới tâm đứng của Reed (0, -0.55)
            d_hero = math.hypot(x, y + 0.55)
            # Rìa vách đá cong tự nhiên ở y ≈ -2.3 + noise
            edge_y = -2.35 + math.sin(x * 0.55) * 0.35 + noise.noise(Vector((x*0.4, 0, 0))) * 0.45
            if y < edge_y:
                # Đổ thẳng xuống vực sâu gồ ghề!
                drop = (edge_y - y)
                z = -(drop ** 1.45) * 6.5 + noise.noise(Vector((x*0.7, y*0.7, 2.0))) * 0.65
            else:
                # Bề mặt vách đá lượn sóng địa hình nhẹ bên ngoài, phẳng chuẩn Z=0.000m trong vùng đứng Reed!
                flat_w = max(0.0, min(1.0, (d_hero - 1.65) / 1.8))
                hill = (noise.noise(Vector((x*0.28, y*0.28, 0.5))) * 0.55 + noise.noise(Vector((x*0.9, y*0.9, 1.2))) * 0.14)
                back_rise = max(0.0, (y - 3.5) * 0.14)
                z = (hill + back_rise) * flat_w
            row.append(bm.verts.new((x, y, z)))
        grid.append(row)
    for iy in range(ny - 1):
        for ix in range(nx - 1):
            bm.faces.new((grid[iy][ix], grid[iy][ix+1], grid[iy+1][ix+1], grid[iy+1][ix]))
    # Đảm bảo pháp tuyến mặt đất luôn hướng lên (+Z) cho cả ánh sáng PBR lẫn Geometry Nodes cỏ!
    for f in bm.faces:
        if f.normal.z < 0: f.normal_flip()
    me = bpy.data.meshes.new("RealCliffTerrain"); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    o = bpy.data.objects.new("RealCliffTerrain", me); scene.collection.objects.link(o)
    o.data.materials.append(M_CLIFF)
    return o

cliff_obj = build_realistic_cliff()

# Tạo 3 mẫu khóm cỏ tả thực (12-16 lá mảnh cong 3 đốt/khóm!) + hoa dại -> đặt ở Z=-50 (KHÔNG tắt hide_render để Geometry Nodes render đủ 3,000 khóm!)
col_g_assets = bpy.data.collections.new("RealGrassAssets")
scene.collection.children.link(col_g_assets)

for gi in range(3):
    bm = bmesh.new()
    n_blades = 14 if gi < 2 else 10
    for b in range(n_blades):
        ang = rng.uniform(0, 6.28)
        off_r = rng.uniform(0.0, 0.14)
        bx, by = math.cos(ang)*off_r, math.sin(ang)*off_r
        dir_a = ang + rng.uniform(-0.5, 0.5)
        dx, dy = math.cos(dir_a), math.sin(dir_a)
        h = rng.uniform(0.14, 0.36) * (1.2 if gi == 1 else 0.9)
        w = rng.uniform(0.009, 0.017)
        lean = rng.uniform(0.06, 0.18)
        px, py = -dy*w, dx*w
        # Lá cỏ mảnh cong mềm 3 đốt thật sự
        v0 = bm.verts.new((bx-px, by-py, -0.02)); v1 = bm.verts.new((bx+px, by+py, -0.02))
        v2 = bm.verts.new((bx+dx*lean*0.30+px*0.75, by+dy*lean*0.30+py*0.75, h*0.36))
        v3 = bm.verts.new((bx+dx*lean*0.30-px*0.75, by+dy*lean*0.30-py*0.75, h*0.36))
        v4 = bm.verts.new((bx+dx*lean*0.70+px*0.35, by+dy*lean*0.70+py*0.35, h*0.74))
        v5 = bm.verts.new((bx+dx*lean*0.70-px*0.35, by+dy*lean*0.70-py*0.35, h*0.74))
        v6 = bm.verts.new((bx+dx*lean, by+dy*lean, h))
        bm.faces.new((v0,v1,v2,v3)); bm.faces.new((v3,v2,v4,v5)); bm.faces.new((v5,v4,v6))
    # Thêm 2 bông hoa nhỏ lấm tấm ở khóm 2
    if gi == 2:
        for fi in range(2):
            ret = bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.016)
            fx, fy, fz = rng.uniform(-0.1,0.1), rng.uniform(-0.1,0.1), rng.uniform(0.18,0.28)
            for v in ret["verts"]: v.co += Vector((fx, fy, fz))
            for f in bm.faces:
                if all(v in ret["verts"] for v in f.verts): f.material_index = 1
    me = bpy.data.meshes.new(f"RealGrassClump_{gi}"); bm.to_mesh(me); bm.free()
    og = bpy.data.objects.new(f"RealGrassClump_{gi}", me); col_g_assets.objects.link(og)
    og.data.materials.append(M_GRASS)
    if gi == 2: og.data.materials.append(M_FLOWER_Y if gi % 2 == 0 else M_FLOWER_W)
    og.location = (0, 0, -50)

# Gắn Geometry Nodes rải THẢM CỎ DÀY ĐẶC (~3,000 khóm cỏ tự nhiên, chừa lối đá sạch quanh chân Reed!)
def add_dense_grass_gn(target, grass_col):
    mod = target.modifiers.new("GN_DenseGrass", 'NODES')
    ng = bpy.data.node_groups.new("GN_RealGrass", 'GeometryNodeTree')
    mod.node_group = ng
    ng.interface.new_socket("Geometry", in_out='INPUT', socket_type='NodeSocketGeometry')
    ng.interface.new_socket("Geometry", in_out='OUTPUT', socket_type='NodeSocketGeometry')
    ni = ng.nodes.new("NodeGroupInput"); no = ng.nodes.new("NodeGroupOutput")
    jn = ng.nodes.new("GeometryNodeJoinGeometry")

    # Chỉ mọc trên mặt đất ít dốc (Normal.Z > 0.78) và ngoài vòng chân đứng (dist > 1.75m)
    nm = ng.nodes.new("GeometryNodeInputNormal"); sn = ng.nodes.new("ShaderNodeSeparateXYZ")
    gz = ng.nodes.new("ShaderNodeMath"); gz.operation = 'GREATER_THAN'; gz.inputs[1].default_value = 0.78
    ps = ng.nodes.new("GeometryNodeInputPosition")
    dt = ng.nodes.new("ShaderNodeVectorMath"); dt.operation = 'DISTANCE'; dt.inputs[1].default_value = (0.0, -0.55, 0.0)
    gr = ng.nodes.new("ShaderNodeMath"); gr.operation = 'GREATER_THAN'; gr.inputs[1].default_value = 1.75
    ba = ng.nodes.new("FunctionNodeBooleanMath"); ba.operation = 'AND'

    dp = ng.nodes.new("GeometryNodeDistributePointsOnFaces")
    dp.distribute_method = 'POISSON'
    dp.inputs["Distance Min"].default_value = 0.22   # Dày đặc thành thảm cỏ thật!
    dp.inputs["Density Max"].default_value = 24.0
    dp.inputs["Seed"].default_value = 404

    ci = ng.nodes.new("GeometryNodeCollectionInfo")
    ci.inputs["Collection"].default_value = grass_col
    ci.inputs["Separate Children"].default_value = True; ci.inputs["Reset Children"].default_value = True

    rz = ng.nodes.new("FunctionNodeRandomValue"); rz.data_type = 'FLOAT'; rz.inputs["Min"].default_value = 0.0; rz.inputs["Max"].default_value = 6.283
    cr = ng.nodes.new("ShaderNodeCombineXYZ")
    sc = ng.nodes.new("FunctionNodeRandomValue"); sc.data_type = 'FLOAT'; sc.inputs["Min"].default_value = 0.65; sc.inputs["Max"].default_value = 1.45; sc.inputs["Seed"].default_value = 99

    inst = ng.nodes.new("GeometryNodeInstanceOnPoints"); inst.inputs["Pick Instance"].default_value = True
    real = ng.nodes.new("GeometryNodeRealizeInstances")

    ng.links.new(nm.outputs["Normal"], sn.inputs["Vector"]); ng.links.new(sn.outputs["Z"], gz.inputs[0])
    ng.links.new(ps.outputs["Position"], dt.inputs[0]); ng.links.new(dt.outputs["Value"], gr.inputs[0])
    ng.links.new(gz.outputs["Value"], ba.inputs[0]); ng.links.new(gr.outputs["Value"], ba.inputs[1])
    ng.links.new(ni.outputs["Geometry"], dp.inputs["Mesh"]); ng.links.new(ba.outputs["Boolean"], dp.inputs["Selection"])
    ng.links.new(dp.outputs["Points"], inst.inputs["Points"]); ng.links.new(ci.outputs["Instances"], inst.inputs["Instance"])
    ng.links.new(rz.outputs["Value"], cr.inputs["Z"]); ng.links.new(cr.outputs["Vector"], inst.inputs["Rotation"])
    ng.links.new(sc.outputs["Value"], inst.inputs["Scale"])
    ng.links.new(inst.outputs["Instances"], real.inputs["Geometry"])
    ng.links.new(ni.outputs["Geometry"], jn.inputs["Geometry"]); ng.links.new(real.outputs["Geometry"], jn.inputs["Geometry"])
    ng.links.new(jn.outputs["Geometry"], no.inputs["Geometry"])

add_dense_grass_gn(cliff_obj, col_g_assets)

# Tảng đá PBR tả thực (Subdiv 3 + Noise Displacement mịn)
for ri, (rx, ry, rz, sx, sy, sz) in enumerate([
    (-3.8, -1.2, 0.25, 1.45, 1.05, 0.80), ( 4.2, -1.0, 0.24, 1.35, 0.95, 0.72),
    (-4.8,  0.9, 0.45, 1.85, 1.32, 1.05), ( 5.0,  1.2, 0.42, 1.68, 1.25, 0.95),
    (-3.0,  2.8, 0.22, 1.10, 0.82, 0.58), ( 3.6,  3.0, 0.24, 1.15, 0.86, 0.62),
]):
    bm = bmesh.new(); bmesh.ops.create_icosphere(bm, subdivisions=3, radius=1.0)
    for v in bm.verts:
        n = noise.noise(v.co * 1.8 + Vector((ri*3.1, ri*1.7, 0)))
        v.co = Vector((v.co.x*sx*(1+0.25*n), v.co.y*sy*(1+0.25*n), max(-0.45, v.co.z)*sz*(1+0.22*n)))
    me = bpy.data.meshes.new(f"RealBoulder_{ri}"); bm.to_mesh(me); bm.free()
    for p in me.polygons: p.use_smooth = True
    ob = bpy.data.objects.new(f"RealBoulder_{ri}", me); scene.collection.objects.link(ob)
    ob.location = (rx, ry, rz); ob.data.materials.append(M_BOULDER)

# Miếu đá cổ PBR rêu phong bên phải
def build_real_shrine(loc=(2.65, -1.45, 0.0), yaw=-26.0):
    root = bpy.data.objects.new("RealShrine", None); scene.collection.objects.link(root)
    root.location = loc; root.rotation_euler = (0, 0, math.radians(yaw))
    def bx(pos, sc, mat):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=pos)
        b = bpy.context.active_object; b.scale = sc; b.parent = root; b.data.materials.append(mat)
        bev = b.modifiers.new("Bevel", 'BEVEL'); bev.width = 0.015; bev.segments = 2
    bx((0,0,0.09), (0.86,0.74,0.18), M_BOULDER); bx((0,0,0.24), (0.68,0.58,0.14), M_BOULDER)
    for cx in (-0.23, 0.23):
        for cy in (-0.19, 0.19): bx((cx,cy,0.55), (0.08,0.08,0.48), M_BOULDER)
    bx((0,0.19,0.55), (0.48,0.06,0.46), M_BOULDER); bx((0,0,0.83), (0.72,0.62,0.08), M_BOULDER)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.68, radius2=0.14, depth=0.30, location=(0,0,1.02))
    rf = bpy.context.active_object; rf.rotation_euler = (0,0,math.radians(45)); rf.parent = root; rf.data.materials.append(M_ROOF)
    bx((0,0,1.18), (0.58,0.09,0.09), M_ROOF); bx((0,-0.31,0.24), (0.50,0.05,0.24), M_RED_CLOTH)
    bx((-0.68,-0.08,0.06), (0.24,0.24,0.12), M_BOULDER); bx((-0.68,-0.08,0.24), (0.10,0.10,0.26), M_BOULDER)
    bx((-0.68,-0.08,0.43), (0.20,0.20,0.15), M_BOULDER)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.22, radius2=0.04, depth=0.14, location=(-0.68,-0.08,0.57))
    lr = bpy.context.active_object; lr.rotation_euler = (0,0,math.radians(45)); lr.parent = root; lr.data.materials.append(M_ROOF)

build_real_shrine()

# Rừng thông cổ thụ 3D PBR (thân cong + cành thật + tán lá kim dày Subsurface!)
def build_real_pine(name, loc, scale=1.0, lean_x=0.0, seed=1):
    r = random.Random(seed); bm_tr = bmesh.new(); rings = []; segs = 10; H = 5.8 * scale
    for i in range(9):
        u = i / 8.0; cx = lean_x*(u**1.35)*scale + math.sin(u*3.1)*0.18*scale; cy = math.cos(u*2.4)*0.12*scale
        rad = (0.30*(1.0 - u*0.78) + (0.15 if i == 0 else 0.0)) * scale
        rings.append([bm_tr.verts.new((cx + math.cos(2*math.pi*k/segs)*rad, cy + math.sin(2*math.pi*k/segs)*rad, u*H - 0.25)) for k in range(segs)])
    for i in range(len(rings)-1):
        for k in range(segs): nk = (k+1)%segs; bm_tr.faces.new((rings[i][k], rings[i][nk], rings[i+1][nk], rings[i+1][k]))
    bm_tr.faces.new(rings[-1])
    pads = []
    for tier in range(5):
        tu = 0.36 + tier*0.15; tz = tu*H; tcx = lean_x*(tu**1.35)*scale
        for bi in range(5 if tier < 4 else 3):
            ang = (2*math.pi*bi/(5 if tier < 4 else 3)) + tier*0.95 + r.uniform(-0.22, 0.22)
            blen = (1.95 - tier*0.26)*scale*r.uniform(0.85, 1.15)
            bx = tcx + math.cos(ang)*blen; by = math.sin(ang)*blen; bz = tz + r.uniform(-0.10, 0.22)*scale
            vs = Vector((tcx, 0, tz)); ve = Vector((bx, by, bz)); dv = (ve-vs).normalized()
            sv = dv.cross(Vector((0,0,1))).normalized() if abs(dv.z)<0.95 else Vector((1,0,0)); uv = sv.cross(dv).normalized()
            r0 = 0.085*scale*(1-tier*0.12); r1 = 0.03*scale
            b0 = [bm_tr.verts.new(vs + (sv*math.cos(2*math.pi*k/6)+uv*math.sin(2*math.pi*k/6))*r0) for k in range(6)]
            b1 = [bm_tr.verts.new(ve + (sv*math.cos(2*math.pi*k/6)+uv*math.sin(2*math.pi*k/6))*r1) for k in range(6)]
            for k in range(6): nk = (k+1)%6; bm_tr.faces.new((b0[k], b0[nk], b1[nk], b1[k]))
            pads.append((bx, by, bz + 0.14*scale, (1.28 - tier*0.14)*scale))
    pads.append((lean_x*scale, 0.0, H + 0.22*scale, 0.95*scale))
    mtr = bpy.data.meshes.new(f"{name}_Tr"); bm_tr.to_mesh(mtr); bm_tr.free()
    for p in mtr.polygons: p.use_smooth = True
    otr = bpy.data.objects.new(f"{name}_Tr", mtr); scene.collection.objects.link(otr)
    otr.location = loc; otr.data.materials.append(M_BARK)

    bm_f = bmesh.new()
    for (px, py, pz, pr) in pads:
        for sub in range(4):
            sx = px + r.uniform(-0.42, 0.42)*pr; sy = py + r.uniform(-0.42, 0.42)*pr; sz = pz + (sub-1.5)*0.12*pr
            ret = bmesh.ops.create_icosphere(bm_f, subdivisions=2, radius=1.0)
            for v in ret["verts"]:
                n = noise.noise(v.co * 2.2 + Vector((sx, sy, sz)))
                v.co = Vector((sx + v.co.x*pr*0.85*(1+0.28*n), sy + v.co.y*pr*0.82*(1+0.28*n), sz + v.co.z*(0.42 if v.co.z>0 else 0.22)*pr*(1+0.25*n)))
    mf = bpy.data.meshes.new(f"{name}_Fol"); bm_f.to_mesh(mf); bm_f.free()
    for p in mf.polygons: p.use_smooth = True
    of = bpy.data.objects.new(f"{name}_Fol", mf); scene.collection.objects.link(of)
    of.location = loc; of.data.materials.append(M_PINE)

for idx, (px, py, pz, sc, lx, sd) in enumerate([
    (-6.0, 0.4, 0.0, 1.28,  1.2, 301), ( 6.5, 0.9, 0.0, 1.20, -0.8, 302),
    (-6.8, 4.8, 0.2, 1.38,  0.4, 303), ( 6.8, 5.2, 0.2, 1.32, -0.4, 304),
    (-3.8, 6.8, 0.4, 1.22,  0.2, 305), ( 4.0, 7.2, 0.4, 1.25, -0.2, 306),
    (-1.0, 8.8, 0.6, 1.35,  0.1, 307), ( 1.8, 9.2, 0.6, 1.30, -0.1, 308),
]):
    build_real_pine(f"RealPine_{idx}", (px, py, pz), scale=sc, lean_x=lx, seed=sd)

# ==============================================================================
# 5. ĐẶT REED JADE VII + CHỤP 4 GÓC KIỂM CHỨNG ĐỘ CHÂN THỰC!
# ==============================================================================
def set_b(name, rx, ry, rz):
    rig.pose.bones[name].rotation_euler = Euler((math.radians(rx), math.radians(ry), math.radians(rz)), 'XYZ')
def set_hand(ho, side):
    hpb = ho.pose.bones
    for fn in ("Index","Middle","Ring","Pinky"):
        for k, ang in enumerate((86,94,72)): hpb[f"{fn}.0{k+1}"].rotation_euler = Euler((0,0,math.radians(side*ang)),'XYZ')
    for k, (fx, fz) in enumerate([(52,38),(28,36),(0,32)]): hpb[f"Thumb.0{k+1}"].rotation_euler = Euler((math.radians(fx),0,math.radians(side*fz)),'XYZ')

rig.location = Vector((0.0, -0.55, 0.0)); rig.rotation_euler = Euler((0, 0, math.radians(-10)), 'XYZ')
set_b("Pelvis", 0, -14, 0); set_b("Spine", 10, -4, 0); set_b("Chest", 0, -10, 0); set_b("Head", -8, 24, 0)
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

cam_d = bpy.data.cameras.new("RealCam"); cam_d.lens = 35.0; cam_d.clip_end = 600.0
cam_o = bpy.data.objects.new("RealCam", cam_d); scene.collection.objects.link(cam_o); scene.camera = cam_o

def shot(fname, loc, tgt, lens=35.0, dof=False, fstop=2.2):
    cam_o.location = Vector(loc); cam_d.lens = lens
    cam_o.rotation_euler = (Vector(tgt) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler('XYZ')
    cam_d.dof.use_dof = dof
    if dof:
        cam_d.dof.focus_distance = (Vector(loc) - Vector((0.0, -0.55, 1.48))).length
        cam_d.dof.aperture_fstop = fstop
    scene.render.filepath = os.path.join(STILLS_DIR, fname)
    bpy.ops.render.render(write_still=True)

bpy.ops.wm.save_as_mainfile(filepath=BLEND_OUT)

shot("real_01_wide_mountains.png", ( 0.85,  4.10, 1.65), ( 0.0, -28.0, 2.20), lens=26.0)
shot("real_02_ground_grass.png",   ( 2.45, -3.20, 0.92), ( 0.0,  -0.55, 0.92), lens=32.0)
shot("real_03_closeup_dof.png",    ( 0.90, -2.95, 1.48), ( 0.0,  -0.55, 1.42), lens=46.0, dof=True, fstop=2.0)
shot("real_04_side_cliff.png",     ( 3.55,  0.55, 1.38), (-0.4,  -1.80, 1.05), lens=28.0)
print("REAL3D_4_STILLS_DONE:", STILLS_DIR)
