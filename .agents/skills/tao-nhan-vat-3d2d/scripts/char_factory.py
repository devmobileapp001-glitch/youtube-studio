# char_factory.py — Thư viện tạo nhân vật 3D giả 2D chuẩn Võ Sĩ (Blender 5.3 EEVEE)
# Đặc điểm chống lỗi tuyệt đối:
#   1. Tư thế Rest A-Pose (cánh tay dang ra ngoài 28°, cách thân 14cm) -> KHÔNG BAO GIỜ dính cánh tay vào thân hình!
#   2. Dọn sạch Weight 2 chiều: xóa trọng số tay trên thân/áo giáp, xóa trọng số thân/chân trên cánh tay, xóa trọng số chéo L/R trên quần chữ Y!
#   3. Quần chữ Y tách đùi 8.4cm + Thân trên liền khối Voxel Remesh -> 100% liền mạch vai/khuỷu/hông/gối!
#   4. Thứ tự Modifier chuẩn: Armature -> Corrective Smooth -> Solidify Black Ink Border!
#   5. Kế thừa trực tiếp Bàn tay 5 ngón 30 xương thật từ Võ Sĩ (`HandRig_R/L`) + hàm kẹp đạo cụ khít lòng bàn tay!
import bpy, bmesh, math
from mathutils import Vector, Euler

VOSI_MASTER_BLEND = "/Users/user/youtube-studio/channels/If do/videos/100k-punches-10-years/nhan-vat-3d/vo-si-action-v6/vo_si_v6_fullrig.blend"

def srgb(r, g, b):
    return ((r / 255.0) ** 2.2, (g / 255.0) ** 2.2, (b / 255.0) ** 2.2, 1.0)

def get_ink_mat():
    m = bpy.data.materials.get("CF_BlackInk")
    if m: return m
    m = bpy.data.materials.new("CF_BlackInk")
    m.use_nodes = True; m.use_backface_culling = True
    nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (0.008, 0.010, 0.014, 1.0)
    nt.links.new(em.outputs["Emission"], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])
    return m

def get_line_mat():
    m = bpy.data.materials.get("CF_DetailLine")
    if m: return m
    m = bpy.data.materials.new("CF_DetailLine"); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Color"].default_value = (0.015, 0.018, 0.026, 1.0)
    nt.links.new(em.outputs["Emission"], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])
    return m

