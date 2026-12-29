import bpy,json,math,os,sys
from mathutils import Vector
bpy.ops.object.select_all(action='SELECT');bpy.ops.object.delete(use_global=False)
scene=bpy.context.scene
outdir=os.path.abspath(sys.argv[sys.argv.index('--')+1]) if '--' in sys.argv else os.path.abspath('oak-review')
assets=os.path.abspath('art/kit/surfaces')
def mat(kind):
    m=bpy.data.materials.new(kind);m.use_nodes=True;n=m.node_tree.nodes;l=m.node_tree.links
    n.clear(); out=n.new('ShaderNodeOutputMaterial'); bs=n.new('ShaderNodeBsdfPrincipled'); bs.inputs['Roughness'].default_value=.85
    attr=n.new('ShaderNodeVertexColor');attr.layer_name='plant'
    if kind=='flat':l.new(attr.outputs['Color'],bs.inputs['Base Color'])
    else:
        tex=n.new('ShaderNodeTexImage');tex.image=bpy.data.images.load(assets+'/'+kind+'.webp',check_existing=True)
        mix=n.new('ShaderNodeMixRGB');mix.blend_type='MULTIPLY';mix.inputs[0].default_value=1
        l.new(attr.outputs['Color'],mix.inputs[1]);l.new(tex.outputs['Color'],mix.inputs[2]);l.new(mix.outputs[0],bs.inputs['Base Color'])
        if kind=='leaf':
            cut=n.new('ShaderNodeMath');cut.operation='GREATER_THAN';cut.inputs[1].default_value=.42;l.new(tex.outputs['Alpha'],cut.inputs[0])
            transparent=n.new('ShaderNodeBsdfTransparent');sm=n.new('ShaderNodeMixShader');l.new(cut.outputs[0],sm.inputs[0]);l.new(transparent.outputs[0],sm.inputs[1]);l.new(bs.outputs[0],sm.inputs[2]);l.new(sm.outputs[0],out.inputs[0]); return m
    l.new(bs.outputs[0],out.inputs[0]);return m
mats={k:mat(k) for k in ('flat','leaf','timber')}
def vec(q):return (q[0],-q[2],q[1])
for k, parts in enumerate(json.load(open(os.path.join(outdir,'models.json')))):
    # normalize old model to same height as pair, preserving proportions
    scale=7.1/max(max(p['p'][1::3]) for p in parts)
    for p in parts:
        verts=[tuple(x*scale for x in vec(p['p'][i:i+3])) for i in range(0,len(p['p']),3)]
        faces=[p['i'][i:i+3] for i in range(0,len(p['i']),3)]
        mesh=bpy.data.meshes.new(p['mat']);mesh.from_pydata(verts,[],faces);mesh.update()
        for f in mesh.polygons:f.use_smooth=True
        mesh.normals_split_custom_set_from_vertices([vec(p['n'][i:i+3]) for i in range(0,len(p['n']),3)])
        c=mesh.color_attributes.new(name='plant',type='FLOAT_COLOR',domain='POINT');c.data.foreach_set('color',[q for i in range(0,len(p['c']),3) for q in (*p['c'][i:i+3],1)])
        if p['u']:
            uv=mesh.uv_layers.new()
            for loop in mesh.loops:uv.data[loop.index].uv=p['u'][loop.vertex_index*2:loop.vertex_index*2+2]
        obj=bpy.data.objects.new(p['mat'],mesh);scene.collection.objects.link(obj);obj.location.x=(k-1)*9;obj.data.materials.append(mats[p['mat']])
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,0,-.045)); ground=bpy.context.object
g=bpy.data.materials.new('ground');g.diffuse_color=(.21,.19,.12,1);ground.data.materials.append(g)
scene.world.color=(.32,.32,.32)
bpy.ops.object.light_add(type='AREA',location=(-8,-12,16)); light=bpy.context.object;light.data.energy=3600;light.data.shape='DISK';light.data.size=11;light.rotation_euler=(Vector((0,0,3))-light.location).to_track_quat('-Z','Y').to_euler()
bpy.ops.object.light_add(type='SUN',location=(0,0,10));light=bpy.context.object; light.data.energy=1.5;light.rotation_euler=(math.radians(24),math.radians(-24),math.radians(-20))
bpy.ops.object.camera_add(location=(0,-29,11.3));cam=bpy.context.object;cam.rotation_euler=(Vector((0,0,3.8))-cam.location).to_track_quat('-Z','Y').to_euler();cam.data.type='ORTHO';cam.data.ortho_scale=27;scene.camera=cam
scene.render.engine='CYCLES';scene.cycles.samples=24;scene.cycles.use_denoising=False;scene.render.resolution_x=1440;scene.render.resolution_y=550;scene.render.resolution_percentage=100
scene.view_settings.view_transform='AgX';scene.render.image_settings.file_format='PNG';scene.render.filepath=os.path.join(outdir,'comparison.png');bpy.ops.render.render(write_still=True)
