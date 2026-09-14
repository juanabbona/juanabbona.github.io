import type { Locale } from "./types";

/** Flat message catalog — keys use dot paths. */
export type MessageCatalog = Record<string, string>;

export const en: MessageCatalog = {
  "lang.english": "English",
  "lang.spanish": "Spanish",
  "lang.menu": "Language",
  "lang.aria": "Language {code}",

  "app.desktop": "Desktop",
  "app.wancios": "WanciOS",
  "app.files": "Files",
  "app.filesExplorer": "File explorer",
  "app.store": "Store",
  "app.terminal": "Terminal",
  "app.browser": "Browser",
  "app.search": "Search",
  "app.photos": "Photos",
  "app.documents": "Documents",
  "app.about": "About",

  "stub.photos": "Open an image from Files → Images.",
  "stub.documents": "Open your CV from Files → Documents.",
  "stub.comingSoon": "Coming soon.",

  "about.version": "Version {version}",
  "about.desc.wancios":
    "A Platinum Classic–inspired personal desktop for Juan Abbona.",
  "about.desc.files":
    "Browse folders, open documents, and keep your desktop tidy.",
  "about.desc.store":
    "Browse available gear, sold pieces, and inquire about what’s next.",
  "about.desc.terminal":
    "A classic command line for poking around this little OS.",
  "about.desc.browser":
    "Open bookmarks and wander the web from inside WanciOS.",
  "about.desc.search":
    "Find apps, files, and actions across the desktop.",
  "about.desc.photos": "Preview images opened from Files.",
  "about.desc.documents": "Read documents opened from Files.",

  "menu.file": "File",
  "menu.edit": "Edit",
  "menu.view": "View",
  "menu.go": "Go",
  "menu.shell": "Shell",
  "menu.window": "Window",
  "menu.bookmarks": "Bookmarks",
  "menu.store": "Store",
  "menu.aboutApp": "About {name}",
  "menu.shutDown": "Shut Down",
  "menu.reboot": "Restart",
  "menu.hideApp": "Hide {name}",
  "menu.hideOthers": "Hide Others",
  "menu.showAll": "Show All",
  "menu.quitApp": "Quit {name}",
  "menu.search": "Search…",
  "menu.closeWindow": "Close Window",
  "menu.close": "Close",
  "menu.newFilesWindow": "New File Explorer Window",
  "menu.copy": "Copy",
  "menu.asIcons": "as Icons",
  "menu.asList": "as List",
  "menu.home": "Home",
  "menu.newCommand": "New Command…",
  "menu.clearScrollback": "Clear Scrollback",
  "menu.minimize": "Minimize",
  "menu.showBookmarks": "Show All Bookmarks",
  "menu.browseCatalog": "Browse Catalog",
  "menu.actualSize": "Actual Size",

  "chrome.minimize": "Minimize",
  "chrome.maximize": "Maximize",
  "chrome.restore": "Restore",
  "chrome.close": "Close",
  "chrome.minimizeAria": "Minimize {title}",
  "chrome.maximizeAria": "Maximize {title}",
  "chrome.restoreAria": "Restore {title}",
  "chrome.closeAria": "Close {title}",
  "chrome.resizeAria": "Resize window from {edge} {kind}",
  "chrome.corner": "corner",
  "chrome.edge": "edge",

  "dock.aria": "Dock",
  "dock.openSearch": "Open Search",
  "dock.openApp": "Open {title}",
  "dock.openAnother": "Open Another Window",

  "desktop.openTerminal": "Open Terminal",
  "desktop.openBrowser": "Open Browser",
  "desktop.cleanUp": "Clean Up By Name",
  "desktop.open": "Open",
  "desktop.copyLink": "Copy Link",

  "clock.worldClocks": "World clocks",
  "clock.home": "Home",
  "clock.uruguayAria": "Uruguay time {label}",
  "clock.uruguayTitle": "Uruguay (Montevideo) time",
  "clock.city.mvd": "Montevideo",
  "clock.city.nyc": "New York",
  "clock.city.lon": "London",
  "clock.city.ber": "Berlin",
  "clock.city.tok": "Tokyo",
  "clock.city.syd": "Sydney",

  "search.placeholder": "Search apps, files, and store…",
  "search.aria": "Search",
  "search.noResults": "No results",
  "search.kind.app": "App · {title}",
  "search.kind.store": "Store · {title}",
  "search.kind.file": "File · {name}",

  "files.sidebar.desktop": "Desktop",
  "files.sidebar.documents": "Documents",
  "files.sidebar.downloads": "Downloads",
  "files.sidebar.images": "Images",
  "files.sidebar.music": "Music",
  "files.sidebar.movies": "Movies",
  "files.sidebar.public": "Public",
  "files.home": "Home",
  "files.favorites": "Favorites",
  "files.empty": "This folder is empty.",
  "files.notFound": "Folder not found.",
  "files.colName": "Name",
  "files.colKind": "Kind",
  "files.statusItems": "{count} items",
  "files.statusItem": "{count} item",
  "files.statusSelected": " · selected “{name}”",
  "files.kind.folder": "Folder",
  "files.kind.image": "Image",
  "files.kind.document": "Document",
  "files.kind.text": "Text",
  "files.kind.file": "File",
  "files.back": "Back",
  "files.forward": "Forward",
  "files.homeFolders": "Home folders",
  "files.viewMode": "View mode",
  "files.goHome": "Go to Home",
  "files.copyName": "Copy Name",
  "files.copyPath": "Copy Path",
  "files.openQuoted": "Open “{name}”",
  "files.openInNewTab": "Open in New Tab",

  "browser.bookmarks": "Bookmarks",
  "browser.open": "Open",
  "browser.copyUrl": "Copy URL",

  "terminal.clearScrollback": "Clear Scrollback",
  "terminal.showHelp": "Show Help",
  "terminal.inputAria": "Terminal input",

  "store.forSale": "For sale",
  "store.sold": "Sold",
  "store.available": "Available",
  "store.searchItems": "Search items",
  "store.back": "Back to Store",
  "store.sections": "Store sections",
  "store.inquire": "Inquire",
  "store.askSimilar": "Ask about similar",
  "store.email": "Email",
  "store.soldHint":
    "This one is sold. Still curious about similar gear? Ask anyway.",
  "store.prevPhoto": "Previous photo",
  "store.nextPhoto": "Next photo",
  "store.demoBanner":
    "Demo catalog. Photos are placeholders until real item shots land.",
  "store.demoBannerLead": "Demo catalog.",
  "store.pageBlurb":
    "Garage sale catalog. Pickup in Montevideo — inquire to buy (no checkout).",
  "store.openInOs": "Open in WanciOS",
  "store.desktopRecommended": "desktop recommended",
  "store.recentlySold": "Recently sold",
  "store.demoPhoto": "Demo photo",
  "store.inquireTelegramCta": "Inquire on Telegram",
  "store.emailInquire": "Email inquire",
  "store.pickupNote":
    "Pickup in Montevideo · cash or transfer · no online checkout",
  "store.backToStore": "← Store",
  "store.seoDescription":
    "WanciOS garage sale — browse available and sold items, then inquire by email.",
  "store.inquireSubject": "WanciOS Store inquiry: {title}",
  "store.inquireBody":
    "Hi Juan — I'm interested in \"{title}\" ({slug}).\n\nListed price: {price}\nStatus: {status}\n\nThanks!",
  "store.inquireTelegram":
    "Hi — interested in \"{title}\" ({slug}) from the WanciOS Store.",

  "store.item.vintage-desk-lamp.title": "Vintage desk lamp",
  "store.item.vintage-desk-lamp.description":
    "Warm brass desk lamp with adjustable arm. Works great; shade has light wear. Pickup in Montevideo.",
  "store.item.mechanical-keyboard.title": "Mechanical keyboard",
  "store.item.mechanical-keyboard.description":
    "Tenkeyless board with tactile switches. Includes USB-C cable. Keys cleaned; a few shine from use.",
  "store.item.film-camera.title": "35mm film camera",
  "store.item.film-camera.description":
    "Manual SLR body + 50mm lens. Light seals replaced. No battery included. Sold as-is for enthusiasts.",
  "store.item.monitor-arm.title": "Monitor arm",
  "store.item.monitor-arm.description":
    "Single-arm VESA mount for 17–32″ screens. Clamp and grommet hardware included.",

  "mobile.aria": "Best on a computer",
  "mobile.body":
    "WanciOS is a desktop experience. Open this site on a computer (or a wider window) to explore the OS, apps, and files.",

  "shell.desktopAria": "{title} desktop",
  "shutdown.message": "WanciOS is shut down.",
  "shutdown.restart": "Restart",
  "shutdown.bsodTitle": "System error",
  "shutdown.bsodBody":
    "Your PC ran into a problem and needs to shut down. We're just collecting some error info, then you can power off.",
  "shutdown.bsodCode": "If you'd like to know more, you can search online later for this error.",
  "shutdown.bsodStop": "Stop code: {code}",
  "shutdown.keepPressing": "Keep pressing to shut down",
  "shutdown.powerOffAria": "Hold to shut down",
  "shutdown.powerOnAria": "Power on",
  "shutdown.booting": "Starting WanciOS",
  "shutdown.rebooting": "Restarting WanciOS",
  "shutdown.shuttingDown": "Shutting down",
  "context.menuAria": "Context menu",

  "viewer.titlePhotos": "Photos — {name}",
  "viewer.titleDocuments": "Documents — {name}",
};

