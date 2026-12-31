export interface MobilityFlow {
  id: string;
  name: string;
  timing: 'pre_run_dynamic' | 'post_run_static' | 'recovery_day';
  durationMinutes: number;
  movements: { name: string; duration: string; focus: string }[];
}

export const RUNNING_MOBILITY_FLOWS: MobilityFlow[] = [
  {
    id: 'dynamic_warmup',
    name: '5-Minute Dynamic Neural Activation Flow',
    timing: 'pre_run_dynamic',
    durationMinutes: 5,
    movements: [
      { name: 'Forward & Lateral Leg Swings', duration: '15 swings/leg', focus: 'Hip capsule active range' },
      { name: 'Walking Lunges with Thoracic Twist', duration: '10 reps/side', focus: 'Hip flexors & spine rotation' },
      { name: 'Ankle Circles & Heel-Toe Walks', duration: '30 seconds', focus: 'Ankle joint synovia lubrication' },
      { name: 'A-Skips & Butt Kicks', duration: '30 seconds', focus: 'Neuromuscular cadence activation' },
    ],
  },
  {
    id: 'post_run_recovery',
    name: '10-Minute Post-Run Myofascial Release Flow',
    timing: 'post_run_static',
    durationMinutes: 10,
    movements: [
      { name: 'Couch Stretch (Hip Flexor & Quad)', duration: '2 mins/side', focus: 'Psoas and rectus femoris elongation' },
      { name: 'Pigeon Pose (Glute & Piriformis)', duration: '90 secs/side', focus: 'Deep hip external rotators' },
      { name: 'Downward Dog with Calf Pedals', duration: '90 seconds', focus: 'Achilles and plantar fascia stretch' },
      { name: 'Childs Pose with Lat Reach', duration: '2 minutes', focus: 'Parasympathetic down-regulation' },
    ],
  },
  {
    id: 'rest_day_reset',
    name: '12-Minute Rest Day Joint & Spine Reset',
    timing: 'recovery_day',
    durationMinutes: 12,
    movements: [
      { name: '90/90 Hip Switches', duration: '2 minutes', focus: 'Internal/external hip rotation' },
      { name: 'Cat-Cow & Open Books', duration: '3 minutes', focus: 'Thoracic extension & rotation' },
      { name: 'World Greatest Stretch', duration: '90 secs/side', focus: 'Hamstrings, adductors, and upper back' },
      { name: 'Legs Up The Wall Breathing', duration: '4 minutes', focus: 'Venous return and HRV recovery' },
    ],
  },
];

export function getMobilityFlow(
  type: 'pre_run_dynamic' | 'post_run_static' | 'recovery_day'
): MobilityFlow {
  return RUNNING_MOBILITY_FLOWS.find((f) => f.timing === type) ?? RUNNING_MOBILITY_FLOWS[0];
}

export function getAllMobilityFlows(): MobilityFlow[] {
  return RUNNING_MOBILITY_FLOWS;
}

export function estimateTotalMobilityMinutes(flows: MobilityFlow[]): number {
  return flows.reduce((sum, f) => sum + f.durationMinutes, 0);
}
