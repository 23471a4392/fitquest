export interface TrackSegment {
  segmentIndex: number;
  curvature: number;
  elevation: number;
  hasObstacle: boolean;
  obstacleLane: -1 | 0 | 1;
  foodType?: 'healthy' | 'junk';
  foodLane?: -1 | 0 | 1;
}

export function generateTrackSegments(totalDistanceMeters: number): TrackSegment[] {
  const segments: TrackSegment[] = [];
  const segmentCount = Math.floor(totalDistanceMeters / 25);

  for (let i = 0; i < segmentCount; i++) {
    const curve = Math.sin(i * 0.15) * 0.3;
    const elev = Math.sin(i * 0.08) * 5;
    const hasObs = i > 4 && Math.random() < 0.35;
    const obsLane = (Math.floor(Math.random() * 3) - 1) as -1 | 0 | 1;

    segments.push({
      segmentIndex: i,
      curvature: curve,
      elevation: elev,
      hasObstacle: hasObs,
      obstacleLane: obsLane,
      foodType: Math.random() < 0.65 ? 'healthy' : 'junk',
      foodLane: (Math.floor(Math.random() * 3) - 1) as -1 | 0 | 1,
    });
  }

  return segments;
}

export interface SampledTrackGeometry {
  curvature: number;
  elevation: number;
  segmentIndex: number;
}

/**
 * Linearly interpolates track curvature and elevation for any distance along the route.
 */
export function sampleTrackGeometryAtDistance(
  segments: TrackSegment[],
  distanceMeters: number
): SampledTrackGeometry {
  if (!segments || segments.length === 0) {
    return { curvature: 0, elevation: 0, segmentIndex: 0 };
  }

  const safeDistance = Math.max(0, Number.isFinite(distanceMeters) ? distanceMeters : 0);
  const floatIndex = safeDistance / 25;
  const idx = Math.min(segments.length - 1, Math.floor(floatIndex));
  const nextIdx = Math.min(segments.length - 1, idx + 1);
  const alpha = Math.max(0, Math.min(1, floatIndex - idx));

  const current = segments[idx];
  const next = segments[nextIdx];

  return {
    curvature: current.curvature + (next.curvature - current.curvature) * alpha,
    elevation: current.elevation + (next.elevation - current.elevation) * alpha,
    segmentIndex: idx,
  };
}
