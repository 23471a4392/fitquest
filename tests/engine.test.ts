// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { updateCameraSpring } from '../src/engine/cameraController';
import { updateCombo } from '../src/engine/comboSystem';
import { getPatternForLevel } from '../src/engine/obstaclePatterns';
import { ParticleEmitter } from '../src/engine/particleSystem';
import { createPhysicsBody, updatePhysics } from '../src/engine/physicsEngine';
import {
  generateTrackSegments,
  sampleTrackGeometryAtDistance,
} from '../src/engine/trackGenerator';
import { getWeatherForLevel } from '../src/engine/weatherSystem';

describe('FitQuest Game Engine Integration', () => {
  it('progressively scales combo multipliers and resets on junk food', () => {
    let combo = { currentStreak: 0, multiplier: 1.0, maxCombo: 0, lastCollectTimestamp: 0 };
    for (let i = 0; i < 10; i++) {
      combo = updateCombo(combo, true);
    }
    expect(combo.currentStreak).toBe(10);
    expect(combo.multiplier).toBe(1.5);
    expect(combo.maxCombo).toBe(10);

    const broken = updateCombo(combo, false);
    expect(broken.currentStreak).toBe(0);
    expect(broken.multiplier).toBe(1.0);
    expect(broken.maxCombo).toBe(10);
  });

  it('returns distinct athletic weather palettes per level environment', () => {
    const park = getWeatherForLevel('park');
    const city = getWeatherForLevel('city');
    const marathon = getWeatherForLevel('marathon');
    expect(park.theme).toBe('morning_park');
    expect(city.theme).toBe('sunset_city');
    expect(marathon.theme).toBe('neon_night');
    expect(park.skyGradientTop).not.toBe(city.skyGradientTop);
  });

  it('updates 3D physics body jump arc and camera FOV spring', () => {
    const body = createPhysicsBody({ x: 0, y: 1, z: 0 });
    body.velocity.y = 5;
    body.isGrounded = false;
    updatePhysics(body, 0.016);
    expect(body.position.y).toBeGreaterThan(0);

    const cam = updateCameraSpring({ x: 0, y: 2, fovMultiplier: 1.0, shakeMagnitude: 4 }, 10, true, 0.05);
    expect(cam.x).toBeGreaterThan(0);
    expect(cam.fovMultiplier).toBeGreaterThan(1.0);
    expect(cam.shakeMagnitude).toBeLessThan(4);
  });

  it('generates procedural track segments and interpolates geometry smoothly', () => {
    const segs = generateTrackSegments(1000);
    expect(segs.length).toBe(40);

    const mid = sampleTrackGeometryAtDistance(segs, 12.5);
    expect(mid.segmentIndex).toBe(0);
    expect(mid.curvature).toBeCloseTo((segs[0].curvature + segs[1].curvature) / 2, 5);
    expect(mid.elevation).toBeCloseTo((segs[0].elevation + segs[1].elevation) / 2, 5);

    expect(sampleTrackGeometryAtDistance([], 50)).toEqual({
      curvature: 0,
      elevation: 0,
      segmentIndex: 0,
    });
  });

  it('scales obstacle patterns cleanly by level difficulty', () => {
    const lvl1 = getPatternForLevel(1, 0.99);
    expect(lvl1.lanes.length).toBeLessThanOrEqual(2);
    const lvl5 = getPatternForLevel(5, 0.99);
    expect(lvl5.lanes.length).toBeGreaterThanOrEqual(1);
  });

  it('caps ParticleEmitter pool size and recycles expired particles', () => {
    const emitter = new ParticleEmitter(20);
    emitter.emit(100, 100, '#84cc16', 50);
    expect(emitter.getActiveParticles().length).toBe(20);

    for (let f = 0; f < 40; f++) {
      emitter.update(1 / 60);
    }
    expect(emitter.getActiveParticles().length).toBe(0);
  });
});
