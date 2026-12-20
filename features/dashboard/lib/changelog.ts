/**
 * Changelog - Registry of features and fixes per version.
 * This data is used to inform users about updates via the dashboard and badges.
 */

export interface ChangeEntry {
	type: 'feature' | 'fix' | 'improvement'
	description: string
	category?: string
	surface?: 'desktop' | 'mobile-lite' | 'shared' | Array<'desktop' | 'mobile-lite' | 'shared'>
}

export interface ChangelogEntry {
	version: string
	date: string
	title: string
	summary?: string
	mobileLite?: { title: string; summary?: string }
	changes: ChangeEntry[]
}

export const CHANGELOG: ChangelogEntry[] = [
	{
		version: '3.10.1',
		date: '2026-12-20',
		title: 'Correcciones en Tweets Lite y en el acceso al panel desde Firefox',
		summary: 'Los tuits que aparecían en blanco o solo con texto vuelven a verse en los hilos.',
		mobileLite: {
			title: 'Vuelven las imágenes y las estadísticas a Tweets Lite',
		},
		changes: [
			{
				type: 'fix',
				description: 'Si X solo devuelve el texto de un tuit público, Tweets Lite consulta su identificador en FxTwitter para recuperar el avatar, las imágenes y las estadísticas.',
				category: 'Tweets Lite',
				surface: 'shared',
			},
			{
				type: 'fix',
				description: 'En Firefox, al pulsar el icono de MV Premium se abre el panel sin que aparezca el menú vacío de Mediavida con el título «undefined».',
				category: 'Navegación',
				surface: 'desktop',
			},
		],
	},
	{
		version: '3.10.0',
		date: '2026-12-19',
		title: 'Mercadona llega a los hilos de Mediavida',
		summary: 'Pulsa la cesta del editor para buscar alimentos y bebidas de Mercadona. Consulta la etiqueta, elige varios productos y compártelos en un solo mensaje.',
		mobileLite: {
			title: 'Nuevos modelos de Gemini para los resúmenes',
			summary: 'Gemini 3.5 Flash-Lite pasa a ser el modelo predeterminado para resumir hilos.',
		},
		changes: [
			{
				type: 'feature',
				description: 'Busca por nombre, marca o referencia. Puedes añadir productos de distintas búsquedas, revisar la selección y quitar los que quieras antes de insertar los enlaces.',
				category: 'Mercadona',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description: 'Consulta el formato, el precio orientativo y el precio por unidad de medida. Cuando estén disponibles, también puedes leer los ingredientes y alérgenos o ampliar la foto de la etiqueta.',
				category: 'Mercadona',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description: 'Los enlaces de Mercadona se muestran como fichas dentro del hilo. Si compartes varios productos seguidos, aparecen juntos para que puedas comparar precios y consultar cada etiqueta sin salir de Mediavida.',
				category: 'Mercadona',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description: 'La extensión consulta la tienda de Mercadona y guarda las fichas en tu dispositivo durante 24 horas para evitar descargas repetidas. Puedes desactivar «Fichas de Mercadona» en Ajustes → Contenido.',
				category: 'Mercadona',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description: 'Si seleccionas una dirección web y pulsas «Insertar enlace», el editor rellena el campo URL. Si seleccionas palabras, las usa como texto del enlace. Gracias a Vireca por la sugerencia.',
				category: 'Editor',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description: 'Puedes elegir entre Gemini 3.5 Flash-Lite y Gemini 4 Hydrogen. Si usabas uno de los modelos anteriores, la extensión cambia automáticamente a Flash-Lite.',
				category: 'Inteligencia artificial',
				surface: 'shared',
			},
			{
				type: 'improvement',
				description: 'Hemos ajustado las instrucciones de los resúmenes para distinguir experiencias personales de recomendaciones y evitar atribuir opiniones a quien solo comparte un enlace.',
				category: 'Inteligencia artificial',
				surface: 'shared',
			},
			{
				type: 'fix',
				description: 'En Firefox, el menú de los tres puntos de plantillas y borradores ya no se cierra al volver el foco al botón que lo abrió.',
				category: 'Plantillas y borradores',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description: 'La barra de navegación muestra en español cuándo estás creando o editando un documento. Si abres un enlace incompleto o el documento ya no existe, vuelves al listado correspondiente.',
				category: 'Plantillas y borradores',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description: 'Los enlaces antiguos de los resúmenes llevan al ajuste de la clave de Gemini. Las rutas desconocidas vuelven a Inicio y hemos traducido los controles que seguían en inglés.',
				category: 'Dashboard',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description: 'Actualizadas varias dependencias de la extensión para corregir vulnerabilidades de seguridad.',
				category: 'Seguridad',
				surface: 'shared',
			},
		],
	},
	{
		version: '3.9.1',
		date: '2026-11-28',
		title: 'Recortes de noticias y tuits, favoritos y controles de hilos centrados',
		summary: 'Prepara varios hilos a la vez desde noticias externas y marca favoritos como leídos desde el menú de la estrella.',
		changes: [
			{
				type: 'improvement',
				description: 'Si seleccionas un párrafo antes de pulsar «Preparar hilo», el recortador lo añade como primera cita y conserva el titular de la noticia.',
				category: 'Recortador de hilos',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description: 'Puedes preparar noticias en distintas pestañas, incluso para el mismo subforo. Cada editor recibe su propio recorte. Si ya has empezado a escribir, puedes añadirlo al final o guardarlo en Borradores para después.',
				category: 'Recortador de hilos',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description: 'El selector reconoce más tuits incrustados, incluidos los enlaces a fotos y vídeos de X. Pulsa «Añadir tuit» sobre la tarjeta para incorporar la publicación completa. Si no encuentra publicaciones compatibles, el panel te avisa.',
				category: 'Recortador de hilos',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description: 'Desde el menú de la estrella puedes marcar un hilo favorito como leído sin abrirlo. El contador de favoritos pendientes se actualiza al hacerlo.',
				category: 'Favoritos',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description: 'En la vista de mensajes centrados, el buscador del hilo queda por encima de la barra fija. Los controles laterales se mantienen en el margen derecho y pasan arriba cuando falta espacio.',
				category: 'Navegación',
				surface: 'desktop',
			},
		],
	},
	{
		version: '3.9.0',
		date: '2026-11-15',
		title: 'La taberna virtual llega a los subforos y a los hilos LIVE',
		summary: 'Entra en la taberna de la comunidad desde Mediavida y sigue leyendo el hilo mientras juegas.',
		changes: [
			{
				type: 'feature',
				description: 'El botón «Taberna» de los subforos y los hilos permite entrar con tu nick de Mediavida o abrir el juego sin compartirlo.',
				category: 'Taberna',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description: 'En cualquier hilo LIVE de Dev, GameDev, FEDA u Off Topic puedes abrir la sala del subforo en una ventana flotante. Puedes moverla y cambiar su tamaño con el ratón o las flechas. En Ajustes puedes desactivar toda la integración o solo el acceso lateral de los LIVE.',
				category: 'Taberna',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description: 'Los controles del editor de respuestas ya no se solapan en la vista LIVE de Mediavida.',
				category: 'Editor',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description: 'Al desplazarte por un perfil, el botón de acciones Premium y su menú quedan por debajo de la cabecera fija.',
				category: 'Perfil',
				surface: 'desktop',
			},
		],
	},
	{
		version: '3.8.1',
		date: '2026-10-20',
		title: 'Vuelven los GIFs, los calendarios, las ofertas y las fichas de juegos, pelis y series',
		summary:
			'La versión 3.8.0 se publicó sin las claves de los servicios externos y varias funciones dejaron de responder. Esta actualización las restaura sin que tengas que hacer nada.',
		changes: [
			{
				type: 'fix',
				description:
					'Vuelven a funcionar el selector de GIFs, el calendario de lanzamientos de juegos, el radar de ofertas de IsThereAnyDeal, las plantillas de juegos, pelis y series, el calendario de estrenos de cine y las fichas que aparecen al pasar el ratón por enlaces de pelis y series. Desaparece el aviso en rojo que pedía configurar las claves.',
				category: 'General',
				surface: 'shared',
			},
		],
	},
	{
		version: '3.8.0',
		date: '2026-10-18',
		title: 'Descubre MV Premium, abre tus favoritos pendientes y estrena Tweets Lite en móvil',
		summary:
			'El dashboard estrena una guía para encontrar las funciones de la extensión y saber dónde se usan. Desde la estrella de favoritos puedes abrir los hilos con mensajes nuevos en pestañas de fondo, y Mobile Lite incorpora Tweets Lite. También se refuerzan el guardado de borradores y la restauración de backups, y se corrige el contraste de los resultados de fútbol.',
		changes: [
			{
				type: 'feature',
				description:
					'Nueva sección «Descubre MV Premium» en el dashboard: un catálogo de funciones con buscador, filtros por categoría y dispositivo, indicaciones de dónde encontrarlas y accesos a sus ajustes.',
				category: 'Dashboard',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'El menú de la estrella de favoritos añade «Abrir no leídos» para abrir los hilos con mensajes nuevos en pestañas de fondo. Incluye los favoritos de las siguientes páginas del listado y conserva el enlace al punto de lectura.',
				category: 'Favoritos',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description:
					'La acción de abrir favoritos muestra cuántos hilos tienen mensajes nuevos y avisa si se supera el límite de 10 pestañas. El listado se actualiza al abrir el menú para evitar mostrar favoritos desfasados.',
				category: 'Favoritos',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Tweets Lite llega a Mobile Lite: puedes activar las tarjetas ligeras de Twitter/X desde los ajustes móviles para sustituir los embeds nativos. También reconoce los tweets que aparecen al cargar nuevos mensajes en un hilo.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'fix',
				description:
					'Los cambios en borradores, plantillas y carpetas se guardan de forma coordinada para evitar que las escrituras simultáneas desde varias pestañas se sobrescriban. Al borrar campos opcionales de una plantilla, sus valores anteriores ya no reaparecen.',
				category: 'Borradores',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description:
					'Los backups se validan antes de restaurarlos y las secciones ausentes conservan los datos locales. La restauración guarda una copia de recuperación para deshacer escrituras fallidas y recuperarse de interrupciones. La clave personal de football-data respeta la opción de incluir credenciales al exportar e importar.',
				category: 'Backups',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description:
					'Corregido el contraste del marcador en los partidos terminados: los goles del equipo perdedor y el separador mantienen su color aunque el navegador o el tema no apliquen la mezcla de colores.',
				category: 'Fútbol',
				surface: 'desktop',
			},
		],
	},
	{
		version: '3.7.0',
		date: '2026-08-28',
		title: 'Calendario de fútbol en Deportes: jornadas, directos y clasificación',
		summary:
			'El subforo Deportes estrena un calendario de La Liga y la Champions. Se pide la temporada entera de una vez, así que puedes moverte por cualquier jornada sin esperas, con los escudos y los horarios en tu hora local. Mientras hay fútbol, los marcadores se actualizan solos cada minuto y el partido en juego se distingue de un vistazo. Marca tus equipos para tenerlos resaltados, y abre la clasificación en un panel lateral sin perder los partidos de vista.',
		changes: [
			{
				type: 'feature',
				description:
					'Calendario de La Liga y Champions en el subforo Deportes, agrupado por día y navegable jornada a jornada. Se descarga la temporada completa de una sola vez, así que cambiar de jornada es instantáneo y no consume peticiones. Un botón te devuelve a la jornada en curso cuando te has alejado.',
				category: 'Fútbol',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Marcadores en directo: mientras se juega un partido, el resultado se actualiza solo cada minuto sin recargar la página. El partido en juego lleva un marcador naranja con pulso, el ya terminado uno claro con el resultado, y el que aún no ha empezado su hora de inicio.',
				category: 'Fútbol',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Clasificación en un panel lateral, con partidos jugados, ganados, empatados, perdidos, goles a favor y en contra, diferencia y puntos. Las zonas de Champions, Europa League y descenso van marcadas con su color y su leyenda. Los partidos siguen visibles a la izquierda mientras la consultas.',
				category: 'Fútbol',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Mis equipos: pulsa sobre un equipo para marcarlo como favorito. Sus partidos aparecen resaltados en el calendario y su fila destacada en la clasificación, y puedes filtrar la jornada para ver solo los tuyos.',
				category: 'Fútbol',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description:
					'Los datos que devuelve football-data.org pueden llegar desordenados entre peticiones: un partido terminado volvía a aparecer con su hora de inicio y perdía el resultado. Ahora un partido nunca retrocede una vez empezado o terminado.',
				category: 'Fútbol',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description:
					'El volcado de mvpDebug() ya no muestra tus claves de API. Las que se guardaban dentro de los ajustes salían sin censurar, así que una captura de pantalla podía exponerlas.',
				category: 'Ajustes',
				surface: 'shared',
			},
		],
	},
	{
		version: '3.6.0',
		date: '2026-08-15',
		title: 'Mediaffinity: tu registro de cine, con galería, diario y resumen para compartir',
		summary:
			'Las críticas de cine dejan de ser imágenes sueltas y pasan a ser un registro. Mediaffinity guarda cada crítica que publicas, la reconoce sola en tus mensajes y te la enseña de dos maneras: una galería de carteles para recorrer tu colección y un diario denso para encontrar y comparar. Añade revisionados, horas de cine, buscador por título y una imagen de resumen lista para pegar en un hilo. Los hilos relacionados estrenan filtro por antigüedad, y el backup por fin se lleva tus críticas.',
		changes: [
			{
				type: 'feature',
				description:
					'Mediaffinity: el registro de tus críticas publicadas, con dos modos de verlo. Galería enseña los carteles grandes para recorrer la colección; Diario los pone en filas con las notas alineadas para encontrar y comparar. La elección se recuerda.',
				category: 'Mediaffinity',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Revisionados: al crear una card puedes marcar si ya habías visto la película, y la extensión lo propone sola cuando ya la tienes en tu registro. La card publicada lleva un símbolo de revisionado y el dashboard lo señala en cada ficha.',
				category: 'Mediaffinity',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Horas de cine: el encabezado suma cuánto tiempo llevas delante de la pantalla contando cada visionado, con las duraciones de TMDB guardadas para no volver a pedirlas.',
				category: 'Mediaffinity',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Buscador por título dentro de tus críticas, con acentos y mayúsculas ignorados: «parasitos» encuentra «Parásitos». Busca siempre en toda tu colección, no solo en lo que hay cargado en pantalla.',
				category: 'Mediaffinity',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Resumen compartible: una imagen con tus cifras, la distribución de tus notas, quién y qué repites, y tu primera y última crítica del periodo. Se sube y copia el BBCode listo para pegar en un hilo.',
				category: 'Mediaffinity',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Importar críticas antiguas: las cards que publicaste antes de instalar la extensión se añaden al registro desde el botón que aparece sobre ellas en el foro.',
				category: 'Mediaffinity',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Filtrar los hilos relacionados por antigüedad: puedes ocultar los que llevan meses o años sin un solo mensaje y quedarte solo con los que siguen vivos.',
				category: 'Experiencia',
				surface: 'shared',
			},
			{
				type: 'improvement',
				description:
					'La vista previa de la card se dibuja en directo mientras escribes, en vez de generar una imagen completa con cada tecla.',
				category: 'Mediaffinity',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description:
					'La frase de la card admite 160 caracteres y puede ocupar tres líneas.',
				category: 'Mediaffinity',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description:
					'El backup de Ajustes avanzados ya incluye tus críticas de Mediaffinity y tus hilos recortados. Antes se exportaban sin ellos y al restaurar no volvían: el informe de importación te dice ahora cuántas críticas se han recuperado.',
				category: 'Copias de seguridad',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description:
					'Los carteles vuelven a dibujarse en las cards y en el resumen. Faltaba el permiso del servidor de imágenes de TMDB, así que la descarga se bloqueaba y quedaba un hueco gris en su lugar.',
				category: 'Mediaffinity',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description:
					'Los desplegables dejan de quedarse anclados a media página al hacer scroll con uno abierto.',
				category: 'Experiencia',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description:
					'Los tooltips ya no se quedan colgados en pantalla después de cerrar el diálogo que abrieron.',
				category: 'Experiencia',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description:
					'La gráfica de Tiempo en Mediavida se ajusta a tus datos en vez de a un máximo fijo, así que las horas flojas dejan de verse planas.',
				category: 'Estadísticas',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description:
					'El avatar de tu perfil se guarda a tamaño completo en lugar de la miniatura de la barra de navegación.',
				category: 'Usuarios',
				surface: 'desktop',
			},
		],
	},
	{
		version: '3.5.0',
		date: '2026-08-09',
		title: 'Críticas visuales de cine y más control al terminar los hilos',
		summary:
			'Mediavida Premium 3.5 estrena críticas visuales cinematográficas creadas con datos de TMDB, valoración por medias estrellas y una card lista para publicar. Los hilos relacionados ahora pueden ocultarse, plegarse o conservarse como en Mediavida tanto en escritorio como en Mobile Lite. También se corrige el consumo elevado de CPU que podía provocar Live automático al desactivar Live desde los ajustes.',
		changes: [
			{
				type: 'feature',
				description:
					'Crear crítica visual: busca una película en TMDB, valórala de 0,5 a 10 con medias estrellas, añade una frase y un sello opcional, y genera una card cinematográfica personalizada lista para insertar en el post.',
				category: 'Cine',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Hilos relacionados configurables: pueden permanecer ocultos —el nuevo valor predeterminado—, mostrarse en un desplegable o conservar el comportamiento original de Mediavida.',
				category: 'Experiencia',
				surface: 'shared',
			},
			{
				type: 'improvement',
				description:
					'Los hilos relacionados se ocultan desde el inicio de la carga para evitar que aparezcan brevemente antes de aplicar la preferencia elegida.',
				category: 'Experiencia',
				surface: 'shared',
			},
			{
				type: 'fix',
				description:
					'Live automático deja de reintentarse continuamente cuando el usuario desactiva Live desde los ajustes, evitando el bucle que podía disparar el uso de CPU.',
				category: 'Live Thread',
				surface: 'desktop',
			},
		],
	},
	{
		version: '3.4.0',
		date: '2026-07-08',
		title: 'Más control sobre auto-tags y swipes, modal de enlaces añadido y fichas de Fragrantica',
		summary:
			'Mediavida Premium 3.4 te da más control: desactiva los auto-tags al pegar enlaces cuando no los quieras o los gestos de swipe de Mobile Lite, ambos con atajo de teclado y aviso al cambiarlos. El diálogo de insertar enlace estrena diseño y ya se abre también desde el botón nativo y el editor de Live. También llegan las fichas de Fragrantica y se corrige el Live automático tras salir manualmente de un hilo.',
		changes: [
			{
				type: 'feature',
				description:
					'Auto-tags al pegar: nuevo ajuste para desactivar el envoltorio automático en [img]/[media] al pegar enlaces de imágenes o vídeos en el editor (activado por defecto), con atajo de teclado propio que avisa al activarlo o desactivarlo.',
				category: 'Editor',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'El diálogo de insertar enlace ahora también se abre desde el botón nativo de hipervínculo de Mediavida y desde el editor de Live Thread, no solo al crear borradores o plantillas.',
				category: 'Editor',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description:
					'El diálogo de insertar enlace estrena diseño: cabecera con icono, campos de URL y texto con iconos identificativos, y los botones Cancelar/Insertar ahora tienen el mismo tamaño.',
				category: 'Editor',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Swipe para ignorar: nuevo ajuste en el panel de Mobile Lite para desactivar los gestos de deslizar sobre un post (ocultar o silenciar al autor) sin perder el menú del nick para ignorar usuarios.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description:
					'Fichas de Fragrantica: los enlaces a perfumes de Fragrantica se convierten en tarjetas dentro del hilo con imagen, valoración, acordes, pirámide olfativa y uso recomendado.',
				category: 'Fragrantica',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description: 'El Live automático ya no se reactiva solo después de salir manualmente de un hilo en directo.',
				category: 'Live Thread',
				surface: 'desktop',
			},
		],
	},
	{
		version: '3.3.0',
		date: '2026-07-06',
		title: 'Live automático, tarjetas GOG y editor más listo',
		summary:
			'Mediavida Premium 3.3 hace más cómodo seguir hilos en directo, crear fichas de juegos y publicar desde plantillas: Live puede arrancar automáticamente en hilos de escritorio, el editor detecta enlaces de Telegram, las plantillas rellenan mejor el título del hilo y llegan las tarjetas de GOG. También se pulen el reloj de actividad y el dashboard.',
		changes: [
			{
				type: 'feature',
				description:
					'Live automático en escritorio: nuevo ajuste para iniciar el modo Live al entrar en hilos compatibles, sin tener que activarlo manualmente cada vez.',
				category: 'Live Thread',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Tarjetas de GOG: los enlaces de GOG ahora generan una ficha de juego con información de tienda, portada, precio y metadatos dentro de la vista previa y las plantillas.',
				category: 'Juegos',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'El editor reconoce enlaces de posts de Telegram y los envuelve automáticamente como contenido multimedia.',
				category: 'Editor',
				surface: ['desktop', 'mobile-lite', 'shared'],
			},
			{
				type: 'feature',
				description:
					'Los títulos de hilos nuevos se rellenan automáticamente desde plantillas de películas, series y juegos cuando el medio seleccionado trae un título disponible.',
				category: 'Plantillas',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description:
					'Reloj de actividad más preciso: la vista diaria abre el día actual, la semanal abre la semana actual y las barras usan escalas calibradas para comparar mejor la actividad real.',
				category: 'Estadísticas',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description:
					'El dashboard refresca las estadísticas de inicio cuando cambian los datos guardados, evitando cifras desactualizadas tras navegar o sincronizar actividad.',
				category: 'Dashboard',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description: 'El avatar del usuario actual en el dashboard se carga con mejor calidad cuando está disponible.',
				category: 'Dashboard',
				surface: 'desktop',
			},
			{
				type: 'fix',
				description:
					'Las tarjetas de usuario vuelven a quedar por encima del control de retardo en hilos con Live nativo.',
				category: 'Live Thread',
				surface: 'desktop',
			},
		],
	},
	{
		version: '3.2.0',
		date: '2026-06-16',
		title: 'Resúmenes con IA en el móvil, reloj de actividad y panel renovado',
		summary:
			'Mediavida Premium 3.2 trae los resúmenes con IA al móvil (por hilo, por post y de varias páginas), un nuevo reloj "Tiempo en Mediavida" con imágenes para compartir, un panel de control rediseñado y mejoras en hilos ocultos, plantillas de juegos y publicación de hilos desde borradores.',
		changes: [
			{
				type: 'feature',
				description:
					'Tiempo en Mediavida: un nuevo reloj de actividad de 24 horas que muestra a qué horas y en qué subforos pasas el tiempo, con medias por día, semana y mes y un resumen anual.',
				category: 'Estadísticas',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Comparte tu actividad: genera una imagen lista para Mediavida con tu resumen del año, los últimos 30 días, una semana o un día de la semana concreto.',
				category: 'Estadísticas',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Resúmenes con IA en el móvil: resume un hilo completo, post a post o varias páginas, con selector de modelo y análisis de usuarios; cópialo como BBCode para pegarlo y añade tu clave de Gemini desde los ajustes del panel.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description:
					'Oculta el hilo en el que estás desde dentro, con un control disponible tanto en el escritorio como en el móvil.',
				category: 'Hilos ocultos',
				surface: ['desktop', 'mobile-lite', 'shared'],
			},
			{
				type: 'feature',
				description: 'Publica hilos desde un borrador: convierte cualquier borrador guardado en un hilo nuevo.',
				category: 'Borradores',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Plantillas para juegos de Android e iOS con tarjetas de tienda: rellenan los datos automáticamente desde Google Play y la App Store.',
				category: 'Plantillas',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description: 'Botones de Copiar y Limpiar en el editor del móvil.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description:
					'Tarjeta de uso de almacenamiento en los ajustes del panel móvil, con un medidor del espacio usado.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description: 'Avisos de novedades en el panel móvil: al actualizar verás un resumen de las últimas mejoras.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'improvement',
				description:
					'Panel de control rediseñado: nueva tipografía, tarjetas de estadísticas con la cifra protagonista, lista de subforos más limpia, tarjeta de almacenamiento y animaciones de entrada.',
				category: 'Dashboard',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description:
					'Lista de hilos ocultos rediseñada en el escritorio: iconos nativos de subforo, mejor contraste y estados de fila y etiqueta más claros.',
				category: 'Hilos ocultos',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description:
					'Calendario de lanzamientos de juegos mejorado, con opción para mostrar también los juegos de móvil.',
				category: 'Juegos',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description: 'El texto que seleccionas dentro de un post ahora se resalta en ámbar en el móvil.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'improvement',
				description: 'El QR de sincronización con el móvil ahora también transfiere tu clave de Gemini.',
				category: 'Mobile Lite',
				surface: ['desktop', 'mobile-lite', 'shared'],
			},
			{
				type: 'fix',
				description: 'Corregida la cita por selección de texto en Android.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'fix',
				description: 'Ya no se muestran acciones de ignorar sobre tu propia ficha de usuario en el panel.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'fix',
				description: 'Los hilos ocultos se mantienen ocultos también en las páginas de perfil.',
				category: 'Hilos ocultos',
				surface: 'mobile-lite',
			},
			{
				type: 'fix',
				description: 'Los iconos de subforo se muestran correctamente en el panel de subforos ocultos.',
				category: 'Subforos ocultos',
				surface: 'desktop',
			},
		],
	},
	{
		version: '3.1.0',
		date: '2026-06-11',
		title: 'Mobile Lite 2.0: panel renovado, gestos, galería y Live',
		summary:
			'Mediavida Premium 3.1 convierte Mobile Lite en una experiencia mucho más completa: panel rediseñado como una app, gestos para filtrar usuarios, galería y modo Live en el móvil, autocompletado de usuarios, gestión de hilos ocultos y nuevas opciones de personalización.',
		changes: [
			{
				type: 'feature',
				description:
					'Panel móvil rediseñado como una app: Mobile Lite estrena hoja inferior con pestañas de Usuarios, Hilos y Ajustes, gesto de arrastre para cerrar, avisos tipo toast y un estilo nativo unificado en todo el panel.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description:
					'Gestos para filtrar usuarios: Desliza un post hacia la derecha para silenciar a su autor o hacia la izquierda para ocultarlo, con aviso de confirmación y botón Deshacer.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description:
					'Galería de hilos en móvil: La galería de imágenes llega a Mobile Lite con tira de miniaturas desplazable y botón propio en el hilo, activable desde los ajustes del panel.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description:
					'Modo Live en móvil: El live nativo de Mediavida se integra en la barra inferior de Mobile Lite con cabecera renovada, y puede activarse o desactivarse desde los ajustes del panel.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description:
					'Hilos ocultos en móvil: Puedes ocultar hilos desde los listados y gestionarlos en una pestaña dedicada del panel, con búsqueda, restauración individual y opción de restaurarlos todos.',
				category: 'Mobile Lite',
				surface: ['mobile-lite', 'shared'],
			},
			{
				type: 'feature',
				description:
					'Autocompletado de usuarios en el panel: El buscador sugiere usuarios reales de Mediavida con su avatar mientras escribes, para silenciarlos u ocultarlos sin teclear el nick exacto.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description:
					'Recorte de imágenes renovado: El diálogo de recorte móvil estrena el nuevo diseño, zoom con dos dedos (pinch) y acciones más claras antes de subir una imagen.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description:
					'Color de negrita personalizable en móvil: Nuevo ajuste en el panel para elegir el color del texto en negrita de los posts.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description:
					'Modo Trabajo: Nueva opción para ocultar tu propio nick en la cabecera de Mediavida y mostrarlo solo al pasar el ratón por encima.',
				category: 'Privacidad',
				surface: 'desktop',
			},
			{
				type: 'improvement',
				description:
					'Mobile Lite activado por defecto: En Firefox para Android la experiencia móvil viene activada de serie al instalar la extensión.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'improvement',
				description:
					'Cambiar un usuario entre Silenciado y Ocultado es instantáneo: el panel aplica el cambio al momento sin esperar a peticiones de red innecesarias.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'improvement',
				description:
					'Avatares más fiables en el panel: los usuarios añadidos resuelven su avatar automáticamente y un botón permite actualizar de golpe los que falten.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'fix',
				description:
					'Auto-silenciado bloqueado: El panel móvil ya no permite silenciarte u ocultarte a ti mismo, igual que los gestos en los posts.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'fix',
				description:
					'Ocultación de hilos por autor: Ya no se aplica en vistas globales del foro (Spy, Nuevos, Sin leer, Top), donde el avatar visible es del último en responder y no del creador del hilo, evitando ocultar hilos por error.',
				category: 'Filtros',
				surface: ['desktop', 'mobile-lite', 'shared'],
			},
			{
				type: 'fix',
				description:
					'Limpieza de almacenamiento: La caché de próximos lanzamientos (IGDB) ya no se guarda en disco — acumulaba entradas que nunca se reutilizaban hasta llenar el almacenamiento de la extensión, especialmente en Firefox. Al actualizar a esta versión se purgan automáticamente las cachés antiguas de IGDB, TMDB, AniList, Steam y resolutores de medios.',
				category: 'Rendimiento',
				surface: ['desktop', 'shared'],
			},
		],
	},
	{
		version: '3.0.0',
		date: '2026-06-07',
		title: 'Mobile Lite, QR unificado, ImgBB y recorte de imágenes',
		summary:
			'Mediavida Premium 3.0 estrena una experiencia Mobile Lite para Firefox Android, permite llevar usuarios ignorados y la API key de ImgBB al móvil mediante QR, mejora las subidas de imágenes y añade herramientas móviles para gestionar filtros, crear hilos y recortar imágenes.',
		changes: [
			{
				type: 'feature',
				description:
					'Mobile Lite para Firefox Android: Nueva experiencia ligera adaptada al móvil para usar Mediavida Premium desde Firefox Android sin permisos nuevos ni backend adicional.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description:
					'Panel móvil de usuarios filtrados: Desde Mobile Lite puedes consultar, buscar, añadir, silenciar, ocultar o quitar usuarios ignorados con una interfaz pensada para pantallas pequeñas.',
				category: 'Mobile Lite',
				surface: ['mobile-lite', 'shared'],
			},
			{
				type: 'feature',
				description:
					'Usuarios ocultos y silenciados en móvil: Los posts se ocultan por completo o se colapsan según el modo elegido, manteniendo la misma lógica de filtros que en escritorio.',
				category: 'Mobile Lite',
				surface: ['mobile-lite', 'shared'],
			},
			{
				type: 'feature',
				description:
					'Ocultación de hilos por autor en subforos móviles: Si tienes a un usuario en modo Ocultar, sus hilos dejan de aparecer también en listados normales de subforo en Mobile Lite.',
				category: 'Mobile Lite',
				surface: ['mobile-lite', 'shared'],
			},
			{
				type: 'feature',
				description:
					'Crear hilos desde Mobile Lite: El menú móvil incorpora acceso rápido a Nuevo hilo con selección de subforo en una vista compacta adaptada al viewport.',
				category: 'Mobile Lite',
				surface: ['mobile-lite', 'shared'],
			},
			{
				type: 'feature',
				description:
					'Editor móvil mejorado: Mobile Lite reconoce enlaces de imagen y media al pegar texto, conserva mejor el contenido al cambiar de editor e incorpora subida directa de imágenes.',
				category: 'Mobile Lite',
				surface: ['mobile-lite', 'shared'],
			},
			{
				type: 'feature',
				description:
					'Recorte opcional antes de subir imágenes desde móvil: Antes de enviar una imagen puedes recortarla en formato cuadrado o libre, hacer zoom, arrastrar el encuadre o subir el original.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description:
					'Vista original en el recorte móvil: El editor de imágenes permite alternar entre Original, Cuadrado y Libre para revisar la imagen completa antes de decidir si recortarla o subirla sin cambios.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'feature',
				description:
					'API key de ImgBB en Mobile Lite: El panel móvil incorpora una pestaña dedicada para pegar, guardar y ver claramente si ImgBB está configurado en el dispositivo.',
				category: 'ImgBB',
				surface: ['mobile-lite', 'shared'],
			},
			{
				type: 'feature',
				description:
					'QR Mobile Lite en el dashboard: Nueva zona dedicada para generar un QR o copiar un enlace con usuarios ignorados y la API key de ImgBB si está configurada, con resumen visual antes de transferirlo al móvil.',
				category: 'QR Mobile Lite',
				surface: ['desktop', 'shared'],
			},
			{
				type: 'feature',
				description:
					'Backup seguro local: Nueva zona avanzada para crear copias de seguridad completas desde el dashboard, con selección de datos, resumen previo y restauración controlada.',
				category: 'Copias de seguridad',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Backup opcional de claves personales: Las claves de API personales pueden incluirse en la copia de seguridad solo si el usuario lo activa expresamente.',
				category: 'Copias de seguridad',
				surface: 'desktop',
			},
			{
				type: 'feature',
				description:
					'Importación manual por QR: Mobile Lite puede leer un enlace especial de Mediavida, mostrar resumen de usuarios ocultos, silenciados y API key de ImgBB, pedir confirmación y guardar los datos en el móvil.',
				category: 'Mobile Lite',
				surface: ['mobile-lite', 'shared'],
			},
			{
				type: 'improvement',
				description:
					'Sincronización sin cuenta ni servidor: La transferencia escritorio -> móvil se hace con un payload comprimido y versionado en la URL, con validación de nicks, límite de tamaño y limpieza del enlace tras procesarlo.',
				category: 'Sincronización',
				surface: ['desktop', 'mobile-lite', 'shared'],
			},
			{
				type: 'improvement',
				description:
					'QR Mobile Lite unificado: La transferencia manual agrupa usuarios ignorados e ImgBB en un único QR, con confirmación en el móvil y sin mantener accesos duplicados en la gestión de usuarios.',
				category: 'Sincronización',
				surface: ['desktop', 'mobile-lite', 'shared'],
			},
			{
				type: 'improvement',
				description:
					'La importación de ignorados no borra filtros existentes: Los datos se fusionan, se evitan duplicados por nick y Ocultar gana sobre Silenciar cuando hay conflicto.',
				category: 'Sincronización',
				surface: ['desktop', 'mobile-lite', 'shared'],
			},
			{
				type: 'improvement',
				description:
					'El panel móvil se adapta mejor a distintos viewports y teclados en pantalla, recolocándose para que el input y los estados vacíos queden más cómodos.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'improvement',
				description:
					'El importador móvil muestra confirmación, conteos de usuarios y un mensaje claro de importación completada antes de cerrar el panel.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'improvement',
				description:
					'Subidas de imágenes más fiables: Si configuras ImgBB se usará como proveedor principal, y si usas el servicio gratuito se muestran mensajes más claros cuando hay límites temporales, errores de red o archivos demasiado grandes.',
				category: 'ImgBB',
				surface: ['desktop', 'mobile-lite', 'shared'],
			},
			{
				type: 'improvement',
				description:
					'Recorte móvil más estable: El modal mantiene mejor su altura al ajustar el recorte libre y mejora la lectura visual del encuadre durante el zoom y el arrastre.',
				category: 'Mobile Lite',
				surface: 'mobile-lite',
			},
			{
				type: 'improvement',
				description:
					'Errores de subida más entendibles: La extensión distingue límites de uso, claves inválidas, fallos temporales del proveedor, problemas de red y errores genéricos para explicar mejor qué puede hacer el usuario.',
				category: 'Subida de imágenes',
				surface: ['desktop', 'mobile-lite', 'shared'],
			},
			{
				type: 'fix',
				description:
					'Perfiles de usuario: Corregidos los separadores visuales de las filas de hilos cuando se muestran acciones Premium en listados de perfil.',
				category: 'Perfiles',
				surface: 'desktop',
			},
		],
	},
	{
		version: '2.0.0',
		date: '2026-06-01',
		title: 'Filtros 2.0, reglas de hilos y AniList',
		summary:
			'Mediavida Premium 2.0 reorganiza por completo la zona de Filtros, estrena reglas de hilos y añade AniList al editor para buscar anime y manga junto a las fichas de cine.',
		changes: [
			{
				type: 'feature',
				description:
					'Reglas de hilos: Nuevo sistema para destacar u ocultar hilos automáticamente cuando coinciden con un título, un autor real de Mediavida y uno o varios subforos.',
				category: 'Filtros',
			},
			{
				type: 'feature',
				description:
					'Centro de filtros: Palabras silenciadas, usuarios, hilos ocultos, subforos ocultos y reglas de hilos viven ahora en una misma pantalla con pestañas, para que todo lo relacionado con ocultar, silenciar o destacar contenido esté junto.',
				category: 'Ajustes',
			},
			{
				type: 'feature',
				description:
					'Creación rápida desde Mediavida: En los listados de hilos se puede crear una regla directamente desde el menú de acciones, usando el título o el autor del hilo como punto de partida.',
				category: 'Filtros',
			},
			{
				type: 'feature',
				description:
					'Importar y exportar filtros: La pantalla de Filtros permite guardar o restaurar solo reglas, palabras silenciadas, usuarios, hilos ocultos y subforos ocultos, sin tocar temas, borradores, plantillas ni el resto del dashboard.',
				category: 'Copia de seguridad',
			},
			{
				type: 'feature',
				description:
					'Borrado masivo de reglas: Las reglas creadas por ti pueden eliminarse de golpe respetando la búsqueda y la pestaña activa, con confirmación clara de cuántas reglas se van a borrar y de qué filtro salen.',
				category: 'Filtros',
			},
			{
				type: 'feature',
				description:
					'Gestión completa de reglas: Cada regla puede pausarse, duplicarse, editarse o eliminarse desde el dashboard, con confirmaciones para las acciones destructivas.',
				category: 'Filtros',
			},
			{
				type: 'feature',
				description:
					'Reglas activas o pausadas: Se puede pausar el sistema completo de reglas de hilos. Al hacerlo, las zonas de creación y edición quedan bloqueadas visualmente para evitar cambios accidentales.',
				category: 'Filtros',
			},
			{
				type: 'feature',
				description:
					'AniList en el editor: El botón de Cine del editor ahora también permite buscar anime y manga con AniList para insertar fichas enriquecidas en tus mensajes.',
				category: 'Editor',
			},
			{
				type: 'improvement',
				description:
					'Editor más cómodo: Añadido un botón para limpiar el contenido del editor rápidamente, útil cuando se quiere rehacer un borrador o empezar de cero sin seleccionar todo a mano.',
				category: 'Editor',
			},
			{
				type: 'improvement',
				description:
					'Nuevo diseño de Reglas de hilos: La pantalla muestra contadores de activas, destacadas y ocultas, tarjetas más expresivas, estados de pausa, chips de condición y tintes suaves que se adaptan al tema.',
				category: 'Diseño',
			},
			{
				type: 'improvement',
				description:
					'Las cards de reglas y subforos seleccionados usan colores derivados del preset activo, sin colores fijos, para que el diseño cambie correctamente al personalizar el dashboard.',
				category: 'Diseño',
			},
			{
				type: 'improvement',
				description:
					'Las insignias de estado como Destacado, Ocultado o Pausada respetan el radio de borde configurado en el tema, igual que el resto de componentes del dashboard.',
				category: 'Temas',
			},
			{
				type: 'improvement',
				description:
					'Acciones de hilo más limpias: Guardar, ocultar y crear reglas se agrupan en un menú Premium compacto de tres puntos para reducir ruido visual en los listados.',
				category: 'Mediavida',
			},
			{
				type: 'improvement',
				description:
					'El menú de tres puntos usa las variables visuales del tema del dashboard para que sus colores acompañen los presets y no quede desconectado del resto de la interfaz.',
				category: 'Temas',
			},
			{
				type: 'improvement',
				description:
					'El sidebar de Filtros abre por defecto Reglas de hilos cuando se entra desde otra zona, pero conserva la pestaña actual si ya se estaba navegando dentro de Filtros.',
				category: 'Navegación',
			},
			{
				type: 'improvement',
				description:
					'El grupo Filtros del sidebar vuelve a poder colapsarse aunque esté activo, manteniendo una navegación más predecible.',
				category: 'Navegación',
			},
			{
				type: 'improvement',
				description:
					'Mejoradas las validaciones al crear reglas: el título tiene límite de 100 caracteres y el autor debe tener entre 3 y 12 caracteres, alineado con la búsqueda de usuarios reales de Mediavida.',
				category: 'Filtros',
			},
			{
				type: 'improvement',
				description:
					'La búsqueda de autor en reglas explica que funciona como el directorio de usuarios y se limita a usuarios reales de Mediavida.',
				category: 'Filtros',
			},
			{
				type: 'improvement',
				description:
					'El selector de subforos en reglas marca cada subforo seleccionado con check y un coloreado suave derivado del tema, para distinguir mejor qué ámbito tendrá la regla.',
				category: 'Filtros',
			},
			{
				type: 'improvement',
				description:
					'Las reglas destacadas permiten elegir tinte de resaltado, y los listados de hilos aplican ese color de forma suave para diferenciar el contenido sin romper la lectura.',
				category: 'Mediavida',
			},
			{
				type: 'improvement',
				description:
					'Las reglas son reversibles y dinámicas: destacar u ocultar por regla no añade hilos a la lista manual de hilos ocultos, salvo que el usuario pulse explícitamente ocultar hilo.',
				category: 'Privacidad',
			},
			{
				type: 'improvement',
				description:
					'El menú compacto de hilos ya no mantiene colores fijos cuando se cambia de preset, y se integra mejor con el tema activo.',
				category: 'Temas',
			},
			{
				type: 'improvement',
				description:
					'El formulario de reglas evita duplicar información innecesaria del título y muestra las condiciones de forma más compacta y legible.',
				category: 'Diseño',
			},
			{
				type: 'improvement',
				description:
					'Los estados vacíos, filtros internos y paginación de reglas se comportan mejor cuando hay muchas reglas, búsquedas activas o pestañas sin resultados.',
				category: 'Filtros',
			},
			{
				type: 'improvement',
				description:
					'El importador manual de filtros también puede leer un backup global y extraer únicamente los datos de Filtros, evitando restaurar partes no deseadas del dashboard.',
				category: 'Copia de seguridad',
			},
			{
				type: 'fix',
				description:
					'Twitter Lite: Corregida la integración de embeds ligeros de Twitter/X, que podía dejar de funcionar y no mostrar correctamente algunos tweets.',
				category: 'Embeds',
			},
			{
				type: 'fix',
				description:
					'Calendario de juegos: Corregido un problema de overflow que podía hacer que el calendario se saliera de su contenedor o rompiera el layout en algunos tamaños de pantalla.',
				category: 'Juegos',
			},
			{
				type: 'improvement',
				description:
					'La copia de seguridad global sigue incluyendo todos los datos de filtros, y ahora se complementa con una exportación específica para quien solo quiera mover o compartir esa parte.',
				category: 'Copia de seguridad',
			},
			{
				type: 'improvement',
				description:
					'El diseño de Filtros se prepara mejor para futuros presets y cambios de tema usando variables del sistema visual en lugar de valores hardcodeados.',
				category: 'Temas',
			},
		],
	},
	{
		version: '1.9.0',
		date: '2026-05-29',
		title: 'Estrenos de cine, previews de hilos y ajustes más cómodos',
		summary:
			'Nuevo calendario de estrenos para Cine, previews del primer post en listados, mejoras importantes en ajustes y nuevas opciones para juegos, Steam e IsThereAnyDeal.',
		changes: [
			{
				type: 'feature',
				description:
					'Calendario de estrenos de Cine: Añadido un carrusel de próximos estrenos de películas en España con datos de TMDB, filtros por rango, vistas configurables y creación rápida de hilos con plantilla.',
				category: 'Cine',
			},
			{
				type: 'feature',
				description:
					'Previews de hilos: Los threads en subforos y Spy muestran una vista previa del primer post con texto, enlaces, embeds y controles para expandir o compartir el contenido.',
				category: 'Comunidad',
			},
			{
				type: 'feature',
				description:
					'Editor de juegos: Las fichas de juegos pueden insertar enlaces de Steam cuando están disponibles, usando datos enriquecidos de IGDB y Steam.',
				category: 'Editor',
			},
			{
				type: 'improvement',
				description:
					'Buscador de ofertas: Añadida selección de región para precios de IsThereAnyDeal, permitiendo ajustar las ofertas de juegos al mercado preferido.',
				category: 'Juegos',
			},
			{
				type: 'improvement',
				description:
					'Dashboard de ajustes: Reorganizada la navegación, mejorados los filtros y resultados de búsqueda, y refinado el resaltado de ajustes seleccionados.',
				category: 'Ajustes',
			},
			{
				type: 'improvement',
				description:
					'Calendarios de lanzamientos: Compartidos los controles de diseño entre juegos y cine, con mejoras visuales en tarjetas, carruseles y creación de hilos.',
				category: 'Diseño',
			},
			{
				type: 'fix',
				description:
					'Corregidos detalles de estado y tipado en las previews de hilos para mantener estable el comportamiento de contenido oculto y spoilers.',
				category: 'Comunidad',
			},
		],
	},
	{
		version: '1.8.0',
		date: '2026-05-24',
		title: 'Calendario de lanzamientos y creador rápido de hilos',
		summary:
			'Nuevo calendario de lanzamientos de juegos, creación rápida de hilos desde páginas externas y mejoras en ofertas, búsqueda, marcadores y subforos ocultos.',
		changes: [
			{
				type: 'feature',
				description:
					'Calendario de lanzamientos: Añadido un calendario de próximos juegos con filtros por plataforma, controles de vista, datos de IGDB y acceso desde el subforo Juegos.',
				category: 'Juegos',
			},
			{
				type: 'feature',
				description:
					'Crear hilo desde lanzamientos: Los juegos del calendario permiten preparar un hilo con plantilla y rellenar el editor de Mediavida automáticamente, también en la vista mínima.',
				category: 'Juegos',
			},
			{
				type: 'feature',
				description:
					'Creador rápido de hilos: Nueva herramienta para iniciar hilos desde páginas externas con subforos configurables, bandeja visual de edición, generación de BBCode y soporte para textos, enlaces y embeds multimedia.',
				category: 'Editor',
			},
			{
				type: 'improvement',
				description:
					'El buscador personalizado de Mediavida se adapta mejor al tema oscuro, con campo de búsqueda más cómodo, resultados más claros y una zona de clic del icono más precisa.',
				category: 'Búsqueda',
			},
			{
				type: 'improvement',
				description:
					'El buscador de ofertas de videojuegos también está disponible en Club de la hucha, con controles independientes para Juegos y Hucha desde ajustes y nuevos atajos para activar cada subforo por separado.',
				category: 'Juegos',
			},
			{
				type: 'improvement',
				description:
					'Mejorado el contraste de los checkboxes en el gestor de marcadores para que sean más legibles en distintos temas.',
				category: 'Accesibilidad',
			},
			{
				type: 'fix',
				description:
					'Los subforos ocultos también se respetan en la página de Spy, evitando que vuelvan a aparecer en esa vista.',
				category: 'Comunidad',
			},
		],
	},
	{
		version: '1.7.1',
		date: '2026-05-11',
		title: 'Buscador de ofertas más pulido',
		summary: 'Corrección de apertura del modal de juegos y pequeñas mejoras de interfaz en el buscador de ofertas.',
		changes: [
			{
				type: 'fix',
				description:
					'Corregido un problema en producción donde seleccionar un juego podía cerrar el desplegable en lugar de abrir el modal de detalle.',
				category: 'Juegos',
			},
			{
				type: 'improvement',
				description:
					'Mejorada la experiencia del buscador de ofertas con un modal más claro, botón para limpiar la búsqueda y estados de carga más estables.',
				category: 'Diseño',
			},
		],
	},
	{
		version: '1.7.0',
		date: '2026-05-09',
		title: 'Subforos ocultos y ofertas de juegos',
		summary:
			'Nueva gestión para ocultar subforos completos y un buscador premium de ofertas en el subforo Juegos con precios de IsThereAnyDeal.',
		changes: [
			{
				type: 'feature',
				description:
					'Ocultar subforos: Nuevo sistema para ocultar subforos desde la interfaz de Mediavida y gestionarlos cómodamente desde el dashboard.',
				category: 'Comunidad',
			},
			{
				type: 'feature',
				description:
					'Hilos de usuarios ignorados: Los hilos creados por usuarios que tienes ignorados de forma total dejan de mostrarse automáticamente en los listados de subforos donde Mediavida permite conocer el autor del hilo.',
				category: 'Comunidad',
			},
			{
				type: 'feature',
				description:
					'Buscador de ofertas en Juegos: Añadido un buscador en el subforo Juegos con resultados de IsThereAnyDeal, precios actuales, mínimos históricos, tiendas, descuentos y detalle por plataforma.',
				category: 'Juegos',
			},
			{
				type: 'improvement',
				description:
					'El buscador de ofertas puede activarse o desactivarse desde el dashboard y también mediante un atajo de teclado configurable.',
				category: 'Ajustes',
			},
			{
				type: 'improvement',
				description:
					'Mejorado el diseño de los resultados y del modal de detalle de juegos para mostrar la información de precios con más claridad.',
				category: 'Diseño',
			},
		],
	},
	{
		version: '1.6.1',
		date: '2026-04-12',
		title: 'Subforo de IA y Gemini',
		summary:
			'Soporte para el nuevo subforo de Inteligencia Artificial y simplificación de la integración de IA para usar Gemini como único proveedor.',
		changes: [
			{
				type: 'feature',
				description:
					'Nuevo subforo de Inteligencia Artificial: La extensión reconoce el subforo de IA en categorías, iconos, favoritos y detección de páginas.',
				category: 'Comunidad',
			},
			{
				type: 'improvement',
				description:
					'Gemini como único proveedor de IA: Eliminada la integración de Groq/Kimi de ajustes, permisos, privacidad y flujos de resumen.',
				category: 'Inteligencia Artificial',
			},
		],
	},
	{
		version: '1.6.0',
		date: '2026-03-23',
		title: 'Modo Trabajo y Personalización',
		summary:
			'Nuevo modo trabajo para navegar el foro discretamente, ocultar la cabecera de Mediavida, tamaño de fuente configurable en los posts y correcciones de estabilidad.',
		changes: [
			// NEW FEATURES
			{
				type: 'feature',
				description:
					'Modo Trabajo: Oculta avatares, imágenes, vídeos, embeds sociales, tarjetas de Steam e iconos de subforo para navegar el foro discretamente. Camufla la pestaña con título e icono neutros. Cada opción es configurable por separado.',
				category: 'Privacidad',
			},
			{
				type: 'feature',
				description:
					'Ocultar cabecera: Esconde la barra de navegación superior de Mediavida con un toggle en el dashboard o un atajo de teclado configurable. Se aplica al instante sin flash.',
				category: 'Diseño',
			},
			{
				type: 'feature',
				description:
					'Tamaño de fuente en posts: Ajusta el tamaño del texto de los posts entre 80% y 200% desde los ajustes.',
				category: 'Accesibilidad',
			},

			// FIXES
			{
				type: 'fix',
				description:
					'Corregido un problema donde las respuestas de usuarios ignorados hacían desaparecer el post del usuario no ignorado al que respondían.',
				category: 'Comunidad',
			},
		],
	},
	{
		version: '1.5.1',
		date: '2026-03-16',
		title: 'Editor en Perfil y Correcciones',
		summary:
			'La toolbar del editor ahora aparece en el campo de información del perfil, y corregido un problema visual con los tooltips de usuario.',
		changes: [
			{
				type: 'feature',
				description:
					'Toolbar del editor en el perfil: El campo de información personal en la configuración ahora incluye la barra de herramientas del editor.',
				category: 'Editor',
			},
			{
				type: 'fix',
				description:
					'Corregido en Edge un problema donde los tooltips nativos de Mediavida quedaban ocultos detrás de la tarjeta de usuario.',
				category: 'Diseño',
			},
		],
	},
	{
		version: '1.5.0',
		date: '2026-03-02',
		title: 'Análisis de Usuarios por IA',
		summary:
			'Nuevo modo de análisis por usuario con IA, tarjetas de Twitter adaptadas al tema claro nativo y correcciones de estabilidad.',
		changes: [
			// NEW FEATURES
			{
				type: 'feature',
				description:
					'Análisis de usuarios por IA: Filtra un hilo por usuario y pulsa los botones de análisis (una página o varias) para obtener un análisis detallado de su participación, tono, argumentos y postura.',
				category: 'Inteligencia Artificial',
			},

			// IMPROVEMENTS
			{
				type: 'improvement',
				description:
					'Las tarjetas de Twitter Lite ahora se muestran en modo claro cuando Mediavida usa el tema claro nativo, con mejor contraste en las métricas de engagement.',
				category: 'Multimedia',
			},

			// FIXES
			{
				type: 'fix',
				description:
					'Corregido un problema en Firefox donde tener Twitter Lite activo impedía dar manitas y pulsar el botón de marcadores.',
				category: 'Multimedia',
			},
			{
				type: 'fix',
				description:
					'La tarjeta de usuario (hover card) ya no queda oculta detrás de la barra de control en el modo de posts centrados.',
				category: 'Diseño',
			},
		],
	},
	{
		version: '1.4.1',
		date: '2026-02-24',
		title: 'Twitter Lite y Estabilidad',
		summary:
			'Embeds ligeros de Twitter/X con métricas de engagement, error boundaries en todas las funcionalidades, mejoras de accesibilidad y correcciones varias.',
		changes: [
			// NEW FEATURES
			{
				type: 'feature',
				description:
					'Embeds ligeros de Twitter/X: Los enlaces a tweets se renderizan como tarjetas compactas con avatar, texto, media e interacciones sin cargar el widget oficial.',
				category: 'Multimedia',
			},
			{
				type: 'feature',
				description:
					'Métricas de engagement en Twitter Lite: Las tarjetas muestran likes, respuestas y retweets con iconos estilo Twitter y colores distintivos.',
				category: 'Multimedia',
			},

			// IMPROVEMENTS
			{
				type: 'improvement',
				description:
					'Mayor estabilidad: Si una funcionalidad falla, se captura y registra sin afectar al resto de la extensión.',
				category: 'Estabilidad',
			},
			{
				type: 'improvement',
				description:
					'Accesibilidad mejorada: Atributos aria en componentes del dashboard, toast al copiar resumen de hilo, y colores de esqueleto adaptados al tema.',
				category: 'Accesibilidad',
			},

			// FIXES
			{
				type: 'fix',
				description: 'Corregido el renderizado de citas [quote=] en el dashboard y la vista previa en vivo.',
				category: 'Editor',
			},
			{
				type: 'fix',
				description:
					'El video flotante de YouTube se mantiene visible en el viewport tras hacer zoom en posts centrados.',
				category: 'Multimedia',
			},
			{
				type: 'fix',
				description:
					'Los botones de ocultar y guardar hilo ahora aparecen correctamente en nuevos mensajes del spy, y los hilos ocultos ya no reaparecen al recibir actividad.',
				category: 'Navegación',
			},
			{
				type: 'fix',
				description: 'El contador de caracteres ya no aparece al escribir mensajes privados.',
				category: 'Editor',
			},
		],
	},
	{
		version: '1.4.0',
		date: '2026-02-16',
		title: 'Tema de Mediavida y Homepage Rediseñada',
		summary:
			'Personaliza los colores de Mediavida con presets y temas propios, nueva homepage rediseñada, ocultar hilos, bundles de Steam, editor en MPs y respuestas inline, y muchas correcciones.',
		changes: [
			// NEW FEATURES
			{
				type: 'feature',
				description:
					'Tema de Mediavida: Cambia los colores del sitio a tu gusto con presets incluidos, temas personalizados, importar/exportar y aplicación en tiempo real.',
				category: 'Diseño',
			},
			{
				type: 'feature',
				description: 'Homepage rediseñada.',
				category: 'Diseño',
			},
			{
				type: 'feature',
				description:
					'Ocultar hilos: Esconde hilos desde el menú contextual o al pasar el ratón. Panel de gestión con búsqueda, acciones por lotes y desocultar.',
				category: 'Navegación',
			},
			{
				type: 'feature',
				description:
					'Tarjetas de bundles de Steam: Los enlaces a bundles muestran automáticamente una tarjeta con juegos incluidos, precio y descuento.',
				category: 'Multimedia',
			},
			{
				type: 'feature',
				description:
					'Toolbar del editor en respuestas inline y mensajes privados: Las mismas herramientas disponibles en la caja de respuesta rápida y en MPs.',
				category: 'Editor',
			},
			{
				type: 'feature',
				description:
					'Código inline [c]: Nuevo tag para escribir código en línea dentro de los posts, insertable desde la toolbar.',
				category: 'Editor',
			},
			{
				type: 'feature',
				description: 'Video flotante mejorado: Arrastrar, redimensionar y controles en todas las páginas de hilos.',
				category: 'Multimedia',
			},
			{
				type: 'feature',
				description:
					'Delay personalizable en modo Live (no nativo): Configura cada cuántos segundos se comprueban posts nuevos.',
				category: 'Navegación',
			},

			// IMPROVEMENTS
			{
				type: 'improvement',
				description:
					'Botones de guardar y ocultar hilo visibles al pasar el ratón en listados, spy, subforos y homepage.',
				category: 'Navegación',
			},
			{
				type: 'improvement',
				description:
					'Vista de hilos ocultos renovada: Selección múltiple, acciones por lotes, buscador y mejor organización.',
				category: 'Experiencia',
			},
			{
				type: 'improvement',
				description: 'Posts centrados ahora funcionan en spy y listados de subforos.',
				category: 'Diseño',
			},
			{
				type: 'improvement',
				description: 'Noticias de la homepage muestran autor y número de respuestas.',
				category: 'Diseño',
			},

			// FIXES
			{
				type: 'fix',
				description: 'Corregido aviso falso de "cambios sin guardar" al editar un post desde vista previa.',
				category: 'Editor',
			},
			{
				type: 'fix',
				description: 'La galería ahora sincroniza correctamente el contador en modo live.',
				category: 'Multimedia',
			},
			{
				type: 'fix',
				description: 'Ahora en modo live funciona correctamente el botón de responder citando.',
				category: 'Editor.',
			},
			{
				type: 'fix',
				description: 'Los likes en posts cargados por el modo live vuelven a ser clicables.',
				category: 'Navegación',
			},
			{
				type: 'fix',
				description: 'Subida de imágenes: Fallback si ImgBB falla.',
				category: 'Editor',
			},
			{
				type: 'fix',
				description: 'Los borradores se reinician correctamente al limpiar el editor.',
				category: 'Productividad',
			},
			{
				type: 'fix',
				description: 'Corregido bug visual del dashboard al entrar desde la homepage en Firefox.',
				category: 'Experiencia',
			},
		],
	},
	{
		version: '1.3.0',
		date: '2026-02-09',
		title: 'IA y Media Templates',
		summary:
			'Nuevo modo de Posts Centrados, integración con IGDB, sistema de Media Templates y resúmenes de hilo multi-página.',
		changes: [
			// NEW FEATURES
			{
				type: 'feature',
				description:
					'Modo Posts Centrados: Nuevo modo de visualización que centra los posts con una barra de control sticky.',
				category: 'Diseño',
			},
			{
				type: 'feature',
				description:
					'Integración con IGDB: Busca juegos y genera plantillas automáticas con toda la información (nombre, fecha, géneros, plataformas).',
				category: 'Multimedia',
			},
			{
				type: 'feature',
				description:
					'Sistema de Media Templates: Motor de plantillas completo para crear templates personalizados de medios (juegos, películas, series).',
				category: 'Productividad',
			},
			{
				type: 'feature',
				description:
					'Resumen multi-página: El resumidor de hilos ahora maneja hilos largos con múltiples páginas, generando resúmenes globales coherentes.',
				category: 'Inteligencia Artificial',
			},
			{
				type: 'feature',
				description: 'Nombres localizados en IGDB: Los juegos muestran su nombre en español cuando está disponible.',
				category: 'Multimedia',
			},

			// IMPROVEMENTS
			{
				type: 'improvement',
				description:
					'Resúmenes de posts más detallados: La IA genera resúmenes proporcionales al contenido, con detección de ironía y sarcasmo.',
				category: 'Inteligencia Artificial',
			},
			{
				type: 'improvement',
				description:
					'Editor mejorado: Smart center wrapping para encabezados y mejor detección de contenido multimedia.',
				category: 'Editor',
			},
			{
				type: 'improvement',
				description:
					'Arquitectura de IA refactorizada: Mejor separación entre providers para facilitar añadir nuevos modelos.',
				category: 'Inteligencia Artificial',
			},
			{
				type: 'improvement',
				description: 'Interfaz de gestión de Media Templates mejorada con documentación clara de variables y tipos.',
				category: 'Productividad',
			},

			// FIXES
			{
				type: 'fix',
				description: 'Tracking de edición de posts: Corregida la captura del título del hilo al editar desde post.php.',
				category: 'Experiencia',
			},
			{
				type: 'fix',
				description: 'Tracking de creación de hilos: Mejor detección y tracking diferido para respuestas.',
				category: 'Experiencia',
			},
			{
				type: 'fix',
				description: 'Solucionado race condition al eliminar o mover múltiples borradores a la vez.',
				category: 'Productividad',
			},
			{
				type: 'fix',
				description: 'Los ajustes ahora se sincronizan correctamente entre pestañas abiertas.',
				category: 'Experiencia',
			},
			{
				type: 'fix',
				description: 'Los campos de tipo lista en templates ahora se muestran correctamente en líneas separadas.',
				category: 'Productividad',
			},
		],
	},
	{
		version: '1.2.1',
		date: '2026-02-02',
		title: 'Mejoras de Estabilidad',
		summary:
			'Correcciones importantes para postits con video, scroll infinito y gestión de imágenes, además de mejoras en el dashboard.',
		changes: [
			{
				type: 'fix',
				description:
					'El botón de ocultar/mostrar del Post-it ahora es accesible aunque haya videos de YouTube/Twitch incrustados.',
				category: 'Navegación',
			},
			{
				type: 'feature',
				description: 'Nueva tarjeta de "Tiempo Total" en el Dashboard y mejoras en la rejilla.',
				category: 'Dashboard',
			},
			{
				type: 'feature',
				description: 'Cambiado servidor de imágenes por defecto a freeimage.host para mayor fiabilidad y velocidad.',
				category: 'Multimedia',
			},
			{
				type: 'fix',
				description:
					'El filtro de usuario (?u=...) y el botón de "Manita" ahora funcionan correctamente con el Scroll Infinito.',
				category: 'Navegación',
			},
			{
				type: 'feature',
				description: 'Pegado inteligente: Las URLs de Reddit ahora se etiquetan automáticamente en el editor.',
				category: 'Editor',
			},
			{
				type: 'fix',
				description:
					'Los botones de la extensión (Resumir, Guardar hilo) ahora aparecen correctamente para moderadores.',
				category: 'Comunidad',
			},
			{
				type: 'fix',
				description: 'Solucionado el parpadeo visual (flash) al cargar páginas con el modo Ultrawide activado.',
				category: 'Diseño',
			},
			{
				type: 'feature',
				description:
					'Opción para mantener la búsqueda nativa en lugar de reemplazarla por el Menú de Comandos (Ctrl+K).',
				category: 'Accesibilidad',
			},
			{
				type: 'improvement',
				description: 'Optimización de caché interna para evitar límites de almacenamiento en el navegador.',
				category: 'Rendimiento',
			},
		],
	},
	{
		version: '1.2.0',
		date: '2025-01-26',
		title: 'Mejoras en el Editor',
		summary: 'Nuevas formas de subir imágenes, mejoras en el scroll infinito y más opciones de personalización.',
		changes: [
			{
				type: 'feature',
				description:
					'Copia cualquier imagen de tu ordenador o haz una captura de pantalla y pégala directamente en el editor (Ctrl+V) para subirla.',
				category: 'Editor',
			},
			{
				type: 'feature',
				description: 'El scroll infinito ahora puede activarse automáticamente al entrar en un hilo.',
				category: 'Navegación',
			},
			{
				type: 'feature',
				description:
					'Los enlaces de YouTube Shorts se convierten automáticamente al formato estándar y se insertan con el auto-tag de media.',
				category: 'Editor',
			},
			{
				type: 'feature',
				description: 'Personaliza el icono del dashboard en la barra de navegación.',
				category: 'Diseño',
			},
			{
				type: 'fix',
				description: 'El color del texto en negrita ahora se aplica correctamente.',
				category: 'Diseño',
			},
			{
				type: 'fix',
				description: 'Giphy y TMDB vuelven a funcionar correctamente (solucionado problema con las API keys).',
				category: 'Multimedia',
			},
			{
				type: 'fix',
				description: 'Mejorada la compatibilidad del scroll infinito con Firefox.',
				category: 'Navegación',
			},
		],
	},
	{
		version: '1.1.0',
		date: '2025-01-09',
		title: 'Lanzamiento Oficial',
		summary:
			'La extensión definitiva para potenciar tu experiencia en Mediavida. Diseño moderno, herramientas avanzadas y personalización total.',
		changes: [
			// EXPERIENCE & DASHBOARD
			{
				type: 'feature',
				description: 'Dashboard personal integrado con estadísticas de uso y navegación en tiempo real.',
				category: 'Experiencia',
			},
			{
				type: 'feature',
				description: 'Heatmap de actividad anual interactivo estilo Github.',
				category: 'Experiencia',
			},
			{
				type: 'feature',
				description: 'Seguimiento preciso de tiempo de lectura por subforo.',
				category: 'Experiencia',
			},
			{
				type: 'feature',
				description: 'Panel de gestión de almacenamiento y configuración centralizada.',
				category: 'Experiencia',
			},
			{
				type: 'feature',
				description: 'Gestión masiva de favoritos y marcadores: Limpia y organiza tu contenido en segundos.',
				category: 'Experiencia',
			},

			// EDITOR & PRODUCTIVITY
			{
				type: 'feature',
				description: 'Live Editor: Ahora podrás ver en tiempo real lo que escribas.',
				category: 'Productividad',
			},
			{
				type: 'feature',
				description: 'Sistema de borradores inteligente: Guardado automático y gestor de versiones locales.',
				category: 'Productividad',
			},
			{
				type: 'feature',
				description: 'Sistema de plantillas: Ahora podrás crear plantillas para ahorrar tiempo y reutilizar contenido.',
				category: 'Productividad',
			},
			{
				type: 'feature',
				description: 'Barra de herramientas extendida con tablas, formato avanzado y atajos de teclado.',
				category: 'Productividad',
			},
			{
				type: 'feature',
				description: 'Carga de archivos multimedia mediante Drag & Drop directo al editor.',
				category: 'Productividad',
			},
			{
				type: 'feature',
				description: 'Posts Anclados: Fija contenido valioso en la parte superior del hilo para no perderlo nunca.',
				category: 'Productividad',
			},
			{
				type: 'feature',
				description: 'Marcadores de hilos: Guarda discusiones interesantes para leerlas más tarde.',
				category: 'Productividad',
			},

			// VISUAL & CUSTOMIZATION
			{
				type: 'feature',
				description:
					'Motor de temas: Personalización completa de interfaz (colores, bordes, tipografía). Solamente funciona con componentes React.',
				category: 'Diseño',
			},
			{
				type: 'feature',
				description: 'Podrás cambiar de tema con un solo clic (light, dark, system).',
				category: 'Diseño',
			},
			{
				type: 'feature',
				description: 'Inyección de componentes UI modernos usando Shadow DOM para aislamiento total.',
				category: 'Diseño',
			},
			{ type: 'feature', description: 'Generador de paletas de color armoniosas aleatorias.', category: 'Diseño' },

			// AI & INTELLIGENCE
			{
				type: 'feature',
				description:
					'Resumen de página con IA (Gemini): Entérate de qué se está hablando en la página actual al instante.',
				category: 'Inteligencia Artificial',
			},
			{
				type: 'feature',
				description: 'Resumen de Posts largos: ¿Mucho texto? Deja que la IA te haga un TL;DR instantáneo.',
				category: 'Inteligencia Artificial',
			},

			// NAVIGATION & DISCOVERY
			{
				type: 'feature',
				description: 'Scroll infinito: Navegación continua entre páginas de hilos sin recargas.',
				category: 'Navegación',
			},
			{
				type: 'feature',
				description: 'Live Thread: Actualización en tiempo real de nuevos posts sin refrescar.',
				category: 'Navegación',
			},
			{
				type: 'feature',
				description: 'Command Menu (Cmd+K): Navegación rápida global por teclado.',
				category: 'Navegación',
			},
			{
				type: 'feature',
				description:
					'Delay en LIVE nativos: Control de retraso configurable para evitar spoilers en hilos LIVE de Mediavida.',
				category: 'Navegación',
			},

			// MEDIA & ENRICHMENT
			{
				type: 'feature',
				description:
					'Botón de búsqueda TMDB en el editor: Crea fichas de películas y series perfectas automáticamente.',
				category: 'Multimedia',
			},
			{
				type: 'feature',
				description:
					'Cine & series: Hover cards con metadatos de TMDB/IMDb en enlaces que se encuentren en /cine o /tv.',
				category: 'Multimedia',
			},
			{
				type: 'feature',
				description: 'Galería inmersiva: Visualización de todas las imágenes de cada página de un hilo en grid.',
				category: 'Multimedia',
			},
			{ type: 'feature', description: 'Integración nativa de Giphy para inserción directa.', category: 'Multimedia' },
			{
				type: 'feature',
				description: 'Embeds automáticos optimizados para redes sociales (X, Instagram, TikTok).',
				category: 'Multimedia',
			},

			// COMMUNITY & PRIVACY
			{
				type: 'feature',
				description: 'Sistema de notas: Anotaciones privadas sobre usuarios visibles solo para ti.',
				category: 'Comunidad',
			},
			{ type: 'feature', description: 'Etiquetado avanzado de usuarios (tags personalizados).', category: 'Comunidad' },
			{
				type: 'feature',
				description: 'Bloqueo estricto de contenido: Silencia usuarios, firmas o palabras clave.',
				category: 'Comunidad',
			},
		],
	},
]

/**
 * Retrieves the most recent version string from the changelog.
 */
export function getLatestVersion(): string {
	return CHANGELOG[0]?.version ?? '0.0.0'
}

/**
 * Returns all updates released after a specific version.
 * @param version - The baseline version string
 */
export function getChangesSince(version: string): ChangelogEntry[] {
	const index = CHANGELOG.findIndex(entry => entry.version === version)
	if (index === -1) {
		// Version not found, return all
		return CHANGELOG
	}
	// Return only newer versions
	return CHANGELOG.slice(0, index)
}

/**
 * Calculates the total number of individual changes since a specific version.
 * @param version - The baseline version string
 */
export function countChangesSince(version: string): number {
	const entries = getChangesSince(version)
	return entries.reduce((count, entry) => count + entry.changes.length, 0)
}

/**
 * Aggregates unique category labels from a provided list of changes.
 * @param changes - Array of change entries
 */
export function getCategories(changes: ChangeEntry[]): string[] {
	const categories = new Set<string>()
	changes.forEach(change => {
		if (change.category) {
			categories.add(change.category)
		}
	})
	return Array.from(categories)
}
