import { act, render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, it, vi } from 'vitest'
import { getShadowContainer } from '@/components/ui/dialog'
import { DraftCard } from './draft-card'

function renderCard(type: 'template' | 'draft') {
	const user = userEvent.setup()
	const draft = { id: 'example', title: 'Ejemplo', content: 'Texto', type, createdAt: 0, updatedAt: 0 }
	const onEdit = vi.fn()
	render(
		<>
			<DraftCard draft={draft} onEdit={onEdit} onMove={vi.fn()} onDuplicate={vi.fn()} onDelete={vi.fn()} />
			<button>Fuera</button>
		</>
	)
	const trigger = screen.getByRole('button', { name: /Acciones de/ })
	return { user, draft, trigger, onEdit }
}

it.each(['template', 'draft'] as const)('keeps the %s actions usable if focus returns to the trigger', async type => {
	const { user, draft, trigger, onEdit } = renderCard(type)

	await user.click(trigger)
	expect(trigger).toHaveAttribute('aria-expanded', 'true')
	act(() => trigger.focus())
	expect(trigger).toHaveAttribute('aria-expanded', 'true')
	await user.click(within(getShadowContainer()).getByRole('menuitem', { name: 'Editar' }))
	expect(onEdit).toHaveBeenCalledExactlyOnceWith(draft)
	expect(trigger).toHaveAttribute('aria-expanded', 'false')
})

it('still closes on a second click, Escape or interaction outside the card', async () => {
	const { user, trigger } = renderCard('template')
	await user.click(trigger)
	await user.click(trigger)
	expect(trigger).toHaveAttribute('aria-expanded', 'false')

	trigger.focus()
	await user.keyboard('{Enter}')
	expect(trigger).toHaveAttribute('aria-expanded', 'true')
	await user.keyboard('{Escape}')
	expect(trigger).toHaveAttribute('aria-expanded', 'false')

	await user.click(trigger)
	expect(trigger).toHaveAttribute('aria-expanded', 'true')
	await user.click(screen.getByRole('button', { name: 'Fuera' }))
	expect(trigger).toHaveAttribute('aria-expanded', 'false')
})
