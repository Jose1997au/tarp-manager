// English / Spanish (Mexico).
//
// The English text IS the key: write English everywhere as usual, and
//   - in HTML, add data-i18n to the element (or data-i18n-attr="placeholder,aria-label")
//   - in JS, wrap it: t("Save tarp"), t("Tarp {id} already exists.", { id })
// then add the Spanish below. Anything missing just shows in English.
//
// The language is "auto" (follows the phone) unless chosen on the Display page.

import { loadPrefs } from "./prefs.js";

/* eslint-disable quote-props */
const ES = {
    // ---------- Header / footer ----------
    "Home": "Inicio",
    "About": "Acerca de",
    "Display": "Pantalla",
    "Tarps": "Lonas",
    "Scans": "Escaneos",
    "Sign out": "Salir",
    "Main": "Principal",
    "Admin": "Administrador",
    "Tarp Manager": "Control de lonas",
    "© {year} Smart Scan. All rights reserved.": "© {year} Smart Scan. Todos los derechos reservados.",

    // ---------- Home ----------
    "Scan a tarp to see its details": "Escanee una lona para ver sus datos",
    "Every tarp has an NFC tag sewn in. Hold the top of your phone near the tag and its size, type and notes pop up. No app needed.":
        "Cada lona tiene una etiqueta NFC cosida. Acerque la parte de arriba de su teléfono a la etiqueta y aparecen su medida, tipo y notas. No necesita ninguna aplicación.",
    "Have a tarp ID?": "¿Tiene el número de una lona?",
    "e.g. 1020-A1": "p. ej. 1020-A1",
    "Look up": "Buscar",
    "Family admin?": "¿Es de la familia?",
    "Sign in to manage tarps": "Entre para administrar las lonas",

    // ---------- Tarp page ----------
    "Tarp not found": "No se encontró la lona",
    "Back to home": "Volver al inicio",
    "Tarp ID": "Número de lona",
    "Edit": "Editar",
    "Photo of this tarp": "Foto de esta lona",
    "Size": "Medida",
    "Type": "Tipo",
    "Color": "Color",
    "Weight": "Peso",
    "Notes": "Notas",
    "No notes for this tarp.": "Esta lona no tiene notas.",
    "Last updated {date}": "Última actualización: {date}",
    "This link is missing a tarp ID.": "A este enlace le falta el número de la lona.",
    "There's no tarp with ID {id}.": "No hay ninguna lona con el número {id}.",

    // ---------- About / 404 ----------
    "What is this website?": "¿Qué es este sitio?",
    "A system for managing tent tarps using NFC tags and a unique ID for every tarp. Scanning a tag instantly identifies the tarp and shows its information.":
        "Un sistema para controlar las lonas de carpa con etiquetas NFC y un número único para cada lona. Al escanear una etiqueta se identifica la lona al instante y se muestra su información.",
    "Why was this made?": "¿Por qué se hizo?",
    "Keeping track of a lot of event tarps gets messy fast. This cuts down on confusion, saves time, and makes it easy to know which tarp is which without guessing.":
        "Llevar el control de muchas lonas para eventos se complica rápido. Esto evita confusiones, ahorra tiempo y hace fácil saber cuál lona es cuál sin adivinar.",
    "How does it work?": "¿Cómo funciona?",
    "Each tarp has an NFC tag. Hold a phone near the tag and the tarp's details open in the browser. No app or setup required.":
        "Cada lona tiene una etiqueta NFC. Acerque un teléfono a la etiqueta y los datos de la lona se abren en el navegador. No hace falta instalar nada.",
    "Page not found": "No se encontró la página",
    "That link doesn't go anywhere.": "Ese enlace no lleva a ninguna parte.",

    // ---------- Display settings ----------
    "Make the app easier to read. These settings stay on this phone.":
        "Haga la aplicación más fácil de leer. Estos ajustes se guardan solo en este teléfono.",
    "Language": "Idioma",
    "Automatic (phone's language)": "Automático (idioma del teléfono)",
    "Text size": "Tamaño de letra",
    "Normal": "Normal",
    "Large": "Grande",
    "Extra large": "Muy grande",
    "Preview": "Vista previa",
    "10 x 20 ft · Back Wall · White": "10 x 20 pies · Pared trasera · Blanco",
    "This is how text will look everywhere in the app.": "Así se verá la letra en toda la aplicación.",
    "Easier reading": "Lectura más fácil",
    "Bold text": "Letra gruesa",
    "Thicker letters": "Letras más gruesas",
    "High contrast": "Alto contraste",
    "Brighter text on plain black, no background picture": "Letra más clara sobre fondo negro, sin imagen de fondo",
    "Less movement": "Menos movimiento",
    "Turns off animations": "Quita las animaciones",
    "Slower messages": "Mensajes más lentos",
    "Pop-up messages like “Saved” stay on screen longer. Tap one to close it.":
        "Los avisos como “Guardado” se quedan más tiempo en pantalla. Tóquelos para cerrarlos.",
    "Done": "Listo",
    "Back to normal": "Volver a lo normal",
    "Saved": "Guardado",
    "Text size: {size}": "Tamaño de letra: {size}",
    "Language: {language}": "Idioma: {language}",

    // ---------- Admin: sign-in ----------
    "Checking sign-in…": "Revisando la sesión…",
    "Sign in": "Entrar",
    "You need to sign in to manage tarps.": "Necesita entrar para administrar las lonas.",
    "Sign out and use an admin email.": "Salga y entre con un correo de administrador.",
    "Try again": "Intentar de nuevo",
    "Couldn't reach the server.": "No se pudo conectar con el servidor.",
    "Text too small or hard to read?": "¿La letra es muy chica o difícil de leer?",
    "Make it bigger": "Hacerla más grande",
    "No thanks": "No, gracias",
    "Prefer Spanish?": "¿Prefiere español?",

    // ---------- Admin: dashboard ----------
    "Search tarps": "Buscar lonas",
    "Filter by type": "Filtrar por tipo",
    "Common sizes": "Medidas comunes",
    "Search ID, size, color, type…": "Buscar número, medida, color, tipo…",
    "Add tarp": "Agregar lona",
    "All": "Todas",
    "{n} registered": "{n} registradas",
    "1 registered": "1 registrada",
    "Showing {shown} of {total}": "Mostrando {shown} de {total}",
    "No details yet": "Todavía sin datos",
    "Scanned {when}": "Escaneada {when}",
    "No tarps yet.": "Todavía no hay lonas.",
    "Tap “Add tarp” to register the first one.": "Toque “Agregar lona” para registrar la primera.",
    "No tarps match your search.": "Ninguna lona coincide con su búsqueda.",
    "Couldn’t load tarps. Try reloading the page.": "No se pudieron cargar las lonas. Intente recargar la página.",

    // ---------- Admin: tarp editor ----------
    "All tarps": "Todas las lonas",
    "Fill in what you know. Everything can be edited later.": "Llene lo que sepa. Todo se puede cambiar después.",
    "New tarp": "Lona nueva",
    "Editing tarp": "Editando lona",
    "Copying details from {id}": "Copiando los datos de {id}",
    "Not found": "No encontrada",
    "View public page": "Ver página pública",
    "Tarp saved.": "Lona guardada.",
    "Next step: write its NFC tag below, then add a photo if you want.":
        "Siguiente paso: grabe su etiqueta NFC aquí abajo y, si quiere, agregue una foto.",
    "Details": "Datos",
    "Size (feet)": "Medida (pies)",
    "Width": "Ancho",
    "Length": "Largo",
    "ft": "pies",
    "Width in feet": "Ancho en pies",
    "Length in feet": "Largo en pies",
    "e.g. Top": "p. ej. Techo",
    "e.g. White": "p. ej. Blanco",
    "Light": "Ligera",
    "Medium": "Mediana",
    "Heavy": "Pesada",
    "Picked automatically": "Se elige solo",
    "Filled in automatically from the size. You can change it before saving.":
        "Se llena solo según la medida. Puede cambiarlo antes de guardar.",
    "The ID is written on the NFC tag, so it can't be changed. Delete and re-add the tarp if it's wrong.":
        "El número está grabado en la etiqueta NFC, así que no se puede cambiar. Si está mal, borre la lona y agréguela de nuevo.",
    "Note (optional)": "Nota (opcional)",
    "Anything worth knowing: repairs, where it's stored…": "Lo que sirva saber: reparaciones, dónde se guarda…",
    "Save tarp": "Guardar lona",
    "Save changes": "Guardar cambios",
    "Saving…": "Guardando…",
    "Enter both width and length, or leave both empty.": "Ponga el ancho y el largo, o deje los dos vacíos.",

    "NFC tag": "Etiqueta NFC",
    "Copy": "Copiar",
    "Link copied": "Enlace copiado",
    "Couldn't copy. Press and hold the link to copy it.": "No se pudo copiar. Mantenga presionado el enlace para copiarlo.",
    "Write to NFC tag": "Grabar etiqueta NFC",
    "This browser can't write tags. On an Android phone, open this page in Chrome. On an iPhone, copy the link above into an NFC app (like \"NFC Tools\") and write it from there.":
        "Este navegador no puede grabar etiquetas. En un teléfono Android, abra esta página en Chrome. En un iPhone, copie el enlace de arriba en una aplicación NFC (como \"NFC Tools\") y grábelo desde ahí.",
    "Hold the tag to the back of your phone…": "Acerque la etiqueta a la parte de atrás del teléfono…",
    "Cancel": "Cancelar",
    "Tag written for {id}. Scan it to test!": "Etiqueta grabada para {id}. ¡Escanéela para probarla!",
    "This phone/browser can't write NFC tags. Use Chrome on an Android phone, or copy the link into an NFC app.":
        "Este teléfono o navegador no puede grabar etiquetas NFC. Use Chrome en un teléfono Android, o copie el enlace en una aplicación NFC.",
    "NFC permission was denied. Allow NFC for this site and try again.":
        "No se dio permiso para NFC. Permita NFC para este sitio e intente de nuevo.",
    "Turn on NFC in your phone's settings and try again.": "Active NFC en los ajustes del teléfono e intente de nuevo.",
    "Couldn't write the tag: {reason}": "No se pudo grabar la etiqueta: {reason}",

    "Photo": "Foto",
    "Add photo": "Agregar foto",
    "Replace photo": "Cambiar foto",
    "Remove": "Quitar",
    "No photo yet": "Todavía sin foto",
    "Uploading…": "Subiendo…",
    "Photo saved": "Foto guardada",
    "Photo removed": "Foto quitada",
    "Remove photo?": "¿Quitar la foto?",
    "The photo will be deleted for everyone.": "La foto se borrará para todos.",
    "That file isn't an image.": "Ese archivo no es una imagen.",
    "Couldn't read that image.": "No se pudo leer esa imagen.",
    "Couldn't process the image.": "No se pudo procesar la imagen.",

    "Anyone who scans can read these": "Cualquiera que escanee puede leerlas",
    "Add a note…": "Escriba una nota…",
    "Add note": "Agregar nota",
    "Adding…": "Agregando…",
    "No notes yet.": "Todavía no hay notas.",
    "Delete": "Borrar",
    "Delete note": "Borrar nota",
    "Delete this note?": "¿Borrar esta nota?",

    "Recent scans": "Escaneos recientes",
    "See all": "Ver todos",
    "No scans yet.": "Todavía no hay escaneos.",
    "Add another tarp like this": "Agregar otra lona igual",
    "Removes this tarp, its notes and photo. The scan history is kept. If the tag is scanned later it will say \"Tarp not found\".":
        "Borra esta lona, sus notas y su foto. El historial de escaneos se conserva. Si alguien escanea la etiqueta después, dirá \"No se encontró la lona\".",
    "Delete tarp": "Borrar lona",
    "Delete tarp {id}?": "¿Borrar la lona {id}?",
    "Its details, notes and photo will be gone for good. This can't be undone.":
        "Sus datos, notas y foto se borrarán para siempre. Esto no se puede deshacer.",
    "OK": "Aceptar",

    // ---------- Admin: scans ----------
    "Scan history": "Historial de escaneos",
    "Most recent NFC scans": "Escaneos NFC más recientes",
    "Scans of tarp {id}": "Escaneos de la lona {id}",
    "Show all tarps": "Ver todas las lonas",
    "Only the city is recorded for each scan. Scans older than a year are removed automatically.":
        "De cada escaneo solo se guarda la ciudad. Los escaneos de más de un año se borran solos.",
    "Unknown location": "Lugar desconocido",

    // ---------- Old-style layout (page titles, section titles, panel bars) ----------
    "Tarp Details": "Datos de la lona",
    "Tarp Editor": "Editar lona",
    "Scan Logs": "Registro de escaneos",
    "Not Found": "No encontrada",
    "Look Up a Tarp": "Buscar una lona",
    "Scan the tag": "Escanee la etiqueta",
    "Hold your phone near the tag sewn into the tarp. Its details open right up.":
        "Acerque su teléfono a la etiqueta cosida en la lona. Sus datos se abren solos.",
    "Or type the tarp ID": "O escriba el número de la lona",
    "Specifications": "Especificaciones",
    "Tarp Profile": "Ficha de la lona",
    "Tarp Notes": "Notas de la lona",
    "All Tarps": "Todas las lonas",
    "All Registered Tarps": "Lonas registradas",
    "Registered | {n}": "Registradas | {n}",
    "Last scan": "Último escaneo",
    "NFC Tag": "Etiqueta NFC",
    "Recent Scans": "Escaneos recientes",
    "Recent Scan Logs": "Últimos escaneos",
    "View": "Ver",
    "Saved. Now write the NFC tag.": "Guardada. Ahora grabe la etiqueta NFC.",
    "Writing tags only works in Chrome on Android. On iPhone, copy the link into the NFC Tools app.":
        "Grabar etiquetas solo funciona en Chrome en Android. En iPhone, copie el enlace en la aplicación NFC Tools.",
    "Display Settings": "Ajustes de pantalla",
    "Saved on this phone.": "Se guarda en este teléfono.",
    "Automatic": "Automático",
    "Appearance": "Apariencia",
    "Light mode": "Claro",
    "Dark mode": "Oscuro",
    "Black and white": "Blanco y negro",
    "No animations": "Sin animaciones",
    "Messages stay up longer": "Los avisos duran más",
    "10 x 20 ft": "10 x 20 pies",

    // ---------- About ----------
    "What is this?": "¿Qué es esto?",
    "Every one of our tarps has an NFC tag sewn into it. Tap it with your phone and you'll see that tarp's size, type, color and any notes on it. No app needed.":
        "Cada una de nuestras lonas tiene una etiqueta NFC cosida. Acerque su teléfono y verá la medida, el tipo, el color y las notas de esa lona. No necesita ninguna aplicación.",
    "Why'd I make it?": "¿Por qué lo hice?",
    "My dad has a lot of event tarps, and keeping track of which one is which got messy fast. I made this so we don't have to guess anymore.":
        "Mi papá tiene muchas lonas para eventos, y saber cuál es cuál se volvió un desorden muy rápido. Hice esto para ya no tener que adivinar.",
    "Who's it for?": "¿Para quién es?",
    "Our family's tarps. If you just scanned one, you're in the right place.":
        "Para las lonas de nuestra familia. Si acaba de escanear una, está en el lugar correcto.",
    "Each tarp gets its own ID and its own tag. Scan the tag and the tarp's info comes right up. That's it.":
        "Cada lona tiene su propio número y su propia etiqueta. Escanee la etiqueta y aparece la información de la lona. Así de fácil.",

    // ---------- Profiles ----------
    "Your profile": "Su perfil",
    "Your Profile": "Su perfil",
    "Your name and picture show on your notes and scans.": "Su nombre y foto aparecen en sus notas y escaneos.",
    "Profile picture": "Foto de perfil",
    "Add picture": "Agregar foto",
    "Change picture": "Cambiar foto",
    "Picture saved": "Foto guardada",
    "Remove picture?": "¿Quitar la foto?",
    "Account": "Cuenta",
    "Email": "Correo",
    "Display name": "Nombre",
    "None (your email shows)": "Ninguno (se muestra su correo)",
    "Save": "Guardar",
    "Visitor": "Visitante",
    "Name is too long (max 60 characters).": "El nombre es muy largo (máximo 60 letras).",

    // ---------- Times ----------
    "just now": "justo ahora",
    "{n} min ago": "hace {n} min",
    "{n} hr ago": "hace {n} h",
    "1 day ago": "hace 1 día",
    "{n} days ago": "hace {n} días",

    // ---------- Errors from the server / network ----------
    "No connection. Check your internet and try again.": "Sin conexión. Revise su internet e intente de nuevo.",
    "Please sign in.": "Por favor, entre de nuevo.",
    "Your sign-in expired. Please sign in again.": "Su sesión se venció. Por favor, entre de nuevo.",
    "This account isn't an admin.": "Esta cuenta no es de administrador.",
    "Something went wrong on the server.": "Algo salió mal en el servidor.",
    "Tarp ID can only use letters, numbers and dashes (max 32 characters).":
        "El número de lona solo puede tener letras, números y guiones (máximo 32).",
    "Note can't be empty.": "La nota no puede estar vacía.",
    "Note is too long (max 2000 characters).": "La nota es muy larga (máximo 2000 letras).",
    "That note doesn't exist anymore.": "Esa nota ya no existe.",
    "Photo must be a JPEG, WebP or PNG image.": "La foto debe ser JPEG, WebP o PNG.",
    "The photo was empty.": "La foto estaba vacía.",
    "Photo is too large (max 1.5 MB).": "La foto es muy grande (máximo 1.5 MB).",
};

