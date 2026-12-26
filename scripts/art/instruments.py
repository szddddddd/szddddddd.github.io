"""Original scale illustrations for SI190C, TI Cup and SI140A. Standalone bpy 5.2.
Render with Python from the repository root. This is an offline art tool,
not part of the website build. All geometry and materials are made here.
"""
from pathlib import Path
from math import sin, cos, pi, atan2, acos, sqrt, hypot
import argparse, math, os, time
import bpy
from mathutils import Vector, Euler

parser = argparse.ArgumentParser()
parser.add_argument('model', choices=['arm','balance','envelopes'])
parser.add_argument('--width', type=int, default=1320)
parser.add_argument('--samples', type=int, default=48)
parser.add_argument('--threads', type=int, default=6)
parser.add_argument('--frames', type=int, default=1)
parser.add_argument('--start', type=int, default=0)
parser.add_argument('--end', type=int)
parser.add_argument('--pose', type=float, default=0)
parser.add_argument('--blend', action='store_true')
parser.add_argument('--blend-only', action='store_true', help='Save an editable animation without rendering PNGs')
parser.add_argument('--directory', type=Path, default=Path('.workshop/studio'))
args = parser.parse_args()
if bpy.data.filepath or not bpy.app.background:
    raise RuntimeError('Run in a standalone Python process, not an open Blender session')
if os.name=='nt':
    # Use a small, below-normal CPU job. Leave the interactive GPU alone.
    import ctypes
    ctypes.windll.kernel32.SetPriorityClass(ctypes.windll.kernel32.GetCurrentProcess(), 0x4000)
start=time.monotonic()
out=args.directory.resolve()
out.mkdir(exist_ok=True,parents=True)
bpy.ops.wm.read_factory_settings(use_empty=True)
scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.device='CPU'
scene.cycles.samples=args.samples
scene.cycles.max_bounces=5
scene.cycles.diffuse_bounces=2
scene.cycles.glossy_bounces=3
scene.cycles.transparent_max_bounces=3
scene.cycles.use_denoising=True
scene.cycles.use_adaptive_sampling=True
scene.cycles.adaptive_threshold=.04
scene.cycles.use_animated_seed=False
scene.render.threads_mode='FIXED'
scene.render.threads=args.threads
scene.render.resolution_x=args.width
scene.render.resolution_y=round(args.width/1.65/2)*2
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.render.image_settings.compression=20
scene.render.fps=30
scene.render.use_persistent_data=True
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=-.35
scene.world=bpy.data.worlds.new('Sunlit workshop')
scene.world.color=(.65,.72,.8)
scene.render.film_transparent=False
TAU=2*pi
V=Vector
def linear(hexcode):
    def srgb(v):
        v=int(v,16)/255
        return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
    return tuple(srgb(hexcode[i:i+2]) for i in (0,2,4))

def paint(name,hexcode,metal=0,rough=.43,glow=0):
    mat=bpy.data.materials.new(name)
    color=(*linear(hexcode),1)
    mat.diffuse_color=color
    node=mat.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=color
    node.inputs['Roughness'].default_value=rough
    node.inputs['Metallic'].default_value=metal
    if glow:
        node.inputs['Emission Color'].default_value=color
        node.inputs['Emission Strength'].default_value=glow
    return mat

chalk=paint('Eggshell','f2e9d4',.13,.33)
light=paint('Porcelain','fbf8ec',.06,.26)
black=paint('Soft rubber','16232b',0,.73)
ink=paint('Powder-coated blue','253c48',.26,.35)
ocean=paint('Petrol','1b747b',.22,.31)
jade=paint('Celadon','78b2a0',.12,.43)
red=paint('Vermilion','d44922',.1,.37)
orange=paint('Tangerine','f67932',.21,.32)
yellow=paint('Signal yellow','f4bb45',.09,.4)
brass=paint('Brass','cc9849',.68,.29)
steel=paint('Machined steel','a5b6be',.77,.28)
chrome=paint('Polished steel','e1eaee',.94,.115)
carbon=paint('Graphite','232931',.35,.29)
pcb=paint('Circuit board','224e4f',.32,.34)
lens=paint('Lens','072a48',.53,.125)
led=paint('Blue LED','62e7e1',.04,.2,1.6)
lightwire=paint('Insulation','e8d9b7',.03,.37)
ice=paint('Pale blue','d7e6df')
sun=paint('Saffron','eca545')
ZERO=(0,0,0)
X=(0,pi/2,0)
Y=(pi/2,0,0)

def register(ob,p,r,parent):
    bpy.context.collection.objects.link(ob)
    ob.parent=parent
    ob.location=p
    if isinstance(r,tuple):ob.rotation_euler=r
    else:
        ob.rotation_mode='QUATERNION'
        ob.rotation_quaternion=r
    return ob

