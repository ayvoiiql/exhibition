export type Vec3 = [number, number, number];

export interface WallSegment {
  id: string;
  position: Vec3;
  length: number;
  rotationY: number;
  color: string;
  interiorSign: 1 | -1;
  kind?: "gallery" | "connector" | "partition";
  thickness?: number;
  hideMolding?: boolean;
  moldingBothSides?: boolean;
  moldingNegativeExtension?: number;
  moldingPositiveExtension?: number;
}

export interface ArtworkPlacement {
  id: string;
  wallId: string;
  position: Vec3;
  rotationY: number;
  height: number;
  lightPosition: Vec3;
}

export const ROOM_A_HEIGHT = 6.5;
export const ROOM_A_WIDTH = 13.5;
export const ROOM_A_DEPTH = 11;
export const ROOM_A_BACK_Z = -4.4;
export const ROOM_A_CENTER_Z = ROOM_A_BACK_Z + ROOM_A_DEPTH / 2;
export const ROOM_A_FRONT_Z = ROOM_A_BACK_Z + ROOM_A_DEPTH;
const halfWidthA = ROOM_A_WIDTH / 2;
export const ROOM_A_BENCH = { x: 3.25, z: 0.35, width: 0.86, depth: 2.12 };
export const ROOM_A_NAVY = "#243a50";
export const ROOM_A_SILVER = [
  { color: "#696b70", roughness: 0.45, metalness: 0.24 },
  { color: "#b2b3b4", roughness: 0.46, metalness: 0.28 },
  { color: "#d4d4d4", roughness: 0.38, metalness: 0.32 },
] as const;
export const ROOM_HEIGHT = 4.2;
export const WALL_THICKNESS = 0.16;
export const ROOM_B_WIDTH = 12.4;
export const ROOM_B_DEPTH = 11.1;
export const ROOM_B_FRONT_Z = -5.7;
export const ROOM_C_WIDTH = 10.8;
export const ROOM_C_DEPTH = 10.2;
export const ROOM_C_HEIGHT = 4.8;
export const ROOM_C_CEILING_Y = ROOM_C_HEIGHT + 0.08;
export const ROOM_C_TRACK_Y = ROOM_C_HEIGHT - 0.07;
export const ROOM_C_LIGHT_MOUNT_Y = ROOM_C_HEIGHT - 0.08;
export const ROOM_C_RIGHT_X = -5.9;
export const ROOM_C_FRONT_Z = -10.2;
export const ROOM_C_BACK_Z = -20.4;
export const MOLDING_LAYERS = [
  { y: 0.025, height: 0.05, depth: 0.08, color: "#263945" },
  { y: 0.0825, height: 0.065, depth: 0.055, color: "#40596a" },
  { y: 0.1325, height: 0.035, depth: 0.09, color: "#718999" },
] as const;
export const ROOM_A_MOLDING_PROFILE = [
  { y: 0.025, height: 0.05 },
  { y: 0.0825, height: 0.065 },
  { y: 0.1325, height: 0.035 },
] as const;
export const GALLERY_SURFACE_COLORS = {
  frontWall: "#3c5d7d",
  sideWall: "#476c8c",
  backWall: "#3c5d7d",
  floor: "#454a4d",
  corridorFloor: "#3f484c",
} as const;
export const ROOM_A_MATERIALS = {
  mainWall: {
    color: "#3c5d7d",
    roughness: 0.74,
    metalness: 0,
    clearcoat: 0.04,
    clearcoatRoughness: 0.82,
  },
  secondaryWall: {
    color: "#476c8c",
    roughness: 0.74,
    metalness: 0,
    clearcoat: 0.04,
    clearcoatRoughness: 0.82,
  },
  ceiling: {
    color: "#142638",
    emissive: "#142638",
    emissiveIntensity: 0.28,
    roughness: 0.92,
    metalness: 0,
  },
  floor: {
    color: "#495663",
    roughness: 0.68,
    metalness: 0.08,
    clearcoat: 0.1,
    clearcoatRoughness: 0.74,
  },
  floorLine: { color: "#65727f", roughness: 0.84, metalness: 0 },
  baseboard: [
    { color: "#1b2b3a", roughness: 0.78, metalness: 0.02 },
    { color: "#30475c", roughness: 0.74, metalness: 0.03 },
    { color: "#52677c", roughness: 0.7, metalness: 0.04 },
  ],
  track: { color: "#0a1017", roughness: 0.68, metalness: 0.28 },
  spotlightHousing: { color: "#121a23", roughness: 0.52, metalness: 0.32 },
  frame: {
    color: "#b9bec5",
    activeColor: "#edf4ff",
    roughness: 0.68,
    metalness: 0.02,
  },
  frameTrim: { color: "#949da6", roughness: 0.58, metalness: 0.08 },
} as const;
export const ROOM_A_TEXTURES = {
  wall: "/materials/room-a-smooth-wall.webp",
  floor: "/materials/room-a-slate-floor.webp",
  wallRepeatMeters: 6,
  floorRepeatMeters: 3,
} as const;

