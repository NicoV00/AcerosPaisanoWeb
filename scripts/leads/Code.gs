/**
 * Aceros Paisano — receptor de consultas de la web.
 *
 * Publicado como Web App (Ejecutar como: yo · Acceso: cualquier persona).
 * Cada consulta:
 *   1. guarda los planos adjuntos en Drive (una carpeta por consulta),
 *   2. agrega una fila al "Registro de leads",
 *   3. manda el mail con la marca a ventas, con copia a Nico.
 *
 * Las postulaciones ("Dejanos tu CV", type: "cv") llegan al mismo mail pero
 * van a su propia pestaña "Postulaciones", sus CVs a una subcarpeta "CVs"
 * dentro de la carpeta de planos y el asunto arranca con "Postulación".
 *
 * Mientras MODO_PRUEBA sea true, el mail va SOLO a COPIA (Nico) y el asunto
 * lleva [PRUEBA]; ventas no recibe nada. Para salir a producción: poner
 * MODO_PRUEBA = false y volver a implementar (Implementar → Gestionar
 * implementaciones → editar → Nueva versión).
 */

const CONFIG = {
  MODO_PRUEBA: false,
  VENTAS: 'ventas@acerospaisano.com.uy',
  COPIA: 'nicovalles1900@gmail.com',
  SHEET_ID: '1QpzT0DVfO-v4xNJcf0MeN758Pa843dkpncHK9_t2mRc',
  PLANOS_FOLDER_ID: '1IhPNJhdNDaLn4-g8gpemIvpS60Hf-oC3',
  LOGO_URL: 'https://acerospaisano.com.uy/images/paisanologowhite1.png',
  SITE_URL: 'https://acerospaisano.com.uy',
  // Gmail acepta ~25 MB por mail: hasta este total se adjuntan además de ir a Drive
  MAX_ADJUNTO_MAIL: 15 * 1024 * 1024,
  // tope por consulta (base64 incluido en el POST)
  MAX_TOTAL: 25 * 1024 * 1024,
  MAX_ARCHIVOS: 5,
};

const CV_SHEET = 'Postulaciones';
const CV_HEADERS = [
  'Fecha', 'Estado', 'Nombre', 'Teléfono', 'Email', 'Áreas',
  'Experiencia y referencias', 'CV', 'Página de origen', 'Modo', 'Cómo llegó',
];

const HEADERS = [
  'Fecha', 'Estado', 'Nombre', 'Empresa', 'Email', 'Productos',
  'Mensaje', 'Planos', 'Página de origen', 'Modo', 'Cómo llegó',
];

function doGet() {
  return json_({ ok: true, servicio: 'leads-aceros-paisano', prueba: CONFIG.MODO_PRUEBA });
}

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
    const d = JSON.parse((e && e.postData && e.postData.contents) || '{}');

    // honeypot: los bots llenan el campo oculto "website"
    if (d.website) return json_({ ok: true });

    const lead = {
      tipo: d.type === 'cv' ? 'cv' : 'lead',
      telefono: clean_(d.phone, 40),
      nombre: clean_(d.name, 120),
      email: clean_(d.email, 160),
      empresa: clean_(d.company, 160),
      productos: (Array.isArray(d.services) ? d.services : []).map((s) => clean_(s, 60)).slice(0, 20),
      mensaje: clean_(d.message, 5000),
      origen: clean_(d.page, 300),
      canal: clean_(d.source && d.source.canal, 160) || 'Desconocido',
      entrada: clean_(d.source && d.source.landing, 200),
      prueba: CONFIG.MODO_PRUEBA || d.test === true,
    };
    if (!lead.nombre || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(lead.email)) {
      return json_({ ok: false, error: 'datos_invalidos' });
    }

    const fecha = new Date();
    const files = Array.isArray(d.files) ? d.files.slice(0, lead.tipo === 'cv' ? 1 : CONFIG.MAX_ARCHIVOS) : [];
    const planos = guardarPlanos_(files, lead, fecha);

    registrar_(lead, planos, fecha);
    enviarMail_(lead, planos, fecha);

    return json_({ ok: true });
  } catch (err) {
    console.error(err);
    return json_({ ok: false, error: String(err && err.message || err) });
  } finally {
    lock.releaseLock();
  }
}

/* ---------- Drive ---------- */

