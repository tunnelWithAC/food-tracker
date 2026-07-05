export interface MacroStats { kcal: number; protein: number; carbs: number; fat: number }

export type FoodCategory = 'PRODUCE' | 'PROTEIN' | 'GRAINS' | 'DAIRY' | 'OTHER'

export interface Food {
  id: string
  name: string
  servingSize: number              // amount perServing describes, in servingUnit
  servingUnit: 'g' | 'ml' | 'unit'
  category: FoodCategory
  perServing: MacroStats
}

export interface MealItem { foodId: string; quantity: number } // in the food's servingUnit
export interface Meal { id: string; name: string; items: MealItem[] }

export type EntryRef = { kind: 'food'; id: string } | { kind: 'meal'; id: string }

export interface LogEntry {
  id: string
  date: string        // YYYY-MM-DD local
  hourSlot: number    // 0–23
  ref: EntryRef
  quantity: number    // food: amount in servingUnit; meal: multiplier
  loggedAt: string    // ISO timestamp (search recency)
}

export interface PlannedEntry { id: string; date: string; ref: EntryRef; quantity: number }

export interface WeightEntry { date: string; valueKg: number }

export interface TargetRecord {
  setAt: string                    // ISO timestamp
  scope: 'all' | 'dow'
  dayOfWeek?: number               // 0=Sun … 6=Sat when scope='dow'
  targets: MacroStats
}

export interface Settings {
  timelineRange: { startHour: number; endHour: number }  // default 7 / 22
  weightUnit: 'kg' | 'lb'
  customPerDay: boolean
}

export interface AppState {
  foods: Food[]
  meals: Meal[]
  logEntries: LogEntry[]
  plannedEntries: PlannedEntry[]
  weightEntries: WeightEntry[]
  targetRecords: TargetRecord[]
  settings: Settings
}
