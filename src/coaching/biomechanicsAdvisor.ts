export interface RunningFormEvaluation {
  optimalCadenceRangeSpm: string;
  footstrikeRecommendation: string;
  verticalOscillationTargetCm: string;
  paceZone: 'easy' | 'tempo' | 'speed';
  keyFormCues: string[];
}

export function getFormCuesForPace(paceMinKm: number): RunningFormEvaluation {
  const safePace = Number.isFinite(paceMinKm) && paceMinKm > 0 ? paceMinKm : 5.5;

  if (safePace <= 4.15) {
    return {
      optimalCadenceRangeSpm: '182 - 194 SPM',
      footstrikeRecommendation: 'Forefoot-to-midfoot reactive contact with minimal ground contact time',
      verticalOscillationTargetCm: '5.5 - 7.5 cm (channel power horizontally)',
      paceZone: 'speed',
      keyFormCues: [
        'Drive knee upward and whip heel cleanly under glutes on recovery phase.',
        'Maintain tall spine with crisp 90-degree arm pump.',
        'Keep jaw, neck, and wrists relaxed at peak turnover.',
      ],
    };
  }

  if (safePace <= 5.25) {
    return {
      optimalCadenceRangeSpm: '174 - 184 SPM',
      footstrikeRecommendation: 'Midfoot landing with contact point directly below the center of mass',
      verticalOscillationTargetCm: '6.0 - 8.5 cm (minimize wasted vertical bouncing)',
      paceZone: 'tempo',
      keyFormCues: [
        'Gaze 15-20 meters ahead, not straight down at your sneakers.',
        'Slight forward lean originating from the ankles, not bent at the waist.',
        'Relaxed jaw and dropped shoulders; hands cupped loosely like holding a potato chip.',
        'Compact 90-degree arm drive with elbows tracking straight back.',
      ],
    };
  }

  return {
    optimalCadenceRangeSpm: '166 - 176 SPM',
    footstrikeRecommendation: 'Soft midfoot or gentle rolling rearfoot strike to keep impact gentle',
    verticalOscillationTargetCm: '7.0 - 9.5 cm (relaxed elastic recoil)',
    paceZone: 'easy',
    keyFormCues: [
      'Take shorter, softer steps rather than reaching ahead of your hips.',
      'Check conversational breathing rhythm (3:3 or 4:4 steps per breath).',
      'Shake out shoulders every kilometer to prevent tension creep.',
    ],
  };
}