def joint(name,p=ZERO,r=ZERO,parent=None):
    return register(bpy.data.objects.new(name,None),p,r,parent)

cache={}
def mesh(name,verts,faces,mat,p,r,parent,bevel=0,smooth=False,key=None):
    cachekey=(key,mat.name)
    if key is not None and cachekey in cache:
        data=cache[cachekey]
    else:
        data=bpy.data.meshes.new(name)
        data.from_pydata(verts,[],faces)
        data.update()
        data.materials.append(mat)
        if smooth:
            for f in data.polygons:
                f.use_smooth=len(f.vertices)<=4
        if key is not None: cache[cachekey]=data
    ob=register(bpy.data.objects.new(name,data),p,r,parent)
    if bevel:
        b=ob.modifiers.new('Soft edge','BEVEL')
        b.width=bevel;b.segments=3;b.harden_normals=True
        ob.modifiers.new('Weighted flats','WEIGHTED_NORMAL')
    return ob

def box(mat,p,d,b=.012,parent=None,r=ZERO,name=None):
    x,y,z=[v*.5 for v in d]
    v=[(-x,-y,-z),(x,-y,-z),(x,y,-z),(-x,y,-z),(-x,-y,z),(x,-y,z),(x,y,z),(-x,y,z)]
    faces=[(3,2,1,0),(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]
    return mesh(name or mat.name,v,faces,mat,p,r,parent,min(b,min(d)*.45),key=('box',*d))

def drum(mat,p,radius,length,b=.01,parent=None,rot=ZERO,n=48,top=None,name=None):
    radii=[radius,radius if top is None else top]
    verts=[(radii[j]*cos(i*TAU/n),radii[j]*sin(i*TAU/n),(j-.5)*length) for j in range(2) for i in range(n)]
    faces=[(i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n)]
    faces+=[tuple(reversed(range(n))),tuple(range(n,n*2))]
    return mesh(name or mat.name,verts,faces,mat,p,rot,parent,min(b,length*.42,radius*.42),
        smooth=n>=24,key=('drum',radius,length,n,top))

def ball(mat,p,r,parent=None):
    key=('orb',mat.name,r)
    if key not in cache:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=24,radius=r,location=p)
        ob=bpy.context.object
        for face in ob.data.polygons:face.use_smooth=True
        ob.data.materials.append(mat)
        ob.parent=parent
        cache[key]=ob.data
    else:ob=register(bpy.data.objects.new('Bearing',cache[key]),p,ZERO,parent)
    return ob

def between(mat,a,b,r,parent=None,edge=.008):
    a,b=V(a),V(b)
    return drum(mat,(a+b)*.5,r,(b-a).length,edge,parent,(b-a).to_track_quat('Z','Y'))

def wire(mat,points,radius=.025,parent=None,soft=True):
    data=bpy.data.curves.new('Wire','CURVE')
    data.dimensions='3D'
    data.bevel_depth=radius;data.bevel_resolution=3;data.resolution_u=12
    spline=data.splines.new('BEZIER' if soft else 'POLY')
    if soft:
        spline.bezier_points.add(len(points)-1)
        for pt,co in zip(spline.bezier_points,points):
            pt.co=co
            pt.handle_left_type=pt.handle_right_type='AUTO'
    else:
        spline.points.add(len(points)-1)
        for pt,co in zip(spline.points,points):pt.co=(*co,1)
    data.materials.append(mat)
    return register(bpy.data.objects.new(mat.name,data),ZERO,ZERO,parent)

def bolt(p,parent=None,r=.058,rot=ZERO):
    ob=joint('Socket',p,rot,parent)
    drum(steel,ZERO,r,r*.43,r*.08,ob,n=20)
    drum(ink,(0,0,r*.22),r*.46,r*.02,0,ob,n=6)

def camera(p,target,width):
    data=bpy.data.cameras.new('Orthographic illustration')
    ob=register(bpy.data.objects.new('Studio camera',data),p,(V(target)-V(p)).to_track_quat('-Z','Y'),None)
    data.type='ORTHO';data.ortho_scale=width
    scene.camera=ob
    return ob

def softbox(p,aim,size,energy,color):
    data=bpy.data.lights.new('Window','AREA')
    data.energy=energy;data.shape='DISK';data.size=size;data.color=color
    register(bpy.data.objects.new('Window',data),p,(V(aim)-V(p)).to_track_quat('-Z','Y'),None)
def studio():
    softbox((-4,-5,9),ZERO,5.5,1100,(1,.89,.74))
    softbox((1.5,4,7),(0,0,2),4.5,850,(1,.98,.92))
    softbox((6,-3,4.5),(0,0,1.8),3.8,320,(.72,.85,1))

def ease(t):
    t=min(1,max(0,t))
    return t*t*(3-2*t)
