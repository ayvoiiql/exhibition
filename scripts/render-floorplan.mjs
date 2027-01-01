import sharp from 'sharp';
import fs from 'fs';
import path from 'path';

// 실제 좌표를 화면 좌표로 변환하는 함수 (Z가 작을수록 북쪽/위쪽)
// X 범위: -18 ~ +9 (27m)
// Z 범위: -22 ~ +6 (28m)
const width = 1600;
const height = 1700;
const originX = 140;
const originY = 140;
const scale = 50; // 1미터당 50픽셀

function toX(x) {
  return originX + (x + 18) * scale;
}
function toY(z) {
  return originY + (z + 22) * scale;
}

// 룸 A
// X: -5.4 ~ 5.4, Z: -4.4 ~ 4.4
// 통로 A-B: X: 0.35 ~ 2.75, Z: -5.7 ~ -4.4
// 룸 B
// X: -4.65 ~ 7.75, Z: -16.8 ~ -5.7
// 통로 B-C: X: -5.9 ~ -4.65, Z: -16.8 ~ -13.8
// 룸 C
// X: -16.7 ~ -5.9, Z: -20.4 ~ -10.2

const svg = `
<svg width="${width}" height="${height}" viewBox="0 0 ${width} ${height}" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <radialGradient id="bgGrad" cx="50%" cy="50%" r="70%">
      <stop offset="0%" stop-color="#141c26"/>
      <stop offset="100%" stop-color="#0a0f16"/>
    </radialGradient>
    <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
      <path d="M 50 0 L 0 0 0 50" fill="none" stroke="#1f2d3d" stroke-width="0.8" stroke-opacity="0.6"/>
      <path d="M 25 0 L 25 50 M 0 25 L 50 25" fill="none" stroke="#162230" stroke-width="0.4" stroke-dasharray="2,2"/>
    </pattern>
    <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
      <feGaussianBlur stdDeviation="3" result="blur" />
      <feComposite in="SourceGraphic" in2="blur" operator="over" />
    </filter>
  </defs>

  <!-- 배경 및 그리드 -->
  <rect width="${width}" height="${height}" fill="url(#bgGrad)"/>
  <rect width="${width}" height="${height}" fill="url(#grid)"/>

  <!-- 타이틀 헤더 -->
  <text x="100" y="70" font-family="'Segoe UI', Roboto, sans-serif" font-size="28" font-weight="700" fill="#f0f6fc" letter-spacing="1.5">가상 미술관 전체 2D 정밀 평면도 (GALLERY FLOOR PLAN)</text>
  <text x="100" y="100" font-family="'Segoe UI', Roboto, sans-serif" font-size="14" fill="#8b949e">실제 3D 전시장 좌표(scale: 1m = 50px) 기준 | Room A · Room B · Room C (총 24개 작품)</text>

  <!-- 방 바닥 영역 채우기 -->
  <!-- ROOM C 바닥 (화이트 미네랄 & 밝은 오크) -->
  <rect x="${toX(-16.7)}" y="${toY(-20.4)}" width="${10.8 * scale}" height="${10.2 * scale}" fill="#2a251e" stroke="none" fill-opacity="0.85"/>
  <!-- 통로 B-C 바닥 -->
  <rect x="${toX(-5.9)}" y="${toY(-16.8)}" width="${1.25 * scale}" height="${3.0 * scale}" fill="#232629" stroke="none"/>
  <!-- ROOM B 바닥 (월넛 우드) -->
  <rect x="${toX(-4.65)}" y="${toY(-16.8)}" width="${12.4 * scale}" height="${11.1 * scale}" fill="#201b17" stroke="none" fill-opacity="0.9"/>
  <!-- 통로 A-B 바닥 -->
  <rect x="${toX(0.35)}" y="${toY(-5.7)}" width="${2.4 * scale}" height="${1.3 * scale}" fill="#19222c" stroke="none"/>
  <!-- ROOM A 바닥 (네이비 & 슬레이트) -->
  <rect x="${toX(-5.4)}" y="${toY(-4.4)}" width="${10.8 * scale}" height="${8.8 * scale}" fill="#162332" stroke="none" fill-opacity="0.9"/>

  <!-- ROOM B 중앙 파티션 벽 -->
  <rect x="${toX(-0.35)}" y="${toY(-10.36)}" width="${3.8 * scale}" height="${0.32 * scale}" fill="#3c5d7d" stroke="#6b93b8" stroke-width="2"/>

  <!-- 벽체 테두리 (두꺼운 건축 벽 라인) -->
  <!-- ROOM C 벽체 -->
  <!-- 북벽 -->
  <line x1="${toX(-16.7)}" y1="${toY(-20.4)}" x2="${toX(-5.9)}" y2="${toY(-20.4)}" stroke="#ece2d3" stroke-width="8"/>
  <!-- 서벽(좌측 벽 - 초대형 메인작) -->
  <line x1="${toX(-16.7)}" y1="${toY(-20.4)}" x2="${toX(-16.7)}" y2="${toY(-10.2)}" stroke="#ece2d3" stroke-width="8"/>
  <!-- 남벽 -->
  <line x1="${toX(-16.7)}" y1="${toY(-10.2)}" x2="${toX(-5.9)}" y2="${toY(-10.2)}" stroke="#ece2d3" stroke-width="8"/>
  <!-- 동벽 북쪽단 -->
  <line x1="${toX(-5.9)}" y1="${toY(-20.4)}" x2="${toX(-5.9)}" y2="${toY(-16.8)}" stroke="#ece2d3" stroke-width="8"/>
  <!-- 동벽 남쪽단 -->
  <line x1="${toX(-5.9)}" y1="${toY(-13.8)}" x2="${toX(-5.9)}" y2="${toY(-10.2)}" stroke="#ece2d3" stroke-width="8"/>

  <!-- 통로 B-C 상하 벽 -->
  <line x1="${toX(-5.9)}" y1="${toY(-16.8)}" x2="${toX(-4.65)}" y2="${toY(-16.8)}" stroke="#5c7893" stroke-width="8"/>
  <line x1="${toX(-5.9)}" y1="${toY(-13.8)}" x2="${toX(-4.65)}" y2="${toY(-13.8)}" stroke="#5c7893" stroke-width="8"/>

  <!-- ROOM B 벽체 -->
  <!-- 북벽 -->
  <line x1="${toX(-4.65)}" y1="${toY(-16.8)}" x2="${toX(7.75)}" y2="${toY(-16.8)}" stroke="#5c7893" stroke-width="8"/>
  <!-- 동벽(우측) -->
  <line x1="${toX(7.75)}" y1="${toY(-16.8)}" x2="${toX(7.75)}" y2="${toY(-5.7)}" stroke="#5c7893" stroke-width="8"/>
  <!-- 남벽 우측단 -->
  <line x1="${toX(7.75)}" y1="${toY(-5.7)}" x2="${toX(2.75)}" y2="${toY(-5.7)}" stroke="#5c7893" stroke-width="8"/>
  <!-- 남벽 좌측단 -->
  <line x1="${toX(0.35)}" y1="${toY(-5.7)}" x2="${toX(-4.65)}" y2="${toY(-5.7)}" stroke="#5c7893" stroke-width="8"/>
  <!-- 서벽(좌측 남단) -->
  <line x1="${toX(-4.65)}" y1="${toY(-5.7)}" x2="${toX(-4.65)}" y2="${toY(-13.8)}" stroke="#5c7893" stroke-width="8"/>

  <!-- 통로 A-B 좌우 벽 -->
  <line x1="${toX(0.35)}" y1="${toY(-5.7)}" x2="${toX(0.35)}" y2="${toY(-4.4)}" stroke="#476c8c" stroke-width="8"/>
  <line x1="${toX(2.75)}" y1="${toY(-5.7)}" x2="${toX(2.75)}" y2="${toY(-4.4)}" stroke="#476c8c" stroke-width="8"/>

  <!-- ROOM A 벽체 -->
  <!-- 북벽 좌측 피처벽 -->
  <line x1="${toX(-5.4)}" y1="${toY(-4.4)}" x2="${toX(0.35)}" y2="${toY(-4.4)}" stroke="#476c8c" stroke-width="8"/>
  <!-- 북벽 우측단 -->
  <line x1="${toX(2.75)}" y1="${toY(-4.4)}" x2="${toX(5.4)}" y2="${toY(-4.4)}" stroke="#476c8c" stroke-width="8"/>
  <!-- 동벽(우측) -->
  <line x1="${toX(5.4)}" y1="${toY(-4.4)}" x2="${toX(5.4)}" y2="${toY(4.4)}" stroke="#476c8c" stroke-width="8"/>
  <!-- 남벽(입구 벽) -->
  <line x1="${toX(5.4)}" y1="${toY(4.4)}" x2="${toX(-5.4)}" y2="${toY(4.4)}" stroke="#476c8c" stroke-width="8"/>
  <!-- 서벽(좌측) -->
  <line x1="${toX(-5.4)}" y1="${toY(4.4)}" x2="${toX(-5.4)}" y2="${toY(-4.4)}" stroke="#476c8c" stroke-width="8"/>

  <!-- 룸 이름 라벨 배지 -->
  <!-- ROOM C -->
  <g transform="translate(${toX(-11.0)}, ${toY(-15.3)})">
    <rect x="-80" y="-30" width="160" height="60" rx="8" fill="#1b1713" stroke="#f6ead8" stroke-width="1.5" fill-opacity="0.9"/>
    <text x="0" y="-6" font-family="'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="700" fill="#f6ead8" text-anchor="middle">ROOM C</text>
    <text x="0" y="16" font-family="'Segoe UI', Roboto, sans-serif" font-size="12" fill="#c4b5a0" text-anchor="middle">밝은 오크 &amp; 미네랄</text>
  </g>

  <!-- ROOM B -->
  <g transform="translate(${toX(3.5)}, ${toY(-13.5)})">
    <rect x="-80" y="-30" width="160" height="60" rx="8" fill="#15191f" stroke="#8cb2d6" stroke-width="1.5" fill-opacity="0.9"/>
    <text x="0" y="-6" font-family="'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="700" fill="#8cb2d6" text-anchor="middle">ROOM B</text>
    <text x="0" y="16" font-family="'Segoe UI', Roboto, sans-serif" font-size="12" fill="#9dbcd8" text-anchor="middle">월넛 원목 마루</text>
  </g>

  <!-- ROOM A -->
  <g transform="translate(${toX(0)}, ${toY(0)})">
    <rect x="-80" y="-30" width="160" height="60" rx="8" fill="#0f1924" stroke="#5a8bb8" stroke-width="1.5" fill-opacity="0.9"/>
    <text x="0" y="-6" font-family="'Segoe UI', Roboto, sans-serif" font-size="16" font-weight="700" fill="#5a8bb8" text-anchor="middle">ROOM A</text>
    <text x="0" y="16" font-family="'Segoe UI', Roboto, sans-serif" font-size="12" fill="#7fa6cc" text-anchor="middle">클래식 딥 네이비</text>
  </g>

  <!-- 통로 표시 -->
  <!-- A to B 통로 화살표 -->
  <path d="M ${toX(1.55)} ${toY(-4.0)} L ${toX(1.55)} ${toY(-6.1)}" stroke="#e3b341" stroke-width="3" stroke-dasharray="4,4" marker-end="url(#arrow)"/>
  <text x="${toX(1.55) + 12}" y="${toY(-5.05)}" font-family="sans-serif" font-size="11" font-weight="600" fill="#e3b341">ROOM B 이동 통로</text>

  <!-- B to C 통로 화살표 -->
  <path d="M ${toX(-4.2)} ${toY(-15.3)} L ${toX(-6.3)} ${toY(-15.3)}" stroke="#e3b341" stroke-width="3" stroke-dasharray="4,4"/>
  <text x="${toX(-5.275)}" y="${toY(-15.6)}" font-family="sans-serif" font-size="11" font-weight="600" fill="#e3b341" text-anchor="middle">ROOM C 통로</text>

  <!-- ================= 작품 마커 (Artworks) ================= -->
  <!-- ROOM A (8점) -->
  <!-- A-01 (메인 피처) -->
  <rect x="${toX(-3.8)}" y="${toY(-4.4) - 2}" width="${2.55 * scale}" height="10" fill="#f0883e" rx="2"/>
  <text x="${toX(-2.525)}" y="${toY(-4.4) + 26}" font-family="monospace" font-size="13" font-weight="bold" fill="#ffa657" text-anchor="middle">★ A-01 (대표작)</text>

  <!-- A-02, A-03 (좌측) -->
  <rect x="${toX(-5.4) - 8}" y="${toY(1.3)}" width="10" height="${1.5 * scale}" fill="#58a6ff" rx="2"/>
  <text x="${toX(-5.4) + 18}" y="${toY(2.05) + 4}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff">A-02</text>

  <rect x="${toX(-5.4) - 8}" y="${toY(-2.45)}" width="10" height="${1.5 * scale}" fill="#58a6ff" rx="2"/>
  <text x="${toX(-5.4) + 18}" y="${toY(-1.7) + 4}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff">A-03</text>

  <!-- A-04, A-05, A-06 (우측) -->
  <rect x="${toX(5.4) - 2}" y="${toY(1.9)}" width="10" height="${1.3 * scale}" fill="#58a6ff" rx="2"/>
  <text x="${toX(5.4) - 16}" y="${toY(2.55) + 4}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="end">A-04</text>

  <rect x="${toX(5.4) - 2}" y="${toY(-0.65)}" width="10" height="${1.3 * scale}" fill="#58a6ff" rx="2"/>
  <text x="${toX(5.4) - 16}" y="${toY(0) + 4}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="end">A-05</text>

  <rect x="${toX(5.4) - 2}" y="${toY(-3.2)}" width="10" height="${1.3 * scale}" fill="#58a6ff" rx="2"/>
  <text x="${toX(5.4) - 16}" y="${toY(-2.55) + 4}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="end">A-06</text>

  <!-- A-07, A-08 (남벽/입구) -->
  <rect x="${toX(1.3)}" y="${toY(4.4) - 8}" width="${2.0 * scale}" height="10" fill="#58a6ff" rx="2"/>
  <text x="${toX(2.3)}" y="${toY(4.4) - 16}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="middle">A-07</text>

  <rect x="${toX(-3.0)}" y="${toY(4.4) - 8}" width="${1.6 * scale}" height="10" fill="#58a6ff" rx="2"/>
  <text x="${toX(-2.2)}" y="${toY(4.4) - 16}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="middle">A-08</text>

  <!-- ROOM B (8점) -->
  <!-- B-01 (메인), B-02, B-03 (북벽) -->
  <rect x="${toX(0.35)}" y="${toY(-16.8) - 2}" width="${2.4 * scale}" height="10" fill="#f0883e" rx="2"/>
  <text x="${toX(1.55)}" y="${toY(-16.8) + 24}" font-family="monospace" font-size="13" font-weight="bold" fill="#ffa657" text-anchor="middle">★ B-01 (메인)</text>

  <rect x="${toX(-3.1)}" y="${toY(-16.8) - 2}" width="${1.3 * scale}" height="10" fill="#58a6ff" rx="2"/>
  <text x="${toX(-2.45)}" y="${toY(-16.8) + 22}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="middle">B-02</text>

  <rect x="${toX(4.9)}" y="${toY(-16.8) - 2}" width="${1.3 * scale}" height="10" fill="#58a6ff" rx="2"/>
  <text x="${toX(5.55)}" y="${toY(-16.8) + 22}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="middle">B-03</text>

  <!-- B-04, B-05 (좌측벽) -->
  <rect x="${toX(-4.65) - 8}" y="${toY(-9.15)}" width="10" height="${1.5 * scale}" fill="#58a6ff" rx="2"/>
  <text x="${toX(-4.65) + 18}" y="${toY(-8.4) + 4}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff">B-04</text>

  <rect x="${toX(-4.65) - 8}" y="${toY(-12.55)}" width="10" height="${1.5 * scale}" fill="#58a6ff" rx="2"/>
  <text x="${toX(-4.65) + 18}" y="${toY(-11.8) + 4}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff">B-05</text>

  <!-- B-06, B-07 (우측벽) -->
  <rect x="${toX(7.75) - 2}" y="${toY(-10.15)}" width="10" height="${1.8 * scale}" fill="#58a6ff" rx="2"/>
  <text x="${toX(7.75) - 16}" y="${toY(-9.25) + 4}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="end">B-06</text>

  <rect x="${toX(7.75) - 2}" y="${toY(-14.15)}" width="10" height="${1.8 * scale}" fill="#58a6ff" rx="2"/>
  <text x="${toX(7.75) - 16}" y="${toY(-13.25) + 4}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="end">B-07</text>

  <!-- B-08 (중앙 파티션) -->
  <rect x="${toX(0.55)}" y="${toY(-10.2) + 2}" width="${2.0 * scale}" height="8" fill="#f0883e" rx="2"/>
  <text x="${toX(1.55)}" y="${toY(-10.2) + 28}" font-family="monospace" font-size="12" font-weight="bold" fill="#ffa657" text-anchor="middle">★ B-08 (파티션)</text>

  <!-- ROOM C (8점) -->
  <!-- C-01 (서벽 초대형 메인작) -->
  <rect x="${toX(-16.7) - 2}" y="${toY(-16.6)}" width="12" height="${2.6 * scale}" fill="#f0883e" rx="2"/>
  <text x="${toX(-16.7) + 22}" y="${toY(-15.3) + 5}" font-family="monospace" font-size="14" font-weight="bold" fill="#ffa657">★ C-01 (초대형 대표작)</text>

  <!-- C-02, C-03 (북벽) -->
  <rect x="${toX(-14.3)}" y="${toY(-20.4) - 2}" width="${1.8 * scale}" height="10" fill="#58a6ff" rx="2"/>
  <text x="${toX(-13.4)}" y="${toY(-20.4) + 22}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="middle">C-02</text>

  <rect x="${toX(-10.1)}" y="${toY(-20.4) - 2}" width="${1.8 * scale}" height="10" fill="#58a6ff" rx="2"/>
  <text x="${toX(-9.2)}" y="${toY(-20.4) + 22}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="middle">C-03</text>

  <!-- C-04, C-07 (동벽 북/남) -->
  <rect x="${toX(-5.9) - 8}" y="${toY(-19.3)}" width="10" height="${1.4 * scale}" fill="#58a6ff" rx="2"/>
  <text x="${toX(-5.9) - 16}" y="${toY(-18.6) + 4}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="end">C-04</text>

  <rect x="${toX(-5.9) - 8}" y="${toY(-12.7)}" width="10" height="${1.4 * scale}" fill="#58a6ff" rx="2"/>
  <text x="${toX(-5.9) - 16}" y="${toY(-12.0) + 4}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="end">C-07</text>

  <!-- C-05, C-08, C-06 (남벽) -->
  <rect x="${toX(-15.15)}" y="${toY(-10.2) - 8}" width="${1.5 * scale}" height="10" fill="#58a6ff" rx="2"/>
  <text x="${toX(-14.4)}" y="${toY(-10.2) - 16}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="middle">C-05</text>

  <rect x="${toX(-12.05)}" y="${toY(-10.2) - 8}" width="${1.5 * scale}" height="10" fill="#58a6ff" rx="2"/>
  <text x="${toX(-11.3)}" y="${toY(-10.2) - 16}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="middle">C-08</text>

  <rect x="${toX(-8.95)}" y="${toY(-10.2) - 8}" width="${1.5 * scale}" height="10" fill="#58a6ff" rx="2"/>
  <text x="${toX(-8.2)}" y="${toY(-10.2) - 16}" font-family="monospace" font-size="12" font-weight="bold" fill="#79c0ff" text-anchor="middle">C-06</text>

  <!-- 관람 시작점 (입구 마커) -->
  <g transform="translate(${toX(0)}, ${toY(5.2)})">
    <polygon points="0,-16 -12,8 12,8" fill="#2ea043"/>
    <text x="0" y="24" font-family="'Segoe UI', Roboto, sans-serif" font-size="13" font-weight="700" fill="#3fb950" text-anchor="middle">ENTRANCE (관람 시작 지점)</text>
  </g>

  <!-- 범례 (Legend) -->
  <g transform="translate(100, ${height - 90})">
    <rect x="0" y="0" width="820" height="55" rx="6" fill="#161b22" stroke="#30363d"/>
    <rect x="25" y="22" width="20" height="12" fill="#f0883e" rx="2"/>
    <text x="55" y="32" font-family="sans-serif" font-size="13" fill="#f0f6fc">각 방의 메인/대표 작품 (피처벽)</text>

    <rect x="280" y="22" width="20" height="12" fill="#58a6ff" rx="2"/>
    <text x="310" y="32" font-family="sans-serif" font-size="13" fill="#f0f6fc">일반 전시 작품 (총 24점)</text>

    <line x1="520" y1="28" x2="560" y2="28" stroke="#e3b341" stroke-width="2" stroke-dasharray="4,4"/>
    <text x="575" y="32" font-family="sans-serif" font-size="13" fill="#f0f6fc">관람 권장 이동 동선</text>
  </g>

  <!-- 방위계 -->
  <g transform="translate(${width - 120}, 90)">
    <circle cx="0" cy="0" r="30" fill="#161b22" stroke="#30363d"/>
    <path d="M 0 -22 L 8 4 L 0 0 L -8 4 Z" fill="#f85149"/>
    <path d="M 0 22 L 8 -4 L 0 0 L -8 -4 Z" fill="#8b949e"/>
    <text x="0" y="-26" font-family="sans-serif" font-size="12" font-weight="bold" fill="#f85149" text-anchor="middle">N</text>
  </g>
</svg>
`;

async function main() {
  const outputPath = 'C:/Users/bests/.gemini/antigravity-ide/brain/f2662ccb-10e9-4b9a-8ab7-af2e09a69f6e/gallery_floorplan_exact.png';
  await sharp(Buffer.from(svg))
    .png()
    .toFile(outputPath);
  console.log('Saved floor plan image to:', outputPath);
}

main().catch(console.error);
