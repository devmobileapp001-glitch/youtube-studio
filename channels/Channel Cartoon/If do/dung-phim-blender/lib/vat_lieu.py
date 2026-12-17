# vat_lieu.py — Thư viện Toon Shader & Vật liệu chuẩn If do (đồng bộ 100% với Reed Jade VII)
# Nguyên tắc theo de-xuat-boi-canh-va-hieu-ung.md:
#   - Mảng sáng tối rõ ràng (Toon Shader), nhận bóng đổ thật từ đèn EEVEE cho cả nhân vật & nền.
#   - Bảng màu hài hòa với Reed (da Porcelain sáng, quần Deep Jade, bóng tối ánh tím lam nhẹ).
#   - Viền nền tạo bằng Grease Pencil Line Art (mảnh hơn viền nhân vật) nên không dùng Solidify dày cho nền!
import bpy

def srgb(r, g, b):
    return ((r / 255.0) ** 2.2, (g / 255.0) ** 2.2, (b / 255.0) ** 2.2, 1.0)

def make_toon(name, base_rgb, sh_rgb, hi_rgb=None, rim_rgb=(255, 238, 196), rim_fac=0.14,
              sh_cut=0.22, hi_cut=0.72, soft_edge=0.04):
    """Toon Shader 3 bậc chuẩn anime nhận bóng đổ thật từ đèn EEVEE."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    nt = m.node_tree
    nt.nodes.clear()
    if hi_rgb is None:
        hi_rgb = (
            min(255, int(base_rgb[0] * 1.14 + 12)),
            min(255, int(base_rgb[1] * 1.14 + 10)),
            min(255, int(base_rgb[2] * 1.10 + 8)),
        )

    diff = nt.nodes.new("ShaderNodeBsdfDiffuse")
    diff.inputs["Color"].default_value = (1.0, 1.0, 1.0, 1.0)
    s2r = nt.nodes.new("ShaderNodeShaderToRGB")

    ramp = nt.nodes.new("ShaderNodeValToRGB")
    ramp.color_ramp.interpolation = 'LINEAR'
    el = ramp.color_ramp.elements
    el[0].position = max(0.0, sh_cut - soft_edge)
    el[0].color = srgb(*sh_rgb)
    el[1].position = sh_cut + soft_edge
    el[1].color = srgb(*base_rgb)
    if hi_cut < 0.98:
        e2 = ramp.color_ramp.elements.new(max(sh_cut + soft_edge + 0.02, hi_cut - soft_edge))
        e2.color = srgb(*base_rgb)
        e3 = ramp.color_ramp.elements.new(min(1.0, hi_cut + soft_edge))
        e3.color = srgb(*hi_rgb)

    nt.links.new(diff.outputs["BSDF"], s2r.inputs["Shader"])
    nt.links.new(s2r.outputs["Color"], ramp.inputs["Fac"])

    col_out = ramp.outputs["Color"]
    if rim_fac > 0.001:
        lw = nt.nodes.new("ShaderNodeLayerWeight")
        lw.inputs["Blend"].default_value = 0.22
        rm = nt.nodes.new("ShaderNodeValToRGB")
        rm.color_ramp.interpolation = 'CONSTANT'
        rm.color_ramp.elements[0].position = 0.0
        rm.color_ramp.elements[0].color = (0, 0, 0, 1)
        rm.color_ramp.elements[1].position = 0.84
        rm.color_ramp.elements[1].color = (1, 1, 1, 1)
        mf = nt.nodes.new("ShaderNodeMath")
        mf.operation = 'MULTIPLY'
        mf.inputs[1].default_value = rim_fac
        mx = nt.nodes.new("ShaderNodeMix")
        mx.data_type = 'RGBA'
        mx.blend_type = 'MIX'
        mx.inputs[7].default_value = srgb(*rim_rgb)
        nt.links.new(lw.outputs["Facing"], rm.inputs["Fac"])
        nt.links.new(rm.outputs["Color"], mf.inputs[0])
        nt.links.new(mf.outputs["Value"], mx.inputs[0])
        nt.links.new(col_out, mx.inputs[6])
        col_out = mx.outputs[2]

    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Strength"].default_value = 1.0
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    nt.links.new(col_out, em.inputs["Color"])
    nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return m

def make_emit(name, rgb, strength=1.0, alpha=1.0):
    """Vật liệu phát sáng / trong suốt BLENDED mượt (cho mây, sương, tia năng lượng)."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    if alpha < 0.99:
        m.surface_render_method = 'BLENDED'
    nt = m.node_tree
    nt.nodes.clear()
    em = nt.nodes.new("ShaderNodeEmission")
    em.inputs["Color"].default_value = srgb(*rgb)
    em.inputs["Strength"].default_value = strength
    out = nt.nodes.new("ShaderNodeOutputMaterial")
    if alpha < 0.99:
        tr = nt.nodes.new("ShaderNodeBsdfTransparent")
        mx = nt.nodes.new("ShaderNodeMixShader")
        mx.inputs["Fac"].default_value = alpha
        nt.links.new(tr.outputs["BSDF"], mx.inputs[1])
        nt.links.new(em.outputs["Emission"], mx.inputs[2])
        nt.links.new(mx.outputs["Shader"], out.inputs["Surface"])
    else:
        nt.links.new(em.outputs["Emission"], out.inputs["Surface"])
    return m