def arm():
    # A study of the serial mechanism and the parallel, linked jaws in
    # slides 8–9. Its colors and proportions are illustrative.
    ground=paint('Eucalyptus worktop','a5c6bc')
    graph=paint('Grid ink','94b8ad')
    box(ground,(0,0,-.2),(80,80,.4),0)
    for i in range(-16,17):
        box(graph,(i*.82,0,.0005),(.008,22,.001),0)
        box(graph,(0,i*.82,.0005),(22,.008,.001),0)
    bx=-1.92
    drum(ink,(bx,0,.09),.93,.18,.05)
    drum(steel,(bx,0,.195),.85,.075,.02)
    drum(chalk,(bx,0,.43),.72,.46,.055,top=.64)
    for j in range(10):
        a=TAU*j/10
        bolt((bx+.788*cos(a),.788*sin(a),.233),r=.05)
    drum(carbon,(bx,0,.645),.643,.09,.014)
    drum(red,(bx,0,.7),.621,.05,.012)
    yaw=joint('J1 • base rotation',(bx,0,0))
    drum(chalk,(0,0,.806),.62,.165,.03,yaw,top=.55)
    for side in [-1,1]:
        box(chalk,(0,side*.335,1.03),(.78,.23,.52),.087,yaw)
    def bearing(parent,radius,depth):
        rr=radius
        drum(ink,ZERO,rr,depth,.04,parent,Y)
        for sign in [-1,1]:
            y=sign*(depth/2)
            drum(chalk,(0,y,0),rr*.94,.09,.027,parent,Y)
            drum(ocean,(0,y+sign*.056,0),rr*.765,.064,.013,parent,Y)
            drum(steel,(0,y+sign*.095,0),rr*.47,.045,.01,parent,Y)
            drum(ink,(0,y+sign*.125,0),rr*.36,.036,.009,parent,Y)
            drum(orange,(0,y+sign*.144,0),rr*.16,.023,.007,parent,Y)
            for i in range(6):
                a=TAU*i/6
                bolt((rr*.615*cos(a),y+sign*.095,rr*.615*sin(a)),parent,rr*.063,rot=Y)
    shoulder=joint('J2 • shoulder',(0,0,1.23),parent=yaw)
    l1,l2=2.55,2.72
    bearing(shoulder,.475,.9)
    def link(group,length,width):
        box(chalk,(0,0,length*.5),(width*1.12,width,length-.14),width*.35,group)
        box(light,(0,-width*.43,length*.5),(width*.74,width*.165,length-.69),.089,group)
        box(ocean,(0,-width*.521,length*.5),(.052,.012,length-1.2),.004,group)
        for z in [.47,length-.47]:
            bolt((0,-width*.52,z),group,.039,rot=Y)
        for sign in [-1,1]:
            for i in range(5):
                box(ink,(sign*width*.56,0,.65+i*.092),(.01,width*.33,.031),.004,group)
    link(shoulder,l1,.61)
    elbow=joint('J3 • elbow',(0,0,l1),parent=shoulder)
    bearing(elbow,.422,.78)
    link(elbow,l2,.505)
    roll=joint('J4 • forearm bearing',(0,0,l2*.61),parent=elbow)
    drum(ink,ZERO,.357,.36,.02,roll)
    for z,mat in [(-.177,steel),(.127,brass),(.177,steel)]:
        drum(mat,(0,0,z),.365,.036,.006,roll)
    for i in range(10):
        a=TAU*i/10
        box(ocean,(.356*cos(a),.356*sin(a),0),(.021,.047,.14),.008,roll,r=(0,0,a))
    wrist=joint('J5 • wrist',(0,0,l2),parent=elbow)
    bearing(wrist,.35,.62)
    drum(chalk,(0,0,-.26),.257,.37,.026,wrist)
    drum(red,(0,0,-.38),.272,.125,.014,wrist)
    hand=joint('J6 • gripper carrier',(0,0,-.475),parent=wrist)
    drum(ink,ZERO,.272,.14,.018,hand)
    drum(steel,(0,0,-.089),.241,.053,.014,hand)
    box(ink,(0,0,-.20),(1.29,.5,.236),.057,hand)
    box(ocean,(0,0,-.222),(1.32,.395,.205),.045,hand)
    box(steel,(0,-.23,-.263),(1.29,.045,.071),.015,hand)
    drum(carbon,(0,-.255,-.22),.155,.044,.012,hand,Y)
    drum(brass,(0,-.287,-.22),.07,.039,.009,hand,Y)
    # Opposing flat pads travel along the same guide rail.
    jaws=[]
    for sign in [-1,1]:
        jaw=joint('Parallel pad',(sign*.65,0,-.32),parent=hand)
        jaws.append(jaw)
        box(ink,(0,0,-.2),(.153,.37,.59),.027,jaw)
        box(orange,(0,0,-.455),(.158,.512,.495),.03,jaw)
        box(carbon,(-sign*.091,0,-.46),(.045,.49,.409),.014,jaw)
        for y in [-.14,0,.14]:
            box(black,(-sign*.12,y,-.46),(.027,.06,.394),.007,jaw)
        bolt((0,-.20,-.075),jaw,.049,rot=Y)
    wire(black,[(-.19,.02,.54),(-.41,.02,.78),(-.48,0,1.33),(-.58,0,2.34),(-.41,.01,2.72),(-.24,.02,2.74)],.06,shoulder)
    wire(black,[(-.22,.01,.23),(-.41,.02,.49),(-.50,.02,.89),(-.49,.04,1.55),(-.362,.05,1.67),(-.23,.055,1.67)],.045,elbow)
    # Calibration checker and quiet machining marks on the bench.
    for i in range(6):
        for j in range(4):
            box(ink if (i+j)%2 else light,(-3.88+i*.24,.52+j*.24,.01),(.24,.24,.019),.002)
    for row in range(4):
        for col in range(7):
            x=1.82+(col-3)*.285
            y=(row-1.5)*.52
            if (row in (0,3)) or not (0<col<6): drum(ice,(x,y,.002),.039,.003,0,n=12)
    for i in range(12): box(chalk,(-1.25+i*.18,-1.51,.0015),(.022,.24 if i%5==0 else .116,.003),0)
    cargo=joint('Workpiece')
    box(red,ZERO,(.83,.83,.83),.064,cargo)
    for face in [-1,1]:
        drum(orange,(0,face*.415,0),.264,.014,.004,cargo,Y)
        drum(red,(0,face*.423,0),.175,.012,.004,cargo,Y)
    # A few real blocks, away from the gripper's swept volume.
    for x,y,r,material in [(2.74,2.78,.30,yellow),(3.24,1.94,.235,ocean)]:
        drum(material,(x,y,r),r,r*2,.03)
        drum(brass if material==yellow else ink,(x,y,r*2+.001),r*.36,.006,.001)
    camera((4.7,-14.2,7.1),(-.01,0,1.86),8.72)
    studio()
    def pose(t):
        u=2*min(t,1-t)
        grip=ease((u-.32)/.18)
        lift=ease((u-.50)/.46)
        a=.21*ease((u-.65)/.35)
        w=1.64+.62*(1-ease(u/.32))+1.013*lift
        dx=1.82-bx-.43*lift
        z=w-1.23
        d=hypot(dx,z)
        a1=atan2(z,dx)+acos((d*d+l1*l1-l2*l2)/(2*d*l1))
        a2=atan2(z-l1*sin(a1),dx-l1*cos(a1))
        yaw.rotation_euler.z=a
        shoulder.rotation_euler.y=pi/2-a1
        elbow.rotation_euler.y=a1-a2
        wrist.rotation_euler.y=a2-pi/2
        half=.55+.128*(1-grip)
        jaws[0].location.x=-half
        jaws[1].location.x=half
        cargo.location=(bx+dx*cos(a),dx*sin(a),.416+1.013*lift)
        cargo.rotation_euler.z=a
    return pose


