export interface PacingTargets {
  easyPaceMinKm: string;
  marathonPaceMinKm: string;
  thresholdPaceMinKm: string;
  interval5kPaceMinKm: string;
  repetitionPaceMinKm: string;
}

export function calculateJackDanielsPaces(fiveKmTimeSeconds: number): PacingTargets {
  const safeSeconds =
    Number.isFinite(fiveKmTimeSeconds) && fiveKmTimeSeconds > 0 ? fiveKmTimeSeconds : 1500;
  const fiveKmPaceSec = safeSeconds / 5;
  const easyPaceSec = fiveKmPaceSec * 1.32;
  const marathonPaceSec = fiveKmPaceSec * 1.16;
  const thresholdPaceSec = fiveKmPaceSec * 1.06;
  const intervalPaceSec = fiveKmPaceSec * 0.97;
  const repetitionPaceSec = fiveKmPaceSec * 0.9;

  const formatPace = (sec: number) => {
    const totalRounded = Math.max(0, Math.round(sec));
    const mins = Math.floor(totalRounded / 60);
    const s = totalRounded % 60;
    return mins + ':' + (s < 10 ? '0' : '') + s + ' /km';
  };

  return {
    easyPaceMinKm: formatPace(easyPaceSec),
    marathonPaceMinKm: formatPace(marathonPaceSec),
    thresholdPaceMinKm: formatPace(thresholdPaceSec),
    interval5kPaceMinKm: formatPace(intervalPaceSec),
    repetitionPaceMinKm: formatPace(repetitionPaceSec),
  };
}