// Server messages that contain a value (tarp IDs, field names). [English pattern, Spanish]
const ES_PATTERNS = [
    [/^No tarp with ID (.+)\.$/, "No hay ninguna lona con el número $1."],
    [/^Tarp (.+) already exists\.$/, "La lona $1 ya existe."],
    [/^(.+) isn't on the admin list\.$/, "$1 no está en la lista de administradores."],
    [/^(Width|Length) must be a number of feet between 0 and (\d+)\.$/, (_, f, n) => `${f === "Width" ? "El ancho" : "El largo"} debe ser un número de pies entre 0 y ${n}.`],
    [/^(Type|Color|Weight) is too long \(max (\d+) characters\)\.$/, (_, f, n) => `${ES[f]}: es muy largo (máximo ${n} letras).`],
];

// Common tarp details stored in English, shown in Spanish. Anything else shows as typed.
const ES_VALUES = {
    "Top": "Techo",
    "Back Wall": "Pared trasera",
    "Side Wall": "Pared lateral",
    "Window Wall": "Pared con ventanas",
    "Valance": "Faldón",
    "White": "Blanco",
    "Clear": "Transparente",
    "Black": "Negro",
    "Blue": "Azul",
    "Red": "Rojo",
    "Light": "Ligera",
    "Medium": "Mediana",
    "Heavy": "Pesada",
};

export const LANGUAGES = [
    { value: "auto", label: "Automatic" },
    { value: "en", label: "English" },
    { value: "es", label: "Español" },
];

/** "en" or "es" */
export function currentLang() {
    const chosen = loadPrefs().lang;
    if (chosen === "en" || chosen === "es") return chosen;
    const phone = (navigator.languages && navigator.languages[0]) || navigator.language || "en";
    return phone.toLowerCase().startsWith("es") ? "es" : "en";
}

/** Locale for dates and numbers. */
export const locale = () => (currentLang() === "es" ? "es-MX" : "en-US");

function fill(text, vars) {
    return vars ? text.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? String(vars[k]) : m)) : text;
}

