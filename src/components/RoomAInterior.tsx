import { useSurface } from "./RoomASurfaces";
import { RoundedBox, useTexture } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import {
  ROOM_A_BENCH, ROOM_A_HEIGHT, ROOM_A_WIDTH, ROOM_A_DEPTH, ROOM_A_CENTER_Z,
  ROOM_A_BACK_Z, ROOM_A_FRONT_Z, WALL_THICKNESS, roomAArtworkPlacements, roomAConnection,
} from "../galleryLayout";

const interior = new THREE.Vector2(ROOM_A_WIDTH - WALL_THICKNESS, ROOM_A_DEPTH - WALL_THICKNESS);
const ceilingScale = new THREE.Vector2(ROOM_A_WIDTH / 10.8, ROOM_A_DEPTH / 8.8);

function Trim({ x, y, z, width, depth, height, color }: {
  x: number; y: number; z: number; width: number; depth: number; height: number; color: string;
}) {
  return (
    <mesh position={[x, y, z]}>
      <boxGeometry args={[width, height, depth]} />
      <shaderMaterial
        uniforms={{ tint: { value: new THREE.Color(color) }, origin: { value: ROOM_A_CENTER_Z }, span: { value: ceilingScale } }}
        vertexShader={`
          uniform vec2 span;
          uniform float origin;
          varying vec2 point;
          varying vec3 face;
          void main() {
            face = normal;
            point = ((modelMatrix * vec4(position,1.)).xz - vec2(0., origin)) / span;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
          }
        `}
        fragmentShader={`
          varying vec2 point;
          varying vec3 face;
          uniform vec3 tint;
          void main() {
            vec2 edge = abs(point) - vec2(2.8,1.7);
            float d = max(edge.x, edge.y);
            float rim = min(5.32-abs(point.x),4.32-abs(point.y));
            float bounce = exp(-abs(d)*2.3);
            float fade = .34 + .73*bounce + .13*exp(-abs(rim)*8.);
            float rail = min(abs(abs(point.x)-3.32),abs(abs(point.y)-2.2));
            fade *= 1. - .27 * exp(-rail*25.) * (1.-smoothstep(2.9,3.4,abs(point.y))) * (1.-smoothstep(3.32,3.36,abs(point.x)));
            float noise = fract(52.982 * fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
            vec3 rgb = tint * fade;
            if (d < .205) {
              rgb = tint * (.86 + .15 * abs(face.y) - .33 * exp(-abs(d)*11.));
              rgb += .13 * exp(-abs(d-.12)*38.);
            }
            if (tint.r > .82) {
              vec2 grid = fract(point/vec2(.7,.85));
              vec2 edgeDist = min(grid,1.-grid);
              float bevel = min(edgeDist.x,edgeDist.y);
              rgb = tint * (1.02 - .22*exp(-bevel*22.) - .2*exp(-abs(d)*8.));
            }
            rgb += vec3(.09,.10,.13) * exp(-abs(rim)*36.);
            gl_FragColor = vec4(rgb + (noise-.5)*.009,1.);
            #include <colorspace_fragment>
          }
        `}
      />
    </mesh>
  );
}

export function RoomASkylight() {
  const h = ROOM_A_HEIGHT;
  return (
    <group position={[0, 0, ROOM_A_CENTER_Z]} scale={[ceilingScale.x, 1, ceilingScale.y]}>
      {[-1, 1].map((side) => (
        <group key={side}>
          {([
            [3.0, 1.9, 0, 0.15, "#97989b"],
            [2.95, 1.85, 0.055, 0.12, "#afb5be"],
            [2.87, 1.77, 0.14, 0.16, "#dce2ed"],
            [2.8, 1.7, 0.26, 0.08, "#a6afbd"],
          ] as const).map(([w, d, offset, thickness, color]) => {
            const y = h + offset + thickness / 2;
            return (
              <group key={color}>
                <Trim x={side * (5.4 + w) / 2} y={y} z={0} width={5.4 - w} depth={8.8} height={thickness} color={color} />
                <Trim x={0} y={y} z={side * (4.4 + d) / 2} width={2 * w} depth={4.4 - d} height={thickness} color={color} />
              </group>
            );
          })}
          <Trim x={side * 3.32} y={h - 0.011} z={0} width={0.052} height={0.028} depth={5.9} color="#1b2028" />
          <Trim x={0} y={h - 0.011} z={side * 2.2} width={6.65} height={0.028} depth={0.052} color="#1b2028" />
        </group>
      ))}
      <Trim x={0} y={h + 0.34} z={0} width={5.65} depth={3.44} height={0.02} color="#ecf5ff" />
      {Array.from({ length: 7 }, (_, i) => (
        <Trim key={i} x={(i - 3) * 0.7} y={h + 0.317} z={0} width={0.011} depth={3.4} height={0.024} color="#777f8b" />
      ))}
      {[-0.85, 0, 0.85].map((z) => (
        <Trim key={z} x={0} y={h + 0.317} z={z} width={5.6} depth={0.011} height={0.024} color="#939daa" />
      ))}
    </group>
  );
}