def balance():
    # Based on the two elevations in the team's report, Fig. 2. Front is +X.
    # The camera looks down on a longitudinal, hinged trough. The lower
    # deck carries the driveline and the six forward reflectance sensors.
    ground=paint('Sunlit cork','d9b889')
    sand=paint('Fine registration lines','c9a478')
    tire=paint('Tread','282a2d',0,.63)
    rim=paint('Rim','e69a3a',.37,.35)
    smoke=paint('Display','0c222c',.08,.17)
    box(ground,(0,0,-.17),(65,65,.34),0)
    box(carbon,(0,0,.001),(48,.31,.002),0)
    for side in [-1,1]:
        box(sand,(0,side*2.57,.001),(46,.018,.002),0)
        box(chalk,(0,side*2.74,.001),(46,.07,.002),0)
    treadR=.622
    road=joint('Moving track')
    spacing=treadR*TAU/4
    for i in range(-14,24):
        for side in [-1,1]:
            x=spacing*i
            box(light,(x,side*2.44,.002),(.042,.19 if i%4==0 else .1,.004),0,road)
            if i%2==0: box(chalk,(x,side*3.16,.001),(.83,.055,.002),0,road)
    wheels=[]
    for end in [-1,1]:
        for side in [-1,1]:
            x=end*1.82; y=side*1.56
            wheel=joint('Driven wheel',(x,y,treadR))
            wheels.append(wheel)
            drum(black,ZERO,.59,.437,.055,wheel,Y,n=64)
            for j in range(28):
                a=j*TAU/28
                box(tire,(.588*sin(a),0,.588*cos(a)),(.10,.435,.061),.016,wheel,(0,a,0))
            drum(tire,(0,side*.2,0),.51,.085,.029,wheel,Y)
            drum(rim,(0,side*.226,0),.37,.059,.019,wheel,Y)
            drum(yellow,(0,side*.256,0),.235,.054,.012,wheel,Y)
            drum(ink,(0,side*.282,0),.14,.046,.02,wheel,Y)
            bolt((0,side*.317,0),wheel,.075,rot=Y)
            for i in range(8):
                a=i*TAU/8
                drum(black,(.288*cos(a),side*.253,.288*sin(a)),.041,.024,.006,wheel,Y,n=16)
            drum(steel,(x,side*1.19,treadR),.115,.6,.008,rot=Y)
            box(rim,(x,side*1.03,.56),(.57,.46,.47),.04)
            drum(steel,(x,side*.67,.6),.208,.6,.02,rot=Y)
    box(ink,(0,0,.691),(5.41,2.56,.183),.078)
    box(ocean,(0,0,.791),(5.31,2.54,.08),.034)
    for x in [-2.43,2.43]:
        for y in [-1.13,1.13]:
            drum(brass,(x,y,1.26),.059,.93,.01,n=8)
            for z in [.87,1.64]:
                drum(steel,(x,y,z),.098,.068,.008,n=6)
    # Li-ion packs, boards and signal leads between decks.
    for i in [-1,1]:
        box(carbon,(0,i*.76,1.041),(1.98,.66,.44),.062)
        for j in [-1,1]:
            drum(ocean,(0,i*.76+j*.173,1.17),.17,1.76,.04,rot=X)
        for j in [-.71,.71]:
            box(black,(j,i*.76,1.277),(.15,.71,.146),.016)
    def board(x,y,z,w,d,color,drive=False):
        box(color,(x,y,z),(w,d,.06),.012)
        box(carbon,(x-.08*w,y,z+.07),(.44*w,.46*d,.089),.014)
        for j in range(2):
            sy=y+(-1 if j else 1)*d*.38
            box(black,(x,sy,z+.044),(.75*w,.072,.055),.014)
            for i in range(8):
                box(brass,(x+(i-3.5)*.095*w,sy,z+.092),(.028,.033,.125),.002)
        for sign in [-1,1]:
            bolt((x+sign*w*.426,y+sign*d*.364,z+.043),r=.035)
        if drive:
            for j in range(4):
                box(steel,(x+(.20+j*.06)*w,y,z+.131),(.029,d*.58,.21),.004)
        else:box(steel,(x+w*.466,y,z+.077),(.156,.21,.115),.018)
        box(led,(x-.335*w,y-d*.13,z+.051),(.054,.035,.027),.005)
    board(1.785,.04,.938,1.30,1.56,pcb)
    # Nose boom and six IR elements.
    for y in [-.53,.53]:
        box(ink,(2.87,y,.517),(.825,.1,.077),.019)
        drum(brass,(2.93,y,.393),.044,.215)
    box(carbon,(3.06,0,.284),(.47,1.78,.072),.021)
    for i in range(6):
        y=(i-2.5)*.265
        box(steel,(3.11,y,.241),(.231,.118,.069),.012)
        box(pcb,(3.05,y,.350),(.218,.123,.063),.007)
        box(yellow if i in (2,3) else light,(3.17,y,.334),(.059,.08,.034),.007)
    # Upper tray and a colored laminated edge.
    box(red,(0,0,1.698),(5.37,2.89,.15),.072)
    box(chalk,(0,0,1.784),(5.31,2.83,.092),.046)
    for x in [-2.43,2.43]:
        for y in [-1.13,1.13]:bolt((x,y,1.84),r=.082)
    board(.25,-.91,1.915,1.31,.75,pcb)
    board(.72,.965,1.932,1.25,.686,red,True)
    for i in [-1,1]:
        box(ocean,(-1.48,i*.91,2.063),(1.12,.682,.444),.048)
        box(ink,(-1.49,i*.91,2.256),(1.135,.696,.141),.04)
        for j in [-.34,.34]:
            box(orange,(-1.49+j,i*.91,2.306),(.144,.708,.056),.021)
    for i,mat in enumerate([carbon,red,yellow]):
        wire(mat,[(-1.07,-.9+i*.066,2.206),(-.7,-1.176+i*.072,2.27),(-.464,-1.125+i*.051,2.19),
            (-.235,-1.14+i*.052,1.97)],.021)
    # Low tilted OLED timer at the front.
    display=joint('Lap timer',(1.62,-.98,2.012),(pi*.26,0,0))
    box(carbon,ZERO,(.99,.64,.192),.041,display)
    box(smoke,(0,0,.10),(.854,.437,.036),.014,display)
    for i,segments in enumerate(['bc','acdefg','abcdefg']):
        digit=joint('Display digit',(-.26+i*.25,0,.124),parent=display)
        for k in segments:
            x,y,horizontal={'a':(0,.148,True),'b':(.073,.074,False),'c':(.073,-.074,False),'d':(0,-.148,True),
                'e':(-.073,-.074,False),'f':(-.073,.074,False),'g':(0,0,True)}[k]
            box(led,(x,y,0),(.118,.023,.007) if horizontal else (.023,.112,.007),.002,digit)
    box(led,(.121,-.131,.128),(.032,.032,.01),.002,display)
    # Servo drives a linkage on the right. A brass pivot fixes the left end.
    anchor=(-2.28,0,2.668)
    for x in [-2.28,2.28]:
        box(ink,(x,0,1.923),(.388,.677,.202),.048)
        if x<0:
            for side in [-1,1]:
                box(steel,(x,side*.293,2.34),(.237,.064,.716),.021)
                drum(brass,(x,side*.30,anchor[2]),.12,.11,.014,rot=Y)
        else:
            box(ink,(2.23,0,2.111),(.56,.55,.51),.042)
            drum(steel,(2.23,-.271,2.122),.17,.134,.024,rot=Y)
    rail=joint('PPR trough • hinged',anchor)
    box(chalk,(2.28,0,0),(5.03,.486,.157),.057,rail)
    for side in [-1,1]:
        drum(light,(2.28,side*.20,.087),.077,5.01,.018,rail,X)
        box(red,(2.28,side*.226,.017),(5.009,.027,.048),.007,rail)
    for x in [-.185,4.745]:
        box(red,(x,0,.14),(.123,.52,.36),.053,rail)
    for i in range(25):
        box(ink,(2.28+(i-12)*.185,-.25,.036),(.018,.014,.10 if i%4==0 else .063),0,rail)
    contact_height=sqrt((.311+.077)**2-.20**2)
    rolling_radius=.311*contact_height/(.311+.077)
    sphere=ball(chrome,(2.28,0,.087+contact_height),.311,rail)
    drum(brass,(4.56,-.279,0),.081,.133,.007,rail,Y)
    bolt((4.56,-.35,0),rail,.049,Y)
    lift=joint('Motor linkage',(2.28,-.304,2.124))
    box(brass,(0,0,.222),(.083,.094,.444),.014,lift)
    # A cantilever places the downward camera at the midline.
    for x in [-.575,-.38]:
        box(ink,(x,1.108,2.995),(.088,.185,2.39),.021)
        box(steel,(x,1.00,2.944),(.037,.028,2.218),.008)
    box(ink,(-.477,.546,4.176),(.294,1.294,.181),.054)
    box(orange,(-.477,1.098,4.17),(.37,.296,.261),.036)
    box(ocean,(-.18,0,4.032),(.878,.544,.343),.058)
    box(ink,(-.18,0,3.844),(.809,.551,.083),.026)
    drum(carbon,(0,0,3.738),.21,.198,.021)
    drum(steel,(0,0,3.65),.216,.045,.01)
    drum(lens,(0,0,3.621),.17,.033,.011)
    box(led,(-.43,-.271,4.043),(.069,.036,.057),.01)
    wire(carbon,[(-.57,.09,4.097),(-.88,.37,4.228),(-.775,1.167,4.175),(-.714,1.15,3.175),(-.695,1.165,2.25),
        (-.375,1.21,1.966),(.348,1.174,2.046)],.03)
    camera((7.3,-13.9,8.8),(.18,0,1.93),10.58)
    studio()
    def pose(t):
        turn=TAU*t
        for wheel in wheels:wheel.rotation_euler.y=2*turn
        road.location.x=-2*turn*treadR
        # A rolling sphere on a slowly tilting rail. The contact point has
        # zero tangential speed relative to the local surface.
        tilt=.041*cos(turn)
        rail.rotation_euler.y=tilt
        lift.scale.z=(anchor[2]-4.56*sin(tilt)-lift.location.z)/.444
        sphere.location.x=2.28-1.275*cos(turn)
        sphere.rotation_euler.y=(sphere.location.x-1.005)/rolling_radius
    return pose