def make_toon_mat(name, base_rgb, sh_rgb=None, hi_rgb=None, rim_rgb=(255, 246, 225), rim_fac=0.18):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    if sh_rgb is None:
        sh_rgb = (int(base_rgb[0]*0.64), int(base_rgb[1]*0.66), int(base_rgb[2]*0.76))
    if hi_rgb is None:
        hi_rgb = (min(255, int(base_rgb[0]*1.12+10)), min(255, int(base_rgb[1]*1.12+10)), min(255, int(base_rgb[2]*1.10+8)))
    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    s2r  = nt.nodes.new("ShaderNodeShaderToRGB")
    ramp = nt.nodes.new("ShaderNodeValToRGB"); ramp.color_ramp.interpolation = 'CONSTANT'
    el = ramp.color_ramp.elements
    el[0].position = 0.0;  el[0].color = srgb(*sh_rgb)
    el[1].position = 0.26; el[1].color = srgb(*base_rgb)
    e2 = ramp.color_ramp.elements.new(0.75); e2.color = srgb(*hi_rgb)
    lw = nt.nodes.new("ShaderNodeLayerWeight"); lw.inputs["Blend"].default_value = 0.25
    rm = nt.nodes.new("ShaderNodeValToRGB"); rm.color_ramp.interpolation = 'CONSTANT'
    rm.color_ramp.elements[0].position = 0.0;  rm.color_ramp.elements[0].color = (0,0,0,1)
    rm.color_ramp.elements[1].position = 0.82; rm.color_ramp.elements[1].color = (1,1,1,1)
    mul_f = nt.nodes.new("ShaderNodeMath"); mul_f.operation = 'MULTIPLY'; mul_f.inputs[1].default_value = rim_fac
    mix = nt.nodes.new("ShaderNodeMix"); mix.data_type = 'RGBA'; mix.blend_type = 'MIX'
    mix.inputs[7].default_value = srgb(*rim_rgb)
    em = nt.nodes.new("ShaderNodeEmission"); em.inputs["Strength"].default_value = 1.0
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(diff.outputs["BSDF"], s2r.inputs["Shader"])
    nt.links.new(s2r.outputs["Color"], ramp.inputs["Fac"])
    nt.links.new(lw.outputs["Facing"], rm.inputs["Fac"])
    nt.links.new(rm.outputs["Color"], mul_f.inputs[0])
    nt.links.new(mul_f.outputs["Value"], mix.inputs[0])
    nt.links.new(ramp.outputs["Color"], mix.inputs[6])
    nt.links.new(mix.outputs[2], em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return m

def make_glow_mat(name, rgb, strength=3.0):
    if name in bpy.data.materials: return bpy.data.materials[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    nt = m.node_tree; nt.nodes.clear()
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = srgb(*rgb); em.inputs["Strength"].default_value = strength
    nt.links.new(em.outputs["Emission"], nt.nodes.new("ShaderNodeOutputMaterial").inputs["Surface"])
    return m

def add_ink(obj, thickness=0.0095):
    ink = get_ink_mat()
    if len(obj.data.materials) < 2:
        obj.data.materials.append(ink)
    sol = obj.modifiers.new("InkHull", 'SOLIDIFY')
    sol.thickness = thickness; sol.offset = 1.0
    sol.use_flip_normals = True; sol.material_offset = 1; sol.use_quality_normals = True

def raw_sphere(loc, scale):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=22, ring_count=16, radius=1.0, location=loc)
    o = bpy.context.active_object; o.scale = scale; bpy.ops.object.transform_apply(scale=True)
    return o

def raw_tube(pts_r):
    cd = bpy.data.curves.new("TmpTube", 'CURVE'); cd.dimensions = '3D'
    cd.bevel_depth = 1.0; cd.bevel_resolution = 6; cd.use_fill_caps = True
    sp = cd.splines.new('NURBS'); sp.points.add(len(pts_r) - 1)
    for i, (p, r) in enumerate(pts_r):
        sp.points[i].co = (p[0], p[1], p[2], 1.0); sp.points[i].radius = r
    sp.use_endpoint_u = True
    o = bpy.data.objects.new("TmpTube", cd); bpy.context.scene.collection.objects.link(o)
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.convert(target='MESH')
    return bpy.context.active_object

def raw_loft(slices, segs=32):
    mesh = bpy.data.meshes.new("TmpLoft"); bm = bmesh.new(); rings = []
    for ri, sl in enumerate(slices):
        cx, cy, cz, rx, ry = sl[:5]
        famp = sl[5] if len(sl) > 5 else 0.0; ffreq = sl[6] if len(sl) > 6 else 5
        ring = []
        for k in range(segs):
            th = -math.pi + 2 * math.pi * k / segs
            fld = 1.0 + famp * math.sin(th * ffreq + ri * 0.4)
            ring.append(bm.verts.new((cx + rx * math.sin(th) * fld, cy - ry * math.cos(th) * fld, cz)))
        rings.append(ring)
    for r in range(len(rings) - 1):
        for k in range(segs):
            kn = (k + 1) % segs
            bm.faces.new((rings[r][k], rings[r][kn], rings[r+1][kn], rings[r+1][k]))
    bm.faces.new(list(reversed(rings[0]))); bm.faces.new(rings[-1])
    bm.normal_update(); bm.to_mesh(mesh); bm.free()
    o = bpy.data.objects.new("TmpLoft", mesh); bpy.context.scene.collection.objects.link(o)
    return o

def fuse_mesh(name, objs, mat, voxel=0.008, smooth_iters=10):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    if len(objs) > 1: bpy.ops.object.join()
    ob = bpy.context.active_object; ob.name = name
    rm = ob.modifiers.new("Remesh", 'REMESH'); rm.mode = 'VOXEL'; rm.voxel_size = voxel; rm.use_smooth_shade = True
    bpy.ops.object.modifier_apply(modifier=rm.name)
    sm = ob.modifiers.new("Smooth", 'SMOOTH'); sm.factor = 0.55; sm.iterations = smooth_iters
    bpy.ops.object.modifier_apply(modifier=sm.name)
    bpy.ops.object.shade_smooth()
    ob.data.materials.clear(); ob.data.materials.append(mat); ob.data.materials.append(get_ink_mat())
    return ob

def bind_bone(obj, rig, bone_name):
    mw = obj.matrix_world.copy()
    obj.parent = rig; obj.parent_type = 'BONE'; obj.parent_bone = bone_name
    obj.matrix_world = mw

def make_ribbon(name, pts, w_list, mat, rig, bone_name, ink=0.0055):
    cd = bpy.data.curves.new(name, 'CURVE'); cd.dimensions = '3D'
    cd.bevel_depth = 0.022; cd.bevel_resolution = 3; cd.use_fill_caps = True
    sp = cd.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts): sp.points[i].co = (p[0], p[1], p[2], 1.0); sp.points[i].radius = w_list[i]
    sp.use_endpoint_u = True
    o = bpy.data.objects.new(name, cd); bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(mat)
    if ink > 0: add_ink(o, ink)
    bind_bone(o, rig, bone_name)
    return o