/** Translate a piece of English text. */
export function t(english, vars) {
    if (currentLang() !== "es") return fill(english, vars);
    if (english in ES) return fill(ES[english], vars);
    for (const [pattern, spanish] of ES_PATTERNS) {
        if (pattern.test(english)) return english.replace(pattern, spanish);
    }
    return fill(english, vars);
}

/** Show a stored detail (type/color/weight) in the current language: tv("Back Wall") -> "Pared trasera" */
export function tv(value) {
    if (!value || currentLang() !== "es") return value;
    return ES_VALUES[value] || value;
}

/** Turn a detail typed/picked in Spanish back into the stored English value ("Pared trasera" -> "Back Wall"). */
export function fromDisplay(value) {
    const text = String(value ?? "").trim();
    if (currentLang() !== "es") return text;
    const match = Object.entries(ES_VALUES).find(([, es]) => es.toLowerCase() === text.toLowerCase());
    return match ? match[0] : text;
}

/** Same as tv() for a size string from the server: "10 x 20 ft" -> "10 x 20 pies" */
export function tSize(size) {
    if (!size || currentLang() !== "es") return size;
    return size.replace(/ ft$/, " pies");
}

const collapse = (s) => s.replace(/\s+/g, " ").trim();

/**
 * Translate everything in the page marked with data-i18n / data-i18n-attr.
 * Safe to call again after the language changes (the English is remembered).
 */
export function translatePage(root = document) {
    document.documentElement.lang = currentLang() === "es" ? "es-MX" : "en";

    for (const node of root.querySelectorAll("[data-i18n]")) {
        node.dataset.i18nKey ??= collapse(node.textContent);
        node.textContent = t(node.dataset.i18nKey);
    }
    for (const node of root.querySelectorAll("[data-i18n-attr]")) {
        for (const attr of node.dataset.i18nAttr.split(",")) {
            const store = `i18nKey${attr.replace(/[^a-z]/gi, "")}`;
            node.dataset[store] ??= node.getAttribute(attr) || "";
            node.setAttribute(attr, t(node.dataset[store]));
        }
    }
}