def envelopes():
    """A paper fan and 60 brass counters in 15 piles, a still life for SI140A.
    Their composition is illustrative. The report contains the observations.
    """
    import random
    rng=random.Random(140)
    gold=paint('Burnished gold','edaa35',.82,.28)
    foil=paint('Gold leaf','ffcf62',.64,.29)
    shadow=paint('Antique gold','c88317',.69,.42)
    table=paint('Apricot paper','ffd2ba',0,.84)
    vermilion=paint('Cinnabar paper','c8170f',.04,.55)
    crimson=paint('Lacquer red','981322',.08,.49)
    flame=paint('Orange paper','ef3418',.04,.52)
    clay=paint('Printed red','b31b16',.1,.49)
    for mat in [vermilion,crimson,flame,table,clay]:
        nodes,links=mat.node_tree.nodes,mat.node_tree.links
        noise=nodes.new('ShaderNodeTexNoise')
        noise.inputs['Scale'].default_value=90
        noise.inputs['Roughness'].default_value=.58
        bump=nodes.new('ShaderNodeBump')
        bump.inputs['Strength'].default_value=.16
        bump.inputs['Distance'].default_value=.012
        coords=nodes.new('ShaderNodeTexCoord')
        links.new(coords.outputs['Object'],noise.inputs['Vector'])
        links.new(noise.outputs['Fac'],bump.inputs['Height'])
        links.new(bump.outputs['Normal'],nodes.get('Principled BSDF').inputs['Normal'])
    box(table,(0,0,-.085),(45,45,.17),0)
    def arc(m,p,r,parent,w=.008,a=0,b=TAU):
        pts=[(p[0]+r*cos(a+(b-a)*i/36),p[1]+r*sin(a+(b-a)*i/36),p[2]) for i in range(37)]
        wire(m,pts,w,parent,False)
    def link_coin(m,r,h,hole,parent,n=48):
        # Circular brass coin with a square centre, top and bottom are annuli.
        outer=[(cos(i*TAU/n),sin(i*TAU/n)) for i in range(n)]
        vertices=[]
        for z in [0,h]:
            for scale in [r,None]:
                for x,y in outer:
                    k=scale if scale else hole/max(abs(x),abs(y))
                    vertices.append((x*k,y*k,z))
        fs=[]
        for i in range(n):
            j=(i+1)%n
            fs.extend([(j,i,n+i,n+j),(2*n+i,2*n+j,3*n+j,3*n+i),
                (i,j,2*n+j,2*n+i),(n+j,n+i,3*n+i,3*n+j)])
        mesh('Brass counter',vertices,fs,m,ZERO,ZERO,parent,.007,key=('coin',r,h,hole))
    def embossed(parent,x,y,z,s,decorated):
        coin=joint('Lucky coin',(x,y,z),(0,0,rng.uniform(-.48,.48)),parent)
        link_coin(gold,s,.093,s*.205,coin)
        if decorated:
            arc(foil,(0,0,.092),s*.907,coin,.014)
            k=s*.27
            wire(foil,[(a*k,b*k,.093) for a,b in [(-1,-1),(1,-1),(1,1),(-1,1),(-1,-1)]],.012,coin,False)
            for side in range(4):
                mark=joint('Mint',r=(0,0,side*pi/2),parent=coin)
                for delta in [-.195,0,.195]:
                    box(foil,(delta*s,.582*s,.096),(.027,.10 if not delta else .065,.015),.005,mark)
        return coin
    # Home port. A lighthouse and three rows of waves, printed in relief.
    def vignette(packet):
        for j in range(5):
            ang=pi*j/5
            star=joint('Five-petal flower',(-.716,-.75,.109),(0,0,ang*2),packet)
            drum(foil,(0,.067,0),.045,.011,.004,star,n=16)
        for row in range(3):
            span=.39
            for i in range(-2,3):
                cx=span*i
                for radius in [.140,.185]:
                    arc(foil if row==0 else clay,(cx,-1.255+row*.136,.101),radius,packet,.008,0,pi)
        for offset,width,height in [(-.49,.25,.093),(-.395,.2,.112),(-.28,.171,.119),
                (-.16,.147,.122),(-.055,.39,.039),(.063,.237,.20),(.172,.338,.042),(.296,.04,.082)]:
            box(foil,(0,offset-.23,.104),(width,height,.009),.002,packet)
        for side in [-1,1]:
            wire(foil,[(0,.04,.11),(.17*side,-.053,.11)],.016,packet,False)
            wire(foil,[(.20*side,-.11,.11),(.60*side,-.04,.11)],.013,packet,False)
            wire(foil,[(.20*side,-.18,.11),(.54*side,-.21,.11)],.01,packet,False)
            wire(foil,[(.20*side,-.24,.11),(.48*side,-.34,.11)],.008,packet,False)
        for i in range(21):
            x,y=rng.uniform(-.90,.90),rng.uniform(-.95,.30)
            if abs(x)<.34 or -.4<y<0: continue
            size=rng.uniform(.01,.025)
            box(foil,(x,y,.105),(size,.04,.013),.003,packet,(0,0,rng.uniform(0,pi)))
    def packet(mat,flap,i,a):
        hinge=joint('Hand folded packet',(-1.8,-1.44,.01+i*.127),(0,0,a))
        page=joint('Red paper',(0,1.36,0),parent=hinge)
        box(mat,ZERO,(2.32,3.68,.02),.009,page)
        box(mat,(0,0,.053),(2.30,3.66,.09),.042,page)
        # Curved edge, like a circular tuck flap.
        coords=[(-1.15,1.83)]+[(x,.528+.48*x*x) for x in [1.15*(i-40)/40 for i in range(81)]]+[(1.15,1.83)]
        def shape(face,points,z):
            mesh('Fold',[(x,y,z) for x,y in points],[tuple(range(len(points)))],face,ZERO,ZERO,page)
        shape(flap,coords,.114)
        wire(foil,[(x,y+.022,.115) for x,y in coords[1:-1]],.011,page,False)
        wire(foil,[(-1.04,.98,.103),(-1.04,-1.71,.103),(1.04,-1.71,.103),(1.04,.98,.103)],.009,page,False)
        for k in [-1,1]:
            for j in [-1,1]:
                x,y=k*.977,j*1.63
                wire(foil,[(x-.15*k,y,.119),(x,y,.119),(x,y-.14*j,.119)],.012,page,False)
        drum(shadow,(0,.59,.122),.308,.016,.006,page)
        drum(foil,(0,.59,.136),.301,.022,.006,page)
        arc(gold,(0,.59,.149),.247,page,.012)
        for j in range(5):
            a=j*TAU/5+pi*.5
            drum(vermilion,(.118*cos(a),.59+.118*sin(a),.151),.065,.009,.002,page,n=24)
        drum(vermilion,(0,.59,.151),.047,.009,.002,page,n=24)
        vignette(page)
        return hinge
    fan=[packet(crimson,vermilion,0,.69),packet(vermilion,flame,1,.27),packet(vermilion,flame,2,-.18)]
    heights=[2,5,3,7,1,5,4,2,6,3,4,4,6,5,3]
    assert sum(heights)==60
    for i,h in enumerate(heights):
        col,row=divmod(i,3)
        x=.68+col*.83+(row-1)*.245
        y=(row-1)*1.054-(col-2)*.186
        for j in range(h):
            embossed(None,x+rng.uniform(-.032,.032),y+rng.uniform(-.032,.032),j*.093,.36,j==h-1)
    for i in range(160):
        x,y=rng.uniform(-7,7),rng.uniform(-5,5)
        size=rng.uniform(.015,.06)
        box(foil,(x,y,.003),(size,.045,.006),.002,None,(0,0,rng.uniform(0,TAU)))
    # A gentle overhead dolly. The three leaves pivot at their common base.
    softbox((-4.5,3,8),ZERO,3.3,1110,(1,.91,.74))
    softbox((5,-5,6),ZERO,5.8,485,(1,.89,.75))
    softbox((-5,-2,2.5),ZERO,3.6,240,(1,.68,.49))
    cam=camera((1,-9,13),(.02,.23,.15),11.02)
    pivot=joint('Camera pivot')
    cam.parent=pivot
    angles=[.69,.27,-.18]
    def pose(t):
        p=(1-cos(t*TAU))*.5
        pivot.rotation_euler.z=-.17*p
        pivot.location.z=-.28*p
        for leaf,a,offset in zip(fan,angles,[.195,.035,-.063]):
            leaf.rotation_euler.z=a+offset*p
    return pose

