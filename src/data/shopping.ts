import type { PlannedEntry, Food, FoodCategory } from './types'
import type { Db } from './stats'

export interface ShoppingItem {
  foodId: string
  name: string
  category: FoodCategory
  quantity: number
  unit: Food['servingUnit']
}

const CATEGORY_ORDER: FoodCategory[] = ['PRODUCE', 'PROTEIN', 'GRAINS', 'DAIRY', 'OTHER']

export function shoppingListForPlan(planned: PlannedEntry[], db: Db): ShoppingItem[] {
  const totals = new Map<string, number>()
  const add = (foodId: string, qty: number) => totals.set(foodId, (totals.get(foodId) ?? 0) + qty)

  for (const p of planned) {
    if (p.ref.kind === 'food') {
      add(p.ref.id, p.quantity)
    } else {
      db.meals[p.ref.id]?.items.forEach(it => add(it.foodId, it.quantity * p.quantity))
    }
  }

  return [...totals.entries()]
    .flatMap(([foodId, quantity]) => {
      const f = db.foods[foodId]
      return f ? [{ foodId, name: f.name, category: f.category, quantity, unit: f.servingUnit }] : []
    })
    .sort((a, b) =>
      CATEGORY_ORDER.indexOf(a.category) - CATEGORY_ORDER.indexOf(b.category) ||
      a.name.localeCompare(b.name))
}

export function groupByCategory(items: ShoppingItem[]): [FoodCategory, ShoppingItem[]][] {
  return CATEGORY_ORDER
    .map(c => [c, items.filter(i => i.category === c)] as [FoodCategory, ShoppingItem[]])
    .filter(([, group]) => group.length > 0)
}

export function formatQty(item: ShoppingItem): string {
  return item.unit === 'unit' ? `×${item.quantity}` : `${item.quantity} ${item.unit}`
}