def make_line(name, pts, radius, rig, bone_name, mat=None):
    cd = bpy.data.curves.new(name, 'CURVE'); cd.dimensions = '3D'
    cd.bevel_depth = radius; cd.bevel_resolution = 3; cd.use_fill_caps = True
    sp = cd.splines.new('NURBS'); sp.points.add(len(pts) - 1)
    for i, p in enumerate(pts): sp.points[i].co = (p[0], p[1], p[2], 1.0)
    sp.use_endpoint_u = True
    o = bpy.data.objects.new(name, cd); bpy.context.scene.collection.objects.link(o)
    o.data.materials.append(mat or get_line_mat()); bind_bone(o, rig, bone_name)
    return o

def put_part(name, obj, mat, rig, bone_name, ink=0.0095, bevel=0.0):
    obj.name = name
    if bevel > 0:
        bv = obj.modifiers.new("Bevel", 'BEVEL'); bv.width = bevel; bv.segments = 2
    obj.data.materials.clear(); obj.data.materials.append(mat)
    for p in obj.data.polygons: p.use_smooth = True
    if ink > 0: add_ink(obj, ink)
    bind_bone(obj, rig, bone_name)
    return obj

def make_box(name, loc, scale, rot_deg, mat, rig, bone_name, ink=0.0095, bevel=0.02):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc)
    o = bpy.context.active_object; o.scale = scale; o.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    bpy.ops.object.transform_apply(scale=True)
    return put_part(name, o, mat, rig, bone_name, ink, bevel)

