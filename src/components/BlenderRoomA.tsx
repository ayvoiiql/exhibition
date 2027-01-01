import { useEffect, useMemo } from "react";
import { useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { useSurface } from "./RoomASurfaces";
import { roomAArtworkPlacements, ROOM_A_BENCH, ROOM_A_HEIGHT } from "../galleryLayout";
import { silverFrame, upholsteredSeat } from "./RoomADetails";
import { HonedFloor } from "./HonedFloor";

export function preloadRoomA() {
  useGLTF.preload("/models/room-a.glb");
  for (const map of ["cycles", "plaster-albedo", "plaster-normal", "linen-albedo", "linen-normal", "stone-albedo", "stone-normal"]) {
    useTexture.preload(`/materials/room-a-${map}.webp`);
  }
}

// Lower-half pigment averages from the exhibition WebPs, for diffuse spill.
const pigment: Record<string, number[]> = {
  "artwork-a-01": [138,120,49], "artwork-a-02": [75,111,107],
  "artwork-a-03": [73,134,77], "artwork-a-04": [58,108,40],
  "artwork-a-05": [55,124,81], "artwork-a-06": [108,86,99],
  "artwork-a-07": [56,127,87], "artwork-a-08": [33,118,78],
};

// Wall elevations follow the Cycles atlas order. Two lamps cover the feature canvas.
const beams = roomAArtworkPlacements.map(({ position, lightPosition, height }) => {
  const [x, y, z] = position;
  const [lx, ly, lz] = lightPosition;
  const side = Math.abs(x) > 6;
  const wall = side ? (x < 0 ? 2 : 3) : (z < 0 ? 0 : 1);
  return new THREE.Vector4(wall, side ? lz : lx, ly, y + height / 2);
});

// Web materials for the named meshes exported by design/room-a/web.py.
function finish(name: string, y: number) {
  if (/^(back-feature|back-return|Lintel|front|left|right)$/.test(name)) return 0;
  if (name.startsWith("Coffer")) {
    // Ceiling, lower satin trim, recessed plaster, opal strip, upper reveal.
    const h = y - ROOM_A_HEIGHT;
    return h < .08 ? 1 : h < .12 ? 10 : h < .24 ? 2 : h < .30 ? 11 : 2;
  }
  if (name === "Diffuser") return 4;
  if (name.startsWith("Edge wash") || /^Lens(\.|$)/.test(name)) return 3;
  if (name.startsWith("Upholstery")) return 5;
  if (name.startsWith("connector")) return 6;
  if (name.startsWith("Corridor")) return 12;
  if (name.startsWith("Skirting") && y < .04) return 8;
  if (name.startsWith("Plinth")) return 14;
  if (/Portal|Skirting|Lens trim/.test(name)) return 7;
  if (name.startsWith("Glazing")) return 9;
  return 8;
}

// Bake transforms once, then submit the static architecture in one draw call.
function architecture(scene: THREE.Group) {
  scene.updateMatrixWorld(true);
  const parts: THREE.BufferGeometry[] = [];
  const frames: THREE.Vector4[] = [];
  function add(g: THREE.BufferGeometry, id: number) {
    const count = g.attributes.position.count;
    for (const key of Object.keys(g.attributes)) {
      if (!["position", "normal", "uv"].includes(key)) g.deleteAttribute(key);
    }
    if (!g.attributes.uv) g.setAttribute("uv", new THREE.BufferAttribute(new Float32Array(count * 2), 2));
    g.setAttribute("finishId", new THREE.BufferAttribute(new Float32Array(count).fill(id), 1));
    parts.push(g);
  }
  scene.traverse((mesh) => {
    if (!(mesh instanceof THREE.Mesh)) return;
    const name = mesh.userData.name ?? mesh.name.replaceAll("_", " ");
    if (name.includes("silver") || name.startsWith("Seam")) return;
    if (name.includes("backing")) {
      const frame = silverFrame(mesh.geometry).applyMatrix4(mesh.matrixWorld);
      frame.computeBoundingBox();
      const center = frame.boundingBox!.getCenter(new THREE.Vector3());
      const size = frame.boundingBox!.getSize(new THREE.Vector3());
      const index = roomAArtworkPlacements.findIndex(({ id }) => name.includes(id));
      frames[index] = new THREE.Vector4(size.x > size.z ? center.x : center.z, center.y,
        .5 * Math.max(size.x, size.z), .5 * size.y);
      add(frame, 13);
    }
    const id = finish(name, mesh.position.y);
    const g = id === 5 ? upholsteredSeat() : mesh.geometry.clone();
    add(g.applyMatrix4(mesh.matrixWorld), id);
  });
  const combined = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return { geometry: combined, frames };
}

export function BlenderRoomA() {
  const { scene } = useGLTF("/models/room-a.glb");
  const atlas = useTexture("/materials/room-a-cycles.webp");
  const plaster = useSurface("plaster-albedo");
  const relief = useSurface("plaster-normal");
  const linen = useSurface("linen-albedo");
  const weave = useSurface("linen-normal");
  const { geometry, frames } = useMemo(() => architecture(scene), [scene]);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return (
    <>
      <HonedFloor atlas={atlas} />
      <mesh geometry={geometry} userData={{ blocksArtworkRay: true }} onClick={(event) => event.stopPropagation()}>
        <shaderMaterial
          uniforms={{
            beams: { value: beams }, roomHeight: { value: ROOM_A_HEIGHT },
            frames: { value: frames },
            pigments: { value: roomAArtworkPlacements.map(({ id }) =>
              new THREE.Vector3().fromArray(pigment[id]).divideScalar(255)) },
            atlas: { value: atlas }, plaster: { value: plaster }, relief: { value: relief },
            linen: { value: linen }, weave: { value: weave },
            benchCenter: { value: new THREE.Vector2(ROOM_A_BENCH.x, ROOM_A_BENCH.z) },
          }}
          vertexShader={`
            attribute float finishId;
            varying vec3 p, n;
            varying vec2 chart;
            varying float kind;
            void main() {
              p = position;
              n = normal;
              kind = finishId;
              chart = finishId == 13. ? uv : vec2(uv.x, 1. - uv.y);
              gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.);
            }
          `}
          fragmentShader={`
            varying vec3 p, n;
            varying vec2 chart;
            varying float kind;
            uniform sampler2D atlas, plaster, relief, linen, weave;
            uniform vec2 benchCenter;
            uniform vec4 beams[${beams.length}];
            uniform vec4 frames[${beams.length}];
            uniform vec3 pigments[${beams.length}];
            uniform float roomHeight;

            float wallWash(vec3 normal, out float visibility, out vec3 spill) {
              bool side = abs(normal.x) > .5;
              float wall = side ? (p.x < 0. ? 2. : 3.) : (p.z < 0. ? 0. : 1.);
              float u = side ? p.z : p.x;
              float wash = 0.;
              visibility = 1.;
              spill = vec3(0.);
              for (int i=0; i<${beams.length}; ++i) {
                vec4 lamp = beams[i];
                if (lamp.x != wall) continue;
                float drop = max(0.,lamp.z-p.y);
                vec4 frame = frames[i];
                vec2 local = vec2(u,p.y)-frame.xy;
                vec2 gap = abs(local)-frame.zw;
                float contact = length(max(gap,0.));
                // The top light projects the lower rail down the wall.
                float shift = clamp(.041*drop,.025,.225);
                vec2 projectedGap = abs(local+vec2(0.,shift))-frame.zw;
                float penumbra = length(max(projectedGap,0.));
                visibility *= 1.-.34*exp(-contact*19.)-.32*exp(-penumbra*10.);
                spill += pigments[i]*.034*exp(-2.3*contact)*(1.-smoothstep(-.1,.4,local.y));
                float width = .41 + .195*drop;
                float dx = (u-lamp.y)/width;
                float dy = (p.y-lamp.w+.24)/1.25;
                float beam = exp(-dx*dx);
                if (frame.w > 1.5) {
                  vec2 pair = (u-lamp.y+vec2(-.78,.78))/width;
                  beam = dot(exp(-pair*pair),vec2(1.));
                }
                wash += beam*exp(-dy*dy)*smoothstep(.36,1.35,drop);
              }
              return min(wash,1.);
            }
            // Two physical scales of the same seamless mineral plaster scan.
            // Rotate the broader layer to break up repetition across long walls.
            vec3 plasterFinish(vec2 uv, vec3 normal, vec3 view, vec3 base, float wash) {
              vec2 broad = mat2(.8,.6,-.6,.8)*uv*.117;
              vec2 fine = uv*.36;
              float body = texture2D(plaster,broad).r-.67;
              float fleck = texture2D(plaster,fine).r-.67;
              vec2 slope = texture2D(relief,fine).rg-.502;
              slope += .72*mat2(.8,-.6,.6,.8)*(texture2D(relief,broad).rg-.502);
              vec3 tangent = abs(normal.x)>.5 ? vec3(0.,0.,1.) : vec3(1.,0.,0.);
              vec3 raised = normalize(normal + 1.65*(tangent*slope.x + vec3(0.,slope.y,0.)));
              float side = 1.-clamp(dot(raised,view),0.,1.);
              vec3 incident = normalize(normal*.58 + vec3(0.,1.,0.));
              float rake = dot(raised-normal,incident);
              float mineral = clamp(body*1.75 + fleck*1.62 + rake*1.38,-.28,.32);
              float satin = (.018+.045*wash)*side*side;
              return base*(1.+mineral) + vec3(.78,.88,1.)*satin;
            }

            void main() {
              // Atlas already contains the Blender display transform.
              vec3 view = normalize(cameraPosition - p);
              vec3 N = normalize(n);
              vec3 ray = reflect(-view,N);
              vec3 c;
              int id = int(kind + .5);
              if (id == 0 || id == 6) {
                vec2 coord = vec2(abs(N.x) > .5 ? p.z : p.x,p.y);
                vec3 light = texture2D(atlas,chart).rgb;
                // Preserve the contact shadows in the baked light map.
                float exposure = smoothstep(.018,.11,light.b);
                float visibility;
                vec3 spill;
                float wash = wallWash(N,visibility,spill)*exposure;
                float rim = exp(-max(roomHeight-p.y,0.)*7.);
                c = vec3(.035,.047,.068) + light*vec3(.85,.69,.68);
                c += vec3(.132,.129,.138)*wash;
                c += vec3(.14,.16,.195)*rim;
                c += vec3(.045,.042,.041)*smoothstep(.063,.155,light.g);
                c *= .82+.18*exposure;
                if (id == 6) c = vec3(.085,.126,.183) * (.65 + .35 * smoothstep(0.,2.,p.y));
                c += vec3(.005,.008,.012)*exposure;
                c = plasterFinish(coord,N,view,c,wash);
                if (id == 0) {
                  float corner = max(0.,abs(N.x)>.5 ? 5.42-abs(p.z-1.1) : 6.67-abs(p.x));
                  float top = max(roomHeight-p.y,0.);
                  float foot = max(p.y-.145,0.);
                  float sky = exp(-.44*top)*(1.-.65*exp(-.65*corner));
                  c += vec3(.033,.042,.058)*sky + spill;
                  c += vec3(.019,.018,.017)*exp(-1.8*foot);
                  c *= (1.-.29*exp(-2.8*corner)-.14*exp(-17.*corner));
                  c *= (1.-.27*exp(-22.*foot)-.16*exp(-24.*top))*visibility;
                }
              } else if (id == 12) {
                c = vec3(.265,.28,.31);
              } else if (id == 1) {
                vec2 at = abs(p.xz-vec2(0.,1.1));
                float recess = length(max(at-vec2(4.02,2.6),0.));
                float edge = max(0.,min(6.67-at.x,5.42-at.y));
                c = max(texture2D(atlas,chart).rgb,vec3(.21)) + .022;
                c += vec3(.18,.205,.23)*exp(-recess*2.3);
                c += vec3(.13,.15,.18)*exp(-edge*9.);
                // Matte lime plaster, with a narrow shadow at the skylight lip.
                float grain = texture2D(plaster,p.xz*.31).r-.67;
                vec2 reliefXY = texture2D(relief,p.xz*.31).rg-.502;
                float grazing = dot(reliefXY,normalize(p.xz-vec2(0.,1.1)));
                c *= 1.+clamp(.55*grain+.44*grazing,-.065,.065);
                c *= 1.-.23*exp(-recess*29.)-.13*exp(-edge*42.);
                c += .055*exp(-abs(recess-.23)*4.);
                c += vec3(.08,.089,.105)*exp(-recess*.88);
                c *= 1.-.20*exp(-edge*2.1)-.08*exp(-edge*12.);
              } else if (id == 2) {
                float height = p.y-roomHeight;
                float band = smoothstep(.115,.245,height);
                float bounce = .19*exp(-abs(height-.275)*17.);
                float finish = texture2D(plaster,vec2(p.x+p.z,p.y)*.37).r-.67;
                c = vec3(.89,.93,.98)*(.60+.19*band+bounce-.10*N.y+.48*finish);
              } else if (id == 11) {
                c = vec3(.84,.903,.987)*(.94-.06*N.y);
              } else if (id == 9 || id == 10) {
                // Brushed aluminium. The bright edges follow the reflected diffuser.
                vec2 at = abs(p.xz-vec2(0.,1.1));
                bool alongZ = id==9
                  ? abs(fract(p.x/.84+.5)-.5)<.026
                  : at.x-3.93 > at.y-2.51;
                vec2 metalUV = alongZ ? p.zx : p.xz;
                float brush = texture2D(plaster,metalUV*vec2(.14,3.8)).r-.67;
                float spec = pow(1.-clamp(dot(view,N),0.,1.),3.);
                float sky = smoothstep(-.28,.95,ray.y);
                float brightness = id==9 ? .31+.26*sky+.17*spec : .46+.24*sky+.16*spec;
                float bevel = 1.-max(max(abs(N.x),abs(N.z)),abs(N.y));
                c = vec3(.966,.98,1.)*(brightness+.72*bevel+.36*brush);
                if (id==10) c *= 1.-.34*exp(-abs(max(at.x-4.02,at.y-2.6))*49.);
              } else if (id == 3) {
                c = vec3(.90,.95,1.);
              } else if (id == 4) {
                vec2 f = fract((p.xz - vec2(0.,1.1))/vec2(.84,.944));
                vec2 d = min(f,1.-f);
                vec2 edge = exp(-d*13.);
                float frost = texture2D(plaster,p.xz*.55).r-.67;
                float haze = texture2D(plaster,p.xz*.108).r-.67;
                float spread = 1.035 - .114*(edge.x+edge.y) - .072*dot(f-.5,f-.5);
                c = vec3(.897,.942,.992)*(spread+.15*frost+.37*haze);
              } else if (id == 5) {
                // Linen wraps continuously over the rolled edge. Blend the
                // horizontal and vertical projections on the curved shoulders.
                vec2 sideUV = vec2(p.x+p.z,p.y)*1.24;
                vec2 topUV = p.xz*1.24;
                float top = smoothstep(.18,.85,abs(N.y));
                float yarn = mix(texture2D(linen,sideUV).r,texture2D(linen,topUV).r,top)-.569;
                vec2 thread = mix(texture2D(weave,sideUV).rg,texture2D(weave,topUV).rg,top)-.502;
                float height = p.y-.305;
                float ao = smoothstep(-.156,-.06,height);
                float light = .408+.238*N.y-.048*N.x+.036*N.z+.059*ao;
                float velvet = pow(1.-clamp(dot(N,view),0.,1.),3.)*.067;
                float pitch = max(fwidth(height),.0001);
                float seam = 1.-smoothstep(.001,.003+pitch,abs(height-.038));
                float welt = 1.-smoothstep(.0006,.002+pitch,abs(height-.044));
                float folds = texture2D(linen,vec2(sideUV.x*.14,height*.19)).r-.569;
                // Keep a subtle, larger-scale fibre variation after mip filtering.
                float nap = mix(texture2D(linen,sideUV*.31).r,texture2D(linen,topUV*.31).r,top)-.569;
                float skylight = smoothstep(-.54,.54,benchCenter.x-p.x);
                light += 1.05*yarn+dot(thread,vec2(.43,.68))+velvet+.39*folds*(1.-top);
                light += .62*nap+.055*skylight*top;
                light += (.048*welt-.135*seam)*min(1.,.004/pitch);
                c = vec3(.996,.998,1.026)*light;
              } else if (id == 13) {
                // The profile index is constant across each mitred face.
                float section = floor(chart.y+.5);
                float grain = texture2D(plaster,vec2(chart.x*.09,(p.y+p.x+p.z)*7.)).r-.67;
                float rim = pow(1.-clamp(dot(N,view),0.,1.),3.);
                float sky = smoothstep(-.18,.88,ray.y);
                float reflection = .078*cos(3.8*ray.x+2.7*ray.z+1.1*chart.x);
                reflection += .115*exp(-abs(ray.y-.34)*9.);
                float metal = .495+.185*sky+.096*rim+.075*N.y+reflection+.32*grain;
                if (section<1.5) metal *= .70;
                if (section==3. || section==5.) metal += .21;
                if (section==6.) metal *= .70;
                if (section>=7.) metal = .109+.10*sky;
                c = vec3(1.,.987,.958)*metal;
              } else if (id == 14) {
                vec2 local = p.xz-benchCenter;
                float axis = abs(N.x)>.5 ? local.y : local.x;
                float brush = texture2D(plaster,vec2(axis*.16,p.y*4.8)).r-.67;
                float shadow = smoothstep(.006,.043,p.y)*(1.-.65*smoothstep(.084,.15,p.y));
                float glint = exp(-pow(abs(axis*2.6+dot(ray.xz,vec2(1.2,.83))),2.));
                float sheen = .345+.34*glint+.076*N.z+.086*N.y+.48*brush;
                c = vec3(1.,.979,.949)*sheen*(.45+.55*shadow);
              } else if (id == 7) {
                float rim = pow(1.-max(0.,dot(N,view)),3.);
                float shine = .47 + .21*N.y + .15*ray.y + .24*rim + .23*pow(abs(ray.y),8.);
                c = vec3(1.,.99,.96) * shine;
              } else {
                c = vec3(.07,.078,.092) * (1.1 + .48*N.y);
              }
              gl_FragColor = vec4(c,1.);
            }
          `}
        />
      </mesh>
    </>
  );
}

