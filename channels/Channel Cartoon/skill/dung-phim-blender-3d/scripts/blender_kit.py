"""blender_kit.py — Ultra-fast Blender 5.3+ EEVEE toolkit for PantheonIF 3D + 2.5D videos.
Benchmarked on Apple Silicon (Blender 5.3):
- 'turbo810' (1440x810 -> Lanczos 1080p, 1 sample, blob shadows, Sun-only shadow): ~0.48s/frame (~4.8m for 25s @ 24fps)
- 'turbo'    (1920x1080 native, 1 sample, blob shadows, Sun-only shadow):          ~0.69s/frame (~6.9m for 25s @ 24fps)
- 'fast'     (1920x1080, 4 samples, shadow_scale=0.5):                             ~1.18s/frame
- 'high'     (1920x1080, 8 samples, full shadows + DOF):                           ~5.50s/frame
"""
import math
import sys
from pathlib import Path

import bpy
from mathutils import Euler


def parse_args():
    argv = sys.argv[sys.argv.index('--') + 1:] if '--' in sys.argv else []
    mode = argv[0] if argv and not argv[0].startswith('--') else 'stills'
    frames_arg = None
    quality = 'fast'
    for i, a in enumerate(argv):
        if i == 1 and not a.startswith('--'):
            frames_arg = a
        elif a == '--quality' and i + 1 < len(argv):
            quality = argv[i + 1]
        elif a == '--frames' and i + 1 < len(argv):
            frames_arg = argv[i + 1]
    return {'mode': mode, 'frames_arg': frames_arg, 'quality': quality}


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def make_mat(name, color=(0.8, 0.8, 0.8, 1.0), roughness=0.5, metallic=0.0,
             emission=None, emission_strength=0.0, brick=None, noise_bump=0.0):
    mat = bpy.data.materials.new(name)
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bsdf.inputs['Base Color'].default_value = color
    bsdf.inputs['Roughness'].default_value = roughness
    bsdf.inputs['Metallic'].default_value = metallic
    if emission is not None and 'Emission Color' in bsdf.inputs:
        bsdf.inputs['Emission Color'].default_value = emission
        bsdf.inputs['Emission Strength'].default_value = emission_strength

    if brick is not None:
        tc = nt.nodes.new('ShaderNodeTexCoord')
        sep = nt.nodes.new('ShaderNodeSeparateXYZ')
        comb = nt.nodes.new('ShaderNodeCombineXYZ')
        br = nt.nodes.new('ShaderNodeTexBrick')
        br.inputs['Color1'].default_value = brick['c1']
        br.inputs['Color2'].default_value = brick['c2']
        br.inputs['Mortar'].default_value = brick['mortar']
        br.inputs['Scale'].default_value = brick.get('scale', 4.0)
        br.inputs['Mortar Size'].default_value = brick.get('msize', 0.025)
        br.inputs['Brick Width'].default_value = brick.get('bw', 0.45)
        br.inputs['Row Height'].default_value = brick.get('rh', 0.22)
        nt.links.new(tc.outputs['Object'], sep.inputs['Vector'])
        if brick.get('vertical', False):
            add_xy = nt.nodes.new('ShaderNodeMath')
            add_xy.operation = 'ADD'
            nt.links.new(sep.outputs['X'], add_xy.inputs[0])
            nt.links.new(sep.outputs['Y'], add_xy.inputs[1])
            nt.links.new(add_xy.outputs['Value'], comb.inputs['X'])
            nt.links.new(sep.outputs['Z'], comb.inputs['Y'])
        else:
            nt.links.new(sep.outputs['X'], comb.inputs['X'])
            nt.links.new(sep.outputs['Y'], comb.inputs['Y'])
        nt.links.new(comb.outputs['Vector'], br.inputs['Vector'])
        nt.links.new(br.outputs['Color'], bsdf.inputs['Base Color'])
        bump = nt.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = brick.get('bump', 0.16)
        nt.links.new(br.outputs['Fac'], bump.inputs['Height'])
        nt.links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])
    elif noise_bump > 0:
        tc = nt.nodes.new('ShaderNodeTexCoord')
        ns = nt.nodes.new('ShaderNodeTexNoise')
        ns.inputs['Scale'].default_value = 12.0
        ns.inputs['Detail'].default_value = 4.0
        bump = nt.nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value = noise_bump
        nt.links.new(tc.outputs['Object'], ns.inputs['Vector'])
        nt.links.new(ns.outputs['Fac'], bump.inputs['Height'])
        nt.links.new(bump.outputs['Normal'], bsdf.inputs['Normal'])

    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    return mat