# ==============================================================================
# CỐT LÕI CHỐNG LỖI: BỘ XƯƠNG A-POSE (DANG TAY 28°) + DỌN WEIGHT THÂN/TAY/CHÂN!
# ==============================================================================
def build_apose_armature(name, sx=1.0, sz=1.0):
    """Tạo bộ xương Humanoid chuẩn A-Pose (cánh tay dang ra ngoài ~28° cách sườn >14cm).
    Trả về (rig, joints_dict) chứa tọa độ chính xác vai/khuỷu/cổ tay để dựng mesh & gắn HandRig khớp 100%!"""
    ad = bpy.data.armatures.new(name); rig = bpy.data.objects.new(name, ad)
    bpy.context.scene.collection.objects.link(rig)
    bpy.ops.object.select_all(action='DESELECT'); bpy.context.view_layer.objects.active = rig; rig.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); eb = ad.edit_bones
    def mb(bn, h, t, par=None, con=False, rv=None):
        b = eb.new(bn)
        b.head = Vector(h); b.tail = Vector(t)
        if rv: b.align_roll(Vector(rv))
        if par: b.parent = par; b.use_connect = con
        return b

    pel = mb("Pelvis", (0,0,0.88*sz), (0,0,1.02*sz))
    sp  = mb("Spine",  (0,0,1.02*sz), (0,0,1.24*sz), pel, True)
    ch  = mb("Chest",  (0,0,1.24*sz), (0,0,1.44*sz), sp, True)
    nk  = mb("Neck",   (0,0,1.44*sz), (0,0,1.54*sz), ch, True)
    hd  = mb("Head",   (0,0,1.54*sz), (0,0,1.94*sz), nk, True)

    joints = {"sx": sx, "sz": sz, "wrist": {}, "elbow": {}, "shoulder": {}}
    for sd, tag in [(-1,"R"), (1,"L")]:
        # A-POSE CHUẨN: Vai (±0.23) -> Khuỷu (±0.35, lùi sau +0.015) -> Cổ tay (±0.44, tiến nhẹ -0.010)!
        # Khoảng hở sạch giữa cánh tay và thân > 14cm -> Voxel Remesh & ARMATURE_AUTO KHÔNG BAO GIỜ DÍNH NÁCH/SƯỜN!
        p_sh0 = (sd*0.06*sx, 0.000, 1.36*sz)
        p_sh1 = (sd*0.23*sx, 0.000, 1.34*sz)
        p_el  = (sd*0.35*sx, 0.015*sx, 1.14*sz)
        p_wr  = (sd*0.44*sx,-0.010*sx, 0.92*sz)
        joints["shoulder"][tag] = p_sh1
        joints["elbow"][tag]    = p_el
        joints["wrist"][tag]    = p_wr
        sh = mb(f"Shoulder.{tag}", p_sh0, p_sh1, ch)
        ua = mb(f"UpperArm.{tag}", p_sh1, p_el, sh, True, (0,-1,0))
        fa = mb(f"Forearm.{tag}",  p_el,  p_wr, ua, True, (0,-1,0))
        th = mb(f"Thigh.{tag}", (sd*0.128*sx, 0.000, 0.86*sz), (sd*0.132*sx,-0.018*sx, 0.50*sz), pel, False, (0,-1,0))
        sn = mb(f"Shin.{tag}",  (sd*0.132*sx,-0.018*sx, 0.50*sz), (sd*0.132*sx, 0.002*sx, 0.14*sz), th, True, (0,-1,0))
        mb(f"Foot.{tag}", (sd*0.132*sx, 0.002*sx, 0.14*sz), (sd*0.132*sx,-0.140*sx, 0.04*sz), sn, True)

    bpy.ops.object.mode_set(mode='OBJECT')
    for pb in rig.pose.bones: pb.rotation_mode = 'XYZ'
    return rig, joints

