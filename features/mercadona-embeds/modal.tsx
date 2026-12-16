import { useEffect, useRef, type DialogHTMLAttributes } from 'react'
import styles from './mercadona.css?inline'

export function MercadonaModal({ children, ...props }: DialogHTMLAttributes<HTMLDialogElement>) {
	const ref = useRef<HTMLDialogElement>(null)
	useEffect(() => {
		const dialog = ref.current!
		dialog.showModal()
		dialog.querySelector<HTMLElement>('[data-initial-focus]')?.focus()
		return () => { dialog.close() }
	}, [])
	return <dialog ref={ref} {...props} onClick={event => {
		if (event.target !== event.currentTarget) return
		const rect = event.currentTarget.getBoundingClientRect()
		if (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom) {
			event.currentTarget.close()
		}
	}}>
		<style>{styles}</style>
		{children}
	</dialog>
}
