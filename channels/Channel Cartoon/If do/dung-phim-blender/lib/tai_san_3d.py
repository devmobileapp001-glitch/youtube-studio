# tai_san_3d.py — Thư viện mẫu 3D ít đa giác + Geometry Nodes rải tự động + Lớp mây 2D đa tầng!
# Tuân thủ đúng de-xuat-boi-canh-va-hieu-ung.md:
#   - Đá, núi, cây cối dạng khối sắc cạnh để Line Art bắt đúng nét cạnh đá/kiến trúc.
#   - Geometry Nodes phân bố & biến đổi kích thước/góc xoay (rừng thông, đá tảng, cỏ dại).
#   - Mây 2D đặt nhiều lớp ở nhiều khoảng cách khác nhau trong không gian 3D.
import bpy, bmesh, math, random
from mathutils import Vector, Euler

def ensure_collection(name, parent=None):
    if name in bpy.data.collections:
        return bpy.data.collections[name]
    col = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(col)
    return col

def link_only(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)

# ==============================================================================
# 1. TẠO BỘ MẪU 3D TÁI SỬ DỤNG (ASSETS COLLECTION — ẨN KHỎI RENDER, DÙNG CHO GEOMETRY NODES!)
# ==============================================================================
def build_reusable_assets(pal, assets_col):
    """Tạo các mẫu 3D chuẩn: 3 mẫu đá góc cạnh, 3 mẫu thông dạng khối, 2 mẫu bụi cỏ."""
    rng = random.Random(108)
    assets = {"rocks": [], "pines": [], "grass": []}

    # --- 3 mẫu đá góc cạnh (faceted low-poly -> Line Art bắt nét cạnh đá cực đẹp!) ---
    for i in range(3):
        bm = bmesh.new()
        bmesh.ops.create_icosphere(bm, subdivisions=1, radius=0.65)
        for v in bm.verts:
            v.co.x *= rng.uniform(0.85, 1.35)
            v.co.y *= rng.uniform(0.80, 1.25)
            v.co.z = max(-0.25, v.co.z) * rng.uniform(0.65, 1.05) + 0.18
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new(f"Asset_Rock_{i}"); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(f"Asset_Rock_{i}", me)
        o.data.materials.append(pal["rock_light"] if i != 2 else pal["rock_dark"])
        link_only(o, assets_col)
        o.location = (0, 0, -50)
        assets["rocks"].append(o)

    # --- 3 mẫu cây thông dạng khối 3-4 tầng (phong cách rừng thông video mẫu 08:30!) ---
    for i in range(3):
        bm = bmesh.new()
        H = 4.6 + i * 0.7
        # Thân cây hình trụ 7 cạnh
        r0 = 0.22; r1 = 0.08
        b_ring = [bm.verts.new((math.cos(2*math.pi*k/7)*r0, math.sin(2*math.pi*k/7)*r0, -0.2)) for k in range(7)]
        t_ring = [bm.verts.new((math.cos(2*math.pi*k/7)*r1, math.sin(2*math.pi*k/7)*r1, H*0.65)) for k in range(7)]
        for k in range(7):
            nk = (k+1)%7
            f = bm.faces.new((b_ring[k], b_ring[nk], t_ring[nk], t_ring[k]))
            f.material_index = 0
        # 4 tầng tán nón đa giác sắc nét (7-8 cạnh, hơi xoay lệch nhau tạo độ tự nhiên)
        n_tiers = 4
        for ti in range(n_tiers):
            z_bot = H * (0.28 + ti * 0.18)
            z_top = z_bot + H * (0.30 - ti * 0.03)
            rad   = (1.45 - ti * 0.28) * (1.0 + 0.08 * i)
            sides = 8
            rot_off = ti * 0.42 + i * 0.5
            bot_v = []
            for k in range(sides):
                ang = 2*math.pi*k/sides + rot_off
                rj = rad * (0.88 + 0.24 * ((k + ti) % 2))
                bot_v.append(bm.verts.new((math.cos(ang)*rj, math.sin(ang)*rj, z_bot)))
            apex = bm.verts.new((rng.uniform(-0.08, 0.08), rng.uniform(-0.08, 0.08), z_top))
            for k in range(sides):
                nk = (k+1)%sides
                f = bm.faces.new((bot_v[k], bot_v[nk], apex))
                f.material_index = 1 if ti < 2 else 2
            fb = bm.faces.new(list(reversed(bot_v)))
            fb.material_index = 1
        bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
        me = bpy.data.meshes.new(f"Asset_Pine_{i}"); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(f"Asset_Pine_{i}", me)
        o.data.materials.append(pal["bark"])
        o.data.materials.append(pal["pine_dk"] if i == 0 else pal["pine_mid"])
        o.data.materials.append(pal["pine_mid"] if i == 0 else pal["pine_lt"])
        link_only(o, assets_col)
        o.location = (0, 0, -50)
        assets["pines"].append(o)

    # --- 2 mẫu bụi cỏ 3D ít đa giác sắc nét ---
    for i in range(2):
        bm = bmesh.new()
        for b in range(6):
            ang = 2*math.pi*b/6 + rng.uniform(-0.2, 0.2)
            h = rng.uniform(0.22, 0.44); w = 0.032; lean = rng.uniform(0.10, 0.22)
            dx, dy = math.cos(ang), math.sin(ang); px, py = -dy*w, dx*w
            v0 = bm.verts.new((-px, -py, 0.0)); v1 = bm.verts.new((px, py, 0.0))
            v2 = bm.verts.new((dx*lean*0.5 + px*0.5, dy*lean*0.5 + py*0.5, h*0.55))
            v3 = bm.verts.new((dx*lean*0.5 - px*0.5, dy*lean*0.5 - py*0.5, h*0.55))
            v4 = bm.verts.new((dx*lean, dy*lean, h))
            bm.faces.new((v0,v1,v2,v3)); bm.faces.new((v3,v2,v4))
        me = bpy.data.meshes.new(f"Asset_Grass_{i}"); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(f"Asset_Grass_{i}", me)
        o.data.materials.append(pal["grass_dk"] if i == 0 else pal["grass_lt"])
        link_only(o, assets_col)
        o.location = (0, 0, -50)
        assets["grass"].append(o)

    return assets