def skin_clean_mesh(obj, rig, joints, mode="upper", ink_thickness=0.0095):
    """Gắn ARMATURE_AUTO + DỌN SẠCH WEIGHT CHỐNG DÍNH TAY-THÂN & CHÂN-CHÂN + Corrective Smooth + Solidify Black Ink!
    mode: 'upper' (thân+tay), 'torso_only' (áo vest/giáp không tay), 'pants' (quần chữ Y), 'robe' (áo dài liền tay)."""
    sx, sz = joints["sx"], joints["sz"]
    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True); rig.select_set(True); bpy.context.view_layer.objects.active = rig
    bpy.ops.object.parent_set(type='ARMATURE_AUTO')

    arm_cut_x = 0.215 * sx
    arm_out_x = 0.295 * sx
    leg_cut_z = 0.76 * sz

    for v in obj.data.vertices:
        ax = abs(v.co.x); z = v.co.z
        if mode == "torso_only":
            # Áo giáp/vest không tay: XÓA 100% weight tay & chân để cử động tay KHÔNG kéo áo!
            for g in list(v.groups):
                vg = obj.vertex_groups[g.group]
                if vg.name.startswith(("UpperArm","Forearm","Thigh","Shin","Foot","Head")):
                    vg.remove([v.index])
        elif mode in ("upper", "robe"):
            # Vùng thân giữa (|x| < arm_cut_x và dưới nách z < 1.28*sz): XÓA 100% weight UpperArm/Forearm!
            if ax < arm_cut_x and z < 1.28 * sz:
                for g in list(v.groups):
                    vg = obj.vertex_groups[g.group]
                    if vg.name.startswith(("UpperArm","Forearm")):
                        vg.remove([v.index])
            # Vùng cánh tay ngoài (|x| > arm_out_x): XÓA weight thân dưới & tay bên kia!
            if ax > arm_out_x:
                bad_side = ".L" if v.co.x < 0 else ".R"
                for g in list(v.groups):
                    vg = obj.vertex_groups[g.group]
                    if vg.name.endswith(bad_side) or vg.name.startswith(("Pelvis","Spine","Thigh","Shin","Foot")):
                        vg.remove([v.index])
        elif mode == "pants":
            if z < leg_cut_z:
                bad_side = ".L" if v.co.x < 0 else ".R"
                for g in list(v.groups):
                    vg = obj.vertex_groups[g.group]
                    if vg.name.endswith(bad_side) or vg.name.startswith(("UpperArm","Forearm","Shoulder","Head","Chest","Neck")):
                        vg.remove([v.index])

    bpy.ops.object.select_all(action='DESELECT')
    obj.select_set(True); bpy.context.view_layer.objects.active = obj
    bpy.ops.object.vertex_group_limit_total(limit=4)
    bpy.ops.object.vertex_group_normalize_all(lock_active=False)
    for m in list(obj.modifiers):
        if m.type in ('SOLIDIFY', 'CORRECTIVE_SMOOTH'):
            obj.modifiers.remove(m)
    cs = obj.modifiers.new("CorrectiveSmooth", 'CORRECTIVE_SMOOTH')
    cs.factor = 0.65; cs.iterations = 8; cs.smooth_type = 'SIMPLE'; cs.rest_source = 'ORCO'
    sol = obj.modifiers.new("InkHull", 'SOLIDIFY')
    sol.thickness = ink_thickness; sol.offset = 1.0
    sol.use_flip_normals = True; sol.material_offset = 1; sol.use_quality_normals = True

def clone_vosi_hand_apose(src_hand_rig, prefix, side, target_rig, joints, hand_scale, hand_mat, rot_z_deg=0.0):
    """Nhân bản bàn tay 30 xương chuẩn Võ Sĩ & tự căn góc xoay khớp với cánh tay A-Pose (nghiêng 23° theo cẳng tay)!"""
    tag = "R" if side == -1 else "L"
    new_rig = src_hand_rig.copy(); new_rig.data = src_hand_rig.data.copy()
    new_rig.name = f"{prefix}_HandRig_{tag}"; new_rig.parent = None
    if new_rig.animation_data: new_rig.animation_data_clear()
    bpy.context.scene.collection.objects.link(new_rig)
    ink = get_ink_mat()
    for ch in src_hand_rig.children:
        nm = ch.copy(); nm.data = ch.data.copy()
        nm.name = f"{prefix}_HandMesh_{tag}"
        bpy.context.scene.collection.objects.link(nm); nm.parent = new_rig
        for mod in nm.modifiers:
            if mod.type == 'ARMATURE': mod.object = new_rig
            elif mod.type == 'SOLIDIFY': mod.thickness = 0.0085
        nm.data.materials.clear(); nm.data.materials.append(hand_mat); nm.data.materials.append(ink)
    # Căn bàn tay nghiêng đúng góc cẳng tay A-Pose (-side * 22° quanh Y) để cổ tay nối thẳng mượt 100%!
    new_rig.location = Vector(joints["wrist"][tag])
    new_rig.rotation_euler = Euler((0.0, math.radians(-side * 22.0), math.radians(rot_z_deg)), 'XYZ')
    new_rig.scale = (hand_scale, hand_scale, hand_scale)
    bpy.context.view_layer.update()
    bind_bone(new_rig, target_rig, f"Forearm.{tag}")
    for pb in new_rig.pose.bones: pb.rotation_mode = 'XYZ'
    return new_rig

