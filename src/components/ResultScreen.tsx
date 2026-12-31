import React, { useState } from 'react';
import type { GameSummary } from '../types/game';
import { formatDistance, formatScore, formatWeight, getBMICategoryMeta } from '../utils/gameLogic';
import { addLeaderboardEntry } from '../utils/storage';
import { calculateRunningCalorieExpenditure } from '../simulation/energyExpenditure';
import { generateNutritionDiagnostic } from '../coaching/nutritionAdviceEngine';
import { getPostWorkoutRefuelPlan } from '../recipes/postWorkoutRefuel';
import { generateAthleteReportCard } from '../analytics/exportReport';
import { triggerTextDownload } from '../utils/download';
import { FitQuestApiClient } from '../api/fitquestClient';
import { CheckCircle2, RotateCcw, ArrowRight, Trophy, BarChart3, Flame, Utensils, AlertTriangle, Download } from 'lucide-react';

interface ResultScreenProps {
  summary: GameSummary;
  hasNextLevel: boolean;
  onPlayAgain: () => void;
  onNextLevel: () => void;
  onGoToLeaderboard: () => void;
  onGoHome: () => void;
}

export const ResultScreen: React.FC<ResultScreenProps> = ({
  summary,
  hasNextLevel,
  onPlayAgain,
  onNextLevel,
  onGoToLeaderboard,
  onGoHome,
}) => {
  const [isSaved, setIsSaved] = useState(false);
  const [syncLabel, setSyncLabel] = useState('Save to Leaderboard');

  const finalMeta = getBMICategoryMeta(summary.bmiCategory);
  const goalReached = summary.scoreBreakdown.goalCompletionBonus > 0;
  const distKm = Math.max(0.1, summary.distanceCoveredMeters / 1000);
  const avgPaceMinKm = Math.min(15, Math.max(2.5, (summary.timeElapsedSeconds / 60) / distKm));
  const burnAudit = calculateRunningCalorieExpenditure(summary.finalWeight, distKm, avgPaceMinKm, 0);
  const nutritionDiagnostic = generateNutritionDiagnostic(
    summary.player.fitnessGoal,
    summary.healthyFoodsCollected,
    summary.junkFoodsCollected,
    summary.finalWeight
  );
  const refuelPlan = getPostWorkoutRefuelPlan(distKm, summary.finalWeight);

  const handleSaveToLeaderboard = async () => {
    if (isSaved) return;
    const entry = {
      id: `lb_${Date.now()}`,
      playerName: summary.player.name,
      score: summary.finalScore,
      bmiImprovement: Math.round((summary.initialBMI - summary.finalBMI) * 10) / 10,
      healthyChoices: summary.healthyFoodsCollected,
      junkChoices: summary.junkFoodsCollected,
      distanceMeters: summary.distanceCoveredMeters,
      rankGrade: summary.rank,
      date: new Date().toISOString().slice(0, 10),
      levelName: summary.level.name,
    };
    addLeaderboardEntry(entry);
    setIsSaved(true);
    setSyncLabel('Saved Locally ✓');

    try {
      const client = new FitQuestApiClient();
      const syncRes = await client.submitLeaderboardScore(entry);
      if (syncRes.synced) setSyncLabel('Synced Local & API ✓');
      else if (syncRes.queued) setSyncLabel('Saved + Queued Offline ✓');
    } catch {
      // Keep local save cleanly
    }
  };

  const handleDownloadReport = () => {
    const reportText = generateAthleteReportCard(summary);
    const safePlayer = summary.player.name.replace(/[^a-z0-9_-]/gi, '_').toLowerCase() || 'runner';
    triggerTextDownload(`fitquest-report-${safePlayer}.txt`, reportText, 'text/plain;charset=utf-8');
  };

  const getRankBadgeClass = (rank: string) => {
    switch (rank) {
      case 'S':
        return 'border-amber-400 text-amber-300 bg-amber-500/20 shadow-amber-500/30';
      case 'A':
        return 'border-lime-400 text-lime-300 bg-lime-500/20 shadow-lime-500/30';
      case 'B':
        return 'border-emerald-400 text-emerald-300 bg-emerald-500/20 shadow-emerald-500/30';
      case 'C':
        return 'border-orange-400 text-orange-300 bg-orange-500/20 shadow-orange-500/30';
      default:
        return 'border-rose-400 text-rose-300 bg-rose-500/20 shadow-rose-500/30';
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto my-6 px-4 animate-fade-in">
      <div className="bg-slate-900/95 border-2 border-lime-500/40 rounded-3xl p-6 sm:p-8 backdrop-blur-xl shadow-2xl flex flex-col gap-6">
        {/* Header Banner */}
        <div className="text-center">
          {goalReached ? (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-lime-500/20 border border-lime-500/40 text-lime-400 font-black text-xs uppercase tracking-widest mb-3">
              <CheckCircle2 size={16} />
              <span>Goal Achieved – Quest Complete!</span>
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-rose-500/20 border border-rose-500/40 text-rose-300 font-black text-xs uppercase tracking-widest mb-3">
              <AlertTriangle size={16} />
              <span>Run Ended Early – Health Depleted</span>
            </div>
          )}
          <h1 className="text-3xl sm:text-5xl font-black text-slate-100 tracking-tight">
            RUNNER EVALUATION
          </h1>
          <p className="text-xs sm:text-sm text-slate-400 mt-1">
            {goalReached ? 'Completed' : 'Covered'} {summary.level.name} ({formatDistance(summary.distanceCoveredMeters)}) in{' '}
            {summary.timeElapsedSeconds}s
          </p>
        </div>

        {/* Top Highlight: Score & Rank Stamp */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-950/70 border border-lime-500/30 rounded-2xl p-5 items-center">
          {/* Final Score */}
          <div className="flex flex-col">
            <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Total Run Score</span>
            <div className="text-4xl sm:text-5xl font-black text-lime-400 tracking-tight mt-1">
              {formatScore(summary.finalScore)}
            </div>
            <span className="text-xs text-slate-500 mt-1">
              Player: <strong className="text-slate-200">{summary.player.name}</strong> • Goal:{' '}
              <strong className="text-slate-200">{summary.player.fitnessGoal.replace('_', ' ')}</strong>
            </span>
          </div>

          {/* Performance Rank Badge */}
          <div className="flex items-center justify-start sm:justify-end gap-4">
            <div
              className={`w-20 h-20 sm:w-24 sm:h-24 rounded-2xl border-2 flex items-center justify-center font-black text-4xl sm:text-5xl shadow-xl ${getRankBadgeClass(
                summary.rank
              )}`}
            >
              {summary.rank}
            </div>
            <div className="flex flex-col">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400">Performance Rank</span>
              <span className="text-base sm:text-lg font-extrabold text-slate-200">{summary.rankTitle}</span>
              <span className="text-xs text-lime-400 mt-0.5">
                {summary.rank === 'S'
                  ? 'Flawless nutritional discipline!'
                  : summary.rank === 'A'
                  ? 'Outstanding athletic pacing!'
                  : summary.rank === 'B'
                  ? 'Solid foundation, push further!'
                  : 'Watch out for sneaky junk traps!'}
              </span>
            </div>
          </div>
        </div>

        {/* Side-by-Side Comparison Cards: Weight & BMI */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Weight Card */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase text-slate-400">Weight Progression</span>
              <span
                className={`text-xs font-bold px-2 py-0.5 rounded ${
                  summary.weightChange < 0
                    ? 'bg-emerald-500/20 text-emerald-400'
                    : summary.weightChange === 0
                    ? 'bg-slate-800 text-slate-300'
                    : 'bg-rose-500/20 text-rose-400'
                }`}
              >
                {summary.weightChange > 0 ? `+${summary.weightChange}` : summary.weightChange} kg
              </span>
            </div>
            <div className="flex items-center justify-between text-sm py-2">
              <div>
                <span className="text-[11px] text-slate-500 block">Initial</span>
                <span className="font-bold text-slate-200">{formatWeight(summary.initialWeight)}</span>
              </div>
              <ArrowRight size={16} className="text-lime-400" />
              <div>
                <span className="text-[11px] text-slate-500 block">Finish</span>
                <span className="font-extrabold text-lime-400">{formatWeight(summary.finalWeight)}</span>
              </div>
              <div className="h-6 w-px bg-slate-800" />
              <div className="text-right">
                <span className="text-[11px] text-slate-500 block">Target</span>
                <span className="font-bold text-emerald-400">{formatWeight(summary.player.targetWeightKg)}</span>
              </div>
            </div>
            <p className="text-[11px] text-slate-400 mt-1">
              {summary.weightChange < 0
                ? 'Your healthy choices helped burn calories and guide your weight toward target.'
                : 'Excess junk items increased water retention and body mass.'}
            </p>
          </div>

          {/* BMI Card */}
          <div className="bg-slate-950/60 border border-slate-800 rounded-2xl p-4 flex flex-col justify-between">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase text-slate-400">BMI Metric Progression</span>
              <span className={`text-[10px] px-2 py-0.5 rounded border font-semibold ${finalMeta.badgeBg}`}>
                {summary.bmiCategory}
              </span>
            </div>
            <div className="flex items-center justify-between text-sm py-2">
              <div>
                <span className="text-[11px] text-slate-500 block">Initial BMI</span>
                <span className="font-bold text-slate-200">{summary.initialBMI}</span>
                <span className="text-[10px] text-slate-500 block">({summary.player.initialBMICategory})</span>
              </div>
              <ArrowRight size={16} className="text-lime-400" />
              <div>
                <span className="text-[11px] text-slate-500 block">Final BMI</span>
                <span className="font-extrabold text-lime-400">{summary.finalBMI}</span>
                <span className="text-[10px] text-slate-400 block">({summary.bmiCategory})</span>
              </div>
            </div>
            <p className="text-[10px] text-slate-500 mt-1">
              Screening metric calculated dynamically from final weight & height.
            </p>
          </div>
        </div>

        {/* Nutritional & Gameplay Choices Breakdown */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-center">
            <span className="text-2xl block mb-1">🥗</span>
            <span className="text-xs text-slate-400 block">Healthy Foods</span>
            <span className="text-lg font-black text-lime-400">{summary.healthyFoodsCollected}</span>
          </div>
          <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-center">
            <span className="text-2xl block mb-1">🍔</span>
            <span className="text-xs text-slate-400 block">Junk Foods</span>
            <span className="text-lg font-black text-rose-400">{summary.junkFoodsCollected}</span>
          </div>
          <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-center">
            <span className="text-2xl block mb-1">💥</span>
            <span className="text-xs text-slate-400 block">Obstacles Hit</span>
            <span className="text-lg font-black text-amber-400">{summary.obstaclesHit}</span>
          </div>
          <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-3 text-center">
            <span className="text-2xl block mb-1">⭐</span>
            <span className="text-xs text-slate-400 block">Power-Ups</span>
            <span className="text-lg font-black text-emerald-400">{summary.powerUpsCollected}</span>
          </div>
        </div>

        {/* Dynamic Scoring Algorithm Breakdown */}
        <div className="bg-slate-950/60 border border-lime-500/25 rounded-2xl p-4">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-300 mb-3 flex items-center gap-1.5">
            <BarChart3 size={14} className="text-lime-400" />
            <span>Score Calculation Audit</span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-xs">
            <div className="flex justify-between py-1 border-b border-slate-800/80">
              <span className="text-slate-400">Base Level Score</span>
              <span className="font-semibold text-slate-200">+{summary.scoreBreakdown.baseScore}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/80">
              <span className="text-slate-400">Healthy Foods ({summary.healthyFoodsCollected} × 50)</span>
              <span className="font-semibold text-lime-400">+{summary.scoreBreakdown.healthyBonus}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/80">
              <span className="text-slate-400">Junk Food Penalties ({summary.junkFoodsCollected} × -75)</span>
              <span className="font-semibold text-rose-400">-{summary.scoreBreakdown.junkPenalty}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/80">
              <span className="text-slate-400">Obstacle Hits ({summary.obstaclesHit} × -50)</span>
              <span className="font-semibold text-rose-400">-{summary.scoreBreakdown.obstaclePenalty}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/80">
              <span className="text-slate-400">Power-Ups ({summary.powerUpsCollected} × 100)</span>
              <span className="font-semibold text-emerald-400">+{summary.scoreBreakdown.powerUpBonus}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/80">
              <span className="text-slate-400">Distance Completed Bonus</span>
              <span className="font-semibold text-slate-200">+{summary.scoreBreakdown.distanceBonus}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/80">
              <span className="text-slate-400">Healthy Diet Ratio Bonus (70%+)</span>
              <span className="font-semibold text-lime-400">+{summary.scoreBreakdown.healthyChoiceBonus}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/80">
              <span className="text-slate-400">Finish Goal Bonus</span>
              <span className="font-semibold text-amber-400">+{summary.scoreBreakdown.goalCompletionBonus}</span>
            </div>
            <div className="flex justify-between py-1 border-b border-slate-800/80 sm:col-span-2">
              <span className="text-slate-400">BMI Target Alignment Bonus</span>
              <span className="font-semibold text-emerald-400">+{summary.scoreBreakdown.bmiImprovementBonus}</span>
            </div>
          </div>
        </div>

        {/* Metabolic Expenditure & Post-Run Fueling Coach */}
        <div className="bg-slate-950/60 border border-emerald-500/30 rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <Flame size={14} />
              <span>Metabolic & Post-Run Recovery Audit</span>
            </h3>
            <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-lime-500/15 border border-lime-500/30 text-lime-300">
              Diet Alignment: {nutritionDiagnostic.goalAlignmentScore}%
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3">
              <span className="text-[10px] uppercase text-slate-400 block">Energy Burned</span>
              <span className="text-lg font-black text-amber-400">{burnAudit.caloriesBurnedTotal} kcal</span>
              <span className="text-[10px] text-slate-500 block">{burnAudit.efficiencyWatts} W avg output</span>
            </div>

            <div className="bg-slate-900/70 border border-slate-800 rounded-xl p-3 sm:col-span-2">
              <span className="text-[10px] uppercase text-slate-400 flex items-center gap-1">
                <Utensils size={11} className="text-lime-400" />
                <span>Recommended Refuel ({refuelPlan.carbToProteinRatio} Carbs:Protein)</span>
              </span>
              <span className="text-xs font-bold text-slate-100 block mt-1">{refuelPlan.suggestedMenu}</span>
              <span className="text-[10px] text-emerald-400 block mt-0.5">
                Target: {refuelPlan.targetCarbsGrams}g carbs • {refuelPlan.targetProteinGrams}g protein • {refuelPlan.hydrationTargetMl}ml fluids
              </span>
            </div>
          </div>

          {nutritionDiagnostic.keyObservations.length > 0 && (
            <p className="text-[11px] text-slate-300 leading-relaxed">
              <strong className="text-lime-400">Coach Note: </strong>
              {nutritionDiagnostic.keyObservations[0]} Smart swap: replace{' '}
              <em>{nutritionDiagnostic.smartFoodSwaps[0].unhealthyChoice}</em> with{' '}
              <strong className="text-emerald-300">{nutritionDiagnostic.smartFoodSwaps[0].superiorSwap}</strong>.
            </p>
          )}
        </div>

        {/* Actions & Navigation */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
          <div className="flex items-center gap-2">
            <button
              onClick={handleSaveToLeaderboard}
              disabled={isSaved}
              className={`px-4 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-2 transition ${
                isSaved
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-400 cursor-default'
                  : 'bg-amber-500/20 hover:bg-amber-500/30 border-amber-500/40 text-amber-400'
              }`}
            >
              <Trophy size={15} />
              <span>{syncLabel}</span>
            </button>

            <button
              onClick={onGoToLeaderboard}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-300 text-xs font-semibold transition"
            >
              View Board
            </button>

            <button
              onClick={handleDownloadReport}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <Download size={14} />
              <span>Export Report</span>
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onPlayAgain}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 text-xs font-bold flex items-center gap-1.5 transition"
            >
              <RotateCcw size={14} />
              <span>Play Again</span>
            </button>

            {hasNextLevel ? (
              <button
                onClick={onNextLevel}
                className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-lime-500 to-emerald-600 hover:from-lime-400 hover:to-emerald-500 text-slate-950 text-xs font-black flex items-center gap-2 shadow-lg shadow-lime-500/20 active:scale-95 transition"
              >
                <span>NEXT LEVEL</span>
                <ArrowRight size={15} />
              </button>
            ) : (
              <button
                onClick={onGoHome}
                className="px-5 py-2.5 rounded-xl bg-lime-500 hover:bg-lime-400 text-slate-950 text-xs font-black transition"
              >
                MAIN MENU
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