# ==============================================================================
# 2. GEOMETRY NODES PHÂN BỐ TỰ ĐỘNG (SCATTER CÂY / ĐÁ / CỎ CÓ CHỪA VÙNG AN TOÀN!)
# ==============================================================================
def add_gn_scatter(target_obj, name, instance_col, density=1.2, min_dist=0.8,
                   scale_min=0.75, scale_max=1.35, clear_center=(0.0, -0.5), clear_rad=2.4, seed=42):
    """Gắn Geometry Nodes lên mặt đất/vách đá để rải tự động cây, đá, cỏ + chừa vùng đứng nhân vật!"""
    mod = target_obj.modifiers.new(name, 'NODES')
    ng = bpy.data.node_groups.new(f"GN_{name}", 'GeometryNodeTree')
    mod.node_group = ng
    ng.interface.new_socket("Geometry", in_out='INPUT', socket_type='NodeSocketGeometry')
    ng.interface.new_socket("Geometry", in_out='OUTPUT', socket_type='NodeSocketGeometry')

    n_in   = ng.nodes.new("NodeGroupInput")
    n_out  = ng.nodes.new("NodeGroupOutput")
    n_join = ng.nodes.new("GeometryNodeJoinGeometry")

    # Chỉ rải trên mặt trên (Normal.Z > 0.85) và NGOÀI vùng nhân vật đứng (Distance > clear_rad)
    n_norm = ng.nodes.new("GeometryNodeInputNormal")
    n_sep  = ng.nodes.new("ShaderNodeSeparateXYZ")
    n_gt_z = ng.nodes.new("ShaderNodeMath"); n_gt_z.operation = 'GREATER_THAN'; n_gt_z.inputs[1].default_value = 0.85

    n_pos  = ng.nodes.new("GeometryNodeInputPosition")
    n_dist = ng.nodes.new("ShaderNodeVectorMath"); n_dist.operation = 'DISTANCE'
    n_dist.inputs[1].default_value = (clear_center[0], clear_center[1], 0.0)
    n_gt_r = ng.nodes.new("ShaderNodeMath"); n_gt_r.operation = 'GREATER_THAN'; n_gt_r.inputs[1].default_value = clear_rad

    n_and  = ng.nodes.new("FunctionNodeBooleanMath"); n_and.operation = 'AND'

    n_dist_pts = ng.nodes.new("GeometryNodeDistributePointsOnFaces")
    n_dist_pts.distribute_method = 'POISSON'
    n_dist_pts.inputs["Distance Min"].default_value = min_dist
    n_dist_pts.inputs["Density Max"].default_value = density
    n_dist_pts.inputs["Seed"].default_value = seed

    n_col = ng.nodes.new("GeometryNodeCollectionInfo")
    n_col.inputs["Collection"].default_value = instance_col
    n_col.inputs["Separate Children"].default_value = True
    n_col.inputs["Reset Children"].default_value = True

    n_rot_z = ng.nodes.new("FunctionNodeRandomValue")
    n_rot_z.data_type = 'FLOAT'
    n_rot_z.inputs["Min"].default_value = 0.0
    n_rot_z.inputs["Max"].default_value = 6.28318
    n_rot_z.inputs["Seed"].default_value = seed + 11

    n_comb_rot = ng.nodes.new("ShaderNodeCombineXYZ")

    n_sc = ng.nodes.new("FunctionNodeRandomValue")
    n_sc.data_type = 'FLOAT'
    n_sc.inputs["Min"].default_value = scale_min
    n_sc.inputs["Max"].default_value = scale_max
    n_sc.inputs["Seed"].default_value = seed + 23

    n_inst = ng.nodes.new("GeometryNodeInstanceOnPoints")
    n_inst.inputs["Pick Instance"].default_value = True

    n_real = ng.nodes.new("GeometryNodeRealizeInstances")

    ng.links.new(n_norm.outputs["Normal"], n_sep.inputs["Vector"])
    ng.links.new(n_sep.outputs["Z"], n_gt_z.inputs[0])
    ng.links.new(n_pos.outputs["Position"], n_dist.inputs[0])
    ng.links.new(n_dist.outputs["Value"], n_gt_r.inputs[0])
    ng.links.new(n_gt_z.outputs["Value"], n_and.inputs[0])
    ng.links.new(n_gt_r.outputs["Value"], n_and.inputs[1])

    ng.links.new(n_in.outputs["Geometry"], n_dist_pts.inputs["Mesh"])
    ng.links.new(n_and.outputs["Boolean"], n_dist_pts.inputs["Selection"])

    ng.links.new(n_dist_pts.outputs["Points"], n_inst.inputs["Points"])
    ng.links.new(n_col.outputs["Instances"], n_inst.inputs["Instance"])
    ng.links.new(n_rot_z.outputs["Value"], n_comb_rot.inputs["Z"])
    ng.links.new(n_comb_rot.outputs["Vector"], n_inst.inputs["Rotation"])
    ng.links.new(n_sc.outputs["Value"], n_inst.inputs["Scale"])

    ng.links.new(n_inst.outputs["Instances"], n_real.inputs["Geometry"])
    ng.links.new(n_in.outputs["Geometry"], n_join.inputs["Geometry"])
    ng.links.new(n_real.outputs["Geometry"], n_join.inputs["Geometry"])
    ng.links.new(n_join.outputs["Geometry"], n_out.inputs["Geometry"])
    return mod

