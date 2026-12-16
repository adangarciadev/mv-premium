// Run with Node 24 when refreshing the packaged classification before a release.
// Avoid downloading the whole category tree on each user's machine.
import { writeFile } from 'node:fs/promises'
import { setTimeout as pause } from 'node:timers/promises'
import { isFoodCategory } from '../services/api/mercadona-food.ts'

async function get(path) {
	const res = await fetch('https://tienda.mercadona.es/api/categories/' + path, {
		redirect: 'error', signal: AbortSignal.timeout(20000),
	})
	if (!res.ok) throw new Error(`Category ${path} returned ${res.status}`)
	return res.json()
}

const food = new Set()
const other = new Set()
const { results } = await get('')
for (const department of results) {
	for (const shelf of department.categories) {
		await pause(350)
		const section = await get(shelf.id + '/')
		const ids = isFoodCategory(department.id, shelf.id) ? food : other
		for (const group of section.categories) {
			for (const { id } of group.products) ids.add(id)
		}
	}
	console.log(department.name, food.size, other.size)
}
if (!food.size || !other.size) throw new Error('Empty classification')
const index = { food: [...food].sort(), other: [...other].filter(id => !food.has(id)).sort() }
await writeFile(new URL('../services/api/mercadona-index.json', import.meta.url), JSON.stringify(index) + '\n')