def attach_prop_in_palm(prop_obj, hand_rig, side, local_rot_deg=(0, 0, 0)):
    """Kẹp chặt đạo cụ vào đúng tâm nắm tay (giữa 4 ngón và ngón cái) để 5 ngón ôm khít 100%!"""
    bpy.context.view_layer.update()
    palm_world = hand_rig.matrix_world @ Vector((side * -0.022, -0.004, -0.088))
    prop_obj.location = palm_world
    prop_obj.rotation_euler = (hand_rig.matrix_world.to_euler().to_matrix() @ Euler(tuple(math.radians(a) for a in local_rot_deg), 'XYZ').to_matrix()).to_euler()
    bpy.context.view_layer.update()
    mw = prop_obj.matrix_world.copy()
    prop_obj.parent = hand_rig; prop_obj.parent_type = 'BONE'; prop_obj.parent_bone = "Palm"
    prop_obj.matrix_world = mw

def set_hand_kf(arm_o, side, frame, fist_amt):
    hpb = arm_o.pose.bones
    for fname, r_ang, f_ang, sp in [
        ("Index",(14,18,12),(88,96,74),-4), ("Middle",(22,26,16),(88,96,74),-1),
        ("Ring",(32,36,22),(88,96,74),2),   ("Pinky",(42,44,26),(88,96,74),5)]:
        for k in range(3):
            ang = r_ang[k]*(1-fist_amt) + f_ang[k]*fist_amt
            b = hpb[f"{fname}.0{k+1}"]; b.rotation_mode = 'XYZ'
            b.rotation_euler = Euler((math.radians(sp*(1-fist_amt*0.7) if k==0 else 0), 0, math.radians(side*ang)), 'XYZ')
            b.keyframe_insert("rotation_euler", frame=frame)
    for k, (rx, rz, fx, fz) in enumerate([(14,20,54,42),(0,18,30,38),(0,14,0,34)]):
        b = hpb[f"Thumb.0{k+1}"]; b.rotation_mode = 'XYZ'
        b.rotation_euler = Euler((math.radians(rx*(1-fist_amt)+fx*fist_amt), 0, math.radians(side*(rz*(1-fist_amt)+fz*fist_amt))), 'XYZ')
        b.keyframe_insert("rotation_euler", frame=frame)

def kf_rot(rig, bn, rx, ry, rz, f):
    b = rig.pose.bones[bn]
    b.rotation_euler = Euler((math.radians(rx), math.radians(ry), math.radians(rz)), 'XYZ')
    b.keyframe_insert("rotation_euler", frame=f)