def make_glass_mat(name='Glass', tint=(0.86, 0.94, 1.0, 1.0), alpha=0.22):
    mat = bpy.data.materials.new(name)
    mat.surface_render_method = 'BLENDED'
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bsdf.inputs['Base Color'].default_value = tint
    bsdf.inputs['Roughness'].default_value = 0.08
    bsdf.inputs['Alpha'].default_value = alpha
    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    return mat


def make_blob_shadow_mat(name='BlobShadowMat', opacity=0.30):
    """Soft radial floor contact shadow — zero shadow-map cost!"""
    if name in bpy.data.materials:
        return bpy.data.materials[name]
    mat = bpy.data.materials.new(name)
    mat.surface_render_method = 'BLENDED'
    nt = mat.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputMaterial')
    bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
    bsdf.inputs['Base Color'].default_value = (0.04, 0.03, 0.07, 1.0)
    bsdf.inputs['Roughness'].default_value = 1.0
    tc = nt.nodes.new('ShaderNodeTexCoord')
    grad = nt.nodes.new('ShaderNodeTexGradient')
    grad.gradient_type = 'QUADRATIC_SPHERE'
    mapping = nt.nodes.new('ShaderNodeMapping')
    mapping.inputs['Location'].default_value = (-1.0, -1.0, 0.0)
    mapping.inputs['Scale'].default_value = (2.0, 2.0, 1.0)
    mul = nt.nodes.new('ShaderNodeMath')
    mul.operation = 'MULTIPLY'
    mul.inputs[1].default_value = opacity
    nt.links.new(tc.outputs['UV'], mapping.inputs['Vector'])
    nt.links.new(mapping.outputs['Vector'], grad.inputs['Vector'])
    nt.links.new(grad.outputs['Fac'], mul.inputs[0])
    nt.links.new(mul.outputs['Value'], bsdf.inputs['Alpha'])
    nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
    return mat


