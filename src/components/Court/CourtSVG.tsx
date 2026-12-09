import React, { useState, useEffect, useId, useLayoutEffect, useRef, forwardRef } from 'react';
import type { CourtConfig } from '../../types/court';
import {
  logoPlacement, logoBox, threePointLine, tennisLayout, pickleballLayout, multiSportPickleball,
  badmintonLayout, attackLineDist, futsalLayout, handballLayout, hockeyLayout, shuffleboardScale,
} from '../../utils/courtData';

interface Props {
  config: CourtConfig;
  width?: number;
  height?: number;
  /** Omit the clickable info markers (for images in emails and PDFs). */
  hideHotspots?: boolean;
}

interface HotspotDef {
  id: string;
  svgX: number;
  svgY: number;
  title: string;
  lines: string[];
  tipDir: 'right' | 'left';
}

const PADDING = 64;
const TIP_W = 188;
const TIP_H = 62;
const MARKER_R = 6;

export const CourtSVG = forwardRef<SVGSVGElement, Props>(function CourtSVG({ config, width = 800, height = 560, hideHotspots = false }, ref) {
  const { type, dimensions, colors, selectedAccessories, surfaceFinish } = config;
  const cW = dimensions.width;   // court width  (feet)
  const cL = dimensions.length;  // court length (feet)

  const availW = width  - PADDING * 2;
  const availH = height - PADDING * 2;
  const scale  = Math.min(availW / cL, availH / cW);

  const svgCW = cL * scale; // SVG width  (px)
  const svgCH = cW * scale; // SVG height (px)

  const ox = (width  - svgCW) / 2; // canvas origin X
  const oy = (height - svgCH) / 2; // canvas origin Y

  // Convert court-feet → SVG pixel props
  const rp = (x: number, y: number, w: number, h: number) => ({
    x:      ox + x * scale,
    y:      oy + y * scale,
    width:  w  * scale,
    height: h  * scale,
  });

  const lp = (x1: number, y1: number, x2: number, y2: number) => ({
    x1: ox + x1 * scale,
    y1: oy + y1 * scale,
    x2: ox + x2 * scale,
    y2: oy + y2 * scale,
  });

  const px = (x: number) => ox + x * scale;
  const py = (y: number) => oy + y * scale;

  // Out-of-bounds border strip (8 ft, or as much as fits while leaving a
  // band of lawn outside it for the dimension lines)
  const pad = Math.max(10, Math.min(8 * scale, ox - 26, oy - 26));

  // Line props without fill so spread doesn't conflict with explicit fill attrs
  const ls = { stroke: colors.lines, strokeWidth: Math.max(1.5, scale * 0.08) };

  const hasAcc = (id: string) => selectedAccessories.includes(id as never);
  const showLogo = hasAcc('custom-logo') && !!config.logo;

  // Pattern ids must be unique per instance: several copies of this SVG can be
  // on the page (preview, phone strip, email capture) and url(#id) resolves to
  // the first match, even if that copy is hidden.
  const uid = useId().replace(/:/g, '');
  const finishId = `surface-finish-${uid}`;
  const lawnId = `lawn-${uid}`;
  const revealId = `reveal-${uid}`;
  // Markings are clipped to the court so they never spill onto the border on
  // small custom sizes (the inline hockey rink has rounded corners)
  const courtClipId = `court-${uid}`;
  const clip = `url(#${courtClipId})`;
  const rinkR = Math.min(cW, 28) * 0.5;

  // When the sport changes, sweep the new court in from left to right. The
  // clip rect's base width is the full court, so a serialized copy (email/PDF
  // capture) always shows everything; only the running animation hides part.
  // fill="remove" hands back to the base width afterwards, so later size
  // changes are never clipped by a stale animated value.
  const revealRef = useRef<SVGAnimateElement>(null);
  useLayoutEffect(() => {
    if (hideHotspots) return;
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    revealRef.current?.beginElement?.();
  }, [type, hideHotspots]);

  // ─── HOTSPOT STATE ────────────────────────────────────────────────────────
  const [activeHotspot, setActiveHotspot] = useState<string | null>(null);
  useEffect(() => { setActiveHotspot(null); }, [type]);

  // ─── HOTSPOT DEFINITIONS ─────────────────────────────────────────────────
  const getHotspots = (): HotspotDef[] => {
    switch (type) {
      case 'basketball': {
        const keyW    = 16;
        const keyLen  = 19;
        const { basketX, r: r3pt, corner, breakX } = threePointLine(cW);
        const ftY     = cW / 2;
        return [
          {
            id: 'key', title: 'Paint (Key Area)',
            svgX: px(keyLen * 0.32), svgY: py(ftY - keyW * 0.32),
            lines: [`${keyW} ft wide · ${keyLen} ft deep`, 'Restricted scoring zone'],
            tipDir: 'right',
          },
          {
            id: 'ft', title: 'Free Throw Line',
            svgX: px(keyLen + 2), svgY: py(ftY - 9),
            lines: ['15 ft from the backboard', 'Uncontested shot on fouls'],
            tipDir: 'right',
          },
          {
            id: '3pt', title: 'Three-Point Arc',
            svgX: px(basketX + r3pt * 0.55), svgY: py(ftY - corner * 0.55),
            lines: ['23.75 ft radius from basket', '22 ft straight at the corners'],
            tipDir: 'right',
          },
          {
            id: 'arc-break', title: 'Corner Three',
            svgX: px(breakX * 0.6), svgY: py(ftY - corner + 2.5),
            lines: ['Straight segment at 22 ft', 'Shortest three-point shot'],
            tipDir: 'right',
          },
          {
            id: 'center', title: 'Center Circle',
            svgX: px(cL / 2), svgY: py(ftY - 9),
            lines: ['12 ft diameter jump circle', 'Opens each quarter / period'],
            tipDir: 'left',
          },
        ];
      }

      case 'tennis': {
        const { offX, offY, singlesW, sOff, svc } = tennisLayout(cL, cW);
        const halfW    = cW / 2;
        return [
          {
            id: 'net', title: 'Net',
            svgX: px(cL / 2), svgY: py(offY + (sOff - offY) * 0.45),
            lines: ['3 ft high at center', '3.5 ft high at the posts'],
            tipDir: 'left',
          },
          {
            id: 'svc-box', title: 'Service Box',
            svgX: px(cL / 2 - svc / 2), svgY: py(sOff + singlesW * 0.25),
            lines: ['Serve must land here', '21 ft from the net'],
            tipDir: 'right',
          },
          {
            id: 'alley', title: 'Doubles Alley',
            svgX: px(offX + (cL / 2 - offX) * 0.44), svgY: py(offY + (sOff - offY) * 0.4),
            lines: ['4.5 ft wide side strip', 'Active in doubles play only'],
            tipDir: 'right',
          },
          {
            id: 'baseline', title: 'Baseline',
            svgX: px(offX + 4), svgY: py(halfW - singlesW * 0.25),
            lines: ['Back court boundary', '39 ft from the net'],
            tipDir: 'right',
          },
        ];
      }

      case 'pickleball': {
        const { playL, playW, offX, offY, nvz } = pickleballLayout(cL, cW);
        const netX  = cL / 2;
        return [
          {
            id: 'kitchen', title: 'Kitchen (NVZ)',
            svgX: px(netX - nvz * 0.5), svgY: py(offY + playW * 0.28),
            lines: ['7 ft no-volley zone from net', 'Must let ball bounce here'],
            tipDir: 'right',
          },
          {
            id: 'net', title: 'Net',
            svgX: px(netX), svgY: py(offY + playW * 0.15),
            lines: ['34 in high at center', '36 in high at the posts'],
            tipDir: 'left',
          },
          {
            id: 'service', title: 'Service Area',
            svgX: px(offX + (playL / 2 - nvz) * 0.45), svgY: py(offY + playW * 0.78),
            lines: ['Serve cross-court diagonally', 'Ball must clear the kitchen'],
            tipDir: 'right',
          },
          {
            id: 'centerline', title: 'Center Line',
            svgX: px(offX + playL * 0.85), svgY: py(offY + playW * 0.5),
            lines: ['Splits each half lengthwise', 'Determines service box sides'],
            tipDir: 'left',
          },
        ];
      }

      case 'multi-sport': {
        const keyLen  = 19;
        const keyW    = 16;
        const pkl     = multiSportPickleball(cL, cW);
        return [
          {
            id: 'bball-key', title: 'Basketball Key',
            svgX: px(keyLen * 0.35), svgY: py(cW / 2 - keyW * 0.32),
            lines: [`${keyW}×${keyLen} ft paint zone`, 'NBA-standard dimensions'],
            tipDir: 'right',
          },
          {
            id: 'pkl-court', title: 'Pickleball Courts',
            svgX: px(pkl.xs[0] + pkl.len * 0.3), svgY: py(pkl.y + 2),
            lines: ['20×44 ft USAPA standard', `${pkl.xs.length === 2 ? '2 courts' : '1 court'} overlaid in yellow`],
            tipDir: 'right',
          },
          {
            id: 'center', title: 'Center Circle',
            svgX: px(cL / 2), svgY: py(cW / 2 - 9),
            lines: ['12 ft jump-ball circle', 'Shared basketball marking'],
            tipDir: 'left',
          },
        ];
      }
      case 'volleyball': {
        const midX = cL / 2, midY = cW / 2;
        return [
          { id: 'net', title: 'Net', svgX: px(midX), svgY: py(cW * 0.15), tipDir: 'left',
            lines: ['7 ft 11⅝ in high for men', '7 ft 4⅛ in for women'] },
          { id: 'attack', title: 'Attack Line', svgX: px(midX - attackLineDist(cL)), svgY: py(midY + cW * 0.2), tipDir: 'right',
            lines: ['10 ft (3 m) from the net', 'Back-row hitters stay behind it'] },
          { id: 'endline', title: 'End Line', svgX: px(2), svgY: py(midY), tipDir: 'right',
            lines: ['Serve from behind this line', '30 ft from the net'] },
        ];
      }

      case 'badminton': {
        const { offX, offY, doubles, singlesW, sOff, shortSvc } = badmintonLayout(cL, cW);
        const spots: HotspotDef[] = [
          { id: 'net', title: 'Net', svgX: px(cL / 2), svgY: py(cW * 0.5), tipDir: 'left',
            lines: ['5 ft high at center', '5 ft 1 in at the posts'] },
          { id: 'short-svc', title: 'Short Service Line', svgX: px(cL / 2 - shortSvc), svgY: py(sOff + singlesW * 0.3), tipDir: 'right',
            lines: ['6.5 ft from the net', 'Serves must land past it'] },
        ];
        if (doubles) spots.push({ id: 'alley', title: 'Doubles Alley', svgX: px(offX + (cL / 2 - offX) * 0.44), svgY: py((offY + sOff) / 2), tipDir: 'right',
          lines: ['1.5 ft strip on each side', 'In play for doubles only'] });
        return spots;
      }

      case 'futsal': {
        const midX = cL / 2, midY = cW / 2;
        const { penR } = futsalLayout(cL, cW);
        return [
          { id: 'penalty', title: 'Penalty Area', svgX: px(penR * 0.55), svgY: py(midY - 6), tipDir: 'right',
            lines: ['Goalkeeper may handle the ball', 'Fouls here give a penalty kick'] },
          { id: 'center', title: 'Center Circle', svgX: px(midX), svgY: py(midY - futsalLayout(cL, cW).centerR), tipDir: 'left',
            lines: ['10 ft (3 m) radius', 'Kick-off from the center mark'] },
          { id: 'goal', title: 'Goal', svgX: px(cL - 1), svgY: py(midY + 7), tipDir: 'left',
            lines: ['10 × 6.5 ft (3 × 2 m)', 'Smaller than outdoor soccer'] },
        ];
      }

      case 'inline-hockey': {
        const midX = cL / 2, midY = cW / 2;
        const { goalLineX, centerR } = hockeyLayout(cL, cW);
        return [
          { id: 'goal-line', title: 'Goal Line', svgX: px(goalLineX), svgY: py(cW * 0.22), tipDir: 'right',
            lines: ['11 ft from the end boards', 'Puck must fully cross to score'] },
          { id: 'center', title: 'Center Face-off', svgX: px(midX), svgY: py(midY - centerR), tipDir: 'left',
            lines: ['Face-off starts each period', 'and restarts after goals'] },
          { id: 'crease', title: 'Goal Crease', svgX: px(cL - goalLineX - 3), svgY: py(midY), tipDir: 'left',
            lines: ["Goalie's protected area", 'In front of each goal'] },
        ];
      }

      case 'handball': {
        const midX = cL / 2, midY = cW / 2;
        const { goalAreaR, freeThrowR } = handballLayout(cL, cW);
        return [
          { id: 'goal-area', title: 'Goal Area (6 m)', svgX: px(goalAreaR), svgY: py(midY - 3), tipDir: 'right',
            lines: ['19.7 ft (6 m) from the goal', 'Only the goalkeeper may enter'] },
          { id: 'free-throw', title: 'Free-Throw Line (9 m)', svgX: px(freeThrowR), svgY: py(midY + 3), tipDir: 'right',
            lines: ['Dashed line 29.5 ft out', 'Free throws are taken from here'] },
          { id: 'center', title: 'Center Line', svgX: px(midX), svgY: py(cW * 0.2), tipDir: 'left',
            lines: ['Throw-off starts play', 'and restarts after each goal'] },
        ];
      }

      case 'bocce-ball': {
        const midX = cL / 2, midY = cW / 2;
        return [
          { id: 'pallino', title: 'Pallino', svgX: px(midX + cL * 0.06), svgY: py(midY), tipDir: 'left',
            lines: ['Small target ball thrown first', 'Closest balls to it score'] },
          { id: 'foul', title: 'Foul Lines', svgX: px(cL * 0.25), svgY: py(cW * 0.3), tipDir: 'right',
            lines: ['Throw from behind these', 'Dashed lines at each quarter'] },
          { id: 'center', title: 'Center Line', svgX: px(midX), svgY: py(cW * 0.2), tipDir: 'left',
            lines: ['Pallino must pass this line', 'Splits the lane in half'] },
        ];
      }

      case 'shuffleboard':
        return [
          { id: 'scoring', title: 'Scoring Triangle', svgX: px(9.5 * shuffleboardScale(cL)), svgY: py(cW / 2), tipDir: 'right',
            lines: ['Zones score 10, 8 and 7', 'Discs must sit fully inside'] },
          { id: 'dead-zone', title: 'Dead Zone', svgX: px(cL / 2), svgY: py(cW / 2), tipDir: 'left',
            lines: ['Center 10 ft of the court', 'Discs stopping here are removed'] },
        ];

      case 'four-square':
        return [
          { id: 'squares', title: 'Four Squares', svgX: px(cL * 0.25), svgY: py(cW * 0.25), tipDir: 'right',
            lines: ['Four equal squares', 'Players move up toward the King'] },
          { id: 'king', title: "King's Square", svgX: px(cL * 0.75), svgY: py(cW * 0.75), tipDir: 'left',
            lines: ['The King serves from here', 'Ball must bounce in another square'] },
        ];

      default:
        return [];
    }
  };

  // ─── HOTSPOT RENDER ──────────────────────────────────────────────────────
  const renderHotspots = () => {
    const hotspots = getHotspots();
    const FONT = 'Inter, system-ui, sans-serif';

    return hotspots.map((h) => {
      const isActive = activeHotspot === h.id;

      // Tooltip top-left corner
      let tx = h.svgX + MARKER_R + 10;
      let ty = h.svgY - TIP_H / 2;
      if (h.tipDir === 'left') tx = h.svgX - MARKER_R - 10 - TIP_W;
      tx = Math.max(4, Math.min(width - TIP_W - 4, tx));
      ty = Math.max(4, Math.min(height - TIP_H - 4, ty));

      return (
        <g key={h.id}>
          {/* Pulse ring */}
          <circle cx={h.svgX} cy={h.svgY} r={MARKER_R} fill="none" stroke="#ec4899" strokeWidth={1.5}>
            <animate attributeName="r"       values={`${MARKER_R};${MARKER_R + 8};${MARKER_R}`} dur="2.4s" repeatCount="3" fill="freeze" />
            <animate attributeName="opacity" values="0.6;0;0.6"                                  dur="2.4s" repeatCount="3" fill="freeze" />
          </circle>

          {/* Marker */}
          <circle
            cx={h.svgX} cy={h.svgY} r={MARKER_R}
            fill={isActive ? '#be185d' : '#ec4899'}
            fillOpacity={isActive ? 1 : 0.8}
            stroke="white" strokeWidth={1.2}
            style={{ cursor: 'pointer' }}
            onClick={() => setActiveHotspot(isActive ? null : h.id)}
          />
          <text
            x={h.svgX} y={h.svgY + 0.5}
            textAnchor="middle" dominantBaseline="middle"
            fill="white" fontSize={8} fontWeight="bold" fontFamily={FONT}
            style={{ pointerEvents: 'none', userSelect: 'none' }}
          >
            i
          </text>

          {/* Tooltip */}
          {isActive && (
            <g>
              {/* Drop shadow */}
              <rect x={tx + 3} y={ty + 3} width={TIP_W} height={TIP_H} rx={7} fill="black" opacity={0.25} />
              {/* Box */}
              <rect x={tx} y={ty} width={TIP_W} height={TIP_H} rx={7}
                fill="#0f172a" fillOpacity={0.97} stroke="#ec4899" strokeWidth={1.2} />
              {/* Pink top accent */}
              <rect x={tx} y={ty} width={TIP_W} height={3} rx={0}
                fill="#ec4899" opacity={0.6}
                style={{ borderTopLeftRadius: 7, borderTopRightRadius: 7 }}
              />
              {/* Title */}
              <text x={tx + 12} y={ty + 18} fill="#f9fafb" fontSize={11} fontWeight="700" fontFamily={FONT}>
                {h.title}
              </text>
              {/* Body lines */}
              {h.lines.map((line, i) => (
                <text key={i} x={tx + 12} y={ty + 33 + i * 14} fill="#94a3b8" fontSize={10} fontFamily={FONT}>
                  {line}
                </text>
              ))}
              {/* Close button */}
              <circle
                cx={tx + TIP_W - 13} cy={ty + 13} r={8}
                fill="#1e293b" stroke="#334155" strokeWidth={1}
                style={{ cursor: 'pointer' }}
                onClick={() => setActiveHotspot(null)}
              />
              <text
                x={tx + TIP_W - 13} y={ty + 13.5}
                textAnchor="middle" dominantBaseline="middle"
                fill="#64748b" fontSize={8} fontWeight="bold" fontFamily={FONT}
                style={{ pointerEvents: 'none', userSelect: 'none' }}
              >
                ✕
              </text>
            </g>
          )}
        </g>
      );
    });
  };

  const FONT = 'Inter, system-ui, sans-serif';
  const accLabel = (x: number, y: number, text: string, anchor: 'middle' | 'start' | 'end' = 'middle') => (
    <text x={x} y={y} textAnchor={anchor} fill="#CBD5E1" fontSize={9} fontWeight="600" fontFamily={FONT}
      style={{ paintOrder: 'stroke', stroke: 'rgba(0,0,0,0.5)', strokeWidth: 3 }}>{text}</text>
  );

  // ─── LIGHTING POLES ───────────────────────────────────────────────────────
  // Poles go on the LONG sides (sidelines = top/bottom in SVG coordinates)
  const poleFracs: number[] = hasAcc('lighting-2-pole') ? [0.5]
    : hasAcc('lighting-4-pole')  ? [0.25, 0.75]
    : hasAcc('lighting-6-pole')  ? [0.15, 0.5, 0.85]
    : [];
  // Middle of the widest gap between poles along a side, for labels
  const clearOfPoles = (() => {
    const e = [0, ...poleFracs, 1];
    let best = 0;
    for (let i = 1; i < e.length - 1; i++) if (e[i + 1] - e[i] > e[best + 1] - e[best]) best = i;
    return (e[best] + e[best + 1]) / 2;
  })();

  const renderLighting = () => {
    const fracs = poleFracs;
    if (!fracs.length) return null;

    const ty = oy - 5;            // base of top-side poles (just above court)
    const by = oy + svgCH + 5;   // base of bottom-side poles (just below court)

    // top poles point downward toward court; bottom poles point upward toward court
    const renderPole = (px: number, py: number, up: boolean, key: string) => {
      const pY  = up ? py - 25 : py;
      const aY  = up ? py - 28 : py + 25;
      const fY  = up ? py - 34 : py + 29;
      const gY  = up ? py - 31 : py + 32;
      return (
        <g key={key}>
          <rect x={px - 3} y={pY} width={6} height={25} fill="#9CA3AF" rx={2} />
          <rect x={px - 11} y={aY} width={22} height={4} fill="#9CA3AF" rx={2} />
          <rect x={px - 10} y={fY} width={20} height={7} fill="#FCD34D" rx={3} />
          <circle cx={px} cy={gY} r={16} fill="#FCD34D" opacity={0.12} />
        </g>
      );
    };

    return (
      <g>
        {fracs.map((f, i) => renderPole(ox + svgCW * f, ty, true,  `tp-${i}`))}
        {fracs.map((f, i) => renderPole(ox + svgCW * f, by, false, `bp-${i}`))}
        {/* Beside the last top pole's lamp, clear of the benches and fence label */}
        {accLabel(ox + svgCW * fracs[fracs.length - 1] + 14, ty - 26, '⚡ Lighting', 'start')}
      </g>
    );
  };

  // ─── FENCING ──────────────────────────────────────────────────────────────
  const renderFencing = () => {
    if (!hasAcc('chain-link-fence') && !hasAcc('vinyl-fence')) return null;
    const gap = Math.min(14, PADDING * 0.32);
    const fX = ox - gap, fY = oy - gap;
    const fW = svgCW + gap * 2, fH = svgCH + gap * 2;
    const isVinyl = hasAcc('vinyl-fence');
    const hasWind = hasAcc('windscreen');
    const corners: [number, number][] = [[fX, fY], [fX + fW, fY], [fX, fY + fH], [fX + fW, fY + fH]];
    return (
      <g>
        <rect x={fX} y={fY} width={fW} height={fH}
          fill={hasWind ? '#166534' : 'none'} fillOpacity={hasWind ? 0.18 : 0}
          stroke={isVinyl ? '#E2E8F0' : '#94A3B8'} strokeWidth={isVinyl ? 3 : 2}
          strokeDasharray={isVinyl ? undefined : '6,4'} rx={4}
        />
        {/* Corner posts */}
        {corners.map(([cx, cy], i) => (
          <circle key={i} cx={cx} cy={cy} r={4} fill={isVinyl ? '#CBD5E1' : '#6B7280'} />
        ))}
        {accLabel(ox + svgCW * clearOfPoles, fY - 7,
          hasWind ? '🌬 Fence + Windscreen' : isVinyl ? '▪ Vinyl Fence' : '⬡ Chain-Link Fence')}
      </g>
    );
  };

  // ─── BENCHES ──────────────────────────────────────────────────────────────
  const renderBenches = () => {
    if (!hasAcc('bench-2') && !hasAcc('bench-4')) return null;
    const count = hasAcc('bench-4') ? 4 : 2;
    const bW   = Math.max(32, svgCW * 0.11);
    // Spaced to fall between the light poles on the same side
    const frac = count === 2 ? [0.36, 0.64] : [0.075, 0.375, 0.625, 0.925];
    const by   = oy + svgCH + 10;
    return (
      <g>
        {frac.map((f, i) => {
          const bx = ox + svgCW * f - bW / 2;
          return (
            <g key={`bench-${i}`}>
              {/* Back rest */}
              <rect x={bx} y={by} width={bW} height={5} fill="#A16207" rx={1.5} />
              {/* Seat */}
              <rect x={bx} y={by + 7} width={bW} height={7} fill="#B45309" rx={1.5} />
              {/* Legs */}
              <rect x={bx + bW * 0.12} y={by + 14} width={3} height={6} fill="#92400E" />
              <rect x={bx + bW * 0.82} y={by + 14} width={3} height={6} fill="#92400E" />
            </g>
          );
        })}
        {accLabel(ox + svgCW * clearOfPoles, by + 27, `🪑 ${count} Benches`)}
      </g>
    );
  };

  // ─── SCOREBOARDS ──────────────────────────────────────────────────────────
  const renderScoreboards = () => {
    if (!hasAcc('scoreboards')) return null;
    const sbW = Math.max(36, Math.min(54, ox * 0.85));
    const sbH = Math.round(sbW * 0.62);
    const boards = [
      { x: Math.max(4, ox - sbW - 8), y: oy + svgCH / 2 - sbH / 2 },
      { x: Math.min(width - sbW - 4, ox + svgCW + 8), y: oy + svgCH / 2 - sbH / 2 },
    ];
    return (
      <g>
        {boards.map((b, i) => (
          <g key={i}>
            {/* Cabinet */}
            <rect x={b.x} y={b.y} width={sbW} height={sbH} fill="#1E293B" rx={4} stroke="#334155" strokeWidth={1} />
            {/* Screen */}
            <rect x={b.x + 4} y={b.y + 4} width={sbW - 8} height={sbH - 16} fill="#0F172A" rx={2} />
            {/* Score rows */}
            <rect x={b.x + 7} y={b.y + 8} width={sbW - 14} height={4} fill="#EF4444" rx={1} opacity={0.85} />
            <rect x={b.x + 7} y={b.y + 14} width={sbW - 14} height={4} fill="#22C55E" rx={1} opacity={0.85} />
            {/* Stand */}
            <rect x={b.x + sbW / 2 - 2.5} y={b.y + sbH} width={5} height={8} fill="#475569" />
            <rect x={b.x + sbW / 2 - 10} y={b.y + sbH + 7} width={20} height={3} fill="#475569" rx={1} />
            {accLabel(b.x + sbW / 2, b.y + sbH + 20, '📋 Scoreboard')}
          </g>
        ))}
      </g>
    );
  };

  // ─── WATER FOUNTAIN ───────────────────────────────────────────────────────
  const renderWaterFountain = () => {
    if (!hasAcc('water-fountain')) return null;
    const fx = Math.min(width - 20, ox + svgCW + Math.min(20, ox * 0.55));
    const fy = oy + svgCH * 0.78;
    return (
      <g>
        {/* Pedestal */}
        <rect x={fx - 7} y={fy + 6} width={14} height={14} fill="#64748B" rx={3} />
        {/* Basin */}
        <ellipse cx={fx} cy={fy + 6} rx={9} ry={4.5} fill="#94A3B8" />
        <ellipse cx={fx} cy={fy + 5} rx={7} ry={2.5} fill="#7DCCE8" opacity={0.7} />
        {/* Spout arc */}
        <path d={`M ${fx - 1} ${fy + 2} Q ${fx + 9} ${fy - 8} ${fx + 5} ${fy}`}
          fill="none" stroke="#60A5FA" strokeWidth={2.5} strokeLinecap="round" opacity={0.9} />
        {/* Water drop */}
        <circle cx={fx + 5} cy={fy} r={2.5} fill="#60A5FA" opacity={0.85} />
        {accLabel(fx, fy + 30, '💧 Water Fountain')}
      </g>
    );
  };

  // ─── NET POSTS ────────────────────────────────────────────────────────────
  // A post just outside each end of a net at x, labelled beside the top post
  const netPosts = (x: number, yTop: number, yBot: number, label: string, h = 12, r = 5) => (<>
    <rect x={px(x) - 3} y={py(yTop) - h} width={6} height={h} fill="#6B7280" rx={2} />
    <rect x={px(x) - 3} y={py(yBot)} width={6} height={h} fill="#6B7280" rx={2} />
    <circle cx={px(x)} cy={py(yTop) - h} r={r} fill="#94A3B8" />
    <circle cx={px(x)} cy={py(yBot) + h} r={r} fill="#94A3B8" />
    {accLabel(px(x) + r + 4, py(yTop) - h + 3, label, 'start')}
  </>);

  // Dashed net line across the court at x
  const netLine = (x: number, y1: number, y2: number, color = colors.lines, w = 0.15, dash = [0.5, 0.3]) => (
    <line {...lp(x, y1, x, y2)} stroke={color} strokeWidth={Math.max(2, scale * w)}
      strokeDasharray={`${scale * dash[0]} ${scale * dash[1]}`} />
  );

  // ─── BASKETBALL LINES ─────────────────────────────────────────────────────
  // Shared by the basketball and multi-sport courts. Half courts (under 60 ft)
  // only mark the left end.
  const basketballMarkings = (keyFill: string, keyOpacity: number, half: boolean) => {
    const keyW = 16;
    const keyLen = 19;
    const ftY = cW / 2;
    const { basketX, r: r3pt, corner, breakX } = threePointLine(cW);
    const ends = half ? [false] : [false, true];
    // Backboard half-width in px (3 ft, kept visible but inside a narrow court)
    const bbHalf = Math.min(Math.max(6, 3 * scale), cW * scale * 0.3);
    // Mirror an x position to the right-hand end
    const ex = (x: number, far: boolean) => (far ? cL - x : x);

    return (
      <>
        <g clipPath={clip}>
          {/* Key / paint areas */}
          {ends.map((far) => (
            <rect key={`paint-${far}`} {...rp(far ? cL - keyLen : 0, (cW - keyW) / 2, keyLen, keyW)} fill={keyFill} opacity={keyOpacity} />
          ))}

          {/* Center line + circle (full court only) */}
          {!half && (
            <>
              <line {...lp(cL / 2, 0, cL / 2, cW)} {...ls} />
              <circle cx={px(cL / 2)} cy={py(ftY)} r={6 * scale} fill="none" {...ls} />
            </>
          )}

          {ends.map((far) => (
            <g key={`end-${far}`}>
              {/* Key outline and free throw circle */}
              <rect {...rp(far ? cL - keyLen : 0, (cW - keyW) / 2, keyLen, keyW)} fill="none" {...ls} />
              <circle cx={px(ex(keyLen, far))} cy={py(ftY)} r={6 * scale} fill="none" {...ls} />

              {/* Three-point line: corner lines meeting the arc around the basket */}
              <line {...lp(ex(0, far), ftY - corner, ex(breakX, far), ftY - corner)} {...ls} />
              <line {...lp(ex(0, far), ftY + corner, ex(breakX, far), ftY + corner)} {...ls} />
              <path fill="none" {...ls}
                d={`M ${px(ex(breakX, far))} ${py(ftY - corner)} A ${r3pt * scale} ${r3pt * scale} 0 0 ${far ? 0 : 1} ${px(ex(breakX, far))} ${py(ftY + corner)}`} />

              {/* Restricted area: 4 ft arc round the basket, straight back to the backboard */}
              <path fill="none" {...ls}
                d={`M ${px(ex(4, far))} ${py(ftY - 4)} L ${px(ex(basketX, far))} ${py(ftY - 4)}`
                  + ` A ${4 * scale} ${4 * scale} 0 0 ${far ? 0 : 1} ${px(ex(basketX, far))} ${py(ftY + 4)} L ${px(ex(4, far))} ${py(ftY + 4)}`} />
            </g>
          ))}
        </g>

        {/* Boundary */}
        <rect {...rp(0, 0, cL, cW)} fill="none" {...ls} />

        {/* Hoops: 6 ft backboard 4 ft in from the baseline, 18 in rim centred 5.25 ft in */}
        {ends.filter((far) => hasAcc('basketball-hoop-double') || (!far && hasAcc('basketball-hoop-single'))).map((far) => (
          <g key={`hoop-${far}`}>
            <line {...lp(ex(4, far), ftY, ex(basketX - 0.75, far), ftY)} stroke="#F97316" strokeWidth={2} />
            <rect x={px(ex(4, far)) - Math.max(1.5, scale * 0.12)} y={py(ftY) - bbHalf}
              width={Math.max(3, scale * 0.24)} height={bbHalf * 2} fill="white" opacity={0.9} rx={1} />
            <circle cx={px(ex(basketX, far))} cy={py(ftY)} r={Math.max(3, 0.75 * scale)} fill="none" stroke="#F97316" strokeWidth={2.5} />
            {accLabel(px(ex(basketX, far)), Math.max(oy - 4, Math.min(py(ftY) - 10, py(ftY - 4) - 5)), 'Hoop')}
          </g>
        ))}
      </>
    );
  };

  // ─── BASKETBALL ───────────────────────────────────────────────────────────
  const renderBasketball = () => (
    <g>
      {/* Surface */}
      <rect {...rp(0, 0, cL, cW)} fill={colors.surface} />
      {surfaceFinish !== 'smooth' && <rect {...rp(0, 0, cL, cW)} fill={`url(#${finishId})`} />}
      {basketballMarkings(colors.keyArea ?? colors.border, 0.55, cL < 60)}
    </g>
  );

  // ─── TENNIS ───────────────────────────────────────────────────────────────
  const renderTennis = () => {
    const { playL, playW, offX, offY, singlesW, sOff, svc } = tennisLayout(cL, cW);
    const netX  = cL / 2;
    const halfW = cW / 2;
    const tint  = colors.serviceBox ?? colors.surface;

    return (
      <g>
        {/* Surface */}
        <rect {...rp(0, 0, cL, cW)} fill={colors.surface} />
        {surfaceFinish !== 'smooth' && <rect {...rp(0, 0, cL, cW)} fill={`url(#${finishId})`} />}

        {/* Service box tints (between the service lines and the net) */}
        <rect {...rp(netX - svc, sOff,                svc, singlesW / 2)} fill={tint} opacity={0.8} />
        <rect {...rp(netX - svc, sOff + singlesW / 2, svc, singlesW / 2)} fill={tint} opacity={0.65} />
        <rect {...rp(netX,       sOff,                svc, singlesW / 2)} fill={tint} opacity={0.65} />
        <rect {...rp(netX,       sOff + singlesW / 2, svc, singlesW / 2)} fill={tint} opacity={0.8} />

        {/* Doubles sidelines and baselines */}
        <rect {...rp(offX, offY, playL, playW)} fill="none" {...ls} />
        {/* Singles sidelines */}
        <line {...lp(offX, sOff, offX + playL, sOff)} {...ls} />
        <line {...lp(offX, sOff + singlesW, offX + playL, sOff + singlesW)} {...ls} />
        {/* Service lines */}
        <line {...lp(netX - svc, sOff, netX - svc, sOff + singlesW)} {...ls} />
        <line {...lp(netX + svc, sOff, netX + svc, sOff + singlesW)} {...ls} />
        {/* Center service line */}
        <line {...lp(netX - svc, halfW, netX + svc, halfW)} {...ls} />
        {/* Center marks on the baselines */}
        <line {...lp(offX, halfW, offX + Math.max(0.5, 4 / scale), halfW)} {...ls} />
        <line {...lp(offX + playL, halfW, offX + playL - Math.max(0.5, 4 / scale), halfW)} {...ls} />

        {/* Net, out to posts 3 ft outside the doubles sidelines */}
        {netLine(netX, Math.max(0, offY - 3), Math.min(cW, offY + playW + 3))}
        {hasAcc('tennis-net') && netPosts(netX, Math.max(0, offY - 3), Math.min(cW, offY + playW + 3), 'Net')}
      </g>
    );
  };

  // ─── PICKLEBALL ───────────────────────────────────────────────────────────
  const renderPickleball = () => {
    const { playL, playW, offX, offY, nvz } = pickleballLayout(cL, cW);
    const netX = cL / 2;

    return (
      <g>
        {/* Surface */}
        <rect {...rp(0, 0, cL, cW)} fill={colors.surface} />
        {surfaceFinish !== 'smooth' && <rect {...rp(0, 0, cL, cW)} fill={`url(#${finishId})`} />}

        {/* NVZ kitchen zones, 7 ft either side of the net */}
        <rect {...rp(netX - nvz, offY, nvz * 2, playW)} fill={colors.kitchen ?? '#60A5FA'} opacity={0.5} />

        {/* Playing area boundary */}
        <rect {...rp(offX, offY, playL, playW)} fill="none" {...ls} />
        {/* Center lines, baseline to kitchen line */}
        <line {...lp(offX, offY + playW / 2, netX - nvz, offY + playW / 2)} {...ls} />
        <line {...lp(netX + nvz, offY + playW / 2, offX + playL, offY + playW / 2)} {...ls} />
        {/* NVZ lines */}
        <line {...lp(netX - nvz, offY, netX - nvz, offY + playW)} {...ls} />
        <line {...lp(netX + nvz, offY, netX + nvz, offY + playW)} {...ls} />

        {/* Net */}
        {netLine(netX, offY, offY + playW, colors.lines, 0.18, [0.4, 0.25])}
        {hasAcc('pickleball-net') && netPosts(netX, offY, offY + playW, 'Net')}
      </g>
    );
  };

  // ─── MULTI-SPORT ──────────────────────────────────────────────────────────
  const renderMultiSport = () => {
    const pkl    = multiSportPickleball(cL, cW);
    const pklSty = { stroke: '#FCD34D', strokeWidth: Math.max(1, scale * 0.06) };

    return (
      <g>
        {/* Surface */}
        <rect {...rp(0, 0, cL, cW)} fill={colors.surface} />
        {surfaceFinish !== 'smooth' && <rect {...rp(0, 0, cL, cW)} fill={`url(#${finishId})`} />}

        {basketballMarkings(colors.keyArea ?? '#1A3A6B', 0.5, cL < 60)}

        {/* Pickleball overlays (yellow): kitchen lines 7 ft either side of each net */}
        {pkl.xs.map((bx, i) => {
          const nx = bx + pkl.len / 2;
          const cy = pkl.y + pkl.w / 2;
          return (
            <g key={`pkl-${i}`}>
              <rect {...rp(bx, pkl.y, pkl.len, pkl.w)} fill="none" {...pklSty} />
              <line {...lp(bx, cy, nx - pkl.nvz, cy)} {...pklSty} />
              <line {...lp(nx + pkl.nvz, cy, bx + pkl.len, cy)} {...pklSty} />
              <line {...lp(nx - pkl.nvz, pkl.y, nx - pkl.nvz, pkl.y + pkl.w)} {...pklSty} />
              <line {...lp(nx + pkl.nvz, pkl.y, nx + pkl.nvz, pkl.y + pkl.w)} {...pklSty} />
              {netLine(nx, pkl.y, pkl.y + pkl.w, '#FCD34D', 0.1, [0.4, 0.25])}
            </g>
          );
        })}

        {/* Pickleball net posts */}
        {hasAcc('pickleball-net') && pkl.xs.map((bx, i) => (
          <g key={`pkl-net-post-${i}`}>
            {netPosts(bx + pkl.len / 2, pkl.y, pkl.y + pkl.w, i === 0 ? 'Pickleball Net' : '', 10, 4)}
          </g>
        ))}

        {/* Tennis net at center */}
        {hasAcc('tennis-net') && (
          <>
            {netLine(cL / 2, 0, cW, 'white')}
            {netPosts(cL / 2, 0, cW, 'Tennis Net')}
          </>
        )}
      </g>
    );
  };

  // ─── BOCCE BALL ───────────────────────────────────────────────────────────
  const renderBocce = () => {
    const midX = cL / 2;
    const midY = cW / 2;
    // 6 in side boards just outside the court
    const railT = Math.max(4, scale * 0.5);
    return (
      <g>
        <rect {...rp(0, 0, cL, cW)} fill={colors.surface} />
        {surfaceFinish !== 'smooth' && <rect {...rp(0, 0, cL, cW)} fill={`url(#${finishId})`} />}
        {/* Boundary */}
        <rect {...rp(0, 0, cL, cW)} fill="none" {...ls} />
        {/* Center line */}
        <line {...lp(midX, 0, midX, cW)} {...ls} />
        {/* Quarter lines */}
        <line {...lp(cL * 0.25, 0, cL * 0.25, cW)} stroke={colors.lines} strokeWidth={Math.max(1, scale * 0.05)} strokeDasharray={`${scale * 0.3} ${scale * 0.2}`} />
        <line {...lp(cL * 0.75, 0, cL * 0.75, cW)} stroke={colors.lines} strokeWidth={Math.max(1, scale * 0.05)} strokeDasharray={`${scale * 0.3} ${scale * 0.2}`} />
        {/* Pallino circle at center */}
        <circle cx={px(midX)} cy={py(midY)} r={Math.max(4, scale * 0.3)} fill="none" {...ls} />
        {/* Bocce side rails */}
        {hasAcc('bocce-side-rails') && (
          <g>
            <rect x={ox} y={oy - railT} width={svgCW} height={railT} fill="#92400E" />
            <rect x={ox} y={oy + svgCH} width={svgCW} height={railT} fill="#92400E" />
            {accLabel(px(midX), oy + svgCH + railT + 11, 'Side Rails')}
          </g>
        )}
      </g>
    );
  };

  // ─── BADMINTON ────────────────────────────────────────────────────────────
  const renderBadminton = () => {
    const { playL, playW, offX, offY, doubles, singlesW, sOff, shortSvc, longSvc } = badmintonLayout(cL, cW);
    const midX = cL / 2;
    const midY = cW / 2;
    const backL = offX, backR = offX + playL;

    return (
      <g>
        <rect {...rp(0, 0, cL, cW)} fill={colors.surface} />
        {surfaceFinish !== 'smooth' && <rect {...rp(0, 0, cL, cW)} fill={`url(#${finishId})`} />}
        {/* Outer boundary (doubles) */}
        <rect {...rp(offX, offY, playL, playW)} fill="none" {...ls} />
        {/* Singles sidelines (only for doubles court) */}
        {doubles && (
          <>
            <line {...lp(backL, sOff, backR, sOff)} {...ls} />
            <line {...lp(backL, sOff + singlesW, backR, sOff + singlesW)} {...ls} />
          </>
        )}
        {/* Short service lines, 6.5 ft from the net */}
        <line {...lp(midX - shortSvc, offY, midX - shortSvc, offY + playW)} {...ls} />
        <line {...lp(midX + shortSvc, offY, midX + shortSvc, offY + playW)} {...ls} />
        {/* Long service lines for doubles, 2.5 ft inside the back boundary */}
        {doubles && (
          <>
            <line {...lp(backL + longSvc, offY, backL + longSvc, offY + playW)} {...ls} />
            <line {...lp(backR - longSvc, offY, backR - longSvc, offY + playW)} {...ls} />
          </>
        )}
        {/* Center lines, short service line to back boundary */}
        <line {...lp(backL, midY, midX - shortSvc, midY)} {...ls} />
        <line {...lp(midX + shortSvc, midY, backR, midY)} {...ls} />
        {/* Net line */}
        {netLine(midX, offY, offY + playW)}
        {/* Badminton net: posts on the doubles sidelines */}
        {hasAcc('badminton-net') && netPosts(midX, offY, offY + playW, 'Net')}
      </g>
    );
  };

  // Handball and futsal penalty areas: quarter circles of radius r centred on
  // the goal posts (post1, post2 across the width), joined by a straight line
  const dLine = (r: number, post1: number, post2: number, atRight: boolean) => {
    const x0 = atRight ? cL : 0, xr = atRight ? cL - r : r, sweep = atRight ? 0 : 1;
    return `M ${px(x0)} ${py(post1 - r)} A ${r * scale} ${r * scale} 0 0 ${sweep} ${px(xr)} ${py(post1)}`
      + ` L ${px(xr)} ${py(post2)} A ${r * scale} ${r * scale} 0 0 ${sweep} ${px(x0)} ${py(post2 + r)}`;
  };

  // ─── FUTSAL ───────────────────────────────────────────────────────────────
  const renderFutsal = () => {
    const midX  = cL / 2;
    const midY  = cW / 2;
    const { penR, centerR, goalW, postY } = futsalLayout(cL, cW);
    const goalLen = 2;
    const spotR = Math.max(2, scale * 0.15);

    return (
      <g>
        <rect {...rp(0, 0, cL, cW)} fill={colors.surface} />
        {surfaceFinish !== 'smooth' && <rect {...rp(0, 0, cL, cW)} fill={`url(#${finishId})`} />}
        <g clipPath={clip}>
          {/* Center line */}
          <line {...lp(midX, 0, midX, cW)} {...ls} />
          {/* Center circle (3 m) and kick-off mark */}
          <circle cx={px(midX)} cy={py(midY)} r={centerR * scale} fill="none" {...ls} />
          <circle cx={px(midX)} cy={py(midY)} r={spotR} fill={colors.lines} />
          {/* Penalty areas (6 m) */}
          <path fill="none" {...ls} d={dLine(penR, midY - postY, midY + postY, false)} />
          <path fill="none" {...ls} d={dLine(penR, midY - postY, midY + postY, true)} />
          {/* Goal mouths */}
          <rect {...rp(0, (cW - goalW) / 2, goalLen, goalW)} fill="none" stroke={colors.lines} strokeWidth={Math.max(1, scale * 0.07)} />
          <rect {...rp(cL - goalLen, (cW - goalW) / 2, goalLen, goalW)} fill="none" stroke={colors.lines} strokeWidth={Math.max(1, scale * 0.07)} />
          {/* Penalty marks (6 m) */}
          <circle cx={px(penR)} cy={py(midY)} r={spotR} fill={colors.lines} />
          <circle cx={px(cL - penR)} cy={py(midY)} r={spotR} fill={colors.lines} />
        </g>
        {/* Boundary */}
        <rect {...rp(0, 0, cL, cW)} fill="none" {...ls} />
        {/* Futsal goals */}
        {hasAcc('futsal-goals') && (
          <g>
            <rect {...rp(-goalLen, (cW - goalW) / 2, goalLen, goalW)} fill="none" stroke={colors.lines} strokeWidth={2} />
            <rect {...rp(cL, (cW - goalW) / 2, goalLen, goalW)} fill="none" stroke={colors.lines} strokeWidth={2} />
            {accLabel(px(goalLen) + 4, py(midY + goalW / 2) + 12, 'Goals', 'start')}
          </g>
        )}
      </g>
    );
  };

  // ─── INLINE HOCKEY ────────────────────────────────────────────────────────
  const renderInlineHockey = () => {
    const midX = cL / 2;
    const midY = cW / 2;
    const { goalLineX, blueX, goalW, creaseK: ck, centerR, spotX, spotY } = hockeyLayout(cL, cW);
    const goalD = Math.min(4, goalLineX);
    const dotR  = Math.max(2, scale * 0.2);
    // Crease: 4.5 ft straight out from the goal line at ±4 ft, closed by a 6 ft
    // arc; smaller on a rink too small for it
    const crease = (atRight: boolean) => {
      const s = atRight ? -1 : 1, x0 = atRight ? cL - goalLineX : goalLineX;
      const [hw, d, r] = [4 * ck, 4.5 * ck, 6 * ck];
      return `M ${px(x0)} ${py(midY - hw)} L ${px(x0 + s * d)} ${py(midY - hw)}`
        + ` A ${r * scale} ${r * scale} 0 0 ${atRight ? 0 : 1} ${px(x0 + s * d)} ${py(midY + hw)} L ${px(x0)} ${py(midY + hw)}`;
    };

    return (
      <g>
        <rect {...rp(0, 0, cL, cW)} fill={colors.surface} rx={rinkR * scale} />
        {surfaceFinish !== 'smooth' && <rect {...rp(0, 0, cL, cW)} fill={`url(#${finishId})`} rx={rinkR * scale} />}
        {/* Lines stop at the rounded boards */}
        <g clipPath={clip}>
          {/* Center line */}
          <line {...lp(midX, 0, midX, cW)} stroke={colors.lines} strokeWidth={Math.max(2, scale * 0.12)} />
          {/* Blue lines */}
          <line {...lp(blueX, 0, blueX, cW)} stroke="#1E40AF" strokeWidth={Math.max(2, scale * 0.12)} />
          <line {...lp(cL - blueX, 0, cL - blueX, cW)} stroke="#1E40AF" strokeWidth={Math.max(2, scale * 0.12)} />
          {/* Goal lines */}
          <line {...lp(goalLineX, 0, goalLineX, cW)} stroke="#EF4444" strokeWidth={Math.max(1.5, scale * 0.08)} />
          <line {...lp(cL - goalLineX, 0, cL - goalLineX, cW)} stroke="#EF4444" strokeWidth={Math.max(1.5, scale * 0.08)} />
          {/* Center circle */}
          <circle cx={px(midX)} cy={py(midY)} r={centerR * scale} fill="none" {...ls} />
          <circle cx={px(midX)} cy={py(midY)} r={dotR} fill={colors.lines} />
          {/* End-zone face-off spots */}
          {[spotX, cL - spotX].map((x) => [midY - spotY, midY + spotY].map((y) => (
            <circle key={`${x}-${y}`} cx={px(x)} cy={py(y)} r={dotR} fill={colors.lines} />
          )))}
          {/* Goal creases */}
          <path fill="none" stroke="#60A5FA" strokeWidth={Math.max(1.5, scale * 0.08)} d={crease(false)} />
          <path fill="none" stroke="#60A5FA" strokeWidth={Math.max(1.5, scale * 0.08)} d={crease(true)} />
        </g>
        {/* Rink boundary with rounded corners */}
        <rect {...rp(0, 0, cL, cW)} fill="none" {...ls} rx={rinkR * scale} />
        {/* Hockey goals, behind the goal lines */}
        {hasAcc('hockey-goals') && (
          <g>
            <rect {...rp(goalLineX - goalD, (cW - goalW) / 2, goalD, goalW)} fill="none" stroke={colors.lines} strokeWidth={2} />
            <rect {...rp(cL - goalLineX, (cW - goalW) / 2, goalD, goalW)} fill="none" stroke={colors.lines} strokeWidth={2} />
          </g>
        )}
        {/* Dasher boards round the rink edge */}
        {hasAcc('dasher-boards') && (
          <rect
            x={ox - 2} y={oy - 2}
            width={svgCW + 4} height={svgCH + 4}
            fill="none" stroke="#475569" strokeWidth={4} rx={rinkR * scale + 2}
          />
        )}
      </g>
    );
  };

  // ─── HANDBALL ─────────────────────────────────────────────────────────────
  const renderHandball = () => {
    const midX   = cL / 2;
    const midY   = cW / 2;
    const goalLen = 2;
    const { goalAreaR, freeThrowR, penaltyX, centerR, goalW, postY } = handballLayout(cL, cW);
    const post1 = midY - postY, post2 = midY + postY;
    const thin = { stroke: colors.lines, strokeWidth: Math.max(1, scale * 0.07) };

    return (
      <g>
        <rect {...rp(0, 0, cL, cW)} fill={colors.surface} />
        {surfaceFinish !== 'smooth' && <rect {...rp(0, 0, cL, cW)} fill={`url(#${finishId})`} />}
        {/* Goal areas (6 m) and free-throw lines (9 m, dashed), trimmed at the sidelines */}
        <g clipPath={clip}>
          {/* Center line */}
          <line {...lp(midX, 0, midX, cW)} {...ls} />
          {/* Center circle */}
          <circle cx={px(midX)} cy={py(midY)} r={centerR * scale} fill="none" {...ls} />
          <path fill="none" {...ls} d={dLine(goalAreaR, post1, post2, false)} />
          <path fill="none" {...ls} d={dLine(goalAreaR, post1, post2, true)} />
          <path fill="none" {...thin} strokeDasharray={`${scale * 0.5} ${scale * 0.3}`} d={dLine(freeThrowR, post1, post2, false)} />
          <path fill="none" {...thin} strokeDasharray={`${scale * 0.5} ${scale * 0.3}`} d={dLine(freeThrowR, post1, post2, true)} />
          {/* 7 m penalty lines, 1 m long */}
          <line {...lp(penaltyX, midY - 1.64, penaltyX, midY + 1.64)} {...ls} />
          <line {...lp(cL - penaltyX, midY - 1.64, cL - penaltyX, midY + 1.64)} {...ls} />
          {/* Goals */}
          <rect {...rp(0, (cW - goalW) / 2, goalLen, goalW)} fill="none" stroke={colors.lines} strokeWidth={Math.max(1.5, scale * 0.1)} />
          <rect {...rp(cL - goalLen, (cW - goalW) / 2, goalLen, goalW)} fill="none" stroke={colors.lines} strokeWidth={Math.max(1.5, scale * 0.1)} />
        </g>
        {/* Boundary */}
        <rect {...rp(0, 0, cL, cW)} fill="none" {...ls} />
        {/* Handball goals accessory */}
        {hasAcc('handball-goals') && (
          <g>
            <rect {...rp(-goalLen, (cW - goalW) / 2, goalLen, goalW)} fill="rgba(255,255,255,0.15)" stroke={colors.lines} strokeWidth={2} />
            <rect {...rp(cL, (cW - goalW) / 2, goalLen, goalW)} fill="rgba(255,255,255,0.15)" stroke={colors.lines} strokeWidth={2} />
            {accLabel(px(goalLen) + 4, py(midY + goalW / 2) + 12, 'Goals', 'start')}
          </g>
        )}
      </g>
    );
  };

  // ─── VOLLEYBALL ───────────────────────────────────────────────────────────
  const renderVolleyball = () => {
    const midX   = cL / 2;
    const attackLine = attackLineDist(cL); // 3m attack line from center

    return (
      <g>
        <rect {...rp(0, 0, cL, cW)} fill={colors.surface} />
        {surfaceFinish !== 'smooth' && <rect {...rp(0, 0, cL, cW)} fill={`url(#${finishId})`} />}
        {/* Boundary */}
        <rect {...rp(0, 0, cL, cW)} fill="none" {...ls} />
        {/* Center (net) line */}
        {netLine(midX, 0, cW, colors.lines, 0.18, [0.4, 0.25])}
        {/* Attack lines */}
        <line {...lp(midX - attackLine, 0, midX - attackLine, cW)} {...ls} />
        <line {...lp(midX + attackLine, 0, midX + attackLine, cW)} {...ls} />
        {/* Volleyball net posts, 3 ft outside the sidelines */}
        {hasAcc('volleyball-net') && netPosts(midX, 0, cW, 'Net')}
      </g>
    );
  };

  // ─── SHUFFLEBOARD ─────────────────────────────────────────────────────────
  const renderShuffleboard = () => {
    const midX = cL / 2;
    const k = shuffleboardScale(cL);
    const [a, b, c] = [5 * k, 8 * k, 12 * k];
    const dead = 5 * k;
    const mid = cW / 2;
    // Scoring triangle at one end; atRight mirrors it
    const triangle = (atRight: boolean) => {
      const X = (x: number) => (atRight ? cL - x : x);
      return (
        <g key={`tri-${atRight}`}>
          <line {...lp(X(0), 0, X(a), mid)} {...ls} />
          <line {...lp(X(0), cW, X(a), mid)} {...ls} />
          <line {...lp(X(a), 0, X(a), cW)} {...ls} />
          <line {...lp(X(a), 0, X(b), mid)} {...ls} />
          <line {...lp(X(a), cW, X(b), mid)} {...ls} />
          <line {...lp(X(b), 0, X(b), cW)} {...ls} />
          <line {...lp(X(b), 0, X(c), mid)} {...ls} />
          <line {...lp(X(b), cW, X(c), mid)} {...ls} />
          <line {...lp(X(c), 0, X(c), cW)} {...ls} />
        </g>
      );
    };

    return (
      <g>
        <rect {...rp(0, 0, cL, cW)} fill={colors.surface} />
        {surfaceFinish !== 'smooth' && <rect {...rp(0, 0, cL, cW)} fill={`url(#${finishId})`} />}
        {/* Boundary */}
        <rect {...rp(0, 0, cL, cW)} fill="none" {...ls} />
        {/* Scoring triangles at each end */}
        {triangle(false)}
        {triangle(true)}
        {/* Dead zone in center */}
        <rect {...rp(midX - dead, 0, dead * 2, cW)} fill={colors.lines} opacity={0.12} />
        <line {...lp(midX - dead, 0, midX - dead, cW)} stroke={colors.lines} strokeWidth={Math.max(1, scale * 0.06)} strokeDasharray={`${scale * 0.3} ${scale * 0.2}`} />
        <line {...lp(midX + dead, 0, midX + dead, cW)} stroke={colors.lines} strokeWidth={Math.max(1, scale * 0.06)} strokeDasharray={`${scale * 0.3} ${scale * 0.2}`} />
      </g>
    );
  };

  // ─── FOUR-SQUARE ─────────────────────────────────────────────────────────
  const renderFourSquare = () => {
    return (
      <g>
        <rect {...rp(0, 0, cL, cW)} fill={colors.surface} />
        {surfaceFinish !== 'smooth' && <rect {...rp(0, 0, cL, cW)} fill={`url(#${finishId})`} />}
        {/* Outer boundary */}
        <rect {...rp(0, 0, cL, cW)} fill="none" {...ls} />
        {/* Dividing lines */}
        <line {...lp(cL / 2, 0, cL / 2, cW)} {...ls} />
        <line {...lp(0, cW / 2, cL, cW / 2)} {...ls} />
        {/* Square labels */}
        <text x={px(cL * 0.25)} y={py(cW * 0.25)} textAnchor="middle" dominantBaseline="middle"
          fill={colors.lines} fontSize={Math.max(10, scale * 1.2)} fontWeight="bold" fontFamily="Inter, sans-serif"
          opacity={0.6}>A</text>
        <text x={px(cL * 0.75)} y={py(cW * 0.25)} textAnchor="middle" dominantBaseline="middle"
          fill={colors.lines} fontSize={Math.max(10, scale * 1.2)} fontWeight="bold" fontFamily="Inter, sans-serif"
          opacity={0.6}>B</text>
        <text x={px(cL * 0.25)} y={py(cW * 0.75)} textAnchor="middle" dominantBaseline="middle"
          fill={colors.lines} fontSize={Math.max(10, scale * 1.2)} fontWeight="bold" fontFamily="Inter, sans-serif"
          opacity={0.6}>C</text>
        <text x={px(cL * 0.75)} y={py(cW * 0.75)} textAnchor="middle" dominantBaseline="middle"
          fill={colors.lines} fontSize={Math.max(10, scale * 1.2)} fontWeight="bold" fontFamily="Inter, sans-serif"
          opacity={0.6}>D</text>
      </g>
    );
  };

  // ─── DIMENSION LABELS ─────────────────────────────────────────────────────
  // Dimension lines on the lawn just outside the border: length along the top,
  // width on the left, clear of accessory icons on the border strip
  const renderLabels = () => {
    const c = 'rgba(255,255,255,0.8)';
    const yT = oy - pad - 4 - 11;
    const xL = ox - pad - 4 - 11;
    const tick = 5;
    const pill = (x: number, y: number, text: string, rotate = false) => (
      <g transform={rotate ? `rotate(-90, ${x}, ${y})` : undefined}>
        <rect x={x - 22} y={y - 8} width={44} height={16} rx={8} fill="rgba(15,23,42,0.75)" />
        <text x={x} y={y + 0.5} textAnchor="middle" dominantBaseline="middle" fill="white"
          fontSize={10.5} fontWeight={600}>{text}</text>
      </g>
    );
    return (
      <g fontFamily="Inter, system-ui, sans-serif" style={{ userSelect: 'none' }}>
        <line x1={ox} y1={yT} x2={ox + svgCW} y2={yT} stroke={c} strokeWidth={1} />
        <line x1={ox} y1={yT - tick} x2={ox} y2={yT + tick} stroke={c} strokeWidth={1} />
        <line x1={ox + svgCW} y1={yT - tick} x2={ox + svgCW} y2={yT + tick} stroke={c} strokeWidth={1} />
        {/* Off-center: light poles sit at 1/6, 1/4, 1/2 and 3/4 of the length, scoreboards mid-side */}
        {pill(ox + svgCW * 0.38, yT, `${cL} ft`)}
        <line x1={xL} y1={oy} x2={xL} y2={oy + svgCH} stroke={c} strokeWidth={1} />
        <line x1={xL - tick} y1={oy} x2={xL + tick} y2={oy} stroke={c} strokeWidth={1} />
        <line x1={xL - tick} y1={oy + svgCH} x2={xL + tick} y2={oy + svgCH} stroke={c} strokeWidth={1} />
        {pill(xL, oy + svgCH * 0.3, `${cW} ft`, true)}
      </g>
    );
  };

  const renderCourt = () => {
    switch (type) {
      case 'basketball':    return renderBasketball();
      case 'tennis':        return renderTennis();
      case 'pickleball':    return renderPickleball();
      case 'multi-sport':   return renderMultiSport();
      case 'bocce-ball':    return renderBocce();
      case 'badminton':     return renderBadminton();
      case 'futsal':        return renderFutsal();
      case 'inline-hockey': return renderInlineHockey();
      case 'handball':      return renderHandball();
      case 'volleyball':    return renderVolleyball();
      case 'shuffleboard':  return renderShuffleboard();
      case 'four-square':   return renderFourSquare();
    }
  };

  return (
    <svg
      ref={ref}
      viewBox={`0 0 ${width} ${height}`}
      width="100%" height="100%"
      style={{ maxHeight: '100%', maxWidth: '100%' }}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        {surfaceFinish === 'textured' && (
          <pattern id={finishId} patternUnits="userSpaceOnUse" width="6" height="6">
            <circle cx="3" cy="3" r="1" fill="rgba(0,0,0,0.22)" />
          </pattern>
        )}
        {surfaceFinish === 'cushioned' && (
          <pattern id={finishId} patternUnits="userSpaceOnUse" width="12" height="12">
            <rect width="6" height="6" fill="rgba(255,255,255,0.09)" />
            <rect x="6" y="6" width="6" height="6" fill="rgba(255,255,255,0.09)" />
            <rect width="12" height="12" fill="none" stroke="rgba(0,0,0,0.08)" strokeWidth="0.5" />
          </pattern>
        )}
        <clipPath id={courtClipId}>
          <rect {...rp(0, 0, cL, cW)} rx={type === 'inline-hockey' ? rinkR * scale : 0} />
        </clipPath>
        <clipPath id={revealId}>
          <rect x={ox - pad - 6} y={0} width={svgCW + (pad + 6) * 2} height={height}>
            {!hideHotspots && (
              <animate ref={revealRef} attributeName="width" from={0} to={svgCW + (pad + 6) * 2}
                dur="0.9s" begin="indefinite" fill="remove"
                calcMode="spline" keyTimes="0;1" keySplines="0.3 0 0.2 1" />
            )}
          </rect>
        </clipPath>
        <pattern id={lawnId} patternUnits="userSpaceOnUse" width="64" height="64">
          <rect width="64" height="64" fill="#467535" />
          <rect width="32" height="64" fill="#4d7d3b" />
        </pattern>
      </defs>
      <rect width={width} height={height} fill={`url(#${lawnId})`} rx={8} />
      <rect x={ox - pad - 4} y={oy - pad - 4} width={svgCW + (pad + 4) * 2} height={svgCH + (pad + 4) * 2}
        fill="#b9b4aa" rx={3} />
      <rect x={ox - pad} y={oy - pad} width={svgCW + pad * 2} height={svgCH + pad * 2} fill={colors.border} rx={2} />
      {renderFencing()}
      {renderLighting()}
      <g clipPath={`url(#${revealId})`}>{renderCourt()}</g>
      {showLogo && (() => {
        const at = logoPlacement(type, cL, cW);
        const box = logoBox(config.logo!, at.size);
        return (
          <>
            <image href={config.logo!.url} x={px(at.x - box.w / 2)} y={py(at.y - box.h / 2)}
              width={box.w * scale} height={box.h * scale} opacity={0.92} preserveAspectRatio="xMidYMid meet" />
            {/* Repaint just the lines over the logo, as on a real court. fill-opacity 0 is
                inherited, so surfaces and labels in this copy are invisible. */}
            <g clipPath={`url(#${revealId})`} style={{ fillOpacity: 0 }} pointerEvents="none" aria-hidden>
              {renderCourt()}
            </g>
          </>
        );
      })()}
      {renderBenches()}
      {renderScoreboards()}
      {renderWaterFountain()}
      {renderLabels()}
      {!hideHotspots && renderHotspots()}
      <text
        x={width - 10} y={height - 10}
        textAnchor="end" fontSize={11}
        fontFamily="system-ui, sans-serif"
        fill="rgba(255,255,255,0.45)" fontWeight="600"
        letterSpacing="0.05em" style={{ userSelect: 'none' }}
      >mbsportsbuilders.com</text>
    </svg>
  );
});

export default CourtSVG;
