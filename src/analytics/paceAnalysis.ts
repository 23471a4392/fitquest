export interface SplitAnalysis {
  isNegativeSplit: boolean;
  firstHalfPaceSec: number;
  secondHalfPaceSec: number;
  paceVarianceIndex: number;
  pacingGrade: 'Masterful (Negative Split)' | 'Even Paced' | 'Positive Split (Started Too Fast)';
  averagePaceSec?: number;
  fastestSplitSec?: number;
  slowestSplitSec?: number;
  consistencyPct?: number;
  splitDeltaSec?: number;
}

export function formatPaceMinSec(secondsPerKm: number): string {
  const safe = Number.isFinite(secondsPerKm) && secondsPerKm > 0 ? Math.round(secondsPerKm) : 0;
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${String(secs).padStart(2, '0')}/km`;
}

export function analyzeRunningSplits(splitsSec: number[]): SplitAnalysis {
  const clean = splitsSec.filter((v) => Number.isFinite(v) && v > 0);
  if (clean.length === 0) {
    return {
      isNegativeSplit: false,
      firstHalfPaceSec: 300,
      secondHalfPaceSec: 300,
      paceVarianceIndex: 0,
      pacingGrade: 'Even Paced',
      averagePaceSec: 300,
      fastestSplitSec: 300,
      slowestSplitSec: 300,
      consistencyPct: 100,
      splitDeltaSec: 0,
    };
  }
  if (clean.length === 1) {
    const val = Math.round(clean[0]);
    return {
      isNegativeSplit: false,
      firstHalfPaceSec: val,
      secondHalfPaceSec: val,
      paceVarianceIndex: 0,
      pacingGrade: 'Even Paced',
      averagePaceSec: val,
      fastestSplitSec: val,
      slowestSplitSec: val,
      consistencyPct: 100,
      splitDeltaSec: 0,
    };
  }

  const mid = Math.floor(clean.length / 2);
  const firstHalf = clean.slice(0, mid).reduce((a, b) => a + b, 0) / mid;
  const secondHalf = clean.slice(mid).reduce((a, b) => a + b, 0) / (clean.length - mid);
  const avg = clean.reduce((a, b) => a + b, 0) / clean.length;
  const variance = clean.reduce((sum, v) => sum + Math.pow(v - avg, 2), 0) / clean.length;
  const stdDev = Math.sqrt(variance);
  const cv = avg > 0 ? stdDev / avg : 0;

  const isNeg = secondHalf < firstHalf;
  let grade: SplitAnalysis['pacingGrade'] = 'Even Paced';
  if (secondHalf < firstHalf - 5) grade = 'Masterful (Negative Split)';
  else if (secondHalf > firstHalf + 10) grade = 'Positive Split (Started Too Fast)';

  return {
    isNegativeSplit: isNeg,
    firstHalfPaceSec: Math.round(firstHalf),
    secondHalfPaceSec: Math.round(secondHalf),
    paceVarianceIndex: Math.round(Math.abs(firstHalf - secondHalf)),
    pacingGrade: grade,
    averagePaceSec: Math.round(avg),
    fastestSplitSec: Math.round(Math.min(...clean)),
    slowestSplitSec: Math.round(Math.max(...clean)),
    consistencyPct: Math.max(0, Math.min(100, Math.round((1 - cv) * 100))),
    splitDeltaSec: Math.round(secondHalf - firstHalf),
  };
}