export const ROOM_B_MATERIALS = {
  floor: {
    color: "#ffffff",
    roughness: 0.74,
    metalness: 0,
  },
} as const;

export const ROOM_B_TEXTURES = {
  floor: "/materials/room-b-walnut-floor-light.webp",
  floorRepeatMeters: 4.8,
} as const;

export const ROOM_C_MATERIALS = {
  wall: {
    color: "#afa69b",
    emissive: "#928478",
    emissiveIntensity: 0.34,
    roughness: 1,
    metalness: 0,
  },
  floor: {
    color: "#ffffff",
    roughness: 1,
    metalness: 0,
  },
  ceiling: {
    color: "#ece2d3",
    emissive: "#ece2d3",
    emissiveIntensity: 0.5,
    roughness: 0.9,
    metalness: 0,
  },
  baseboard: [
    { color: "#ddd0be", roughness: 0.86, metalness: 0 },
    { color: "#e9dfcf", roughness: 0.86, metalness: 0 },
    { color: "#f1e8da", roughness: 0.84, metalness: 0 },
  ],
  track: {
    color: "#202326",
    roughness: 0.58,
    metalness: 0.34,
  },
  spotlightHousing: {
    color: "#202326",
    roughness: 0.5,
    metalness: 0.32,
  },
} as const;

export const ROOM_C_TEXTURES = {
  floorAlbedo: "/materials/room-c-oak-planks-muted-quiet-albedo-1k.jpg",
  floorNormal: "/materials/room-c-oak-planks-normal-gl-1k.jpg",
  floorRoughness: "/materials/room-c-oak-planks-roughness-055-1k.jpg",
  floorRepeatMeters: 1.2,
  floorRotation: Math.PI / 2,
  floorNormalScale: 0.05,
  wallAlbedo: "/materials/room-c-clean-mineral-wall-albedo-1k.jpg",
  wallNormal: "/materials/room-c-clean-mineral-wall-normal-gl-1k.jpg",
  wallRoughness: "/materials/room-c-clean-mineral-wall-roughness-1k.jpg",
  wallRepeatMeters: 2.4,
  wallNormalScale: 0.035,
} as const;

export const ROOM_C_BASEBOARD_PROFILE = [
  { y: 0.018, height: 0.036, depth: 0.09 },
  { y: 0.083, height: 0.13, depth: 0.065 },
  { y: 0.158, height: 0.024, depth: 0.085 },
] as const;

export const ROOM_C_LIGHTING = {
  spotlight: {
    color: "#ffd789",
    heroIntensity: 17,
    standardIntensity: 15,
    distance: 7.5,
    heroAngle: 0.85,
    standardAngle: 0.8,
    penumbra: 0.95,
    decay: 1.3,
  },
} as const;