export function RoomABench() {
  const fabric = useSurface("linen-albedo", 0.92, true);
  const weave = useSurface("linen-normal", 0.92);
  const { x, z, width, depth } = ROOM_A_BENCH;
  return (
    <group position={[x, 0, z]}>
      <RoundedBox args={[width - 0.16, 0.138, depth - 0.16]} radius={0.02} position={[0, 0.07, 0]}>
        <shaderMaterial
          vertexShader={`
            varying vec3 surface, n;
            void main() {
              surface = position;
              n = normal;
              gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
            }
          `}
          fragmentShader={`
            varying vec3 surface, n;
            void main() {
              float y = surface.y/.07;
              float u = dot(surface,vec3(n.z,0.,n.x));
              float metal = .34 + .12*cos(2.6*u + .8);
              metal += .105 * abs(n.z) - .17*abs(y) + .012*sin(y*140.);
              gl_FragColor = vec4(vec3(1.,.98,.96) * metal,1.);
            }
          `}
        />
      </RoundedBox>
      <RoundedBox args={[width + 0.003, 0.14, depth + 0.003]} radius={0.068} position={[0, 0.341, 0]}>
        <meshStandardMaterial color="#938c86" roughness={0.9} />
      </RoundedBox>
      <RoundedBox args={[width, 0.31, depth]} radius={0.065} position={[0, 0.295, 0]}>
        <meshStandardMaterial color="#ffdeb9" map={fabric} normalMap={weave} normalScale={[1.4, 1.4]} roughness={0.86} emissiveMap={fabric} emissive="#ffcdb6" emissiveIntensity={0.29} />
      </RoundedBox>
    </group>
  );
}

// Four wall elevations share a small texture. Mip filtering blurs the reflected
// paintings without running a second scene render on each frame.
function createWallAtlas(images: THREE.Texture[]) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#101d2c";
  ctx.fillRect(0, 0, 512, 1024);
  roomAArtworkPlacements.forEach(({ wallId, position, height }, index) => {
    const row = ["back-feature", "front", "left", "right"].indexOf(wallId);
    const image = images[index].image as HTMLImageElement;
    const width = height * image.width / image.height;
    const center = row < 2 ? position[0] : position[2] - ROOM_A_CENTER_Z;
    const scale = 512 / (row < 2 ? interior.x : interior.y);
    ctx.drawImage(image, 256 + (center - width / 2) * scale,
      (row + 1) * 256 - (position[1] + height / 2) * 256 / ROOM_A_HEIGHT,
      width * scale, height * 256 / ROOM_A_HEIGHT);
  });
  const texture = new THREE.CanvasTexture(canvas);
  texture.flipY = false;
  return texture;
}

