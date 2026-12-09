import { describe, expect, it } from 'vitest';
import {
  ACCESSORIES, COURT_LABELS, COURT_PRESETS, DEFAULT_COLORS, DIM_LIMITS, logoPlacement, logoBox,
  threePointLine, tennisLayout, pickleballLayout, multiSportPickleball, badmintonLayout, attackLineDist,
  handballLayout, futsalLayout, hockeyLayout,
} from '../../src/utils/courtData';
import type { CourtType } from '../../src/types/court';

const types = Object.keys(COURT_LABELS) as CourtType[];

describe('court catalog', () => {
  it('has colors and at least one preset for every sport', () => {
    for (const t of types) {
      expect(DEFAULT_COLORS[t], t).toBeDefined();
      expect(COURT_PRESETS.some((p) => p.type === t), t).toBe(true);
    }
  });

  it('keeps every preset inside the allowed size range', () => {
    for (const p of COURT_PRESETS) {
      expect(p.dimensions.length, p.id).toBeGreaterThanOrEqual(DIM_LIMITS.length.min);
      expect(p.dimensions.length, p.id).toBeLessThanOrEqual(DIM_LIMITS.length.max);
      expect(p.dimensions.width, p.id).toBeGreaterThanOrEqual(DIM_LIMITS.width.min);
      expect(p.dimensions.width, p.id).toBeLessThanOrEqual(DIM_LIMITS.width.max);
    }
  });

  it('only lists real sports as accessory-compatible', () => {
    for (const a of ACCESSORIES) for (const t of a.compatibleCourts) expect(types, a.id).toContain(t);
  });

  it('places the logo fully inside the court for every preset', () => {
    for (const p of COURT_PRESETS) {
      const { length: L, width: W } = p.dimensions;
      const at = logoPlacement(p.type, L, W);
      for (const shape of [{ w: 400, h: 200 }, { w: 200, h: 400 }]) {
        const box = logoBox(shape, at.size);
        expect(at.x - box.w / 2, p.id).toBeGreaterThanOrEqual(0);
        expect(at.x + box.w / 2, p.id).toBeLessThanOrEqual(L);
        expect(at.y - box.h / 2, p.id).toBeGreaterThanOrEqual(0);
        expect(at.y + box.h / 2, p.id).toBeLessThanOrEqual(W);
      }
    }
  });
});

describe('court markings', () => {
  const sizes = [[10, 4], [18, 20], [44, 20], [52, 26], [78, 36], [94, 50], [131, 66], [300, 150]];

  it('uses the regulation measurements on full-size courts', () => {
    expect(threePointLine(50).corner).toBe(22);
    expect(tennisLayout(120, 60)).toMatchObject({ playL: 78, playW: 36, offX: 21, offY: 12, svc: 21 });
    expect(pickleballLayout(60, 30)).toMatchObject({ offX: 8, nvz: 7 });
    expect(badmintonLayout(44, 20)).toMatchObject({ shortSvc: 6.5, longSvc: 2.5, doubles: true });
    expect(handballLayout(131, 66)).toMatchObject({ goalAreaR: 19.7, freeThrowR: 29.5 });
    expect(futsalLayout(131, 66)).toMatchObject({ penR: 19.7, centerR: 9.84 });
    expect(hockeyLayout(200, 85)).toMatchObject({ goalLineX: 11, centerR: 15 });
  });

  it('keeps markings on the court and clear of each other at any size', () => {
    for (const [L, W] of sizes) {
      expect(threePointLine(W).corner, `${L}x${W}`).toBeLessThan(W / 2);
      const t = tennisLayout(L, W);
      expect(t.svc).toBeLessThan(t.playL / 2);
      const p = pickleballLayout(L, W);
      expect(p.nvz).toBeLessThan(p.playL / 2);
      const m = multiSportPickleball(L, W);
      for (const x of m.xs) expect(x).toBeGreaterThanOrEqual(0);
      expect(m.xs[m.xs.length - 1] + m.len).toBeLessThanOrEqual(L);
      const b = badmintonLayout(L, W);
      expect(b.shortSvc + b.longSvc).toBeLessThan(b.playL / 2);
      expect(attackLineDist(L)).toBeLessThan(L / 2);
      const h = handballLayout(L, W);
      expect(h.freeThrowR + h.centerR).toBeLessThan(L / 2);
      const f = futsalLayout(L, W);
      expect(f.penR + f.centerR).toBeLessThan(L / 2);
      const k = hockeyLayout(L, W);
      expect(k.goalLineX).toBeLessThan(k.spotX);
      expect(k.spotX).toBeLessThan(k.blueX);
      expect(k.centerR).toBeLessThan(L / 2 - k.blueX);
    }
  });
});

describe('will it fit', () => {
  it('accepts a court that fits either way round', async () => {
    const { fitsInSpace } = await import('../../src/utils/courtData');
    expect(fitsInSpace({ length: 94, width: 50 }, { length: 100, width: 60 })).toBe(true);
    expect(fitsInSpace({ length: 94, width: 50 }, { length: 60, width: 100 })).toBe(true);
    expect(fitsInSpace({ length: 94, width: 50 }, { length: 90, width: 60 })).toBe(false);
    expect(fitsInSpace({ length: 44, width: 20 }, { length: 44, width: 20 })).toBe(true);
  });
});