# ==============================================================================
# 3. VÁCH ĐÁ SẮC CẠNH + MIẾU ĐÁ + DÃY NÚI KHỐI + LỚP MÂY 2D ĐA TẦNG!
# ==============================================================================
def build_faceted_cliff(pal, env_col):
    """Vách đá 3D phân tầng sắc cạnh (mặt trên phẳng tuyệt đối Z=0.000m để chân Reed bám khít!)."""
    bm = bmesh.new()
    tiers = [
        ( 0.00, 6.8,  2.8, 15.0, 0.00),
        (-0.55, 7.1,  3.0, 15.4, 0.30),
        (-2.10, 6.4,  2.4, 15.9, 0.58),
        (-5.20, 5.8,  1.5, 16.5, 0.90),
        (-11.0, 6.4,  0.2, 17.4, 1.25),
        (-22.0, 8.2, -1.5, 18.8, 1.60),
    ]
    rings = []; segs = 28  # Ít đa giác sắc cạnh -> Line Art bắt nét đá đẹp đúng kiểu anime!
    for ti, (z, wx, yf, yb, amp) in enumerate(tiers):
        ring = []
        for k in range(segs):
            ang = 2*math.pi*k/segs
            ca, sa = math.cos(ang), math.sin(ang)
            x = ca * wx; y = -yf*(-sa) if sa < 0 else yb*sa
            j = (math.sin(ang*5 + ti*1.5)*0.55 + math.cos(ang*7 - ti)*0.45) * amp
            x += ca*j; y += sa*j
            zt = 0.0 if ti == 0 else z + math.sin(ang*6 + ti)*amp*0.30
            ring.append(bm.verts.new((x, y, zt)))
        rings.append(ring)
    for ti in range(len(rings)-1):
        for k in range(segs):
            nk = (k+1)%segs
            f = bm.faces.new((rings[ti][k], rings[ti][nk], rings[ti+1][nk], rings[ti+1][k]))
            f.material_index = 1
    top_f = bm.faces.new(rings[0])
    top_f.material_index = 0
    # Chia lưới mặt trên bằng poke/triangulate nhẹ để Geometry Nodes rải đều đẹp
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new("Cliff_Main"); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new("Cliff_Main", me)
    o.data.materials.append(pal["cliff_top"])
    o.data.materials.append(pal["cliff_side"])
    link_only(o, env_col)
    return o