def make_gp_material(name, rgb=(16, 18, 30), strength=1.0):
    """Vật liệu Grease Pencil cho Line Art & nét vẽ hiệu ứng (khói, tia lửa, năng lượng)."""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    m = bpy.data.materials.new(name)
    bpy.data.materials.create_gpencil_data(m)
    m.grease_pencil.show_stroke = True
    m.grease_pencil.show_fill = False
    c = srgb(*rgb)
    m.grease_pencil.color = (c[0] * strength, c[1] * strength, c[2] * strength, 1.0)
    return m

def create_palette_mountain():
    """Bảng màu bối cảnh núi cao bình minh chuẩn If do (hài hòa với Reed Jade VII)."""
    return {
        "cliff_top":  make_toon("IfDo_CliffTop",  (164, 150, 134), (94, 90, 114),  (204, 190, 168), rim_fac=0.10, sh_cut=0.20),
        "cliff_side": make_toon("IfDo_CliffSide", (120, 112, 116), (62, 62, 88),   (156, 146, 142), rim_fac=0.12, sh_cut=0.24),
        "rock_light": make_toon("IfDo_RockLt",    (142, 134, 128), (78, 78, 102),  (180, 170, 158), rim_fac=0.14),
        "rock_dark":  make_toon("IfDo_RockDk",    (96, 94, 106),   (50, 52, 76),   (132, 128, 136), rim_fac=0.14),
        "moss":       make_toon("IfDo_Moss",      (84, 152, 74),   (42, 88, 60),   (132, 196, 98),  rim_fac=0.12),
        "grass_dk":   make_toon("IfDo_GrassDk",   (52, 122, 64),   (28, 70, 52),   (92, 166, 86),   rim_fac=0.10),
        "grass_lt":   make_toon("IfDo_GrassLt",   (104, 178, 82),  (56, 110, 62),  (162, 224, 114), rim_fac=0.12),
        "bark":       make_toon("IfDo_PineBark",  (102, 68, 48),   (54, 36, 36),   (138, 96, 66),   rim_fac=0.10),
        "pine_dk":    make_toon("IfDo_PineDk",    (32, 88, 62),    (18, 48, 46),   (58, 126, 82),   rim_fac=0.14),
        "pine_mid":   make_toon("IfDo_PineMid",   (52, 124, 74),   (28, 72, 56),   (94, 172, 100),  rim_fac=0.16),
        "pine_lt":    make_toon("IfDo_PineLt",    (86, 158, 84),   (46, 98, 66),   (144, 208, 114), rim_fac=0.18),
        "shrine":     make_toon("IfDo_Shrine",    (148, 144, 140), (82, 84, 106),  (190, 186, 178), rim_fac=0.12),
        "roof":       make_toon("IfDo_Roof",      (74, 82, 98),    (38, 44, 66),   (108, 118, 136), rim_fac=0.14),
        "red_cloth":  make_toon("IfDo_RedCloth",  (192, 48, 48),   (110, 26, 36),  (232, 82, 72),   rim_fac=0.12),
        "mtn_near":   make_toon("IfDo_MtnNear",   (76, 112, 144),  (42, 68, 106),  (124, 160, 190), rim_fac=0.14),
        "mtn_mid":    make_toon("IfDo_MtnMid",    (106, 146, 186), (72, 108, 152), (156, 192, 224), rim_fac=0.10),
        "mtn_target": make_toon("IfDo_MtnTarget", (84, 108, 138),  (46, 66, 100),  (144, 172, 202), rim_fac=0.20),
        "snow":       make_toon("IfDo_Snow",      (248, 250, 255), (178, 204, 236),(255, 255, 255), rim_fac=0.06),
        "cloud_hi":   make_emit("IfDo_CloudHi",   (255, 248, 240), 1.02, alpha=0.92),
        "cloud_mid":  make_emit("IfDo_CloudMid",  (236, 238, 250), 0.98, alpha=0.80),
        "mist":       make_emit("IfDo_Mist",      (232, 242, 254), 1.02, alpha=0.32),
        "dust":       make_toon("IfDo_Dust",      (240, 224, 204), (158, 144, 148),(255, 248, 236), rim_fac=0.10),
        "plasma":     make_emit("IfDo_Plasma",    (140, 246, 255), 5.5, alpha=0.88),
        "wave":       make_emit("IfDo_Wave",      (196, 244, 255), 2.2, alpha=0.22),
        "gp_env_ink": make_gp_material("GP_EnvInk",   (20, 24, 40),  1.0),
        "gp_fx_cyan": make_gp_material("GP_FxCyan",   (150, 248, 255), 4.0),
        "gp_fx_gold": make_gp_material("GP_FxGold",   (255, 232, 130), 3.2),
        "gp_fx_smoke":make_gp_material("GP_FxSmoke",  (56, 52, 68),   1.0),
    }
