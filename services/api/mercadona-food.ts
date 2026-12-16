// Mercadona's top-level departments 1–19 contain human food and beverages.
// Bakery also sells candles. Only one shelf in the baby department is food.
export function isFoodCategory(department: number, shelf: number) {
	if (department === 24) return shelf === 216
	return department >= 1 && department <= 19 && shelf !== 71
}
