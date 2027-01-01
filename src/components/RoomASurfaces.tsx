import { useTexture } from "@react-three/drei";
import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { ROOM_A_WIDTH, ROOM_A_DEPTH, ROOM_A_CENTER_Z, WALL_THICKNESS, ROOM_A_HEIGHT, roomAArtworkPlacements, roomAConnection } from "../galleryLayout";

// Poly Haven CC0 scans: painted_plaster_wall, marble_01 and rough_linen.
// Shader inputs are raw channels. Only standard material color maps use sRGB.
export function useSurface(name: string, repeat = 1, srgb = false) {
  const source = useTexture(`/materials/room-a-${name}.webp`);
  const texture = useMemo(() => {
    const map = source.clone();
    map.wrapS = map.wrapT = THREE.RepeatWrapping;
    map.repeat.set(repeat, repeat);
    map.anisotropy = 4;
    map.colorSpace = srgb ? THREE.SRGBColorSpace : THREE.NoColorSpace;
    map.needsUpdate = true;
    return map;
  }, [source, repeat, srgb]);
  useEffect(() => () => texture.dispose(), [texture]);
  return texture;
}

const worldVertex = `
  varying vec3 world, face;
  void main() {
    world = (modelMatrix * vec4(position,1.)).xyz;
    face = mat3(modelMatrix) * normal;
    gl_Position = projectionMatrix * viewMatrix * vec4(world,1.);
  }
`;

// Spatial falloff is evaluated in wall coordinates, including the lintel,
// so the plaster grain and skylight wash continue across mesh joints.
const wallFragment = `
  varying vec3 world, face;
  uniform sampler2D plaster, relief;
  uniform float height;
  uniform vec3 room;
  uniform vec2 door;
  uniform vec4 beams[3];
  void main() {
    vec2 p = vec2(abs(face.x) > .5 ? world.z : world.x, world.y);
    vec2 uv = mat2(.92,.39,-.39,.92) * p / 3.26;
    float pigment = texture2D(plaster,uv).r - .667;
    vec2 slope = texture2D(relief,uv).rg - .5;
    float variation = texture2D(plaster,p.yx / 5.3).r - .667;
    float grain = pigment * 1.42 + variation * 1.05 + slope.y * 1.1 + slope.x * .42;
    vec2 edges = max(room.xy - abs(world.xz - vec2(0.,room.z)),0.);
    float corner = max(edges.x,edges.y);
    float top = max(height - p.y,0.);
    float base = max(p.y - .15,0.);
    float ao = (1. - .46 * exp(-corner * 3.)) * (1. - .42 * exp(-base * 9.));
    float daylight = .80 + .33 * exp(-pow(abs(top - .6)*.85,2.));
    vec3 navy = vec3(.047,.093,.147) * daylight;
    float pool = 0.;
    for(int i=0; i<3; i++){
      vec4 lamp = beams[i];
      vec2 delta = (p - lamp.xy) / vec2(lamp.z, lamp.z * 1.36);
      pool += lamp.w * exp(-dot(delta,delta)*1.5);
    }
    float jamb = abs(world.x - door.x) - door.y;
    if(world.z < -4.28) {
      float rim = length(max(vec2(jamb,p.y - 3.52),0.));
      ao *= .70 + .30 * smoothstep(.0,.18,rim);
    }
    vec3 rgb = navy + vec3(.26,.27,.29) * pool;
    rgb *= (1. + grain * 1.24) * ao;
    rgb += vec3(.18,.21,.24) * exp(-top * 16.) + vec3(.038,.04,.045) * exp(-base*4.);
    gl_FragColor = vec4(rgb,1.);
  }
`;

export function Plaster({ wallId }: { wallId: string }) {
  const plaster = useSurface("plaster-albedo");
  const relief = useSurface("plaster-normal");
  const uniforms = useMemo(() => {
    const beams = Array.from({ length: 3 }, () => new THREE.Vector4(0, 0, 1, 0));
    roomAArtworkPlacements.filter((work) => work.wallId === wallId).forEach((work, i) => {
      const [x, y, z] = work.position;
      const hero = work.height > 3;
      beams[i].set(work.rotationY === 0 || work.rotationY === Math.PI ? x : z,
        y + work.height * 0.36, hero ? 1.83 : 0.96, hero ? 0.74 : 0.98);
    });
    return {
      plaster: { value: plaster }, relief: { value: relief }, beams: { value: beams },
      height: { value: ROOM_A_HEIGHT },
      room: { value: new THREE.Vector3((ROOM_A_WIDTH - WALL_THICKNESS) / 2, (ROOM_A_DEPTH - WALL_THICKNESS) / 2, ROOM_A_CENTER_Z) },
      door: { value: new THREE.Vector2(roomAConnection.center[0], roomAConnection.openingWidth / 2) },
    };
  }, [wallId, plaster, relief]);
  return <shaderMaterial uniforms={uniforms} vertexShader={worldVertex} fragmentShader={wallFragment} />;
}

export function FrameShadow({ width, height }: { width: number; height: number }) {
  return (
    <mesh position={[0, -0.065, -0.036]} raycast={() => undefined}>
      <planeGeometry args={[width + 0.64, height + 0.64]} />
      <shaderMaterial
        transparent depthWrite={false}
        uniforms={{ halfSize: { value: new THREE.Vector2(width / 2, height / 2) } }}
        vertexShader={`
          varying vec2 local;
          void main(){
            local = position.xy;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.);
          }
        `}
        fragmentShader={`
          varying vec2 local;
          uniform vec2 halfSize;
          void main(){
            vec2 q = abs(local) - halfSize;
            float d = length(max(q,0.)) + min(max(q.x,q.y),0.);
            float shadow = .58 * (1.-smoothstep(-.04,.07,d)) + .32 * exp(-max(d,0.)*15.);
            gl_FragColor = vec4(.002,.005,.012,shadow);
          }
        `}
      />
    </mesh>
  );
}
