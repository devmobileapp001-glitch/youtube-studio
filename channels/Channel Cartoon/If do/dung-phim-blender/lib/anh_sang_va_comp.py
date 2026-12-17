# anh_sang_va_comp.py — Ánh sáng EEVEE, Bầu trời, Grease Pencil Line Art & Compositor Glare (Blender 5.3)
import bpy, math
from mathutils import Vector

def srgb(r, g, b):
    return ((r / 255.0) ** 2.2, (g / 255.0) ** 2.2, (b / 255.0) ** 2.2, 1.0)

def setup_world_sunrise(scene):
    """Bầu trời xanh trong anime 3 tầng sắc độ (dùng Normal.Z + Map Range để bầu trời xanh tươi, không bị trắng lóa!)."""
    wnt = scene.world.node_tree
    wnt.nodes.clear()
    tc = wnt.nodes.new("ShaderNodeTexCoord")
    sep = wnt.nodes.new("ShaderNodeSeparateXYZ")
    mr = wnt.nodes.new("ShaderNodeMapRange")
    mr.inputs["From Min"].default_value = -0.05
    mr.inputs["From Max"].default_value = 0.55
    ramp = wnt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = 'B_SPLINE'
    el = ramp.color_ramp.elements
    el[0].position = 0.00; el[0].color = srgb(186, 224, 246)  # Chân trời sáng dịu
    el[1].position = 0.32; el[1].color = srgb(96, 174, 236)   # Xanh trời anime tươi
    e2 = ramp.color_ramp.elements.new(0.85); e2.color = srgb(42, 108, 198)   # Xanh thẫm đỉnh trời
    bg = wnt.nodes.new("ShaderNodeBackground")
    bg.inputs["Strength"].default_value = 0.92
    out = wnt.nodes.new("ShaderNodeOutputWorld")
    wnt.links.new(tc.outputs["Generated"], sep.inputs["Vector"])
    wnt.links.new(sep.outputs["Z"], mr.inputs["Value"])
    wnt.links.new(mr.outputs["Result"], ramp.inputs["Fac"])
    wnt.links.new(ramp.outputs["Color"], bg.inputs["Color"])
    wnt.links.new(bg.outputs["Background"], out.inputs["Surface"])

def setup_eevee_sun(scene, energy=3.5, rot_rad=(0.95, 0.0, -0.58)):
    """Đèn Sun EEVEE dùng chung cho cả Reed & nền 3D để bóng đổ đồng nhất, rõ nét."""
    sun = next((o for o in bpy.data.objects if o.type == 'LIGHT'), None)
    if sun is None:
        bpy.ops.object.light_add(type='SUN', location=(0, 0, 15))
        sun = bpy.context.active_object
    sun.name = "IfDo_MainSun"
    sun.data.energy = energy
    sun.data.color = (1.0, 0.96, 0.88)
    sun.data.angle = math.radians(1.6)  # Bóng tiếp xúc chân sắc gọn!
    sun.rotation_euler = rot_rad
    return sun

def setup_env_lineart(scene, env_collection, gp_ink_mat, radius=0.0038, crease_deg=118.0):
    """Tạo Grease Pencil Line Art chỉ vẽ nét viền cho Collection bối cảnh (mảnh hơn viền nhân vật Reed!)."""
    gp_data = bpy.data.grease_pencils.new("IfDo_EnvLineArt")
    gp_obj = bpy.data.objects.new("IfDo_EnvLineArt", gp_data)
    scene.collection.objects.link(gp_obj)
    gp_data.materials.append(gp_ink_mat)
    layer = gp_data.layers.new("EnvLines")
    layer.frames.new(1)

    mod = gp_obj.modifiers.new("LineArt", 'LINEART')
    mod.source_type = 'COLLECTION'
    mod.source_collection = env_collection
    mod.target_layer = "EnvLines"
    mod.target_material = gp_ink_mat
    mod.radius = radius                    # Nét mảnh hơn viền nhân vật Reed!
    mod.use_contour = True                 # Viền ngoài khối 3D
    mod.use_crease = True                  # Viền cạnh sắc trên đá, vách đá, miếu (như video mẫu 18:51!)
    mod.crease_threshold = math.radians(crease_deg)
    mod.use_material = True
    mod.use_edge_mark = False
    mod.use_intersection = False
    return gp_obj

def setup_compositor_glow(scene):
    """Compositor Blender 5.3: Thêm Glare (Fog Glow) cho tia năng lượng & chỉnh nhẹ sắc ấm bình minh."""
    ng = bpy.data.node_groups.new("IfDo_Comp", "CompositorNodeTree")
    scene.compositing_node_group = ng
    ng.interface.new_socket(name="Image", in_out='OUTPUT', socket_type='NodeSocketColor')

    rl = ng.nodes.new("CompositorNodeRLayers")
    glare = ng.nodes.new("CompositorNodeGlare")
    glare.inputs["Type"].default_value = 'Fog Glow'
    glare.inputs["Quality"].default_value = 'Medium'
    glare.inputs["Threshold"].default_value = 2.2
    glare.inputs["Strength"].default_value = 0.65
    glare.inputs["Size"].default_value = 0.60

    out = ng.nodes.new("NodeGroupOutput")
    ng.links.new(rl.outputs["Image"], glare.inputs["Image"])
    ng.links.new(glare.outputs["Image"], out.inputs["Image"])
    return ng

def setup_camera_dof(cam_data, focus_dist=3.0, fstop=2.8, enable=True):
    """Bật/tắt Depth of Field (xóa phông lấy nét vào mắt nhân vật khi quay cận)."""
    cam_data.dof.use_dof = enable
    cam_data.dof.focus_distance = focus_dist
    cam_data.dof.aperture_fstop = fstop