def build_shrine(pal, env_col, loc=(2.6, -1.6, 0.0), yaw_deg=-26.0):
    """Miếu đá cổ + đèn đá dạng khối sắc cạnh (Line Art vẽ nét kiến trúc cực sắc!)."""
    root = bpy.data.objects.new("Shrine_Root", None)
    link_only(root, env_col)
    root.location = loc; root.rotation_euler = (0, 0, math.radians(yaw_deg))

    def box(nm, pos, sc, mat):
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=pos)
        b = bpy.context.active_object; b.name = nm; b.scale = sc; b.parent = root
        b.data.materials.append(mat); link_only(b, env_col)
        return b

    box("Shrine_Base1", (0,0,0.09), (0.86,0.74,0.18), pal["shrine"])
    box("Shrine_Base2", (0,0,0.24), (0.68,0.58,0.14), pal["shrine"])
    for cx in (-0.23, 0.23):
        for cy in (-0.19, 0.19):
            box(f"Shrine_Col_{cx}_{cy}", (cx,cy,0.55), (0.08,0.08,0.48), pal["shrine"])
    box("Shrine_Back", (0,0.19,0.55), (0.48,0.06,0.46), pal["shrine"])
    box("Shrine_Beam", (0,0,0.83), (0.72,0.62,0.08), pal["shrine"])
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.68, radius2=0.14, depth=0.30, location=(0,0,1.02))
    rf = bpy.context.active_object; rf.name = "Shrine_Roof"; rf.rotation_euler = (0,0,math.radians(45))
    rf.parent = root; rf.data.materials.append(pal["roof"]); link_only(rf, env_col)
    box("Shrine_Ridge", (0,0,1.18), (0.58,0.09,0.09), pal["roof"])
    box("Shrine_Cloth", (0,-0.31,0.24), (0.50,0.05,0.24), pal["red_cloth"])
    # Đèn đá cạnh miếu
    box("Lantern_B", (-0.68,-0.08,0.06), (0.24,0.24,0.12), pal["shrine"])
    box("Lantern_S", (-0.68,-0.08,0.24), (0.10,0.10,0.26), pal["shrine"])
    box("Lantern_H", (-0.68,-0.08,0.43), (0.20,0.20,0.15), pal["shrine"])
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.22, radius2=0.04, depth=0.14, location=(-0.68,-0.08,0.57))
    lr = bpy.context.active_object; lr.rotation_euler = (0,0,math.radians(45))
    lr.parent = root; lr.data.materials.append(pal["roof"]); link_only(lr, env_col)
    return root