function guardarPlanos_(files, lead, fecha) {
  const out = { carpeta: null, archivos: [], blobs: [], total: 0 };
  if (!files.length) return out;

  let raiz = DriveApp.getFolderById(CONFIG.PLANOS_FOLDER_ID);
  if (lead.tipo === 'cv') {
    const it = raiz.getFoldersByName('CVs');
    raiz = it.hasNext() ? it.next() : raiz.createFolder('CVs');
  }
  const nombreCarpeta = Utilities.formatDate(fecha, 'America/Montevideo', 'yyyy-MM-dd HH.mm')
    + ' · ' + lead.nombre + (lead.empresa ? ' (' + lead.empresa + ')' : '');
  const carpeta = raiz.createFolder(nombreCarpeta);
  out.carpeta = carpeta;

  files.forEach((f) => {
    if (!f || !f.data) return;
    const bytes = Utilities.base64Decode(String(f.data));
    out.total += bytes.length;
    if (out.total > CONFIG.MAX_TOTAL) throw new Error('archivos_muy_grandes');
    const blob = Utilities.newBlob(bytes, f.type || 'application/octet-stream', clean_(f.name, 140) || 'plano');
    const file = carpeta.createFile(blob);
    out.archivos.push({ nombre: file.getName(), url: file.getUrl(), peso: bytes.length });
    out.blobs.push(blob);
  });
  return out;
}

/* ---------- Planilla ---------- */

function registrar_(lead, planos, fecha) {
  if (lead.tipo === 'cv') return registrarCv_(lead, planos, fecha);
  const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
  // la planilla se creó con otra zona horaria: las fechas tienen que verse en hora de Uruguay
  if (ss.getSpreadsheetTimeZone() !== 'America/Montevideo') ss.setSpreadsheetTimeZone('America/Montevideo');
  const sh = ss.getSheets()[0];
  const actual = sh.getLastRow() === 0 ? [] : sh.getRange(1, 1, 1, Math.max(sh.getLastColumn(), HEADERS.length)).getValues()[0];
  if (actual.join('|') !== HEADERS.concat(Array(Math.max(0, actual.length - HEADERS.length)).fill('')).join('|')) {
    if (actual.length > HEADERS.length) sh.getRange(1, HEADERS.length + 1, 1, actual.length - HEADERS.length).clearContent();
    sh.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS])
      .setFontWeight('bold').setBackground('#231f20').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }

  const planosCell = planos.carpeta ? planos.archivos.length + ' archivo(s)' : '—';

  sh.appendRow([
    fecha,
    'Nuevo',
    lead.nombre,
    lead.empresa || '—',
    lead.email,
    lead.productos.join(', '),
    lead.mensaje || '—',
    planosCell,
    lead.origen || '—',
    lead.prueba ? 'Prueba' : 'Real',
    canalTexto_(lead),
  ]);
  const row = sh.getLastRow();
  formatoFila_(sh, row);
  sh.getRange(row, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  if (planos.carpeta) {
    sh.getRange(row, 8).setRichTextValue(
      SpreadsheetApp.newRichTextValue().setText(planosCell).setLinkUrl(planos.carpeta.getUrl()).build()
    );
  }
}

