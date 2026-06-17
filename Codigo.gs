function doGet() {
  return HtmlService.createHtmlOutputFromFile('Index')
      .setTitle('Bitácora QC - Producción')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL)
      .addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

// ── Helpers globales ──────────────────────────────────────────
function toStr(val, ss) {
  if (val === null || val === undefined || val === '') return '-';
  if (val instanceof Date) {
    return Utilities.formatDate(val, ss.getSpreadsheetTimeZone(), "dd/MM/yyyy");
  }
  return val.toString();
}

// Para temperaturas: fuerza número, nunca fecha
function toTemp(val) {
  if (val === null || val === undefined || val === '') return '-';
  if (val instanceof Date) {
    // Sheets interpretó el número como fecha, lo revertimos a número
    // Los números de serie de fecha de Sheets: 1 = 01/01/1900
    // Extraemos el valor numérico real parseando el texto
    return '-'; // fallback, ver nota abajo
  }
  const n = parseFloat(val);
  return isNaN(n) ? val.toString() : n.toString();
}

function parseFila(data, ss) {
  let fechaFormateada = "Fecha no disponible";
  if (data[0] instanceof Date) {
    fechaFormateada = Utilities.formatDate(data[0], ss.getSpreadsheetTimeZone(), "dd/MM/yyyy HH:mm");
  } else if (data[0]) {
    fechaFormateada = data[0].toString();
  }

  // Col C (índice 2): Hora de revisión de tanques
  let horaRevision = '-';
  if (data[2] instanceof Date) {
    horaRevision = Utilities.formatDate(data[2], ss.getSpreadsheetTimeZone(), "HH:mm");
  } else if (data[2]) {
    horaRevision = data[2].toString();
  }

  return {
    fecha:        fechaFormateada,
    registra:     toStr(data[1], ss),
    horaRevision: horaRevision,
    // Índices actualizados por la nueva columna C
    t1: { nivel: toStr(data[3], ss),  temp: toTemp(data[4])  },
    t2: { nivel: toStr(data[5], ss),  temp: toTemp(data[6])  },
    t5: { nivel: toStr(data[7], ss),  temp: toTemp(data[8])  },
    t6: { nivel: toStr(data[9], ss),  temp: toTemp(data[10]) },
    molienda:     toStr(data[11], ss),
    extL1:        toStr(data[12], ss),
    extL2:        toStr(data[13], ss),
    envL1:        toStr(data[14], ss),
    envL2:        toStr(data[15], ss),
    incidentes:   data[16] ? data[16].toString() : '',
    comentarios:  data[17] ? data[17].toString() : ''
  };
}

// ── Guardar reporte ───────────────────────────────────────────
function guardarDatos(datos) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName("BQC2026");
    if (!sheet) throw new Error("No se encontró la hoja 'BQC2026'.");

    const nuevaFila = [
      new Date(),           // A: Fecha y Hora
      datos.registra,       // B: Registró
      datos.horaRevision,   // C: Hora de revisión de tanques
      datos.t1Nivel,        // D: T-1 Grasa (nivel)
      Number(datos.t1Temp), // E: Temp T1 — forzado a número
      datos.t2Nivel,        // F: T-2 Grasa (nivel)
      Number(datos.t2Temp), // G: Temp T2
      datos.t5Nivel,        // H: T-5 Digesta (nivel)
      Number(datos.t5Temp), // I: Temp T5
      datos.t6Nivel,        // J: T-6 Digesta (nivel)
      Number(datos.t6Temp), // K: Temp T6
      datos.molienda,       // L
      datos.extL1,          // M
      datos.extL2,          // N
      datos.envL1,          // O
      datos.envL2,          // P
      datos.incidentes || '',  // Q
      datos.comentarios || ''  // R
    ];

    sheet.appendRow(nuevaFila);

    // Forzar formato numérico en celdas de temperatura de la fila recién agregada
    const fila = sheet.getLastRow();
    const colsTemp = [5, 7, 9, 11]; // E, G, I, K
    colsTemp.forEach(function(col) {
      sheet.getRange(fila, col).setNumberFormat('0.##');
    });

    return { success: true, message: "¡Reporte guardado exitosamente!" };

  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

// ── Obtener últimos 2 reportes ────────────────────────────────
function obtenerUltimoReporte() {
  try {
    const ss    = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName("BQC2026");
    if (!sheet) throw new Error("No se encontró la hoja 'BQC2026'.");

    const lastRow     = sheet.getLastRow();
    const HEADER_ROWS = 3;

    if (lastRow <= HEADER_ROWS) {
      return { success: false, message: "No hay reportes anteriores registrados." };
    }

    const filaInicio = lastRow >= HEADER_ROWS + 2 ? lastRow - 1 : lastRow;
    const numFilas   = lastRow >= HEADER_ROWS + 2 ? 2 : 1;

    // Leemos 18 columnas (A–R)
    const rawData = sheet.getRange(filaInicio, 1, numFilas, 18).getValues();

    const reportes = rawData.map(function(fila) {
      return parseFila(fila, ss);
    }).reverse();

    return { success: true, data: reportes };

  } catch (error) {
    return { success: false, message: error.toString() };
  }
}

// ── Test desde el editor ──────────────────────────────────────
function testReporte() {
  console.log("--- INICIANDO PRUEBA ---");
  const resultado = obtenerUltimoReporte();
  console.log(JSON.stringify(resultado));
  if (resultado && resultado.success) {
    console.log("ÉXITO: " + resultado.data.length + " reporte(s) leídos.");
  } else {
    console.log("FALLO: " + (resultado ? resultado.message : "Sin respuesta"));
  }
  console.log("--- FIN DE LA PRUEBA ---");
}