def build_faceted_mountain(name, loc, rx, ry, h, mat, snow_mat, env_col, snow_ratio=0.64, seed=1):
    """Núi 3D ít đa giác sắc cạnh bất đối xứng (Line Art vẽ sống núi sắc sảo!)."""
    bm = bmesh.new(); r = random.Random(seed)
    segs_u, segs_v = 18, 9  # Ít đa giác góc cạnh -> đẹp chuẩn anime 2.5D!
    skew_x = r.uniform(-0.20, 0.20) * rx
    rings = []
    for iv in range(segs_v):
        v = iv / (segs_v - 1)
        z = -18.0 + (h + 18.0) * (v ** 0.94)
        rad_f = (1.0 - v * 0.90) ** 0.80
        ring = []
        for iu in range(segs_u):
            ang = 2*math.pi*iu/segs_u
            ridge = abs(math.sin(ang*2 + seed))*0.42 + abs(math.cos(ang*4 - seed))*0.24
            rad_m = rad_f * (0.74 + ridge * (0.36 + 0.64*v))
            x = math.cos(ang)*rx*rad_m*1.25 + skew_x*(v**1.2)
            y = math.sin(ang)*ry*rad_m
            zt = z + math.sin(ang*3 + seed)*(1.0 + 2.0*v)*(1.0 - v*0.4)
            ring.append(bm.verts.new((x, y, zt)))
        rings.append(ring)
    apex = bm.verts.new((skew_x, 0.0, h + 1.2))
    for iv in range(segs_v - 1):
        for iu in range(segs_u):
            nu = (iu+1)%segs_u
            f = bm.faces.new((rings[iv][iu], rings[iv][nu], rings[iv+1][nu], rings[iv+1][iu]))
            f.material_index = 1 if (iv/segs_v) >= snow_ratio + 0.05*math.sin(iu + seed) else 0
    for iu in range(segs_u):
        nu = (iu+1)%segs_u
        f = bm.faces.new((rings[-1][iu], rings[-1][nu], apex))
        f.material_index = 1
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces)
    me = bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o = bpy.data.objects.new(name, me)
    o.location = loc
    o.data.materials.append(mat); o.data.materials.append(snow_mat)
    link_only(o, env_col)
    return o

def build_2d_cloud_layers(pal, sky_col):
    """Đặt các lớp mây 2D phẳng (billboard silhouette) ở nhiều khoảng cách trong không gian 3D (không dùng Line Art!)."""
    cloud_specs = [
        # (x, y, z, scale_x, scale_z, mat_key)
        (-42, -55,  22, 16,  5.5, "cloud_hi"),
        ( 38, -62,  26, 18,  6.0, "cloud_hi"),
        ( -8, -95,  32, 26,  8.5, "cloud_hi"),
        ( 62, -108, 34, 24,  7.5, "cloud_mid"),
        (-68, -112, 30, 24,  7.5, "cloud_mid"),
        ( 16, -135, 42, 34, 10.5, "cloud_hi"),
        # Lớp mây sương thung lũng đa tầng (mềm mại, nhiều khoảng cách)
        (-36, -34, -8.5, 28, 4.2, "mist"),
        (  6, -42, -7.8, 34, 4.8, "mist"),
        ( 44, -38, -8.2, 28, 4.2, "mist"),
        (-18, -74, -4.0, 52, 6.5, "mist"),
        ( 34, -78, -4.5, 50, 6.5, "mist"),
    ]
    for ci, (cx, cy, cz, sx, sz, mkey) in enumerate(cloud_specs):
        bm = bmesh.new()
        # Vẽ dáng mây 2D bồng bềnh từ 5 hình tròn chồng phẳng trên mặt XZ
        lobes = [(-0.42, -0.10, 0.24), (-0.20, 0.14, 0.32), (0.04, 0.22, 0.36), (0.28, 0.08, 0.28), (0.46, -0.12, 0.20)]
        for lx, lz, lr in lobes:
            ret = bmesh.ops.create_circle(bm, cap_ends=True, radius=lr, segments=14)
            for v in ret["verts"]:
                # Xoay từ XY sang mặt phẳng thẳng đứng XZ (hướng về camera +Y)
                x0, y0 = v.co.x, v.co.y
                v.co = Vector(((x0 + lx)*sx, 0.0, (max(-lr*0.45, y0) + lz)*sz))
        me = bpy.data.meshes.new(f"Cloud2D_{ci}"); bm.to_mesh(me); bm.free()
        o = bpy.data.objects.new(f"Cloud2D_{ci}", me)
        o.location = (cx, cy, cz)
        o.data.materials.append(pal[mkey])
        link_only(o, sky_col)
