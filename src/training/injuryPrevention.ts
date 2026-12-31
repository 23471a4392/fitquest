export interface InjuryGuide {
  id?: string;
  injuryName: string;
  commonCauses: string[];
  earlyWarningSigns: string[];
  rehabActions: string[];
  returnToRunRule: string;
}

export const INJURY_PREVENTION_GUIDES: InjuryGuide[] = [
  {
    id: 'pfps',
    injuryName: 'Patellofemoral Pain Syndrome (Runner Knee)',
    commonCauses: ['Weak gluteus medius', 'Excessive overstriding with low cadence (<160 spm)', 'Sudden mileage ramp >15%/week'],
    earlyWarningSigns: ['Dull ache around patella going down stairs', 'Stiffness after prolonged sitting'],
    rehabActions: ['Increase running cadence by 5-8%', 'Strengthen quadriceps VMO and hip abductors', 'Foam roll IT band & quads'],
    returnToRunRule: 'Run only on flat soft terrain if pain remains below 2 out of 10 during and 24 hours post-run.',
  },
  {
    id: 'mtss',
    injuryName: 'Medial Tibial Stress Syndrome (Shin Splints)',
    commonCauses: ['Excessive pronation on hard concrete', 'Worn out running shoes (>600km)', 'Tight soleus and calf complex'],
    earlyWarningSigns: ['Tenderness along lower two-thirds of inner shin bone during early minutes of a run'],
    rehabActions: ['Strengthen tibialis anterior with toe raises', 'Switch to softer trail surfaces', 'Ice massage 10 mins post-run'],
    returnToRunRule: 'Zero focal bone point-tenderness to firm palpation before resuming tempo intervals.',
  },
  {
    id: 'plantar',
    injuryName: 'Plantar Fasciitis',
    commonCauses: ['Tight calves pulling on calcaneus', 'Sudden transition to zero-drop minimalist shoes without transition'],
    earlyWarningSigns: ['Sharp stabbing heel pain during first morning steps out of bed'],
    rehabActions: ['Roll arch over frozen water bottle', 'Toe scrunches with towel', 'Eccentric calf drops on step edge'],
    returnToRunRule: 'Morning first-step pain must be completely absent for 3 consecutive days.',
  },
  {
    id: 'achilles',
    injuryName: 'Achilles Tendinopathy',
    commonCauses: ['Rapid jump in hill or speed intervals', 'Stiff ankle dorsiflexion', 'Weak soleus endurance'],
    earlyWarningSigns: ['Morning tendon stiffness', 'Nodular tenderness 2-6cm above heel bone'],
    rehabActions: ['Heavy slow bent-knee and straight-knee calf raises', 'Pause uphill sprints temporarily', 'Avoid aggressive calf stretching when flared'],
    returnToRunRule: 'Pain-free single-leg hops and morning stiffness resolving within 10 minutes.',
  },
  {
    id: 'itbs',
    injuryName: 'Iliotibial (IT) Band Syndrome',
    commonCauses: ['Contralateral hip drop', 'Weak hip external rotators', 'High volume downhill running'],
    earlyWarningSigns: ['Sharp lateral outer knee pain after consistent mileage threshold (e.g. km 3-5)'],
    rehabActions: ['Clamshells and lateral monster walks', 'Single-leg glute bridges', 'Avoid cambered road edges'],
    returnToRunRule: 'Complete a 30-minute flat easy jog with zero lateral knee flare during or next morning.',
  },
];

export function getInjuryGuide(injuryName: string): InjuryGuide | undefined {
  const q = injuryName.toLowerCase().trim();
  if (!q) return undefined;
  return INJURY_PREVENTION_GUIDES.find(
    (g) => g.injuryName.toLowerCase().includes(q) || g.id === q
  );
}

export function getInjuryGuidesBySymptom(keyword: string): InjuryGuide[] {
  const q = keyword.toLowerCase().trim();
  if (!q) return [];
  return INJURY_PREVENTION_GUIDES.filter(
    (g) =>
      g.injuryName.toLowerCase().includes(q) ||
      g.earlyWarningSigns.some((s) => s.toLowerCase().includes(q)) ||
      g.commonCauses.some((c) => c.toLowerCase().includes(q))
  );
}

export function assessPainTriage(painLevel0To10: number, altersGait: boolean): {
  status: 'green' | 'amber' | 'red';
  guidance: string;
} {
  const level = Math.max(0, Math.min(10, Number.isFinite(painLevel0To10) ? painLevel0To10 : 0));
  if (altersGait || level >= 6) {
    return { status: 'red', guidance: 'Stop running immediately; rest and seek qualified sports medicine evaluation.' };
  }
  if (level >= 3) {
    return { status: 'amber', guidance: 'Reduce volume/intensity by 50%, avoid speedwork, and focus on targeted rehab.' };
  }
  return { status: 'green', guidance: 'Low-grade discomfort; monitor 24-hour response and keep warmups thorough.' };
}