function registrarCv_(lead, planos, fecha) {
  const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
  const sh = ss.getSheetByName(CV_SHEET) || ss.insertSheet(CV_SHEET);
  const actual = sh.getLastRow() === 0 ? '' : sh.getRange(1, 1, 1, CV_HEADERS.length).getValues()[0].join('|');
  if (actual !== CV_HEADERS.join('|')) {
    sh.getRange(1, 1, 1, CV_HEADERS.length).setValues([CV_HEADERS])
      .setFontWeight('bold').setBackground('#231f20').setFontColor('#ffffff');
    sh.setFrozenRows(1);
  }
  const cvCell = planos.archivos.length ? planos.archivos[0].nombre : '—';
  sh.appendRow([
    fecha, 'Nuevo', lead.nombre, lead.telefono || '—', lead.email,
    lead.productos.join(', '), lead.mensaje || '—', cvCell,
    lead.origen || '—', lead.prueba ? 'Prueba' : 'Real', canalTexto_(lead),
  ]);
  const row = sh.getLastRow();
  formatoFila_(sh, row);
  sh.getRange(row, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  if (planos.archivos.length) {
    sh.getRange(row, 8).setRichTextValue(
      SpreadsheetApp.newRichTextValue().setText(cvCell).setLinkUrl(planos.archivos[0].url).build()
    );
  }
}

// Deja la hoja prolija (se aplica a toda la hoja, así también corrige filas viejas):
// anchos por columna, encabezado alto, mensaje en varias líneas, el resto en una
// línea sin desbordar, Estado como lista desplegable con color.
const ANCHOS = [125, 110, 190, 170, 230, 230, 380, 110, 210, 80, 240];
const ESTADOS = ['Nuevo', 'Contactado', 'Cotizado', 'Cerrado', 'Descartado'];

function formatoFila_(sh) {
  const filas = Math.max(sh.getLastRow() - 1, 1);
  const cols = ANCHOS.length;

  ANCHOS.forEach((w, i) => sh.setColumnWidth(i + 1, w));
  sh.setRowHeight(1, 34);
  sh.getRange(1, 1, 1, cols)
    .setFontWeight('bold').setBackground('#231f20').setFontColor('#ffffff')
    .setVerticalAlignment('middle').setFontFamily('Inter');
  sh.setFrozenRows(1);

  const cuerpo = sh.getRange(2, 1, filas, cols);
  cuerpo.setVerticalAlignment('top').setFontFamily('Inter')
    .setWrapStrategy(SpreadsheetApp.WrapStrategy.CLIP);
  sh.getRange(2, 7, filas, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP); // mensaje / experiencia
  sh.getRange(2, 6, filas, 1).setWrapStrategy(SpreadsheetApp.WrapStrategy.WRAP); // productos / áreas
  sh.getRange(2, 1, filas, 1).setNumberFormat('dd/MM/yyyy HH:mm');
  sh.getRange(2, 10, filas, 1).setFontColor('#6d6e71');

  const estado = sh.getRange(2, 2, filas, 1);
  estado.setDataValidation(
    SpreadsheetApp.newDataValidation().requireValueInList(ESTADOS, true).setAllowInvalid(false).build()
  ).setFontWeight('bold');

  // colores de Estado (se crean una sola vez)
  if (!sh.getConditionalFormatRules().length) {
    const col = sh.getRange('B2:B');
    const regla = (txt, fondo, letra) => SpreadsheetApp.newConditionalFormatRule()
      .whenTextEqualTo(txt).setBackground(fondo).setFontColor(letra).setRanges([col]).build();
    sh.setConditionalFormatRules([
      regla('Nuevo', '#fde8e9', '#c4161e'),
      regla('Contactado', '#fff4d6', '#8a6100'),
      regla('Cotizado', '#e3eefc', '#1f4f99'),
      regla('Cerrado', '#e3f4e8', '#1e6b3a'),
      regla('Descartado', '#eeeeee', '#6d6e71'),
    ]);
  }
}

/**
 * Correr a mano una vez: borra de las dos hojas las filas con Modo = "Prueba"
 * y manda a la papelera de Drive sus carpetas de planos / CV (se pueden
 * recuperar desde la papelera durante 30 días).
 */
function borrarPruebas() {
  const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
  let filas = 0, carpetas = 0;
  ss.getSheets().forEach((sh) => {
    const last = sh.getLastRow();
    if (last < 2) return;
    const modos = sh.getRange(2, 10, last - 1, 1).getValues();
    const links = sh.getRange(2, 8, last - 1, 1).getRichTextValues();
    for (let i = modos.length - 1; i >= 0; i--) {
      if (modos[i][0] !== 'Prueba') continue;
      const url = links[i][0] && links[i][0].getLinkUrl();
      const id = url && (url.match(/folders\/([\w-]+)/) || url.match(/\/d\/([\w-]+)/) || [])[1];
      if (id) {
        try {
          const esCarpeta = /folders\//.test(url);
          const carpeta = esCarpeta ? DriveApp.getFolderById(id) : DriveApp.getFileById(id).getParents().next();
          carpeta.setTrashed(true);
          carpetas++;
        } catch (e) { console.warn('no se pudo borrar ' + url, e); }
      }
      sh.deleteRow(i + 2);
      filas++;
    }
  });
  console.log('Borradas ' + filas + ' filas de prueba y ' + carpetas + ' carpetas.');
}

/**
 * Correr a mano desde el editor: pone los encabezados al día (incluida
 * "Cómo llegó"), deja prolijas las dos hojas y arma la pestaña Resumen.
 */
function darFormato() {
  const ss = SpreadsheetApp.openById(CONFIG.SHEET_ID);
  if (ss.getSpreadsheetTimeZone() !== 'America/Montevideo') ss.setSpreadsheetTimeZone('America/Montevideo');
  const leads = ss.getSheets()[0];
  const cvs = ss.getSheetByName(CV_SHEET) || ss.insertSheet(CV_SHEET);
  leads.getRange(1, 1, 1, HEADERS.length).setValues([HEADERS]);
  cvs.getRange(1, 1, 1, CV_HEADERS.length).setValues([CV_HEADERS]);
  [leads, cvs].forEach(formatoFila_);
  armarResumen_(ss, leads, cvs);
}

// Pestaña "Resumen": se actualiza sola con fórmulas (cada consulta nueva y cada
// cambio de Estado se reflejan al instante). Solo cuenta envíos reales.
// "Ventas" = consultas con Estado "Cerrado".
function armarResumen_(ss, leads, cvs) {
  const sh = ss.getSheetByName('Resumen') || ss.insertSheet('Resumen');
  sh.clear();
  const L = "'" + leads.getName() + "'!";
  const C = "'" + cvs.getName() + "'!";
  const real = L + 'J2:J="Real",' + L + 'A2:A<>""';
  const venta = 'IF(' + L + 'B2:B="Cerrado",1,0)';
  const vacio = '"Sin datos todavía"';
  const f = (datos, filtro, consulta) =>
    '=ARRAYFORMULA(IFERROR(QUERY(FILTER(' + datos + ',' + filtro + '),"' + consulta + '",0),' + vacio + '))';
  const bloques = [
    ['CONSULTAS Y VENTAS POR MES', 3, f('{TEXT(' + L + 'A2:A,"yyyy-mm"),' + venta + '}', real,
      "select Col1, count(Col1), sum(Col2) group by Col1 order by Col1 desc label Col1 'Mes', count(Col1) 'Consultas', sum(Col2) 'Ventas'")],
    ['CONSULTAS Y VENTAS POR CANAL', 3, f('{REGEXREPLACE(' + L + 'K2:K," · entró por.*$",""),' + venta + '}', real,
      "select Col1, count(Col1), sum(Col2) group by Col1 order by count(Col1) desc label Col1 'Canal', count(Col1) 'Consultas', sum(Col2) 'Ventas'")],
    ['CONSULTAS POR ESTADO', 2, f('{' + L + 'B2:B}', real,
      "select Col1, count(Col1) group by Col1 label Col1 'Estado', count(Col1) 'Consultas'")],
    ['POSTULACIONES POR MES', 2, f('{TEXT(' + C + 'A2:A,"yyyy-mm")}', C + 'J2:J="Real",' + C + 'A2:A<>""',
      "select Col1, count(Col1) group by Col1 order by Col1 desc label Col1 'Mes', count(Col1) 'Postulaciones'")],
  ];
  // bloques uno al lado del otro, separados por una columna angosta
  let col = 1;
  bloques.forEach(([titulo, ancho, formula]) => {
    sh.getRange(1, col).setValue(titulo).setFontWeight('bold').setFontColor('#c4161e');
    formulaLocal_(sh.getRange(2, col), formula);
    sh.getRange(2, col, 1, ancho).setFontWeight('bold').setBackground('#231f20').setFontColor('#ffffff');
    sh.setColumnWidth(col, 240);
    for (let i = 1; i < ancho; i++) sh.setColumnWidth(col + i, 95);
    sh.setColumnWidth(col + ancho, 30);
    col += ancho + 1;
  });
  sh.getRange(1, 1, sh.getMaxRows(), col).setFontFamily('Inter');
  sh.setFrozenRows(2);
  ss.setActiveSheet(sh);
  ss.moveActiveSheet(ss.getNumSheets());
}

// La planilla está en español: si la fórmula con comas no se entiende, se
// reescribe con el formato local (fuera de comillas: "," → ";" y, dentro de
// { }, "," → "\" que separa columnas).
function formulaLocal_(celda, f) {
  celda.setFormula(f);
  SpreadsheetApp.flush();
  if (celda.getDisplayValue() !== '#ERROR!') return;
  // la coma separa columnas solo si está directo dentro de { }, no dentro de
  // una función que está dentro de las llaves, como TEXT(A2:A,"yyyy-mm")
  let fuera = true, out = '';
  const pila = [];
  for (const ch of f) {
    if (ch === '"') fuera = !fuera;
    if (fuera && (ch === '{' || ch === '(')) pila.push(ch);
    if (fuera && (ch === '}' || ch === ')')) pila.pop();
    out += (fuera && ch === ',') ? (pila[pila.length - 1] === '{' ? '\\' : ';') : ch;
  }
  celda.setFormula(out);
}

// "Google (búsqueda) · entró por /productos/mallas-electrosoldadas"
function canalTexto_(lead) {
  if (!lead.entrada) return lead.canal;
  return lead.canal + ' · entró por ' + (lead.entrada === '/' ? 'la home' : lead.entrada);
}

/* ---------- Mail ---------- */

function enviarMail_(lead, planos, fecha) {
  const esCv = lead.tipo === 'cv';
  const asunto = (lead.prueba ? '[PRUEBA] ' : '')
    + (esCv ? 'Postulación web · ' + lead.nombre + ' · ' + lead.productos.join(', ')
      : 'Nueva consulta web · ' + lead.nombre + (lead.empresa ? ' · ' + lead.empresa : ''));

  const adjuntar = planos.blobs.length && planos.total <= CONFIG.MAX_ADJUNTO_MAIL;

  const opts = {
    to: lead.prueba ? CONFIG.COPIA : CONFIG.VENTAS,
    subject: asunto,
    htmlBody: plantilla_(lead, planos, fecha),
    body: textoPlano_(lead, planos),
    replyTo: lead.email,
    name: 'Web Aceros Paisano',
  };
  if (!lead.prueba) opts.cc = CONFIG.COPIA;
  if (adjuntar) opts.attachments = planos.blobs;

  MailApp.sendEmail(opts);
}

function plantilla_(lead, planos, fecha) {
  const RED = '#ed212a', INK = '#231f20', G80 = '#58595b', G70 = '#6d6e71', G10 = '#e6e7e8', BG = '#efefef', W = '#ffffff';
  const MONO = "'Geist Mono','SFMono-Regular',Menlo,Consolas,'Courier New',monospace";
  const SANS = "Inter,'Helvetica Neue',Helvetica,Arial,sans-serif";
  const esCv = lead.tipo === 'cv';
  const dia = Utilities.formatDate(fecha, 'America/Montevideo', 'dd/MM/yyyy');
  const hora = Utilities.formatDate(fecha, 'America/Montevideo', 'HH:mm');
  const pad = (n) => (n < 10 ? '0' : '') + n;

  const mono = (t, color, size) =>
    '<span style="font-family:' + MONO + ';font-size:' + (size || 11) + 'px;letter-spacing:.08em;text-transform:uppercase;color:' + (color || G70) + '">' + t + '</span>';

  let n = 0;
  const fila = (t, v) => {
    n++;
    return '<tr><td style="padding:18px 0 20px;border-top:1px solid ' + G10 + '">' +
      '<div style="margin:0 0 10px">' + mono(pad(n), RED) + mono('&nbsp;&nbsp;' + t) + '</div>' +
      '<div style="font-family:' + SANS + ';font-size:16px;line-height:1.5;color:' + INK + '">' + v + '</div></td></tr>';
  };

  // mismos botones que la web (.cta-pill): 38px de alto, radio 3px, rojo lleno o gris suave
  // con chevron; van en celdas de una fila para que no salten de línea en el celular
  const boton = (href, texto, primario) =>
    '<td style="padding:0 6px 0 0"><a href="' + href + '" style="display:inline-block;padding:11px 16px;border-radius:3px;' +
    'font-family:' + SANS + ';font-size:14px;line-height:16px;font-weight:600;letter-spacing:-.005em;text-decoration:none;white-space:nowrap;' +
    (primario ? 'background:' + RED + ';color:' + W
      : 'background:#f0efef;color:' + INK) + '">' + texto +
    (primario ? '' : ' <span style="color:' + G70 + '">›</span>') + '</a></td>';

  const chips = lead.productos.map((p) =>
    '<span style="display:inline-block;margin:0 6px 6px 0;padding:7px 11px;border:1px solid ' + INK + ';border-radius:3px;' +
    'font-family:' + SANS + ';font-size:13px;font-weight:500;color:' + INK + '">' + esc_(p) + '</span>').join('');

  // archivos: una fila por archivo con la extensión en mono, nombre, peso y "Abrir"
  let archivosHtml = '<span style="color:' + G70 + '">' + (esCv ? 'No adjuntó CV' : 'No adjuntó planos') + '</span>';
  if (planos.archivos.length) {
    archivosHtml = '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' +
      planos.archivos.map((a) => {
        const ext = (String(a.nombre).split('.').pop() || 'archivo').slice(0, 4);
        return '<tr>' +
          '<td width="52" style="padding:10px 0;border-bottom:1px solid ' + G10 + '"><span style="display:inline-block;width:40px;padding:5px 0;text-align:center;background:' + INK + ';color:' + W +
            ';font-family:' + MONO + ';font-size:10px;letter-spacing:.06em;text-transform:uppercase">' + esc_(ext) + '</span></td>' +
          '<td style="padding:10px 8px;border-bottom:1px solid ' + G10 + ';font-family:' + SANS + ';font-size:15px;color:' + INK + '">' + esc_(a.nombre) +
            '<br>' + mono(peso_(a.peso), G70, 10) + '</td>' +
          '<td align="right" style="padding:10px 0;border-bottom:1px solid ' + G10 + ';white-space:nowrap"><a href="' + a.url + '" style="display:inline-block;padding:9px 14px;border-radius:3px;background:#f0efef;color:' + INK + ';font-family:' + SANS + ';font-size:13px;line-height:16px;font-weight:600;text-decoration:none">Abrir <span style="color:' + G70 + '">›</span></a></td>' +
        '</tr>';
      }).join('') + '</table>' +
      (planos.total <= CONFIG.MAX_ADJUNTO_MAIL ? '<div style="margin-top:10px">' + mono(planos.archivos.length > 1 ? 'Los archivos también van adjuntos a este mail' : 'El archivo también va adjunto a este mail', G70, 10) + '</div>' : '');
  }

  // acciones
  const asuntoResp = encodeURIComponent(esCv ? 'Re: tu postulación en Aceros Paisano' : 'Re: tu consulta en Aceros Paisano');
  let wa = '';
  if (lead.telefono) {
    let num = lead.telefono.replace(/\D/g, '');
    if (num.indexOf('598') !== 0) num = '598' + num.replace(/^0/, '');
    wa = 'https://wa.me/' + num;
  }
  const acciones = '<table role="presentation" cellpadding="0" cellspacing="0"><tr>' +
    boton('mailto:' + esc_(lead.email) + '?subject=' + asuntoResp, 'Responder', true) +
    (wa ? boton(wa, 'WhatsApp', false) : '') +
    (planos.carpeta ? boton(planos.carpeta.getUrl(), esCv ? 'Ver CV' : 'Ver planos', false) : '') +
    '</tr></table>';

  const datos =
    fila('Email', '<a href="mailto:' + esc_(lead.email) + '" style="color:' + INK + ';text-decoration:none;border-bottom:1px solid ' + G10 + '">' + esc_(lead.email) + '</a>') +
    (lead.telefono ? fila('Teléfono', '<a href="tel:' + esc_(lead.telefono.replace(/[^\d+]/g, '')) + '" style="color:' + INK + ';text-decoration:none;border-bottom:1px solid ' + G10 + '">' + esc_(lead.telefono) + '</a>') : '') +
    fila(esCv ? 'Áreas' : 'Productos', chips || '—') +
    fila(esCv ? 'Experiencia y referencias' : 'Mensaje', lead.mensaje ? esc_(lead.mensaje).replace(/\n/g, '<br>') : '<span style="color:' + G70 + '">Sin mensaje</span>') +
    fila(esCv ? 'CV' : 'Planos', archivosHtml);

  return '' +
  '<!doctype html><html><head><meta name="color-scheme" content="light only"><meta name="supported-color-schemes" content="light"></head>' +
  '<body style="margin:0;padding:0;background:' + BG + '">' +
  '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:' + BG + '"><tr><td align="center" style="padding:32px 12px">' +
  '<table role="presentation" width="600" cellpadding="0" cellspacing="0" style="width:100%;max-width:600px;border-collapse:collapse">' +

    // cabezal negro
    '<tr><td style="background:' + INK + ';padding:28px 32px 28px">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' +
        '<td valign="middle"><img src="' + CONFIG.LOGO_URL + '" width="160" alt="Aceros Paisano" style="display:block;border:0;width:160px;height:auto"></td>' +
        '<td align="right" valign="middle" style="line-height:1.7">' +
          (lead.prueba ? mono('● Prueba', RED) + '<br>' : '') +
          mono(esCv ? 'Postulación' : 'Consulta web', 'rgba(255,255,255,.65)') +
        '</td>' +
      '</tr></table>' +
      // nombre sobre el negro
      '<div style="margin-top:40px">' + mono(dia + ' &nbsp;·&nbsp; ' + hora + ' hs', 'rgba(255,255,255,.55)') + '</div>' +
      '<h1 style="margin:10px 0 0;font-family:' + SANS + ';font-size:34px;line-height:1.05;font-weight:500;letter-spacing:-.025em;color:' + W + '">' + esc_(lead.nombre) + '</h1>' +
      (lead.empresa && !esCv ? '<div style="margin-top:8px;font-family:' + SANS + ';font-size:17px;color:rgba(255,255,255,.7)">' + esc_(lead.empresa) + '</div>' : '') +
    '</td></tr>' +
    '<tr><td style="height:3px;background:' + RED + ';font-size:0;line-height:0">&nbsp;</td></tr>' +

    // cuerpo blanco
    '<tr><td style="background:' + W + ';padding:28px 32px 8px">' +
      '<div style="margin:0 0 22px">' + acciones + '</div>' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0">' + datos + '</table>' +
    '</td></tr>' +

    // pie
    '<tr><td style="background:' + W + ';padding:20px 32px 24px;border-top:1px solid ' + G10 + '">' +
      '<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr>' +
        '<td style="line-height:1.8">' + mono('Llegó por ' + esc_(canalTexto_(lead)), INK, 10) + '<br>' + mono('Enviado desde ' + esc_((lead.origen || CONFIG.SITE_URL).replace(/^https?:\/\//, '')), G70, 10) + '<br>' +
          '<a href="https://docs.google.com/spreadsheets/d/' + CONFIG.SHEET_ID + '" style="text-decoration:none">' + mono((esCv ? 'Ver todas las postulaciones' : 'Ver todas las consultas') + ' →', INK, 10) + '</a></td>' +
      '</tr></table>' +
    '</td></tr>' +
    '<tr><td align="center" style="padding:18px 0 0">' + mono('Aceros Paisano · Ruta 5 Km 25.500 · Las Piedras', '#9a9b9d', 10) + '</td></tr>' +

  '</table></td></tr></table></body></html>';
}

function textoPlano_(lead, planos) {
  if (lead.tipo === 'cv') {
    return [
      'Nueva postulación web — Aceros Paisano', '',
      'Nombre: ' + lead.nombre,
      'Teléfono: ' + (lead.telefono || '—'),
      'Email: ' + lead.email,
      'Áreas: ' + lead.productos.join(', '), '',
      lead.mensaje || 'Sin referencias', '',
      planos.archivos.length ? 'CV: ' + planos.archivos[0].url : 'Sin CV adjunto',
    ].join('\n');
  }
  return [
    'Nueva consulta web — Aceros Paisano',
    '',
    'Nombre: ' + lead.nombre,
    'Empresa: ' + (lead.empresa || '—'),
    'Email: ' + lead.email,
    'Productos: ' + lead.productos.join(', '),
    '',
    lead.mensaje || 'Sin mensaje',
    '',
    planos.carpeta ? 'Planos: ' + planos.carpeta.getUrl() : 'Sin planos',
  ].join('\n');
}

/* ---------- util ---------- */

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
function clean_(v, max) {
  return String(v == null ? '' : v).trim().slice(0, max);
}
function esc_(s) {
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
function peso_(b) {
  return b > 1048576 ? (b / 1048576).toFixed(1) + ' MB' : Math.max(1, Math.round(b / 1024)) + ' KB';
}

/** Correr una vez a mano desde el editor para autorizar y probar el mail. */
function probar() {
  const fake = { postData: { contents: JSON.stringify({
    name: 'Prueba Interna', email: CONFIG.COPIA, company: 'Constructora Test',
    services: ['Mallas Electrosoldadas', 'Hierro Cortado y Doblado'],
    message: 'Consulta de prueba desde el editor de Apps Script.', page: 'editor', test: true,
  }) } };
  console.log(doPost(fake).getContent());
}