export const ROOM_C_FLOATING_CEILING_PROTOTYPE = {
  centralWidth: 8.4,
  centralDepth: 7.8,
  centralCeilingY: ROOM_C_CEILING_Y,
  centralUndersideY: ROOM_C_HEIGHT,
  slabThickness: 0.16,
  recessWidth: 1.2,
  recessDepth: 0.2,
  recessedCeilingY: ROOM_C_CEILING_Y + 0.2,
  shadowGapWidth: 0.12,
  centralMaterial: {
    color: "#e6e2da",
    emissive: "#e2e1dc",
    emissiveIntensity: 0.42,
    roughness: 0.96,
    metalness: 0,
  },
  recessMaterial: {
    color: "#dcdbd6",
    emissive: "#d8dcda",
    emissiveIntensity: 0.26,
    roughness: 0.98,
    metalness: 0,
  },
  shadowMaterial: {
    color: "#454948",
    emissive: "#2f3433",
    emissiveIntensity: 0.18,
    roughness: 1,
    metalness: 0,
  },
  trackX: [-14.55, -8] as const,
  trackZ: -15.3,
  trackLength: 8,
} as const;

export const ROOM_A_LIGHTING = {
  hemisphere: {
    skyColor: "#b7cde0",
    groundColor: "#2b4055",
    intensity: 2,
  },
  directional: { color: "#c7d9e6", intensity: 0.75 },
  spotlight: {
    color: "#f5f8ff",
    heroIntensity: 27,
    standardIntensity: 19,
    distance: 7.2,
    heroAngle: 0.62,
    standardAngle: 0.59,
    penumbra: 0.94,
    decay: 1.25,
  },
} as const;

export function getSpotlightFixtureTransform(
  lightPosition: Vec3,
  targetPosition: Vec3,
  mountHeight = ROOM_HEIGHT - 0.08,
) {
  const [lightX, lightY, lightZ] = lightPosition;
  const deltaX = targetPosition[0] - lightX;
  const deltaY = targetPosition[1] - lightY;
  const deltaZ = targetPosition[2] - lightZ;
  const distance = Math.hypot(deltaX, deltaY, deltaZ) || 1;
  const direction: Vec3 = [deltaX / distance, deltaY / distance, deltaZ / distance];
  const lensOffset = 0.31;

  return {
    pivotPosition: [...lightPosition] as Vec3,
    direction,
    lensPosition: [
      lightX + direction[0] * lensOffset,
      lightY + direction[1] * lensOffset,
      lightZ + direction[2] * lensOffset,
    ] as Vec3,
    stemHeight: Math.max(0.08, mountHeight - lightY),
  };
}

export function getMoldingCenterOffset(depth: number) {
  return WALL_THICKNESS / 2 + depth / 2 - 0.012;
}

export function getMoldingTransform(wall: WallSegment, depth: number) {
  const negativeExtension = wall.moldingNegativeExtension ?? depth;
  const positiveExtension = wall.moldingPositiveExtension ?? depth;
  const length = wall.length + negativeExtension + positiveExtension;
  const center = (positiveExtension - negativeExtension) / 2;

  return {
    center,
    length,
    negativeEdge: -wall.length / 2 - negativeExtension,
    positiveEdge: wall.length / 2 + positiveExtension,
  };
}

export const roomAConnection = {
  id: "to-room-b",
  roomId: "B",
  center: [1.55, 1.65, ROOM_A_BACK_Z] as Vec3,
  openingWidth: 2.4,
  corridorLength: 1.3,
  status: "connected" as const,
};

export function getWayfindingFontSize(
  label: string,
  maxWidth: number,
  preferredFontSize: number,
) {
  const estimatedWidth = label.length * preferredFontSize * 0.72;

  if (estimatedWidth <= maxWidth) return preferredFontSize;
  return Math.max(0.12, maxWidth / (label.length * 0.72));
}

