// Truck route planning core: driving-time simulation + restriction checks.
export interface Leg { label: string; km: number; avg_kmh: number; max_height_m?: number; max_weight_t?: number }
export interface Input { vehicle: { height_m: number; weight_t: number }; start_hour: number; legs: Leg[] }
export interface Row { label: string; value: number; detail: string }
export interface Result { rows: Row[]; summary: Record<string, number | string>; notes: string[] }

const r2 = (x: number): number => Math.round(x * 100) / 100;
export const MAX_CONTINUOUS_H = 4.5;
export const BREAK_H = 0.75;
export const MAX_DAILY_H = 9;
export const DAILY_REST_H = 11;

export function clock(hours: number): string {
  const m = Math.round(hours * 60) % (24 * 60);
  return `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
}

export function plan(input: Input): Result {
  if (!input.legs?.length) throw new Error("at least one leg is required");
  let elapsed = 0;           // hours since departure, breaks/rests included
  let continuous = 0;        // driving since last break
  let daily = 0;             // driving since last daily rest
  let breaks = 0, rests = 0, violations = 0, totalKm = 0, driving = 0;
  const rows: Row[] = []; const notes: string[] = [];
  for (const leg of input.legs) {
    if (leg.avg_kmh <= 0) throw new Error(`leg ${leg.label}: avg_kmh must be positive`);
    let remaining = leg.km / leg.avg_kmh;
    const legDriving = remaining;
    let legBreaks = 0, legRests = 0;
    while (remaining > 1e-9) {
      const room = Math.min(MAX_CONTINUOUS_H - continuous, MAX_DAILY_H - daily);
      if (room <= 1e-9) {
        if (daily >= MAX_DAILY_H - 1e-9) { elapsed += DAILY_REST_H; rests++; legRests++; daily = 0; continuous = 0; }
        else { elapsed += BREAK_H; breaks++; legBreaks++; continuous = 0; }
        continue;
      }
      const chunk = Math.min(room, remaining);
      elapsed += chunk; continuous += chunk; daily += chunk; remaining -= chunk;
    }
    driving += legDriving; totalKm += leg.km;
    const bad: string[] = [];
    if (leg.max_height_m !== undefined && input.vehicle.height_m > leg.max_height_m)
      bad.push(`height ${input.vehicle.height_m} m > limit ${leg.max_height_m} m`);
    if (leg.max_weight_t !== undefined && input.vehicle.weight_t > leg.max_weight_t)
      bad.push(`weight ${input.vehicle.weight_t} t > limit ${leg.max_weight_t} t`);
    if (bad.length) { violations++; notes.push(`RESTRICTION on ${leg.label}: ${bad.join("; ")}.`); }
    rows.push({ label: leg.label, value: r2(legDriving),
      detail: `${leg.km} km at ${leg.avg_kmh} km/h · arrive ${clock(input.start_hour + elapsed)}` +
        (legBreaks ? ` · ${legBreaks} break(s)` : "") + (legRests ? ` · ${legRests} daily rest(s)` : "") +
        (bad.length ? ` · VIOLATION: ${bad.join("; ")}` : " · restrictions ok") });
  }
  if (!violations) notes.push("No restriction violations on this route.");
  notes.push(`${breaks} break(s) of 45 min and ${rests} daily rest(s) inserted by the driving-time model.`);
  return { rows, notes, summary: {
    total_km: r2(totalKm), driving_hours: r2(driving), breaks, daily_rests: rests,
    arrival_clock: clock(input.start_hour + elapsed), restriction_violations: violations } };
}

export const DEMO: Input = {
  "vehicle": {
    "height_m": 4.1,
    "weight_t": 32
  },
  "start_hour": 6,
  "legs": [
    {
      "label": "Depot to ring road",
      "km": 96,
      "avg_kmh": 64,
      "max_height_m": 4.5,
      "max_weight_t": 40
    },
    {
      "label": "Low bridge stretch",
      "km": 210,
      "avg_kmh": 70,
      "max_height_m": 3.9,
      "max_weight_t": 40
    },
    {
      "label": "Mountain freight road",
      "km": 285,
      "avg_kmh": 57,
      "max_height_m": 4.6,
      "max_weight_t": 30
    },
    {
      "label": "Port approach",
      "km": 174,
      "avg_kmh": 58,
      "max_height_m": 4.5,
      "max_weight_t": 45
    }
  ]
};
export function demoResult(): Result { return plan(DEMO); }
