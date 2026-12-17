# hieu_ung_gp.py — Thư viện Hiệu ứng Anime bằng Grease Pencil (tia năng lượng, nét khói, tia lửa) & Geometry Nodes (mảnh vỡ)!
import bpy, bmesh, math, random
from mathutils import Vector

def link_only(obj, col):
    for c in list(obj.users_collection):
        c.objects.unlink(obj)
    col.objects.link(obj)

def make_gp_energy_burst(name, pal, fx_col, loc=(0,0,0)):
    """Vẽ tia năng lượng & tia lửa va chạm bằng Grease Pencil (phát sáng rực nhờ Compositor Fog Glow!)."""
    gp = bpy.data.grease_pencils.new(name)
    o = bpy.data.objects.new(name, gp)
    o.location = loc
    link_only(o, fx_col)
    gp.materials.append(pal["gp_fx_cyan"])   # mat 0
    gp.materials.append(pal["gp_fx_gold"])   # mat 1

    layer = gp.layers.new("EnergyRays")
    frame = layer.frames.new(1)
    drawing = frame.drawing

    rng = random.Random(909)
    # 16 tia năng lượng sắc nhọn tỏa tròn + 6 vòng điện sét zic-zac!
    pts_all = []
    sizes_all = []
    mats_all = []

    for k in range(16):
        ang = 2 * math.pi * k / 16.0
        l_in = 0.20
        l_out = 2.6 if k % 2 == 0 else 1.45
        p0 = Vector((math.cos(ang)*l_in, 0.0, math.sin(ang)*l_in))
        p1 = Vector((math.cos(ang)*l_out, rng.uniform(-0.15, 0.15), math.sin(ang)*l_out))
        pts_all.append([p0, (p0+p1)*0.5, p1])
        sizes_all.append([0.055, 0.028, 0.004])
        mats_all.append(0 if k % 3 != 0 else 1)

    for k in range(6):
        ang = 2 * math.pi * k / 6.0 + 0.25
        seg = []
        for s in range(6):
            r = 0.25 + s * 0.42
            da = rng.uniform(-0.18, 0.18) if 0 < s < 5 else 0.0
            seg.append(Vector((math.cos(ang+da)*r, rng.uniform(-0.2, 0.2), math.sin(ang+da)*r)))
        pts_all.append(seg)
        sizes_all.append([0.025]*len(seg))
        mats_all.append(0)

    drawing.add_strokes([len(s) for s in pts_all])
    for si, stroke in enumerate(drawing.strokes):
        stroke.material_index = mats_all[si]
        for pi, pt in enumerate(stroke.points):
            pt.position = pts_all[si][pi]
            pt.radius = sizes_all[si][pi]
    return o

def make_gn_debris_explosion(name, pal, fx_col, origin=(0, -82, 10), count=28, seed=77):
    """Tạo cụm mảnh vỡ đá nổ tung bằng Geometry Nodes (kích thước & góc xoay ngẫu nhiên, điều khiển dễ bằng Scale!)."""
    # Tạo mesh điểm hạt tâm nổ
    bm_pts = bmesh.new()
    rng = random.Random(seed)
    for _ in range(count):
        v = Vector((rng.uniform(-1, 1), rng.uniform(-0.7, 0.7), rng.uniform(0.1, 1.3))).normalized()
        r = rng.uniform(2.5, 16.0)
        bm_pts.verts.new(v * r)
    me_pts = bpy.data.meshes.new(f"{name}_Pts"); bm_pts.to_mesh(me_pts); bm_pts.free()
    o = bpy.data.objects.new(name, me_pts)
    o.location = origin
    link_only(o, fx_col)

    # Tạo 1 mảnh đá mẫu ít đa giác
    bm_ch = bmesh.new()
    bmesh.ops.create_icosphere(bm_ch, subdivisions=1, radius=1.8)
    for v in bm_ch.verts: v.co *= Vector((1.2, 0.85, 1.05))
    me_ch = bpy.data.meshes.new(f"{name}_ChunkAsset"); bm_ch.to_mesh(me_ch); bm_ch.free()
    o_ch = bpy.data.objects.new(f"{name}_ChunkAsset", me_ch)
    o_ch.data.materials.append(pal["mtn_target"])
    o_ch.location = (0, 0, -90)
    link_only(o_ch, fx_col)

    # Gắn Geometry Nodes Instance On Points
    mod = o.modifiers.new("GN_Debris", 'NODES')
    ng = bpy.data.node_groups.new(f"GN_{name}", 'GeometryNodeTree')
    mod.node_group = ng
    ng.interface.new_socket("Geometry", in_out='INPUT', socket_type='NodeSocketGeometry')
    ng.interface.new_socket("Geometry", in_out='OUTPUT', socket_type='NodeSocketGeometry')

    n_in = ng.nodes.new("NodeGroupInput"); n_out = ng.nodes.new("NodeGroupOutput")
    n_oi = ng.nodes.new("GeometryNodeObjectInfo"); n_oi.inputs["Object"].default_value = o_ch
    n_rot = ng.nodes.new("FunctionNodeRandomValue"); n_rot.data_type = 'FLOAT_VECTOR'
    n_rot.inputs["Min"].default_value = (0,0,0); n_rot.inputs["Max"].default_value = (6.28,6.28,6.28); n_rot.inputs["Seed"].default_value = seed
    n_sc  = ng.nodes.new("FunctionNodeRandomValue"); n_sc.data_type = 'FLOAT'
    n_sc.inputs["Min"].default_value = 0.55; n_sc.inputs["Max"].default_value = 1.65; n_sc.inputs["Seed"].default_value = seed + 5
    n_inst = ng.nodes.new("GeometryNodeInstanceOnPoints")
    n_real = ng.nodes.new("GeometryNodeRealizeInstances")

    ng.links.new(n_in.outputs["Geometry"], n_inst.inputs["Points"])
    ng.links.new(n_oi.outputs["Geometry"], n_inst.inputs["Instance"])
    ng.links.new(n_rot.outputs["Value"], n_inst.inputs["Rotation"])
    ng.links.new(n_sc.outputs["Value"], n_inst.inputs["Scale"])
    ng.links.new(n_inst.outputs["Instances"], n_real.inputs["Geometry"])
    ng.links.new(n_real.outputs["Geometry"], n_out.inputs["Geometry"])
    return o
