import React, { useMemo, useState } from 'react';
import type { PlayerProfile } from '../types/game';
import { calculateBMR, estimateSubstrateOxidation } from '../simulation/metabolismEngine';
import { calculateUSNavyBodyFat, computeBodyComposition } from '../simulation/bodyComposition';
import { computeAdvancedBiometrics } from '../analytics/biometricsCalculator';
import { estimateVO2MaxFromRestingHR, getVO2MaxDetails } from '../simulation/vo2MaxEstimator';
import { estimateLactateThreshold } from '../simulation/lactateThreshold';
import { Activity, ArrowLeft, Flame, HeartPulse, ShieldAlert } from 'lucide-react';

interface MetabolicLabScreenProps {
  player: PlayerProfile | null;
  onBack: () => void;
  onPlayNow: () => void;
}

export const MetabolicLabScreen: React.FC<MetabolicLabScreenProps> = ({
  player,
  onBack,
  onPlayNow,
}) => {
  const [weightKg, setWeightKg] = useState<number>(player?.currentWeightKg ?? 75);
  const [heightCm, setHeightCm] = useState<number>(player?.heightCm ?? 175);
  const [age, setAge] = useState<number>(player?.age ?? 26);
  const [gender, setGender] = useState<'male' | 'female'>(
    player?.gender?.toLowerCase() === 'female' ? 'female' : 'male'
  );
  const [waistCm, setWaistCm] = useState<number>(82);
  const [neckCm, setNeckCm] = useState<number>(38);
  const [hipCm, setHipCm] = useState<number>(96);
  const [restingHr, setRestingHr] = useState<number>(58);
  const [fiveKmMin, setFiveKmMin] = useState<number>(24);
  const [intensityPct, setIntensityPct] = useState<number>(70);

  const metrics = useMemo(() => {
    const bodyFatPct = calculateUSNavyBodyFat(gender, heightCm, waistCm, neckCm, hipCm);
    const bodyComp = computeBodyComposition(weightKg, heightCm, bodyFatPct);
    const bmr = calculateBMR(weightKg, heightCm, age, gender, bodyFatPct);
    const biometrics = computeAdvancedBiometrics(weightKg, heightCm, waistCm, hipCm);
    const maxHr = Math.max(140, 220 - age);
    const vo2 = estimateVO2MaxFromRestingHR(restingHr, maxHr);
    const vo2Details = getVO2MaxDetails(vo2, gender);
    const lt = estimateLactateThreshold(maxHr, restingHr, fiveKmMin * 60);
    const oxidation = estimateSubstrateOxidation(intensityPct / 100, weightKg);

    return { bodyComp, bmr, biometrics, vo2Details, lt, oxidation };
  }, [weightKg, heightCm, age, gender, waistCm, neckCm, hipCm, restingHr, fiveKmMin, intensityPct]);

  return (
    <div className="w-full max-w-4xl mx-auto my-6 px-4 flex flex-col gap-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBack}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-300 hover:text-white text-xs font-semibold transition"
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <div className="text-center">
          <div className="inline-flex items-center gap-1.5 text-lime-400 text-xs font-bold uppercase tracking-wider mb-0.5">
            <Activity size={14} />
            <span>Physiological Telemetry Lab</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-100 tracking-tight">
            Metabolic & Biometrics Lab
          </h1>
        </div>

        <button
          onClick={onPlayNow}
          className="px-4 py-2 rounded-xl bg-lime-500 hover:bg-lime-400 text-slate-950 text-xs font-bold transition"
        >
          Start Run
        </button>
      </div>

      {/* Interactive Biometrics Inputs */}
      <div className="bg-slate-900/90 border border-lime-500/30 rounded-2xl p-5 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <label className="flex flex-col gap-1">
          <span className="text-slate-400 font-semibold">Weight (kg)</span>
          <input
            type="number"
            min={30}
            max={250}
            value={weightKg}
            onChange={(e) => setWeightKg(Number(e.target.value) || 70)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-bold"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-slate-400 font-semibold">Height (cm)</span>
          <input
            type="number"
            min={100}
            max={240}
            value={heightCm}
            onChange={(e) => setHeightCm(Number(e.target.value) || 170)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-bold"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-slate-400 font-semibold">Waist (cm)</span>
          <input
            type="number"
            min={45}
            max={180}
            value={waistCm}
            onChange={(e) => setWaistCm(Number(e.target.value) || 80)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-bold"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-slate-400 font-semibold">Neck (cm)</span>
          <input
            type="number"
            min={24}
            max={65}
            value={neckCm}
            onChange={(e) => setNeckCm(Number(e.target.value) || 36)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-bold"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-slate-400 font-semibold">Age (yrs)</span>
          <input
            type="number"
            min={10}
            max={100}
            value={age}
            onChange={(e) => setAge(Number(e.target.value) || 26)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-bold"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-slate-400 font-semibold">Resting HR (bpm)</span>
          <input
            type="number"
            min={35}
            max={110}
            value={restingHr}
            onChange={(e) => setRestingHr(Number(e.target.value) || 60)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-bold"
          />
        </label>

        <label className="flex flex-col gap-1">
          <span className="text-slate-400 font-semibold">Est. 5K Time (min)</span>
          <input
            type="number"
            min={13}
            max={60}
            value={fiveKmMin}
            onChange={(e) => setFiveKmMin(Number(e.target.value) || 25)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-slate-100 font-bold"
          />
        </label>

        <div className="flex flex-col gap-1">
          <span className="text-slate-400 font-semibold">Sex Formula</span>
          <div className="grid grid-cols-2 gap-1.5 h-full">
            {(['male', 'female'] as const).map((g) => (
              <button
                key={g}
                type="button"
                onClick={() => {
                  setGender(g);
                  if (g === 'female' && hipCm < 70) setHipCm(95);
                }}
                className={`rounded-xl border font-bold capitalize transition ${
                  gender === g
                    ? 'bg-lime-500/20 border-lime-400 text-lime-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                {g}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* BMR & TDEE */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-amber-400 text-xs font-bold uppercase">
            <Flame size={15} />
            <span>Metabolic Burn Profile</span>
          </div>
          <div className="text-3xl font-black text-lime-400">
            {metrics.bmr.recommendedBMR} <span className="text-xs text-slate-400 font-semibold">kcal BMR</span>
          </div>
          <div className="text-xs text-slate-300 space-y-1 pt-2 border-t border-slate-800">
            <div className="flex justify-between">
              <span className="text-slate-400">Mifflin-St Jeor</span>
              <span className="font-bold">{metrics.bmr.mifflinStJeor} kcal</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Active Athlete TDEE</span>
              <span className="font-bold text-emerald-400">{metrics.bmr.tdeeAthlete} kcal</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Marathon Prep TDEE</span>
              <span className="font-bold text-amber-300">{metrics.bmr.tdeeMarathonTraining} kcal</span>
            </div>
          </div>
        </div>

        {/* Body Composition & Screening */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase">
            <Activity size={15} />
            <span>Body Composition Estimate</span>
          </div>
          <div className="text-3xl font-black text-emerald-400">
            {metrics.bodyComp.bodyFatPercentage}%{' '}
            <span className="text-xs text-slate-400 font-semibold">({metrics.bodyComp.category})</span>
          </div>
          <div className="text-xs text-slate-300 space-y-1 pt-2 border-t border-slate-800">
            <div className="flex justify-between">
              <span className="text-slate-400">Lean Mass / FFMI</span>
              <span className="font-bold">
                {metrics.bodyComp.leanMassKg} kg ({metrics.bodyComp.ffmi})
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Waist-to-Height (WHtR)</span>
              <span className="font-bold">{metrics.biometrics.waistToHeightRatio}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Ideal Weight Window</span>
              <span className="font-bold text-lime-400">
                {metrics.biometrics.idealWeightRangeKg.min}–{metrics.biometrics.idealWeightRangeKg.max} kg
              </span>
            </div>
          </div>
        </div>

        {/* VO2Max & Lactate */}
        <div className="bg-slate-900/90 border border-slate-800 rounded-2xl p-5 flex flex-col gap-2">
          <div className="flex items-center gap-2 text-lime-400 text-xs font-bold uppercase">
            <HeartPulse size={15} />
            <span>Cardio & Lactate Engine</span>
          </div>
          <div className="text-3xl font-black text-amber-400">
            {metrics.vo2Details.vo2MaxMlKgMin}{' '}
            <span className="text-xs text-slate-400 font-semibold">
              VO2Max ({metrics.vo2Details.fitnessCategory})
            </span>
          </div>
          <div className="text-xs text-slate-300 space-y-1 pt-2 border-t border-slate-800">
            <div className="flex justify-between">
              <span className="text-slate-400">LT2 Threshold HR</span>
              <span className="font-bold text-rose-300">{metrics.lt.estimatedLT2HeartRateBpm} bpm</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Predicted 5K / 10K</span>
              <span className="font-bold">
                {metrics.vo2Details.predicted5kTimeFormatted} / {metrics.vo2Details.predicted10kTimeFormatted}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-400">Predicted Half</span>
              <span className="font-bold text-emerald-400">
                {metrics.vo2Details.predictedHalfMarathonTimeFormatted}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Substrate Oxidation Intensity Slider */}
      <div className="bg-slate-900/90 border border-lime-500/25 rounded-2xl p-5 flex flex-col gap-3">
        <div className="flex items-center justify-between text-xs">
          <span className="font-bold uppercase tracking-wider text-slate-200">
            Substrate Fuel Mix at {intensityPct}% VO2Max Effort (RER {metrics.oxidation.rer})
          </span>
          <span className="text-lime-400 font-extrabold">
            Fat {metrics.oxidation.fatPercent}% • Carbs {metrics.oxidation.carbPercent}%
          </span>
        </div>
        <input
          type="range"
          min={40}
          max={95}
          step={5}
          value={intensityPct}
          onChange={(e) => setIntensityPct(Number(e.target.value))}
          aria-label="Exercise Intensity VO2Max Percent"
          className="w-full accent-lime-500"
        />
        <div className="flex justify-between text-[11px] text-slate-400">
          <span>Fat Oxidation: {metrics.oxidation.fatGramsPerHour} g/hr</span>
          <span>Glycogen Burn: {metrics.oxidation.carbGramsPerHour} g/hr</span>
        </div>
      </div>

      <div className="flex items-center gap-2 text-[11px] text-amber-300/80 bg-amber-500/10 border border-amber-500/30 rounded-xl px-4 py-2.5">
        <ShieldAlert size={15} className="shrink-0 text-amber-400" />
        <span>
          Metabolic, US Navy body fat, and VO2Max estimates are educational screening simulations—not medical diagnoses.
        </span>
      </div>
    </div>
  );
};
