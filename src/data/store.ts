import { useSyncExternalStore } from 'react'
import type { AppState, EntryRef, Meal, MealItem, PlannedEntry, Settings, TargetRecord } from './types'
import { seedState } from './seed'
import { upsertWeight } from './weight'
import { todayISO } from './dates'

const KEY = 'food-tracker:v1'

function load(): AppState | null {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? (JSON.parse(raw) as AppState) : null
  } catch {
    return null
  }
}

let state: AppState = load() ?? seedState(todayISO())
const listeners = new Set<() => void>()

export function getState(): AppState {
  return state
}

function persist(next: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(next))
  } catch {
    // Safari Private Browsing or quota exhaustion: keep running in-memory only.
  }
}

export function setState(update: (s: AppState) => AppState): void {
  state = update(state)
  persist(state)
  listeners.forEach(l => l())
}

export function subscribe(listener: () => void): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getState)
}

export function resetForTests(next: AppState): void {
  state = next
  persist(state)
  listeners.forEach(l => l())
}

export function addLogEntry(date: string, hourSlot: number, ref: EntryRef, quantity: number): void {
  setState(s => ({
    ...s,
    logEntries: [...s.logEntries, { id: crypto.randomUUID(), date, hourSlot, ref, quantity, loggedAt: new Date().toISOString() }],
  }))
}

export function removeLogEntry(id: string): void {
  setState(s => ({ ...s, logEntries: s.logEntries.filter(e => e.id !== id) }))
}

export function addPlannedEntry(date: string, ref: EntryRef, quantity: number): void {
  setState(s => ({ ...s, plannedEntries: [...s.plannedEntries, { id: crypto.randomUUID(), date, ref, quantity }] }))
}

export function appendPlannedEntries(entries: PlannedEntry[]): void {
  setState(s => ({ ...s, plannedEntries: [...s.plannedEntries, ...entries] }))
}

export function saveMeal(name: string, items: MealItem[]): Meal {
  const meal: Meal = { id: crypto.randomUUID(), name, items }
  setState(s => ({ ...s, meals: [...s.meals, meal] }))
  return meal
}

export function logWeight(date: string, valueKg: number): void {
  setState(s => ({ ...s, weightEntries: upsertWeight(s.weightEntries, date, valueKg) }))
}

export function appendTargetRecords(records: TargetRecord[]): void {
  setState(s => ({ ...s, targetRecords: [...s.targetRecords, ...records] }))
}

export function updateSettings(patch: Partial<Settings>): void {
  setState(s => ({ ...s, settings: { ...s.settings, ...patch } }))
}
