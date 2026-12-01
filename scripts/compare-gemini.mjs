import { GEMINI_MODEL_IDS as models } from '../constants/gemini-models.ts'
import { randomInt } from 'node:crypto'
import { buildPostPrompt, THREAD_PAGE_INSTRUCTION, buildSingleBatchPromptGemini, buildMetaSummaryPromptGemini, buildUserAnalysisPromptGemini } from '../features/thread-summarizer/logic/prompt-builder.ts'

const title = '¿Han arreglado los cortes de audio?'
const first = '#1 Vega (OP): Con el parche 2.1 sigue cortándose el audio por Bluetooth.\n#2 Lince: En mi equipo con cable va perfecto.'
const irony = '[CITA_INICIO] Lince: En mi equipo con cable va perfecto. [CITA_FIN] Claro, voy a ponerle cable al Bluetooth. Mi fallo sigue ahí.'
const last = '#41 Vega: Rectifico después de probar el parche 2.2: ya no se corta. Solo lo he probado en Windows.'
const posts = [first, '#3 Vega: ' + irony, last].join('\n')
const partials = [
	{topic: 'Parche 2.1', keyPoints: ['A Vega le falla Bluetooth. Lince usa cable.'], participants: [{name:'Vega', contribution:'Reproduce el fallo.'},{name:'Lince', contribution:'Solo probó con cable.'}], status:'Sin solución para Vega.'},
	{topic: 'Parche 2.2', keyPoints: ['Vega rectifica tras probar 2.2 en Windows.'], participants: [{name:'Vega', contribution:'Ya funciona en su equipo.'}], status:'Pendiente confirmar otras plataformas.'},
]
const cases = [
	['post', buildPostPrompt(irony), 'Reconoce la ironía de Vega y atribuye la prueba con cable a Lince.'],
	['pagina', THREAD_PAGE_INSTRUCTION + '\nTITULO DEL HILO: ' + title + '\nPOSTS DE ESTA PAGINA:\n' + first + '\n#3 Vega: ' + irony, 'Distingue cable y Bluetooth; el fallo continúa para Vega.'],
	['lote', buildSingleBatchPromptGemini(4) + '\nTITULO DEL HILO: ' + title + '\nPOSTS:\n' + posts, 'Distingue los parches y limita la solución a la prueba en Windows.'],
	['sintesis', buildMetaSummaryPromptGemini(9) + '\nTITULO DEL HILO: ' + title + '\nRESUMENES PARCIALES:\n' + partials.map((p,i) => (i ? "Páginas 9-9" : "Páginas 1-8") + "\n" + JSON.stringify(p)).join('\n'), 'Conserva la rectificación y evita generalizar a otros sistemas.'],
	['usuario', buildUserAnalysisPromptGemini('Vega',4) + '\nPOSTS DE Vega:\n#1 Con el parche 2.1 sigue cortándose el audio por Bluetooth.\n#3 ' + irony + '\n' + last, 'Atribuye #3 y #41 a Vega, distingue la cita y evita inventar interacciones.'],
]
if (!process.argv.includes('--live')) {
	console.log('Simulación local. Para ejecutar 10 peticiones usar --live y GEMINI_API_KEY.')
	console.table(cases.map(([caso,prompt,criterio]) => ({caso, caracteres:prompt.length, criterio})))
} else {
	const key = process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY
	if (!key) throw new Error('Falta GEMINI_API_KEY o GOOGLE_API_KEY.')
	const answers = []
	const identities = []
	for (const [caso,prompt,criterio] of cases) {
		const order = randomInt(2) ? models : [...models].reverse()
		for (const [index,model] of order.entries()) {
			const label = index ? 'B' : 'A'
			const started = Date.now()
			const result = {caso,label,criterio}
			try {
				const response = await fetch('https://generativelanguage.googleapis.com/v1beta/models/' + model + ':generateContent', {
					method:'POST', headers:{'x-goog-api-key':key,'Content-Type':'application/json'},
					body:JSON.stringify({contents:[{role:'user',parts:[{text:prompt}]}]}), signal:AbortSignal.timeout(75000)
				})
				result.http = response.status
				if (response.ok) {
					const data = await response.json()
					result.text = (data.candidates?.[0]?.content?.parts ?? []).filter(p => !p.thought).map(p => p.text ?? '').join('')
					try { JSON.parse(result.text); result.validJson = true } catch { result.validJson = false }
				}
				if (!response.ok || !result.validJson) process.exitCode = 1
			} catch (error) {
				result.error = error.name
				process.exitCode = 1
			}
			answers.push({...result,ms:Date.now()-started})
			identities.push({caso,label,model})
		}
	}
	console.log(JSON.stringify({answers,identities},null,2))
}