export const es: MessageCatalog = {
  "lang.english": "Inglés",
  "lang.spanish": "Español",
  "lang.menu": "Idioma",
  "lang.aria": "Idioma {code}",

  "app.desktop": "Escritorio",
  "app.wancios": "WanciOS",
  "app.files": "Archivos",
  "app.filesExplorer": "Explorador",
  "app.store": "Tienda",
  "app.terminal": "Terminal",
  "app.browser": "Navegador",
  "app.search": "Buscar",
  "app.photos": "Fotos",
  "app.documents": "Documentos",
  "app.about": "Acerca de",

  "stub.photos": "Abrí una imagen desde Archivos → Imágenes.",
  "stub.documents": "Abrí tu CV desde Archivos → Documentos.",
  "stub.comingSoon": "Próximamente.",

  "about.version": "Versión {version}",
  "about.desc.wancios":
    "Un escritorio personal inspirado en Platinum Classic para Juan Abbona.",
  "about.desc.files":
    "Recorré carpetas, abrí documentos y mantené el escritorio ordenado.",
  "about.desc.store":
    "Explorá equipo disponible, piezas vendidas y consultá por lo que sigue.",
  "about.desc.terminal":
    "Una línea de comandos clásica para explorar este pequeño OS.",
  "about.desc.browser":
    "Abrí marcadores y navegá la web desde WanciOS.",
  "about.desc.search":
    "Encontrá apps, archivos y acciones en todo el escritorio.",
  "about.desc.photos": "Previsualizá imágenes abiertas desde Archivos.",
  "about.desc.documents": "Leé documentos abiertos desde Archivos.",

  "menu.file": "Archivo",
  "menu.edit": "Edición",
  "menu.view": "Visualización",
  "menu.go": "Ir",
  "menu.shell": "Shell",
  "menu.window": "Ventana",
  "menu.bookmarks": "Marcadores",
  "menu.store": "Tienda",
  "menu.aboutApp": "Acerca de {name}",
  "menu.shutDown": "Apagar",
  "menu.reboot": "Reiniciar",
  "menu.hideApp": "Ocultar {name}",
  "menu.hideOthers": "Ocultar otros",
  "menu.showAll": "Mostrar todo",
  "menu.quitApp": "Salir de {name}",
  "menu.search": "Buscar…",
  "menu.closeWindow": "Cerrar ventana",
  "menu.close": "Cerrar",
  "menu.newFilesWindow": "Nueva ventana del Explorador",
  "menu.copy": "Copiar",
  "menu.asIcons": "como Iconos",
  "menu.asList": "como Lista",
  "menu.home": "Inicio",
  "menu.newCommand": "Nuevo comando…",
  "menu.clearScrollback": "Limpiar historial",
  "menu.minimize": "Minimizar",
  "menu.showBookmarks": "Mostrar todos los marcadores",
  "menu.browseCatalog": "Ver catálogo",
  "menu.actualSize": "Tamaño real",

  "chrome.minimize": "Minimizar",
  "chrome.maximize": "Maximizar",
  "chrome.restore": "Restaurar",
  "chrome.close": "Cerrar",
  "chrome.minimizeAria": "Minimizar {title}",
  "chrome.maximizeAria": "Maximizar {title}",
  "chrome.restoreAria": "Restaurar {title}",
  "chrome.closeAria": "Cerrar {title}",
  "chrome.resizeAria": "Redimensionar ventana desde {edge} {kind}",
  "chrome.corner": "esquina",
  "chrome.edge": "borde",

  "dock.aria": "Dock",
  "dock.openSearch": "Abrir Buscar",
  "dock.openApp": "Abrir {title}",
  "dock.openAnother": "Abrir otra ventana",

  "desktop.openTerminal": "Abrir Terminal",
  "desktop.openBrowser": "Abrir Navegador",
  "desktop.cleanUp": "Ordenar por nombre",
  "desktop.open": "Abrir",
  "desktop.copyLink": "Copiar enlace",

  "clock.worldClocks": "Relojes mundiales",
  "clock.home": "Casa",
  "clock.uruguayAria": "Hora de Uruguay {label}",
  "clock.uruguayTitle": "Hora de Uruguay (Montevideo)",
  "clock.city.mvd": "Montevideo",
  "clock.city.nyc": "Nueva York",
  "clock.city.lon": "Londres",
  "clock.city.ber": "Berlín",
  "clock.city.tok": "Tokio",
  "clock.city.syd": "Sídney",

  "search.placeholder": "Buscar apps, archivos y tienda…",
  "search.aria": "Buscar",
  "search.noResults": "Sin resultados",
  "search.kind.app": "App · {title}",
  "search.kind.store": "Tienda · {title}",
  "search.kind.file": "Archivo · {name}",

  "files.sidebar.desktop": "Escritorio",
  "files.sidebar.documents": "Documentos",
  "files.sidebar.downloads": "Descargas",
  "files.sidebar.images": "Imágenes",
  "files.sidebar.music": "Música",
  "files.sidebar.movies": "Películas",
  "files.sidebar.public": "Público",
  "files.home": "Inicio",
  "files.favorites": "Favoritos",
  "files.empty": "Esta carpeta está vacía.",
  "files.notFound": "Carpeta no encontrada.",
  "files.colName": "Nombre",
  "files.colKind": "Tipo",
  "files.statusItems": "{count} elementos",
  "files.statusItem": "{count} elemento",
  "files.statusSelected": " · seleccionado “{name}”",
  "files.kind.folder": "Carpeta",
  "files.kind.image": "Imagen",
  "files.kind.document": "Documento",
  "files.kind.text": "Texto",
  "files.kind.file": "Archivo",
  "files.back": "Atrás",
  "files.forward": "Adelante",
  "files.homeFolders": "Carpetas de inicio",
  "files.viewMode": "Modo de vista",
  "files.goHome": "Ir a Inicio",
  "files.copyName": "Copiar nombre",
  "files.copyPath": "Copiar ruta",
  "files.openQuoted": "Abrir “{name}”",
  "files.openInNewTab": "Abrir en nueva pestaña",

  "browser.bookmarks": "Marcadores",
  "browser.open": "Abrir",
  "browser.copyUrl": "Copiar URL",

  "terminal.clearScrollback": "Limpiar historial",
  "terminal.showHelp": "Mostrar ayuda",
  "terminal.inputAria": "Entrada de terminal",

  "store.forSale": "En venta",
  "store.sold": "Vendido",
  "store.available": "Disponible",
  "store.searchItems": "Buscar artículos",
  "store.back": "Volver a la Tienda",
  "store.sections": "Secciones de la tienda",
  "store.inquire": "Consultar",
  "store.askSimilar": "Preguntar por similares",
  "store.email": "Email",
  "store.soldHint":
    "Este ya se vendió. ¿Te interesan similares? Preguntá igual.",
  "store.prevPhoto": "Foto anterior",
  "store.nextPhoto": "Foto siguiente",
  "store.demoBanner":
    "Catálogo de demostración. Las fotos son placeholders hasta que lleguen las fotos reales.",
  "store.demoBannerLead": "Catálogo de demostración.",
  "store.pageBlurb":
    "Catálogo de garage sale. Retiro en Montevideo — consultá para comprar (sin checkout).",
  "store.openInOs": "Abrir en WanciOS",
  "store.desktopRecommended": "se recomienda escritorio",
  "store.recentlySold": "Vendidos recientemente",
  "store.demoPhoto": "Foto demo",
  "store.inquireTelegramCta": "Consultar por Telegram",
  "store.emailInquire": "Consultar por email",
  "store.pickupNote":
    "Retiro en Montevideo · efectivo o transferencia · sin checkout online",
  "store.backToStore": "← Tienda",
  "store.seoDescription":
    "Garage sale de WanciOS — mirá artículos disponibles y vendidos, y consultá por email.",
  "store.inquireSubject": "Consulta Tienda WanciOS: {title}",
  "store.inquireBody":
    "Hola Juan — me interesa \"{title}\" ({slug}).\n\nPrecio publicado: {price}\nEstado: {status}\n\n¡Gracias!",
  "store.inquireTelegram":
    "Hola — me interesa \"{title}\" ({slug}) de la Tienda WanciOS.",

  "store.item.vintage-desk-lamp.title": "Lámpara de escritorio vintage",
  "store.item.vintage-desk-lamp.description":
    "Lámpara de bronce con brazo ajustable. Funciona bien; la pantalla tiene un poco de desgaste. Retiro en Montevideo.",
  "store.item.mechanical-keyboard.title": "Teclado mecánico",
  "store.item.mechanical-keyboard.description":
    "Teclado tenkeyless con switches táctiles. Incluye cable USB-C. Teclas limpias; algunas brillan por el uso.",
  "store.item.film-camera.title": "Cámara de film 35mm",
  "store.item.film-camera.description":
    "Cuerpo SLR manual + lente 50mm. Sellos de luz reemplazados. Sin batería. Se vende como está para entusiastas.",
  "store.item.monitor-arm.title": "Brazo para monitor",
  "store.item.monitor-arm.description":
    "Soporte VESA de un brazo para pantallas de 17–32″. Incluye abrazadera y herrajes.",

  "mobile.aria": "Mejor en una computadora",
  "mobile.body":
    "WanciOS es una experiencia de escritorio. Abrí este sitio en una computadora (o una ventana más ancha) para explorar el SO, las apps y los archivos.",

  "shell.desktopAria": "Escritorio de {title}",
  "shutdown.message": "WanciOS está apagado.",
  "shutdown.restart": "Reiniciar",
  "shutdown.bsodTitle": "Error del sistema",
  "shutdown.bsodBody":
    "Tu PC tuvo un problema y necesita apagarse. Estamos reuniendo información del error; después podés apagar.",
  "shutdown.bsodCode": "Si querés saber más, más adelante podés buscar este error en internet.",
  "shutdown.bsodStop": "Código de detención: {code}",
  "shutdown.keepPressing": "Seguí presionando para apagar",
  "shutdown.powerOffAria": "Mantener para apagar",
  "shutdown.powerOnAria": "Encender",
  "shutdown.booting": "Iniciando WanciOS",
  "shutdown.rebooting": "Reiniciando WanciOS",
  "shutdown.shuttingDown": "Apagando",
  "context.menuAria": "Menú contextual",

  "viewer.titlePhotos": "Fotos — {name}",
  "viewer.titleDocuments": "Documentos — {name}",
};

export const catalogs: Record<Locale, MessageCatalog> = { en, es };

export function translate(
  locale: Locale,
  key: string,
  values?: Record<string, string | number>,
): string {
  const table = catalogs[locale] ?? en;
  let text = table[key] ?? en[key] ?? key;
  if (values) {
    for (const [k, v] of Object.entries(values)) {
      text = text.replaceAll(`{${k}}`, String(v));
    }
  }
  return text;
}

export function intlLocale(locale: Locale): string {
  return locale === "es" ? "es-UY" : "en-GB";
}