def render():
    update={'arm':arm, 'balance':balance, 'envelopes':envelopes}[args.model]()
    scene.frame_start=1
    scene.frame_end=args.frames
    if args.blend or args.blend_only:
        count=args.frames if args.frames>1 else 96
        scene.frame_end=count
        for f in range(count):
            update(f/count)
            for obj in scene.objects:
                if obj.type=='EMPTY' or obj.name=='Sphere':
                    obj.keyframe_insert(data_path='location',frame=f+1)
                    obj.keyframe_insert(data_path='rotation_euler',frame=f+1)
                    obj.keyframe_insert(data_path='scale',frame=f+1)
        scene.frame_set(1)
        # Open on the composed view with material colors and no light gizmos.
        # The .blend can travel independently of the website and this script.
        scene.render.filepath='//renders/'+args.model+'-'
        for screen in bpy.data.screens:
            if screen.name!='Layout': continue
            for area in screen.areas:
                if area.type!='VIEW_3D': continue
                view=area.spaces.active
                view.camera=scene.camera
                view.region_3d.view_perspective='CAMERA'
                view.region_3d.view_camera_zoom=12
                view.overlay.show_overlays=False
                view.shading.type='SOLID'
                view.shading.color_type='MATERIAL'
                view.shading.show_cavity=True
                view.shading.cavity_type='BOTH'
        bpy.ops.wm.save_as_mainfile(filepath=str(out/(args.model+'.blend')),compress=True)
        if args.blend_only: return
    for f in range(args.start,args.end or args.frames):
        scene.frame_set(f+1)
        update((args.pose+f/args.frames)%1)
        frame=args.model+('-'+str(f).zfill(3) if args.frames>1 else '')+'.png'
        scene.render.filepath=str(out/frame)
        bpy.ops.render.render(write_still=True)
        print('Done',frame,round(time.monotonic()-start,2),'s',flush=True)

if __name__=='__main__':render()
