import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import slabs from "../roomASlabs.json";
import { ROOM_A_BENCH as bench } from "../galleryLayout";
import { useSurface } from "./RoomASurfaces";

function createFloor() {
  const tile = new RoundedBoxGeometry(2.156, .064, 2.156, 2, .0016);
  const parts = slabs.map(([x, z, rotation, u, v, tint]) => {
    const g = tile.clone();
    const { position, uv } = g.attributes;
    for (let i = 0; i < position.count; i++) {
      uv.setXY(i, u + .192 * (.5 + position.getX(i) / 2.156), v + .192 * (.5 - position.getZ(i) / 2.156));
    }
    g.setAttribute("tint", new THREE.BufferAttribute(new Float32Array(position.count).fill(tint), 1));
    return g.rotateY(rotation).translate(x, -.032, z);
  });
  tile.dispose();
  const floor = mergeGeometries(parts);
  parts.forEach((part) => part.dispose());
  return floor;
}

export function HonedFloor({ atlas }: { atlas: THREE.Texture }) {
  const floor = useRef<THREE.Group>(null);
  const geometry = useMemo(createFloor, []);
  const stone = useSurface("stone-albedo", 1, true);
  const bumps = useSurface("stone-normal");
  const mirror = useMemo(() => new THREE.PerspectiveCamera(), []);
  const projection = useMemo(() => new THREE.Matrix4(), []);
  const target = useMemo(() => new THREE.WebGLRenderTarget(512, 320, {
    generateMipmaps: true, minFilter: THREE.LinearMipmapLinearFilter,
    depthBuffer: true, stencilBuffer: false,
  }), []);
  useEffect(() => () => { geometry.dispose(); target.dispose(); }, [geometry, target]);

  // The walkthrough camera stays level. Reflect its eye across the floor and
  // invert the lens shift. Reuse the last reflection while the camera is still.
  const previous = useRef("");
  useFrame(({ camera, gl, scene }) => {
    if (!floor.current || camera.position.z < -6 || !(camera instanceof THREE.PerspectiveCamera)) return;
    const { x, y, z } = camera.position;
    const key = [x, y, z, camera.rotation.y, camera.aspect, camera.fov].join("/");
    if (key === previous.current) return;
    previous.current = key;
    mirror.position.set(x, -y, z);
    mirror.quaternion.copy(camera.quaternion);
    mirror.projectionMatrix.copy(camera.projectionMatrix);
    mirror.projectionMatrix.elements[9] *= -1;
    mirror.projectionMatrixInverse.copy(mirror.projectionMatrix).invert();
    mirror.updateMatrixWorld();
    projection.multiplyMatrices(mirror.projectionMatrix, mirror.matrixWorldInverse);
    const saved = gl.getRenderTarget();
    floor.current.visible = false;
    try {
      gl.setRenderTarget(target);
      gl.render(scene, mirror);
    } finally {
      gl.setRenderTarget(saved);
      floor.current.visible = true;
    }
  });

  return (
    <group ref={floor}>
      <mesh position={[0, -.003, 1.1]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[13.5, 11]} />
        <meshBasicMaterial color="#777778" toneMapped={false} />
      </mesh>
      <mesh position={[1.55, -.003, -5.05]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[2.4, 1.3]} />
        <meshBasicMaterial color="#747373" toneMapped={false} />
      </mesh>
      <mesh geometry={geometry}>
        <shaderMaterial
          uniforms={{
            atlas: { value: atlas }, stone: { value: stone }, bumps: { value: bumps },
            reflected: { value: target.texture }, projectMirror: { value: projection },
            seat: { value: new THREE.Vector4(bench.x, bench.z, bench.width / 2, bench.depth / 2) },
          }}
          vertexShader={`
            attribute float tint;
            varying vec3 p, face;
            varying vec2 coord;
            varying float shade;
            void main() {
              p = position;
              face = normal;
              coord = uv;
              shade = tint;
              gl_Position = projectionMatrix * viewMatrix * vec4(p,1.);
            }
          `}
          fragmentShader={`
            uniform sampler2D atlas, stone, bumps, reflected;
            uniform mat4 projectMirror;
            uniform vec4 seat;
            varying vec3 p, face;
            varying vec2 coord;
            varying float shade;
            float hash(vec2 p) {
              vec3 q = fract(p.xyx * .1031);
              q += dot(q, q.yzx + 33.33);
              return fract((q.x + q.y)*q.z);
            }
            float grain(vec2 p) {
              vec2 f = fract(p), i = floor(p);
              f *= f*(3.-2.*f);
              return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
                         mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y)-.5;
            }
            void main() {
              if (p.z < -5.7 || (p.z < -4.4 && abs(p.x-1.55)>1.2)) discard;
              vec2 chart = vec2(.506,.006) + .488 * vec2(p.x/13.5+.5,(6.6-p.z)/12.3);
              vec3 light = texture2D(atlas,chart).rgb;
              float value = dot(texture2D(stone,coord).rgb, vec3(.213,.715,.072));
              float rough = mix(.175,.067,clamp((value-.17)/.35,0.,1.));
              float rock = mix(.49,1.47,clamp((value-.18)/.32,0.,1.));
              float variation = grain(p.xz*4.1)*.073 + grain(p.xz*11.)*.036 + grain(p.xz*31.)*.018;
              vec3 base = light * sqrt((shade + variation*.61)*mix(1.,rock,.38)/.297);
              // Broad sky shadow drifts away from the skylight. The recessed
              // metal foot casts a much narrower, stationary contact shadow.
              vec2 local = p.xz-seat.xy;
              float foot = length(max(abs(local)-seat.zw+.08,0.));
              float soft = length(max(abs(local-vec2(.16,-.035))-seat.zw+.055,0.));
              base *= 1.-.22*exp(-soft*4.6)-.24*exp(-foot*15.);
              vec3 V = normalize(cameraPosition-p);
              vec2 slope = texture2D(bumps,coord).rg-.5;
              vec4 projected = projectMirror*vec4(p,1.);
              vec2 uv = .5 + .5*projected.xy/max(projected.w,.01) + slope*.09;
              float blur = clamp(2.2 + rough*11. - V.y, 2., 4.9);
              vec2 spread = vec2(.004,.013)*blur;
              vec3 reflection = textureLod(reflected,uv,blur).rgb*.4;
              reflection += .15*(textureLod(reflected,uv+spread,blur).rgb
                               + textureLod(reflected,uv-spread,blur).rgb
                               + textureLod(reflected,uv+vec2(spread.x,-spread.y),blur).rgb
                               + textureLod(reflected,uv-vec2(spread.x,-spread.y),blur).rgb);
              float fresnel = .10 + .36*pow(1.-V.y,3.);
              float weight = fresnel * (1.35-rough*3.) * smoothstep(-5.6,-3.8,p.z);
              vec3 rgb = sqrt(base*base*(1.-weight*.68) + reflection*weight*1.32);
              rgb *= 1.-.32*exp(-foot*54.);
              rgb += .08*slope.y + .008*grain(gl_FragCoord.xy);
              rgb *= .91+.09*max(face.y,0.);
              gl_FragColor = vec4(rgb,1.);
            }
          `}
        />
      </mesh>
    </group>
  );
}