export const roomAWayfindingSign = {
  label: "ROOM B",
  position: [roomAConnection.center[0], 3.85, -4.316] as Vec3,
  rotationY: 0,
  preferredFontSize: 0.17,
  maxWidth: 1.8,
  textDepth: 0.014,
  textLayerCount: 5,
  textSideOutlineWidth: 0.004,
  frontColor: "#eeeff2",
  sideColor: "#626973",
  linePosition: [roomAConnection.center[0], 3.529, -4.307] as Vec3,
  lineWidth: roomAConnection.openingWidth,
  lineHousingHeight: 0.032,
  lineHousingDepth: 0.012,
  lineFaceHeight: 0.012,
  lineFaceDepth: 0.002,
};

// 룸 A는 한 작품용 피처 벽과 다음 방으로 이어질 개구부만 변주한 절제된 직사각형 평면입니다.
const openingLeft = roomAConnection.center[0] - roomAConnection.openingWidth / 2;
const openingRight = roomAConnection.center[0] + roomAConnection.openingWidth / 2;
const featureX = (openingLeft - halfWidthA) / 2;
export const roomAWalls: WallSegment[] = [
  {
    id: "front",
    position: [0, ROOM_A_HEIGHT / 2, ROOM_A_FRONT_Z],
    length: ROOM_A_WIDTH,
    rotationY: 0,
    color: ROOM_A_MATERIALS.mainWall.color,
    interiorSign: -1,
  },
  {
    id: "right",
    position: [halfWidthA, ROOM_A_HEIGHT / 2, ROOM_A_CENTER_Z],
    length: ROOM_A_DEPTH,
    rotationY: Math.PI / 2,
    color: ROOM_A_MATERIALS.secondaryWall.color,
    interiorSign: -1,
  },
  {
    id: "back-feature",
    position: [featureX, ROOM_A_HEIGHT / 2, ROOM_A_BACK_Z],
    length: halfWidthA + openingLeft,
    rotationY: 0,
    color: ROOM_A_MATERIALS.mainWall.color,
    interiorSign: 1,
    moldingPositiveExtension: 0,
  },
  {
    id: "back-return",
    position: [(openingRight + halfWidthA) / 2, ROOM_A_HEIGHT / 2, ROOM_A_BACK_Z],
    length: halfWidthA - openingRight,
    rotationY: 0,
    color: ROOM_A_MATERIALS.mainWall.color,
    interiorSign: 1,
    moldingNegativeExtension: 0,
  },
  {
    id: "left",
    position: [-halfWidthA, ROOM_A_HEIGHT / 2, ROOM_A_CENTER_Z],
    length: ROOM_A_DEPTH,
    rotationY: Math.PI / 2,
    color: ROOM_A_MATERIALS.secondaryWall.color,
    interiorSign: 1,
  },
  {
    id: "connector-left",
    position: [0.35, 2.1, -5.05],
    length: 1.3,
    rotationY: Math.PI / 2,
    color: ROOM_A_MATERIALS.mainWall.color,
    interiorSign: 1,
    kind: "connector",
    moldingNegativeExtension: 0,
    moldingPositiveExtension: 0,
  },
  {
    id: "connector-right",
    position: [2.75, 2.1, -5.05],
    length: 1.3,
    rotationY: Math.PI / 2,
    color: ROOM_A_MATERIALS.mainWall.color,
    interiorSign: -1,
    kind: "connector",
    moldingNegativeExtension: 0,
    moldingPositiveExtension: 0,
  },
];

