import { fireEvent, render, within } from '@testing-library/react'
import { expect, it, vi } from 'vitest'
import { getShadowContainer } from '@/components/ui/dialog'
import { UrlDialog } from './url-dialog'

function openDialog(selection: string) {
	const onInsert = vi.fn()
	render(<UrlDialog open onOpenChange={vi.fn()} onInsert={onInsert} initialDisplayText={selection} />)
	const dialog = within(getShadowContainer())
	return {
		onInsert,
		url: dialog.getByPlaceholderText('https://ejemplo.com'),
		text: dialog.getByPlaceholderText('Texto del enlace'),
		insert: dialog.getByRole('button', { name: 'Insertar' }),
	}
}

it.each(['https://poe2scout.com', 'http://example.org/a?q=1&b=2#texto'])('inserts a selected URL directly: %s', link => {
	const { url, text, insert, onInsert } = openDialog(' ' + link + ' ')
	expect(url).toHaveValue(link)
	expect(text).toHaveValue('')
	fireEvent.click(insert)
	expect(onInsert).toHaveBeenCalledExactlyOnceWith(link, '')
})

it.each(['', 'Mi enlace', 'https://example.org/a más texto', 'https://', 'javascript:void(0)'])(
	'keeps non-link selections in the optional text field: %s',
	selection => {
		const { url, text, insert } = openDialog(selection)
		expect(url).toHaveValue('')
		expect(text).toHaveValue(selection)
		expect(insert).toBeDisabled()
	}
)