const floorFragment = `
  varying vec3 world;
  uniform sampler2D stone, walls, normalMap, roughness;
  uniform vec4 bench;
  uniform vec2 door;
  uniform float wallHeight, origin;
  uniform vec2 interior, skySize;
  void main() {
    vec2 p = world.xz;
    // Use only the interiors of the scanned slabs, excluding the baked grout.
    // Coordinates are in the top-left 512-unit preview space of all three maps.
    const vec3 slabs[8] = vec3[8](
      vec3(16., 5., 95.), vec3(187., 5., 95.), vec3(344., 5., 95.),
      vec3(50., 113., 108.), vec3(243., 113., 105.), vec3(166., 236., 105.),
      vec3(41., 360., 111.), vec3(295., 360., 115.)
    );
    const float side = 2.16;
    vec2 grid = p / side + vec2(.5, 0.);
    vec2 cell = floor(grid);
    vec2 local = fract(grid);
    int index = int(mod(cell.x * 3. + cell.y * 5., 8.));
    vec3 slab = slabs[index];
    vec2 uv = (slab.xy + local * slab.z) / 512.;
    uv.y = 1. - uv.y;
    // Derive the footprint before wrapping to avoid sampling neighboring slabs.
    vec2 scale = vec2(1.,-1.) * slab.z / 512.;
    vec2 dx = dFdx(grid) * scale, dy = dFdy(grid) * scale;
    float mineral = textureGrad(stone,uv,dx,dy).g - .61;
    vec2 normalSlope = textureGrad(normalMap,uv,dx,dy).rg - .486;
    float polish = clamp(.52 + (.5 - textureGrad(roughness,uv,dx,dy).r) * 3.,.20,.76);
    vec2 edge = min(local, 1. - local) * side;
    vec2 pixel = max(fwidth(p), vec2(.001));
    vec2 joint = (1. - smoothstep(vec2(0.), .002 + .7 * pixel, edge))
      * min(vec2(1.), .005 / pixel);
    float light = .565 + mineral * .54 + normalSlope.y * .33;
    light -= .052 * max(joint.x, joint.y);
    vec2 centered = p - vec2(0.,origin);
    vec2 margin = interior * .5 - abs(centered);
    float dist = min(margin.x, margin.y);
    if (p.y < -3. && abs(p.x-door.x)<door.y) {
      dist = max(dist, door.y-abs(p.x-door.x));
    }
    light += .107 * exp(-dot(centered,centered) / 15.625);
    vec2 offset = p - vec2(door.x,-4.32);
    float doorway = exp(-offset.x * offset.x * .85) * exp(-abs(offset.y)*1.3);
    light += .084 * doorway;
    light -= .13 * exp(-dist * 1.45) + .15 * exp(-dist * 16.);
    light -= .22 * smoothstep(4.32,5.7,-p.y);
    vec2 q = abs(p - bench.xy) - bench.zw;
    float shadow = length(max(q, 0.)) + min(max(q.x,q.y),0.);
    light *= 0.36 + 0.64 * smoothstep(-0.18, 0.45, shadow);
    float noise = fract(52.982 * fract(dot(gl_FragCoord.xy, vec2(0.06711,0.00584))));
    light += (noise - 0.5) * 0.025;
    vec3 rgb = vec3(1., 0.992, 0.987) * light;

    vec3 ray = reflect(world - cameraPosition, normalize(vec3(normalSlope.x,1.,normalSlope.y)));
    vec2 t = (interior * .5 - sign(ray.xz) * centered) / max(abs(ray.xz),vec2(0.0001));
    vec3 hit = world + ray * min(t.x,t.y);
    float row = t.x < t.y ? (ray.x < 0. ? 2. : 3.) : (ray.z < 0. ? 0. : 1.);
    float u = 0.5 + (t.x < t.y ? (hit.z-origin)/interior.y : hit.x/interior.x);
    float v = 1. - hit.y / wallHeight;
    vec3 art = textureLod(walls,vec2(u, (row + clamp(v,0.15,0.85))*0.25),4.9).rgb;
    float grazing = 1. - normalize(ray).y;
    float strength = (.17 + .26 * grazing) * polish * smoothstep(-.06,.32,shadow);
    rgb += (art - vec3(.04,.09,.14)) * strength * smoothstep(0.,.30,v) * smoothstep(0.,.16,1.-v);
    float spill = smoothstep(.45,1.,v) * exp(-max(dist,0.)*1.6);
    rgb += vec3(1.,.97,.93) * spill * (.11 + art.g * .6);
    rgb -= .095 * (1.-smoothstep(.0,.22,abs(shadow))) * exp(-abs(shadow)*7.);
    // Broad, elongated reflections of the directional light on honed stone.
    vec2 cone = vec2(u, (row+.61)*.25);
    float glint = textureLod(walls,cone,4.4).g;
    float sheen = glint * polish * exp(-max(dist,0.)*.85);
    rgb += vec3(1.,.99,.965) * sheen * .71;
    vec2 sky = abs(centered + ray.xz * wallHeight / ray.y);
    rgb += 0.28 * polish * (1. - smoothstep(0.4,3.4,length(max(sky - skySize,0.))));
    gl_FragColor = vec4(mix(rgb,vec3(1.,.992,.987)*light,smoothstep(3.9,4.32,-p.y)),1.);
  }
`;

export function RoomAFloor({ images: urls }: { images: string[] }) {
  const center = roomAConnection.center[0];
  const radius = roomAConnection.openingWidth / 2;
  const shape = useMemo(() => {
    const w = ROOM_A_WIDTH / 2;
    const back = -ROOM_A_BACK_Z;
    const end = back + roomAConnection.corridorLength;
    return new THREE.Shape([
      [-w,-ROOM_A_FRONT_Z], [w,-ROOM_A_FRONT_Z], [w,back], [center+radius,back],
      [center+radius,end], [center-radius,end], [center-radius,back], [-w,back],
    ].map(([x, y]) => new THREE.Vector2(x, y)));
  }, [center, radius]);
  const stone = useSurface("stone-albedo");
  const normalMap = useSurface("stone-normal");
  const roughness = useSurface("stone-roughness");
  const images = useTexture(urls);
  const walls = useMemo(() => createWallAtlas(images), [images]);
  useEffect(() => () => walls.dispose(), [walls]);
  const { x, z, width, depth } = ROOM_A_BENCH;
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]}>
      <shapeGeometry args={[shape]} />
      <shaderMaterial
        uniforms={{
          origin: { value: ROOM_A_CENTER_Z }, interior: { value: interior },
          skySize: { value: new THREE.Vector2(2.4,1.4).multiply(ceilingScale) },
          door: { value: new THREE.Vector2(center, radius) },
          normalMap: { value: normalMap }, roughness: { value: roughness },
          walls: { value: walls }, stone: { value: stone }, wallHeight: { value: ROOM_A_HEIGHT },
          bench: { value: new THREE.Vector4(x, z, width / 2, depth / 2) },
        }}
        vertexShader={`
          varying vec3 world;
          void main() {
            world = (modelMatrix * vec4(position,1.)).xyz;
            gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
          }
        `}
        fragmentShader={floorFragment}
      />
    </mesh>
  );
}