def add_box(name, loc, size, mat, rot=(0, 0, 0), bevel=0.0, apply_scale=True):
    bpy.ops.mesh.primitive_cube_add(size=1.0, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = size
    if apply_scale:
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    if bevel > 0:
        mod = obj.modifiers.new('Bevel', 'BEVEL')
        mod.width = bevel
        mod.segments = 2
    if mat:
        obj.data.materials.append(mat)
    return obj


def add_cyl(name, loc, radius, depth, mat, rot=(0, 0, 0), verts=20):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    if mat:
        obj.data.materials.append(mat)
    return obj


def setup_lighting_preset(preset='sunset'):
    scene = bpy.context.scene
    world = bpy.data.worlds.new('World')
    scene.world = world
    nt = world.node_tree
    nt.nodes.clear()
    out = nt.nodes.new('ShaderNodeOutputWorld')
    bg = nt.nodes.new('ShaderNodeBackground')
    presets = {
        'sunset':      ((0.46, 0.34, 0.44, 1.0), 0.72, (1.0, 0.82, 0.62), 3.4, (math.radians(66), math.radians(14), math.radians(-38))),
        'day':         ((0.55, 0.72, 0.94, 1.0), 0.85, (1.0, 0.96, 0.90), 3.2, (math.radians(48), math.radians(12), math.radians(-30))),
        'night':       ((0.06, 0.09, 0.18, 1.0), 0.40, (0.55, 0.70, 1.0), 1.2, (math.radians(55), math.radians(10), math.radians(-40))),
        'indoor_warm': ((0.22, 0.19, 0.24, 1.0), 0.45, (1.0, 0.88, 0.74), 2.0, (math.radians(58), math.radians(10), math.radians(-35))),
    }
    sky_col, sky_str, sun_col, sun_en, sun_rot = presets.get(preset, presets['sunset'])
    bg.inputs['Color'].default_value = sky_col
    bg.inputs['Strength'].default_value = sky_str
    nt.links.new(bg.outputs['Background'], out.inputs['Surface'])

    sun_d = bpy.data.lights.new('KeySun', type='SUN')
    sun_d.energy = sun_en
    sun_d.color = sun_col
    sun_d.angle = math.radians(3.5)
    sun_d.use_shadow = True
    sun_o = bpy.data.objects.new('KeySun', sun_d)
    scene.collection.objects.link(sun_o)
    sun_o.rotation_euler = sun_rot
    return sun_o


def add_point_light(name, loc, energy=85.0, color=(1.0, 0.86, 0.68), radius=0.35, cast_shadow=False):
    """Fill point light — cast_shadow=False by default avoids 6 cubemap shadow passes per light!"""
    ld = bpy.data.lights.new(name, type='POINT')
    ld.energy = energy
    ld.color = color
    ld.shadow_soft_size = radius
    ld.use_shadow = cast_shadow
    lo = bpy.data.objects.new(name, ld)
    bpy.context.scene.collection.objects.link(lo)
    lo.location = loc
    return lo


# Standard furniture matched to sitFit seatH=118px at plane_size=2.22m (seat top = 0.41m)
def build_chair(name, cx, cy, yaw, m_wood, m_metal):
    root = bpy.data.objects.new(name, None)
    bpy.context.scene.collection.objects.link(root)
    root.location = (cx, cy, 0.0)
    root.rotation_euler = Euler((0, 0, yaw), 'XYZ')

    def cp(pn, lx, ly, lz, sc, pmat):
        o = add_box(pn, (0, 0, 0), sc, pmat, bevel=0.01)
        o.parent = root
        o.location = (lx, ly, lz)

    cp(f'{name}_Seat', 0, 0, 0.385, (0.42, 0.42, 0.05), m_wood)
    cp(f'{name}_Back', -0.19, 0, 0.63, (0.045, 0.40, 0.46), m_wood)
    for lx in [-0.17, 0.17]:
        for ly in [-0.17, 0.17]:
            cp(f'{name}_Leg_{lx}_{ly}', lx, ly, 0.19, (0.035, 0.035, 0.38), m_metal)
    return root


def build_table(name, tx, ty, m_top, m_metal, rad=0.38, m_cup=None):
    add_cyl(f'{name}_Top', (tx, ty, 0.73), rad, 0.05, m_top, verts=24)
    add_cyl(f'{name}_Pole', (tx, ty, 0.37), 0.04, 0.70, m_metal, verts=14)
    add_cyl(f'{name}_Base', (tx, ty, 0.02), 0.24, 0.04, m_metal, verts=20)
    if m_cup is not None:
        for ox, oy in [(-0.14, 0.04), (0.14, -0.04)]:
            add_cyl(f'{name}_Saucer_{ox}', (tx + ox, ty + oy, 0.76), 0.065, 0.014, m_cup, verts=14)
            add_cyl(f'{name}_Cup_{ox}', (tx + ox, ty + oy, 0.80), 0.038, 0.065, m_cup, verts=14)


def build_barstool(name, sx, sy, m_wood, m_metal):
    """Seat top = 0.63m (0.22m footrest ring + 0.41m sitFit height)."""
    add_cyl(f'{name}_Seat', (sx, sy, 0.605), 0.17, 0.05, m_wood, verts=18)
    add_cyl(f'{name}_Pole', (sx, sy, 0.30), 0.035, 0.60, m_metal, verts=12)
    add_cyl(f'{name}_Ring', (sx, sy, 0.22), 0.16, 0.025, m_metal, verts=18)
    add_cyl(f'{name}_Foot', (sx, sy, 0.02), 0.16, 0.03, m_metal, verts=18)


def create_character_card(char_id, sprites_dir, total_frames, plane_size=2.22, shadow_mode='dithered'):
    """2.5D card: crisp BLENDED display + real 3D DITHERED shadow caster (default) or fast BlobShadow."""
    sdir = Path(sprites_dir) / char_id
    first_img = sdir / 'f_0000.webp'
    if not first_img.exists():
        first_img = sdir / 'f_0000.png'
    img = bpy.data.images.load(str(first_img), check_existing=True)
    img.source = 'SEQUENCE'
    img.colorspace_settings.name = 'sRGB'

    def _build_card_mat(mat_name, render_method, use_emission=True):
        mat = bpy.data.materials.new(mat_name)
        mat.surface_render_method = render_method
        nt = mat.node_tree
        nt.nodes.clear()
        out = nt.nodes.new('ShaderNodeOutputMaterial')
        tex = nt.nodes.new('ShaderNodeTexImage')
        tex.image = img
        tex.extension = 'CLIP'
        tex.interpolation = 'Cubic'
        tex.image_user.frame_duration = total_frames
        tex.image_user.frame_start = 0
        tex.image_user.frame_offset = -1
        tex.image_user.use_auto_refresh = True

        bsdf = nt.nodes.new('ShaderNodeBsdfPrincipled')
        bsdf.inputs['Roughness'].default_value = 0.96
        if 'Specular IOR Level' in bsdf.inputs:
            bsdf.inputs['Specular IOR Level'].default_value = 0.0
        # Slight contrast gamma (1.18) + balanced emission (0.42) keeps rich deep blacks & vibrant colors under AgX
        gam = nt.nodes.new('ShaderNodeGamma')
        gam.inputs['Gamma'].default_value = 1.18
        nt.links.new(tex.outputs['Color'], gam.inputs['Color'])
        nt.links.new(gam.outputs['Color'], bsdf.inputs['Base Color'])
        if use_emission and 'Emission Color' in bsdf.inputs:
            nt.links.new(gam.outputs['Color'], bsdf.inputs['Emission Color'])
            bsdf.inputs['Emission Strength'].default_value = 0.42
        nt.links.new(tex.outputs['Alpha'], bsdf.inputs['Alpha'])
        nt.links.new(bsdf.outputs['BSDF'], out.inputs['Surface'])
        return mat

    def _make_plane(pname, mat):
        bpy.ops.mesh.primitive_plane_add(size=plane_size, location=(0, 0, 0))
        obj = bpy.context.active_object
        obj.name = pname
        obj.rotation_euler = (math.pi / 2.0, 0.0, 0.0)
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
        z_shift = plane_size * (590.0 / 640.0 - 0.5)
        for v in obj.data.vertices:
            v.co.z += z_shift
        obj.data.materials.append(mat)
        return obj

    vis_obj = _make_plane(f'Char_{char_id}', _build_card_mat(f'MatVis_{char_id}', 'BLENDED', True))
    vis_obj.visible_shadow = False

    if shadow_mode == 'dithered':
        sh_obj = _make_plane(f'CharShadow_{char_id}', _build_card_mat(f'MatSh_{char_id}', 'DITHERED', False))
        sh_obj.parent = vis_obj
        sh_obj.visible_camera = False
        sh_obj.visible_glossy = False
        sh_obj.visible_diffuse = False
    else:
        # Soft grounded contact shadow disc (zero extra image decoding or shadow map pass!)
        bpy.ops.mesh.primitive_plane_add(size=0.72, location=(0, 0, 0.005))
        blob = bpy.context.active_object
        blob.name = f'CharBlob_{char_id}'
        blob.scale = (1.0, 0.70, 1.0)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        blob.data.materials.append(make_blob_shadow_mat())
        blob.visible_shadow = False
        blob.parent = vis_obj
    return vis_obj


def animate_camera_and_cards(plan, char_objs, cam_obj, static_crowd=None, on_frame=None, use_dof=True):
    scene = bpy.context.scene
    scene.frame_start = 0
    scene.frame_end = plan['totalFrames'] - 1

    target = bpy.data.objects.new('CamTarget', None)
    scene.collection.objects.link(target)
    t_con = cam_obj.constraints.new('TRACK_TO')
    t_con.target = target
    t_con.track_axis = 'TRACK_NEGATIVE_Z'
    t_con.up_axis = 'UP_Y'

    cam_obj.data.dof.use_dof = use_dof
    cam_obj.data.dof.aperture_fstop = 8.0

    for fd in plan['frames']:
        f = fd['f']
        c = fd['cam']
        cam_obj.location = (c['x'], c['y'], c['z'])
        cam_obj.keyframe_insert('location', frame=f)
        cam_obj.data.lens = c['lens']
        cam_obj.data.keyframe_insert('lens', frame=f)
        if use_dof:
            cam_obj.data.dof.focus_distance = c['dofDist']
            cam_obj.data.dof.keyframe_insert('focus_distance', frame=f)

        target.location = (c['tx'], c['ty'], c['tz'])
        target.keyframe_insert('location', frame=f)

        for cid, obj in char_objs.items():
            if static_crowd and cid in static_crowd:
                meta = static_crowd[cid]
                cx, cy, cz = meta['x'], meta['y'], meta['z']
            else:
                ch = fd['chars'][cid]
                cx, cy, cz = ch['x'], ch['y'], ch['z']
            obj.location = (cx, cy, cz)
            obj.keyframe_insert('location', frame=f)
            yaw = math.atan2(c['y'] - cy, c['x'] - cx) + math.pi / 2.0
            obj.rotation_euler = (0.0, 0.0, yaw)
            obj.keyframe_insert('rotation_euler', frame=f)

        if on_frame is not None:
            on_frame(fd, cam_obj, target)


def setup_fast_eevee(fps=24, quality='fast'):
    """Quality-first EEVEE presets:
    - 'draft': 1280x720, 2 samples (quick layout check ONLY, never for final)
    - 'fast':  1920x1080 native, 4 samples TAA (anti-aliased), DOF + real shadows, Sun-only shadow (~1.1s/f — DEFAULT)
    - 'high':  1920x1080 native, 8 samples, full shadows on all lights
    """
    scene = bpy.context.scene
    scene.render.engine = 'BLENDER_EEVEE'
    scene.eevee.use_raytracing = False
    scene.eevee.use_shadows = True

    cfg = {
        'draft': (1280, 720,  100, 2, 0.35, 88, False),
        'fast':  (1920, 1080, 100, 4, 0.50, 93, False),
        'high':  (1920, 1080, 100, 8, 1.00, 95, True),
    }.get(quality, (1920, 1080, 100, 4, 0.50, 93, False))

    rx, ry, pct, samples, sh_scale, jpg_q, keep_fill_shadows = cfg
    scene.render.resolution_x = rx
    scene.render.resolution_y = ry
    scene.render.resolution_percentage = pct
    scene.render.fps = fps
    scene.eevee.taa_render_samples = samples
    if hasattr(scene.eevee, 'shadow_resolution_scale'):
        scene.eevee.shadow_resolution_scale = sh_scale

    if not keep_fill_shadows:
        for o in bpy.data.objects:
            if o.type == 'LIGHT' and o.data.type != 'SUN':
                o.data.use_shadow = False

    scene.view_settings.view_transform = 'AgX'
    scene.view_settings.look = 'AgX - Medium High Contrast'
    scene.render.image_settings.file_format = 'JPEG'
    scene.render.image_settings.quality = jpg_q


def execute_render(base_dir, args):
    base_dir = Path(base_dir)
    stills_dir = base_dir / 'stills'
    frames_dir = base_dir / 'build' / 'frames'
    stills_dir.mkdir(parents=True, exist_ok=True)
    frames_dir.mkdir(parents=True, exist_ok=True)

    scene = bpy.context.scene
    if args['mode'] == 'stills':
        frames = [int(x) for x in args['frames_arg'].split(',')] if args['frames_arg'] else [35, 180, 290, 465, 520]
        for f in frames:
            scene.frame_set(f)
            scene.render.filepath = str(stills_dir / f'still_{f:04d}.jpg')
            bpy.ops.render.render(write_still=True)
        print('STILLS DONE:', stills_dir)
    else:
        if args['frames_arg'] and ',' in args['frames_arg']:
            fs, fe = [int(x) for x in args['frames_arg'].split(',')]
            scene.frame_start = fs
            scene.frame_end = fe
        scene.render.filepath = str(frames_dir / 'frame_####.jpg')
        bpy.ops.render.render(animation=True)
        print('ANIMATION FRAMES DONE:', frames_dir, scene.frame_start, scene.frame_end)