export const galleryMoldingCorners = [
  {
    id: "a-b-room-a-left",
    position: [roomAConnection.center[0] - roomAConnection.openingWidth / 2, -4.4] as const,
    xSign: 1 as const,
    zSign: 1 as const,
    materialStyle: "roomA" as const,
  },
  {
    id: "a-b-room-a-right",
    position: [roomAConnection.center[0] + roomAConnection.openingWidth / 2, -4.4] as const,
    xSign: -1 as const,
    zSign: 1 as const,
    materialStyle: "roomA" as const,
  },
  {
    id: "a-b-room-b-left",
    position: [roomAConnection.center[0] - roomAConnection.openingWidth / 2, ROOM_B_FRONT_Z] as const,
    xSign: 1 as const,
    zSign: -1 as const,
    materialStyle: "roomA" as const,
  },
  {
    id: "a-b-room-b-right",
    position: [roomAConnection.center[0] + roomAConnection.openingWidth / 2, ROOM_B_FRONT_Z] as const,
    xSign: -1 as const,
    zSign: -1 as const,
    materialStyle: "roomA" as const,
  },
  {
    id: "b-c-room-b-front",
    position: [-4.65, -13.8] as const,
    xSign: 1 as const,
    zSign: -1 as const,
    materialStyle: "roomA" as const,
  },
  {
    id: "b-c-room-b-back",
    position: [-4.65, -16.8] as const,
    xSign: 1 as const,
    zSign: 1 as const,
    materialStyle: "roomA" as const,
  },
  {
    id: "b-c-room-c-front",
    position: [ROOM_C_RIGHT_X, -13.8] as const,
    xSign: -1 as const,
    zSign: -1 as const,
    materialStyle: "roomC" as const,
  },
  {
    id: "b-c-room-c-back",
    position: [ROOM_C_RIGHT_X, -16.8] as const,
    xSign: -1 as const,
    zSign: 1 as const,
    materialStyle: "roomC" as const,
  },
] as const;

export const roomAArtworkPlacements: ArtworkPlacement[] = [
  {
    id: "artwork-a-01",
    wallId: "back-feature",
    position: [featureX, 2.64, -4.28],
    rotationY: 0,
    height: 4.2,
    lightPosition: [featureX, ROOM_A_HEIGHT - 0.26, -1.65],
  },
  {
    id: "artwork-a-02",
    wallId: "left",
    position: [-(halfWidthA - 0.12), 1.96, 3.85],
    rotationY: Math.PI / 2,
    height: 2.3,
    lightPosition: [-4.15, ROOM_A_HEIGHT - 0.26, 3.85],
  },
  {
    id: "artwork-a-03",
    wallId: "left",
    position: [-(halfWidthA - 0.12), 1.96, -1.65],
    rotationY: Math.PI / 2,
    height: 2.3,
    lightPosition: [-4.15, ROOM_A_HEIGHT - 0.26, -1.65],
  },
  {
    id: "artwork-a-04",
    wallId: "right",
    position: [(halfWidthA - 0.12), 1.89, 4.3],
    rotationY: -Math.PI / 2,
    height: 2,
    lightPosition: [4.15, ROOM_A_HEIGHT - 0.26, 4.3],
  },
  {
    id: "artwork-a-05",
    wallId: "right",
    position: [(halfWidthA - 0.12), 1.89, ROOM_A_CENTER_Z],
    rotationY: -Math.PI / 2,
    height: 2,
    lightPosition: [4.15, ROOM_A_HEIGHT - 0.26, ROOM_A_CENTER_Z],
  },
  {
    id: "artwork-a-06",
    wallId: "right",
    position: [(halfWidthA - 0.12), 1.89, -2.1],
    rotationY: -Math.PI / 2,
    height: 2,
    lightPosition: [4.15, ROOM_A_HEIGHT - 0.26, -2.1],
  },
  {
    id: "artwork-a-07",
    wallId: "front",
    position: [3.1, 2.09, ROOM_A_FRONT_Z - 0.12],
    rotationY: Math.PI,
    height: 2.5,
    lightPosition: [3.1, ROOM_A_HEIGHT - 0.26, 3.85],
  },
  {
    id: "artwork-a-08",
    wallId: "front",
    position: [-3.1, 1.96, ROOM_A_FRONT_Z - 0.12],
    rotationY: Math.PI,
    height: 2,
    lightPosition: [-3.1, ROOM_A_HEIGHT - 0.26, 3.85],
  },
];

