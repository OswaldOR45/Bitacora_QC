# 🛡️ Bitácora QC — Sistema de Entrega de Turno para Control de Calidad

Aplicación web full-stack para digitalizar la **entrega de turno** de los auxiliares de control de calidad en una planta de producción de alimentos. Sustituye la comunicación verbal e informal entre turnos por un registro estructurado, trazable y con validaciones automáticas.

![Status](https://img.shields.io/badge/status-en%20producción-success)
![Platform](https://img.shields.io/badge/plataforma-Google%20Apps%20Script-blue)
![Frontend](https://img.shields.io/badge/frontend-Bootstrap%205-7952B3)
![License](https://img.shields.io/badge/uso-interno-lightgrey)

---

## 📌 El problema

En la entrega de turno entre auxiliares de calidad se perdía información crítica por depender de la memoria y la comunicación verbal:

- *"Se me olvidó comentarte que…"*
- *"No alcancé a revisar estos niveles…"*
- *"Creí que ya te lo había dicho…"*

Estos vacíos de comunicación generaban errores de seguimiento en tanques, temperaturas y líneas de producción. **Bitácora QC** resuelve esto obligando a registrar la información clave del turno en un formato consistente, dejando un historial auditable y haciendo que cada operador se **comprometa explícitamente** con las revisiones que reporta.

---

## ✨ Características principales

- **Reporte de turno estructurado**: captura de operador, turno y hora real de revisión de tanques.
- **Control de tanques (Grasa/Aceite y Digesta)**: niveles (`Vacío`, `1/4`, `Mitad`, `3/4`, `Lleno`, `Cono`) y temperatura por tanque (T-1, T-2, T-5, T-6).
- **Validación de temperatura en tiempo real**: el formulario alerta visualmente si una temperatura está fuera de rango (`< 50 °C` frío, `> 60 °C` alto, normal en medio) tanto al capturar como al consultar.
- **Seguimiento de líneas de producción**: molienda, extrusión (L-1/L-2) y envasado (L-1/L-2) con catálogo de productos configurable.
- **Registro de incidentes y comentarios**: campos libres para novedades del turno.
- **Consulta de últimos turnos**: modal con pestañas que muestra los **2 reportes más recientes** para comparar contra el estado actual de la planta.
- **Interfaz responsiva (mobile-first)**: pensada para uso desde el celular en piso de planta, con tema oscuro de alto contraste.
- **Persistencia sin servidor dedicado**: los datos viven en Google Sheets, lo que facilita auditoría y exportación por parte del equipo de calidad.

---

## 🧱 Stack tecnológico

| Capa | Tecnología |
|------|-----------|
| Backend / Runtime | Google Apps Script (`.gs`) |
| Base de datos | Google Sheets (hoja `BQC2026`) |
| Frontend | HTML5, CSS3, JavaScript (vanilla) |
| UI | Bootstrap 5.3.2 + Bootstrap Icons |
| Tipografía | Google Fonts (Inter) |
| Comunicación cliente–servidor | `google.script.run` (RPC asíncrono nativo de Apps Script) |

---

## 🏗️ Arquitectura

```
┌─────────────────────────────┐        google.script.run        ┌──────────────────────────┐
│         Index.html          │  ───────────────────────────▶   │         Codigo.gs        │
│  (SPA · Bootstrap · JS)     │                                  │   (Apps Script backend)  │
│                             │  ◀───────────────────────────   │                          │
│  • Formulario de turno      │     respuesta {success, data}    │  • doGet()               │
│  • Validación de temp.      │                                  │  • guardarDatos()        │
│  • Modal de consulta        │                                  │  • obtenerUltimoReporte()│
└─────────────────────────────┘                                  └────────────┬─────────────┘
                                                                              │
                                                                              ▼
                                                                  ┌──────────────────────────┐
                                                                  │   Google Sheets          │
                                                                  │   Hoja "BQC2026"         │
                                                                  └──────────────────────────┘
```

**Flujo de datos:**
1. `doGet()` sirve `Index.html` como aplicación web.
2. El usuario captura el reporte y el frontend invoca `guardarDatos(datos)` vía `google.script.run`.
3. El backend agrega una fila a la hoja `BQC2026` y normaliza el formato numérico de las temperaturas.
4. Al consultar, el frontend llama a `obtenerUltimoReporte()`, que lee y parsea los últimos registros y los devuelve como JSON para renderizarse en el modal.

---

## 🗃️ Modelo de datos (hoja `BQC2026`)

Los datos se almacenan a partir de la fila 4 (las primeras 3 son encabezados).

| Col | Campo | Descripción |
|-----|-------|-------------|
| A | Fecha y hora | Timestamp del registro (`new Date()`) |
| B | Registró | Operador de calidad |
| C | Hora de revisión | Hora real en que se revisaron los tanques |
| D / E | T-1 | Nivel / Temperatura (Grasa) |
| F / G | T-2 | Nivel / Temperatura (Grasa) |
| H / I | T-5 | Nivel / Temperatura (Digesta) |
| J / K | T-6 | Nivel / Temperatura (Digesta) |
| L | Molienda | Producto actual |
| M / N | Extrusión | Línea 1 / Línea 2 |
| O / P | Envasado | Línea 1 / Línea 2 |
| Q | Incidentes | Texto libre |
| R | Comentarios | Texto libre |

---

## 🚀 Instalación y despliegue

> Requiere una cuenta de Google con acceso a Google Sheets y Apps Script.

1. **Crear la hoja de cálculo** y nombrar una pestaña como `BQC2026`. Reservar las primeras 3 filas para encabezados.
2. Abrir **Extensiones → Apps Script** desde la hoja.
3. Crear los archivos del proyecto:
   - `Codigo.gs` con el código del backend.
   - `Index.html` con el frontend.
4. **Desplegar** como aplicación web:
   - `Implementar → Nueva implementación → Aplicación web`.
   - Ejecutar como: *tu cuenta*.
   - Acceso: según la política de la empresa (p. ej. *Cualquier usuario de la organización*).
5. Copiar la URL generada y compartirla con el equipo de calidad.

Para probar la lectura desde el editor de Apps Script existe la función `testReporte()`.

---

## 📁 Estructura del proyecto

```
Bitacora_QC/
├── Codigo.gs      # Backend: doGet, guardar/leer reportes, helpers de parseo
├── Index.html     # Frontend: formulario, validaciones, modal de consulta
└── README.md
```

---

## 🛣️ Mejoras futuras

- [ ] Mover operadores y catálogo de productos a la hoja de cálculo (hoy están en código).
- [ ] Parametrizar los umbrales de temperatura por tipo de tanque.
- [ ] Filtro/búsqueda de reportes por fecha y operador.
- [ ] Exportación a PDF del reporte de turno.
- [ ] Roles de usuario (operador vs. supervisor).
- [ ] Pruebas automatizadas de las funciones del backend.

---

## 👤 Autor

Desarrollado de forma íntegra (backend, frontend y modelo de datos) como solución interna para optimizar el proceso de control de calidad en planta.
