import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowLeft,
  Calendar,
  Flame,
  Gauge,
  Heart,
  ShieldCheck,
  Timer,
} from 'lucide-react';
import type { PlayerProfile } from '../types/game';
import { generate12WeekPlan } from '../training/periodizationPlans';
import { calculateJackDanielsPaces } from '../training/runningPacingMatrix';
import { calculateHeartRateZones } from '../training/heartRateZones';
import { evaluateACWR } from '../training/trainingLoad';
import { computeDailyRecoveryScore } from '../training/recoveryAdvisor';
import { generatePersonalizedWorkout } from '../training/workoutGenerator';

interface TrainingPlannerScreenProps {
  player: PlayerProfile | null;
  onBack: () => void;
  onPlayNow: () => void;
}

type RaceDistance = '5K' | '10K' | 'Half Marathon' | 'Marathon';

const RACE_OPTIONS: RaceDistance[] = ['5K', '10K', 'Half Marathon', 'Marathon'];

export const TrainingPlannerScreen: React.FC<TrainingPlannerScreenProps> = ({
  player,
  onBack,
  onPlayNow,
}) => {
  const [targetRace, setTargetRace] = useState<RaceDistance>('10K');
  const [fiveKmMin, setFiveKmMin] = useState<number>(25);
  const [restingHr, setRestingHr] = useState<number>(58);
  const [past7Km, setPast7Km] = useState<number>(32);
  const [avg28Km, setAvg28Km] = useState<number>(30);
  const [sleepHours, setSleepHours] = useState<number>(7.5);
  const [fitnessLevel, setFitnessLevel] = useState<'beginner' | 'intermediate' | 'advanced'>(
    'intermediate'
  );
  const [workoutFocus, setWorkoutFocus] = useState<
    'endurance' | 'speed' | 'fat_burn' | 'recovery'
  >('endurance');

  const maxHr = Math.max(145, 220 - (player?.age ?? 26));

  const analytics = useMemo(() => {
    const plan = generate12WeekPlan(targetRace);
    const paces = calculateJackDanielsPaces(fiveKmMin * 60);
    const zones = calculateHeartRateZones(maxHr, restingHr, 'karvonen');
    const acwr = evaluateACWR(past7Km, avg28Km);
    const recovery = computeDailyRecoveryScore(sleepHours, 8, 1, 3, acwr.acwrRatio);
    const distanceKm =
      targetRace === '5K' ? 5 : targetRace === '10K' ? 10 : targetRace === 'Half Marathon' ? 21 : 42;
    const workout = generatePersonalizedWorkout(fitnessLevel, distanceKm, workoutFocus);

    return { plan, paces, zones, acwr, recovery, workout };
  }, [
    targetRace,
    fiveKmMin,
    maxHr,
    restingHr,
    past7Km,
    avg28Km,
    sleepHours,
    fitnessLevel,
    workoutFocus,
  ]);

  return (
    <div className="w-full max-w-6xl mx-auto my-6 px-4 flex flex-col gap-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBack}
            aria-label="Back to Menu"
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/80 border border-slate-700 text-slate-200 hover:border-lime-400/50 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back</span>
          </button>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white flex items-center gap-2">
              <Calendar className="w-7 h-7 text-lime-400" />
              12-Week Adaptive Training Planner
            </h1>
            <p className="text-sm text-slate-400">
              Jack Daniels pacing zones, Karvonen HR matrix, ACWR injury guardrails, and daily readiness
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={onPlayNow}
          className="px-4 py-2.5 rounded-xl bg-lime-400 text-slate-950 font-bold hover:bg-lime-300 transition flex items-center gap-2"
        >
          <Flame className="w-4 h-4" />
          Hit the Track
        </button>
      </div>

      {/* Athlete Calibration Inputs */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col gap-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold uppercase tracking-wider text-slate-400 mr-1">
            Target Race:
          </span>
          {RACE_OPTIONS.map((race) => (
            <button
              key={race}
              type="button"
              onClick={() => setTargetRace(race)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                targetRace === race
                  ? 'bg-lime-400 text-slate-950 border-lime-300'
                  : 'bg-slate-950 text-slate-300 border-slate-700 hover:border-slate-500'
              }`}
            >
              {race}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          <label className="flex flex-col gap-1 text-xs text-slate-300">
            <span>5K Time (min)</span>
            <input
              type="number"
              min={13}
              max={60}
              value={fiveKmMin}
              onChange={(e) => setFiveKmMin(Math.max(13, Number(e.target.value) || 25))}
              className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-300">
            <span>Resting HR (bpm)</span>
            <input
              type="number"
              min={35}
              max={105}
              value={restingHr}
              onChange={(e) => setRestingHr(Math.max(35, Number(e.target.value) || 58))}
              className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-300">
            <span>7-Day Load (km)</span>
            <input
              type="number"
              min={0}
              max={220}
              value={past7Km}
              onChange={(e) => setPast7Km(Math.max(0, Number(e.target.value) || 0))}
              className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-300">
            <span>28-Day Avg (km)</span>
            <input
              type="number"
              min={5}
              max={200}
              value={avg28Km}
              onChange={(e) => setAvg28Km(Math.max(5, Number(e.target.value) || 30))}
              className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-300">
            <span>Sleep (hours)</span>
            <input
              type="number"
              step={0.5}
              min={3}
              max={12}
              value={sleepHours}
              onChange={(e) => setSleepHours(Math.max(3, Number(e.target.value) || 7.5))}
              className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            />
          </label>
          <label className="flex flex-col gap-1 text-xs text-slate-300">
            <span>Athlete Tier</span>
            <select
              value={fitnessLevel}
              onChange={(e) =>
                setFitnessLevel(e.target.value as 'beginner' | 'intermediate' | 'advanced')
              }
              className="px-2.5 py-2 rounded-lg bg-slate-950 border border-slate-700 text-white"
            >
              <option value="beginner">Beginner</option>
              <option value="intermediate">Intermediate</option>
              <option value="advanced">Advanced</option>
            </select>
          </label>
        </div>
      </div>

      {/* Readiness + Pacing + ACWR */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col gap-3">
          <h2 className="font-bold text-white flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            Workload & Readiness
          </h2>
          <div className="flex items-center justify-between bg-slate-950 rounded-xl p-3 border border-slate-800">
            <div>
              <div className="text-xs text-slate-400">ACWR Ratio</div>
              <div className="text-2xl font-black text-lime-300">{analytics.acwr.acwrRatio}</div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-300">
              {analytics.acwr.injuryRiskStatus}
            </span>
          </div>
          <p className="text-xs text-slate-300">{analytics.acwr.recommendedAdjustment}</p>
          <div className="flex items-center justify-between bg-slate-950 rounded-xl p-3 border border-slate-800">
            <div>
              <div className="text-xs text-slate-400">Daily Recovery Score</div>
              <div className="text-2xl font-black text-emerald-300">
                {analytics.recovery.score}/100
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-lime-500/20 text-lime-300">
              {analytics.recovery.readinessState}
            </span>
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col gap-3">
          <h2 className="font-bold text-white flex items-center gap-2">
            <Timer className="w-5 h-5 text-amber-400" />
            Jack Daniels Pacing Matrix
          </h2>
          <div className="grid grid-cols-1 gap-2 text-sm">
            {[
              { label: 'Easy / Recovery', value: analytics.paces.easyPaceMinKm },
              { label: 'Marathon Cruise', value: analytics.paces.marathonPaceMinKm },
              { label: 'Lactate Threshold', value: analytics.paces.thresholdPaceMinKm },
              { label: 'VO2Max 5K Interval', value: analytics.paces.interval5kPaceMinKm },
              { label: 'Speed Repetition', value: analytics.paces.repetitionPaceMinKm },
            ].map((row) => (
              <div
                key={row.label}
                className="flex items-center justify-between bg-slate-950 rounded-lg px-3 py-2 border border-slate-800/80"
              >
                <span className="text-slate-300 text-xs">{row.label}</span>
                <span className="font-bold text-lime-300 font-mono text-xs">{row.value}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col gap-3">
          <h2 className="font-bold text-white flex items-center gap-2">
            <Heart className="w-5 h-5 text-lime-400" />
            Karvonen Heart Rate Zones (Max {maxHr} bpm)
          </h2>
          <div className="flex flex-col gap-2">
            {analytics.zones.map((z) => (
              <div
                key={z.zone}
                className="flex items-center justify-between bg-slate-950 rounded-lg px-3 py-2 border border-slate-800/80 text-xs"
              >
                <div>
                  <span className="font-bold text-white">Z{z.zone}: {z.name}</span>
                  <div className="text-slate-400 text-[11px]">{z.fuelSource}</div>
                </div>
                <span className="font-bold text-emerald-300 font-mono">
                  {z.minBpm}–{z.maxBpm} bpm
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Personalized Workout Generator */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="font-bold text-white flex items-center gap-2">
            <Gauge className="w-5 h-5 text-lime-400" />
            Today&apos;s Prescribed Workout: {analytics.workout.title}
          </h2>
          <div className="flex items-center gap-1.5">
            {(['endurance', 'speed', 'fat_burn', 'recovery'] as const).map((focus) => (
              <button
                key={focus}
                type="button"
                onClick={() => setWorkoutFocus(focus)}
                className={`px-2.5 py-1 rounded-lg text-xs font-semibold capitalize border ${
                  workoutFocus === focus
                    ? 'bg-emerald-500/25 border-emerald-400 text-emerald-200'
                    : 'bg-slate-950 border-slate-700 text-slate-400'
                }`}
              >
                {focus.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>
        <p className="text-xs text-slate-300">
          {analytics.workout.description} —{' '}
          <strong className="text-lime-300">
            {analytics.workout.totalDurationMinutes} min / ~{analytics.workout.estimatedDistanceKm} km
          </strong>
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
          <div className="bg-slate-950 rounded-xl p-3 border border-slate-800">
            <div className="font-bold text-amber-300 mb-1">Warmup</div>
            {analytics.workout.warmup.map((step, i) => (
              <p key={i} className="text-slate-300">
                {step.name} ({step.durationMinutes} min, Z{step.targetHeartRateZone})
              </p>
            ))}
          </div>
          <div className="bg-slate-950 rounded-xl p-3 border border-slate-800">
            <div className="font-bold text-lime-300 mb-1">Main Set</div>
            {analytics.workout.mainSet.map((step, i) => (
              <p key={i} className="text-slate-300">
                {step.name} ({step.durationMinutes} min, Z{step.targetHeartRateZone})
              </p>
            ))}
          </div>
          <div className="bg-slate-950 rounded-xl p-3 border border-slate-800">
            <div className="font-bold text-emerald-300 mb-1">Cooldown</div>
            {analytics.workout.cooldown.map((step, i) => (
              <p key={i} className="text-slate-300">
                {step.name} ({step.durationMinutes} min, Z{step.targetHeartRateZone})
              </p>
            ))}
          </div>
        </div>
      </div>

      {/* 12-Week Periodized Macro-Cycle */}
      <div className="rounded-2xl bg-slate-900/80 border border-slate-800 p-4 flex flex-col gap-3">
        <h2 className="font-bold text-white flex items-center gap-2">
          <Activity className="w-5 h-5 text-emerald-400" />
          {analytics.plan.planName} ({analytics.plan.totalWeeks} Weeks)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {analytics.plan.weeks.map((week) => (
            <div
              key={week.weekNumber}
              className="rounded-xl bg-slate-950/90 border border-slate-800 p-3 flex flex-col gap-1.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-bold text-white text-sm">Week {week.weekNumber}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-lime-500/20 text-lime-300">
                  {week.phase}
                </span>
              </div>
              <div className="text-xs font-semibold text-emerald-300">
                Volume: {week.weeklyMileageKm} km
              </div>
              <p className="text-[11px] text-slate-400">{week.focus}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