// 벽 두께와 관람자 반경을 반영한 실제 보행 가능 영역입니다.
export const roomAWalkablePolygon: [number, number][] = [
  [-(halfWidthA - 0.45), ROOM_A_FRONT_Z - 0.45],
  [(halfWidthA - 0.45), ROOM_A_FRONT_Z - 0.45],
  [(halfWidthA - 0.45), -3.95],
  [2.35, -3.95],
  [2.35, -5.25],
  [0.75, -5.25],
  [0.75, -3.95],
  [-(halfWidthA - 0.45), -3.95],
];

const clearance = 0.28;
export const roomACollisionBlocks: Array<{
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}> = [{
  minX: ROOM_A_BENCH.x - ROOM_A_BENCH.width / 2 - clearance,
  maxX: ROOM_A_BENCH.x + ROOM_A_BENCH.width / 2 + clearance,
  minZ: ROOM_A_BENCH.z - ROOM_A_BENCH.depth / 2 - clearance,
  maxZ: ROOM_A_BENCH.z + ROOM_A_BENCH.depth / 2 + clearance,
}];

export const roomBCenter: Vec3 = [1.55, 0, -11.25];

export const roomBConnection = {
  id: "to-room-c",
  roomId: "C",
  center: [-4.65, 1.65, -15.3] as Vec3,
  openingWidth: 3,
  corridorLength: 1.25,
  side: "left" as const,
  status: "connected" as const,
};

export function getRoomIdAt(x: number, z: number): "A" | "B" | "C" {
  if (x < ROOM_C_RIGHT_X && z < ROOM_C_FRONT_Z && z > ROOM_C_BACK_Z) return "C";
  return z < ROOM_B_FRONT_Z ? "B" : "A";
}

// 룸 B는 ROOM A와 연결되고 작품 5 뒤쪽에 ROOM C용 임시 통로를 둔 직사각형 초안입니다.
export const roomBWalls: WallSegment[] = [
  {
    id: "room-b-front-left",
    position: [-2.15, 2.1, -5.7],
    length: 5,
    rotationY: 0,
    color: GALLERY_SURFACE_COLORS.frontWall,
    interiorSign: -1,
    moldingPositiveExtension: 0,
  },
  {
    id: "room-b-front-right",
    position: [5.25, 2.1, -5.7],
    length: 5,
    rotationY: 0,
    color: GALLERY_SURFACE_COLORS.frontWall,
    interiorSign: -1,
    moldingNegativeExtension: 0,
  },
  {
    id: "room-b-right",
    position: [7.75, 2.1, -11.25],
    length: ROOM_B_DEPTH,
    rotationY: Math.PI / 2,
    color: GALLERY_SURFACE_COLORS.sideWall,
    interiorSign: -1,
  },
  {
    id: "room-b-back",
    position: [1.55, 2.1, -16.8],
    length: ROOM_B_WIDTH,
    rotationY: 0,
    color: GALLERY_SURFACE_COLORS.backWall,
    interiorSign: 1,
    moldingNegativeExtension: 0,
  },
  {
    id: "room-b-left",
    position: [-4.65, 2.1, -9.75],
    length: 8.1,
    rotationY: Math.PI / 2,
    color: GALLERY_SURFACE_COLORS.sideWall,
    interiorSign: 1,
    moldingPositiveExtension: 0,
  },
  {
    id: "room-b-c-connector-front",
    position: [-5.275, 2.1, -13.8],
    length: roomBConnection.corridorLength + 0.1,
    rotationY: 0,
    color: GALLERY_SURFACE_COLORS.frontWall,
    interiorSign: -1,
    kind: "connector",
    moldingNegativeExtension: 0,
    moldingPositiveExtension: 0,
  },
  {
    id: "room-b-c-connector-back",
    position: [-5.275, 2.1, -16.8],
    length: roomBConnection.corridorLength + 0.1,
    rotationY: 0,
    color: GALLERY_SURFACE_COLORS.backWall,
    interiorSign: 1,
    kind: "connector",
    moldingNegativeExtension: 0,
    moldingPositiveExtension: 0,
  },
  {
    id: "room-b-partition",
    position: [1.55, 2.1, -10.2],
    length: 3.8,
    rotationY: 0,
    color: GALLERY_SURFACE_COLORS.sideWall,
    interiorSign: 1,
    kind: "partition",
    thickness: 0.32,
    hideMolding: true,
  },
];

