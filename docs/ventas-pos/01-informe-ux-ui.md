# Informe de validación UX/UI · Modo demo de Kuantis PyM

**Fecha:** 17 de diciembre de 2026
**Alcance:** demo pública (GitHub Pages), con foco en el flujo de venta (POS).
**Cómo se validó:** recorrido automatizado con Chromium (Playwright) en celular (Pixel 7) y escritorio (1366 × 860), con los 5 usuarios de demostración (Superadmin, Dueño ×3, Cajero), y revisión del código.

## 1. Resumen

Antes de este cambio, la venta funcionaba sin errores técnicos, pero **no dejaba evidencia de la compra**: no había tirilla, PDF, envío al cliente ni datos fiscales. Eso es lo primero que un cliente real nota en una demostración de un POS. Con este cambio se cumplen los 3 requisitos obligatorios y se corrigieron 4 hallazgos adicionales. Los pendientes quedan priorizados para la fase 2.

| Requisito obligatorio | Antes | Ahora |
|---|---|---|
| 1. Imprimir tirilla POS con todos los datos de la compra | ❌ No existía | ✅ Tirilla de 80 mm desde el comprobante y desde cualquier venta del turno |
| 2. PDF de la tirilla enviado por WhatsApp | ❌ No existía | ✅ PDF de 80 mm. En el celular se comparte directo a WhatsApp; en el computador se descarga y se abre el chat |
| 3. Campos y criterios de facturación electrónica | ❌ Solo había NIT del negocio | ✅ IVA por producto, cliente identificado, resoluciones DIAN, numeración, CUDE/CUFE y QR (simulados), lista de requisitos |

## 2. Hallazgos priorizados

| ID | Prioridad | Hallazgo | Estado |
|---|---|---|---|
| C1 | Crítico | Al registrar la venta solo aparecía un aviso de 3 segundos: no había comprobante para el cliente. | ✅ Resuelto: pantalla "Venta registrada" con la tirilla y 3 acciones (Imprimir, PDF, WhatsApp) |
| C2 | Crítico | No había forma de enviar el comprobante al cliente. | ✅ Resuelto (ver la limitación en la sección 4) |
| A1 | Alto | Los precios no separaban el IVA y la venta no tenía cliente, número fiscal ni resolución. | ✅ Resuelto: IVA 0/5/19 % por producto, paso "Cliente", numeración por resolución |
| A2 | Alto | Una venta registrada no se podía volver a abrir. | ✅ Resuelto: en Caja, cada venta del turno abre su tirilla para reimprimirla o reenviarla |
| A3 | Alto | El Estado de resultados toma como ingreso el total con IVA, pero el IVA cobrado no es ingreso del negocio. | ⏳ Fase 2: cambia cifras de Inicio, Resultados y Superadmin; conviene validarlo con un contador |
| M1 | Medio | En el celular, el aviso flotante tapaba el carrito y los botones del modal. | ✅ Resuelto: con un modal abierto, el aviso sale arriba |
| M2 | Medio | Dos ventas con la misma hora se listaban en desorden (V-3204 antes de V-3205). | ✅ Resuelto: se desempata por consecutivo |
| M3 | Medio | No hay descuentos ni pago mixto (por ejemplo, efectivo + tarjeta). | ⏳ Fase 2 |
| M4 | Medio | Solo se pueden consultar las ventas del turno abierto; no hay buscador de ventas anteriores. | ⏳ Fase 2 |
| B1 | Bajo | La marca Kuantis era una "K" genérica sin enlace. | ✅ Resuelto: logo oficial y firma "Creado por kuantisdev", que enlaza a kuantisdev.com |
| B2 | Bajo | El ícono de la app instalable sigue siendo la "K" anterior. | ⏳ Decisión pendiente del negocio |
| B3 | Bajo | El asistente "Conectar Gemini" remite a "docs/08", que no está en este repositorio. | ⏳ Ajustar el texto o publicar ese documento |

## 3. Validación del flujo de venta de principio a fin

Productos → **Cliente** → Pago → Confirmar → **Venta registrada** (tirilla, impresión, PDF y WhatsApp) → Nueva venta o Cerrar.

- **Navegación:** 4 pasos con barra de progreso y botón Atrás. El total y el IVA se ven antes de confirmar.
- **Mensajes de error:** aparecen en el pie del modal y no dejan avanzar. Validan el documento, el nombre, el correo (obligatorio para factura), el celular (10 dígitos y empieza por 3), el efectivo recibido, el prefijo y los rangos de la resolución.
- **Mientras se genera el PDF:** el botón muestra un indicador de carga y queda bloqueado para evitar doble envío.
- **Accesibilidad:** el QR tiene descripción, los interruptores usan el rol "switch" y los campos tienen etiquetas.
- **Datos de ejemplo:** ~18 % de las ventas tienen cliente identificado y la mitad de ellas son factura electrónica. También hay clientes recientes que se eligen con un toque.

## 4. Limitación conocida: WhatsApp

WhatsApp **no permite adjuntar archivos desde un enlace web** (wa.me). Por eso:
- **En el celular (Android o iPhone):** se usa el menú Compartir del sistema con el PDF adjunto; el cajero elige WhatsApp y el contacto.
- **En el computador:** se descarga el PDF y se abre WhatsApp con el resumen de la compra y el número del cliente; el PDF se adjunta a mano.
- **Envío 100 % automático:** requiere la **API de WhatsApp Business** desde un servidor (fase futura). Consume mensajes del plan.

## 5. Recomendaciones para hacer la demo más convincente

1. **Modo guiado:** tour de 5 pasos con burbujas que lleve al cliente de "Abrir caja" a "Enviar tirilla".
2. **Guion de presentación:** usar *Panadería La Espiga* (cajero) para la venta rápida y *Barbería Estilo Urbano* para "cita → cobro → tirilla".
3. **Cierre del día:** después del arqueo, un resumen con ventas, IVA cobrado y medios de pago, exportable a PDF.
4. **Descuentos y pago mixto** (M3) y **buscador de ventas** (M4).
5. **Impresora térmica real:** probar con una impresora de 80 mm USB o Bluetooth, configurando en el navegador papel de 80 mm y márgenes mínimos.
6. **Ícono de la app** (B2) con el logo oficial, si el negocio lo aprueba.