def build_character_base(prefix, src_handR, src_handL, sx=1.0, sz=1.0,
                         upper_mat=None, lower_mat=None, skin_mat=None, hand_mat=None,
                         lower_style="pants", arm_r=(0.074, 0.058, 0.044), hand_scale=1.38, ink=0.010):
    """Hàm 1-lệnh tạo khung nhân vật 3D-giả-2D chuẩn Võ Sĩ (A-Pose chống dính tay-thân + Soft Skinning + 30 xương tay)!
    Trả về dict: {rig, joints, upper, lower, head, handR, handL} để gắn thêm tóc, mặt, giáp, đạo cụ!"""
    rig, joints = build_apose_armature(f"ProRig_{prefix}", sx, sz)
    # 1) Thân trên + 2 cánh tay A-Pose liền khối (cách sườn >14cm -> ZERO dính tay-thân!)
    if lower_style == "robe":
        up_parts = [raw_loft([
            (0,0,0.12*sz, 0.30*sx, 0.22*sx, 0.032, 7),
            (0,0,0.52*sz, 0.24*sx, 0.18*sx, 0.022, 6),
            (0,0,0.88*sz, 0.19*sx, 0.145*sx, 0.016, 6),
            (0,0,1.22*sz, 0.215*sx, 0.155*sx, 0.012, 5),
            (0,0,1.40*sz, 0.150*sx, 0.120*sx),
        ], 32)]
    else:
        up_parts = [raw_loft([
            (0,0,0.92*sz, 0.175*sx, 0.122*sx),
            (0,0,1.18*sz, 0.200*sx, 0.138*sx),
            (0,0,1.38*sz, 0.225*sx, 0.142*sx),
            (0,0,1.47*sz, 0.125*sx, 0.105*sx),
        ], 30)]
    for s, tag in [(-1,"R"), (1,"L")]:
        p_sh = joints["shoulder"][tag]; p_el = joints["elbow"][tag]; p_wr = joints["wrist"][tag]
        up_parts.append(raw_tube([
            ((s*0.18*sx, 0.0, 1.35*sz), arm_r[0]*sx),
            (p_sh, arm_r[0]*sx),
            (p_el, arm_r[1]*sx),
            (p_wr, arm_r[2]*sx),
        ]))
    upper = fuse_mesh(f"{prefix}_Upper_Unified", up_parts, upper_mat, voxel=0.0085*max(1.0,sx*0.85), smooth_iters=10)
    skin_clean_mesh(upper, rig, joints, mode="robe" if lower_style=="robe" else "upper", ink_thickness=ink)

    # 2) Quần chữ Y tách đùi 8.4cm (nếu không phải áo dài)
    lower = None
    if lower_style == "pants":
        lp = [raw_loft([(0,0,0.78*sz,0.198*sx,0.136*sx),(0,0,0.86*sz,0.192*sx,0.132*sx),(0,0,0.95*sz,0.178*sx,0.120*sx)], 32)]
        for s in (-1, 1):
            lp.append(raw_loft([
                (s*0.132*sx, 0.000, 0.18*sz, 0.072*sx, 0.072*sx),
                (s*0.134*sx, 0.002, 0.48*sz, 0.092*sx, 0.094*sx),
                (s*0.138*sx, 0.000, 0.70*sz, 0.098*sx, 0.104*sx),
                (s*0.116*sx, 0.000, 0.84*sz, 0.098*sx, 0.106*sx),
            ], 28))
        lower = fuse_mesh(f"{prefix}_Pants_Y", lp, lower_mat, voxel=0.0085*max(1.0,sx*0.85), smooth_iters=8)
        skin_clean_mesh(lower, rig, joints, mode="pants", ink_thickness=ink)

    # 3) Đầu tròn mượt + Cổ
    head = fuse_mesh(f"{prefix}_Head", [
        raw_sphere((0,0,1.72*sz), (0.225*min(1.12,sx), 0.215*min(1.12,sx), 0.225*min(1.12,sz))),
        raw_sphere((0,0,1.50*sz), (0.078*sx, 0.074*sx, 0.085*sz)),
    ], skin_mat, voxel=0.008, smooth_iters=8)
    add_ink(head, ink); bind_bone(head, rig, "Head")

    # 4) Nhân bản bàn tay 30 xương chuẩn Võ Sĩ
    h_mat = hand_mat or skin_mat
    handR = clone_vosi_hand_apose(src_handR, prefix, -1, rig, joints, hand_scale, h_mat, 18)
    handL = clone_vosi_hand_apose(src_handL, prefix,  1, rig, joints, hand_scale, h_mat, -18)

    return {"rig": rig, "joints": joints, "upper": upper, "lower": lower, "head": head, "handR": handR, "handL": handL}