export const roomBArtworkPlacements: ArtworkPlacement[] = [
  {
    id: "artwork-b-01",
    wallId: "room-b-back",
    position: [1.55, 1.9, -16.68],
    rotationY: 0,
    height: 2.45,
    lightPosition: [1.55, 4.02, -14.55],
  },
  {
    id: "artwork-b-02",
    wallId: "room-b-back",
    position: [-2.45, 1.68, -16.68],
    rotationY: 0,
    height: 1.35,
    lightPosition: [-2.45, 3.72, -14.6],
  },
  {
    id: "artwork-b-03",
    wallId: "room-b-back",
    position: [5.55, 1.68, -16.68],
    rotationY: 0,
    height: 1.35,
    lightPosition: [5.55, 3.72, -14.6],
  },
  {
    id: "artwork-b-04",
    wallId: "room-b-left",
    position: [-4.53, 1.76, -8.4],
    rotationY: Math.PI / 2,
    height: 1.55,
    lightPosition: [-2.5, 3.82, -8.4],
  },
  {
    id: "artwork-b-05",
    wallId: "room-b-left",
    position: [-4.53, 1.76, -11.8],
    rotationY: Math.PI / 2,
    height: 1.55,
    lightPosition: [-2.5, 3.82, -11.8],
  },
  {
    id: "artwork-b-06",
    wallId: "room-b-right",
    position: [7.63, 1.72, -9.25],
    rotationY: -Math.PI / 2,
    height: 1.8,
    lightPosition: [5.65, 3.76, -9.25],
  },
  {
    id: "artwork-b-07",
    wallId: "room-b-right",
    position: [7.63, 1.72, -13.25],
    rotationY: -Math.PI / 2,
    height: 1.8,
    lightPosition: [5.65, 3.76, -13.25],
  },
  {
    id: "artwork-b-08",
    wallId: "room-b-partition",
    position: [1.55, 1.88, -10],
    rotationY: 0,
    height: 2.05,
    lightPosition: [1.55, 3.94, -8.25],
  },
];

export const roomBWallQuote = {
  wallId: "room-b-front-left",
  lines: ["THE IMAGE LINGERS", "AFTER THE EYES", "HAVE MOVED ON."],
  position: [-2.15, 2.02, -5.784] as Vec3,
  rotationY: Math.PI,
  width: 2.4,
  fontSize: 0.15,
  lineHeight: 1.46,
  letterSpacing: 0.075,
  insetColor: "#637a8c",
  bevelColor: "#b4c0c8",
};

export const roomBWalkablePolygon: [number, number][] = [
  [-4.2, -6.15],
  [0.75, -6.15],
  [0.75, -5.1],
  [2.35, -5.1],
  [2.35, -6.15],
  [7.3, -6.15],
  [7.3, -16.35],
  [-5.45, -16.35],
  [-5.45, -14.25],
  [-4.2, -14.25],
];

export const roomBCollisionBlocks: Array<{
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}> = [
  {
    minX: -0.8,
    maxX: 3.9,
    minZ: -10.73,
    maxZ: -9.67,
  },
];

export const roomCCenter: Vec3 = [-11.3, 0, -15.3];

export const roomCWalls: WallSegment[] = [
  {
    id: "room-c-front",
    position: [roomCCenter[0], ROOM_C_HEIGHT / 2, ROOM_C_FRONT_Z],
    length: ROOM_C_WIDTH,
    rotationY: 0,
    color: ROOM_C_MATERIALS.wall.color,
    interiorSign: -1,
  },
  {
    id: "room-c-back",
    position: [roomCCenter[0], ROOM_C_HEIGHT / 2, ROOM_C_BACK_Z],
    length: ROOM_C_WIDTH,
    rotationY: 0,
    color: ROOM_C_MATERIALS.wall.color,
    interiorSign: 1,
  },
  {
    id: "room-c-left",
    position: [-16.7, ROOM_C_HEIGHT / 2, roomCCenter[2]],
    length: ROOM_C_DEPTH,
    rotationY: Math.PI / 2,
    color: ROOM_C_MATERIALS.wall.color,
    interiorSign: 1,
  },
  {
    id: "room-c-right-front",
    position: [ROOM_C_RIGHT_X, ROOM_C_HEIGHT / 2, -12],
    length: 3.6,
    rotationY: Math.PI / 2,
    color: ROOM_C_MATERIALS.wall.color,
    interiorSign: -1,
    moldingPositiveExtension: 0,
  },
  {
    id: "room-c-right-back",
    position: [ROOM_C_RIGHT_X, ROOM_C_HEIGHT / 2, -18.6],
    length: 3.6,
    rotationY: Math.PI / 2,
    color: ROOM_C_MATERIALS.wall.color,
    interiorSign: -1,
    moldingNegativeExtension: 0,
  },
];

export const roomCArtworkPlacements: ArtworkPlacement[] = [
  {
    id: "artwork-c-01",
    wallId: "room-c-left",
    position: [-16.58, 1.95, -15.3],
    rotationY: Math.PI / 2,
    height: 2.65,
    lightPosition: [-14.55, 4.62, -15.3],
  },
  {
    id: "artwork-c-02",
    wallId: "room-c-back",
    position: [-13.4, 1.78, -20.28],
    rotationY: 0,
    height: 1.8,
    lightPosition: [-13.4, 4.42, -18.25],
  },
  {
    id: "artwork-c-03",
    wallId: "room-c-back",
    position: [-9.2, 1.78, -20.28],
    rotationY: 0,
    height: 1.8,
    lightPosition: [-9.2, 4.42, -18.25],
  },
  {
    id: "artwork-c-04",
    wallId: "room-c-right-back",
    position: [-6.02, 1.7, -18.6],
    rotationY: -Math.PI / 2,
    height: 1.35,
    lightPosition: [-8, 4.32, -18.6],
  },
  {
    id: "artwork-c-05",
    wallId: "room-c-front",
    position: [-14.4, 1.75, -10.32],
    rotationY: Math.PI,
    height: 1.5,
    lightPosition: [-14.4, 4.42, -12.2],
  },
  {
    id: "artwork-c-08",
    wallId: "room-c-front",
    position: [-11.3, 1.75, -10.32],
    rotationY: Math.PI,
    height: 1.5,
    lightPosition: [-11.3, 4.42, -12.2],
  },
  {
    id: "artwork-c-06",
    wallId: "room-c-front",
    position: [-8.2, 1.75, -10.32],
    rotationY: Math.PI,
    height: 1.5,
    lightPosition: [-8.2, 4.42, -12.2],
  },
  {
    id: "artwork-c-07",
    wallId: "room-c-right-front",
    position: [-6.02, 1.7, -12],
    rotationY: -Math.PI / 2,
    height: 1.35,
    lightPosition: [-8, 4.32, -12],
  },
];

export const roomCWalkablePolygon: [number, number][] = [
  [-16.25, -10.65],
  [-6.35, -10.65],
  [-6.35, -14.25],
  [-5, -14.25],
  [-5, -16.35],
  [-6.35, -16.35],
  [-6.35, -19.95],
  [-16.25, -19.95],
];

export const roomCCollisionBlocks: Array<{
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}> = [];

export const galleryWalkablePolygons = [
  roomAWalkablePolygon,
  roomBWalkablePolygon,
  roomCWalkablePolygon,
];
export const galleryCollisionBlocks = [
  ...roomACollisionBlocks,
  ...roomBCollisionBlocks,
  ...roomCCollisionBlocks,
];
