# Facturación electrónica · estado actual y ruta de integración

> ⚠️ **Modo demo.** Ningún documento se transmite a la DIAN. El CUDE/CUFE es **simulado**, y la tirilla y el PDF llevan la marca **"DEMO · SIN VALIDEZ FISCAL"**. Antes de salir a producción, confirma los requisitos con el contador del negocio y con la normativa DIAN vigente (documento equivalente electrónico POS: Resolución DIAN 000165 de 2023 y sus modificaciones; anexos técnicos de factura electrónica).

## 1. Qué muestra hoy la demo

| Elemento | Dónde | Detalle |
|---|---|---|
| Datos del emisor | Configuración → Facturación electrónica | Razón social, NIT (en "Datos del negocio"), responsabilidad de IVA, dirección, correo de facturación, CIIU y caja o terminal |
| Resoluciones DIAN | Configuración | Una para el **documento equivalente POS** y otra para la **factura electrónica**: número, fecha, prefijo, rango y vigencia |
| Control de numeración | Configuración | Barra de uso del rango, siguiente número, alerta de vencimiento (≤ 30 días) y de resolución vencida |
| Requisitos para activar | Configuración | Lista con el estado de cada requisito (ver sección 3) |
| IVA por producto | Inventario → Producto | 0 % (exento o excluido), 5 % o 19 %. El precio de venta incluye el IVA |
| Adquiriente | Venta → paso Cliente | Consumidor final (CC 222222222222) o cliente identificado: tipo de documento con código DIAN, número, DV del NIT calculado, nombre, correo, celular y responsabilidad de IVA |
| Tipo de documento | Venta | **Tiquete POS** (documento equivalente) por defecto; **factura electrónica** si el cliente identificado la pide (correo obligatorio) |
| Representación gráfica | Tirilla y PDF | Emisor, tipo y número, fecha y hora, caja, cliente, ítems con tarifa, base e IVA por tarifa, total, medio de pago, resolución, CUDE/CUFE, QR y software o proveedor |

## 2. Decisiones de diseño

- **Una sola fuente para la tirilla:** `ticketBlocks()` (en `pos.js`) arma el contenido; la vista en pantalla, la impresión y el PDF solo lo dibujan. Si se agrega un campo fiscal, se agrega en un solo lugar.
- **El IVA se discrimina de precios que ya lo incluyen**, redondeando la base por línea. Así se cumple: base + IVA = total exacto.
- **Numeración separada por tipo de documento** (`d.docSeq.pos` y `d.docSeq.fe`). Empieza en el número "desde" de su resolución.
- **La factura exige cliente identificado:** si llega a consumidor final, se emite tiquete POS.

## 3. Ruta para activar la facturación real

1. **Habilitación del negocio** como facturador electrónico en el portal de la DIAN y **RUT** actualizado.
2. **Elegir proveedor tecnológico** autorizado por la DIAN (o habilitarse como software propio, lo que exige más inversión).
3. **Backend obligatorio:** el navegador **no** debe guardar certificados ni claves técnicas. El servidor genera el XML UBL 2.1, calcula el **CUFE/CUDE con SHA-384** según el anexo técnico (incluye la clave técnica de la resolución), firma el documento y lo transmite.
4. **Set de pruebas** en ambiente de habilitación y, después, paso a producción.
5. **Entrega al adquiriente:** correo con el XML y el PDF (la factura lo exige). Opcional: WhatsApp por la API Business.
6. **Notas crédito y débito** para devoluciones y anulaciones. Hoy la demo no anula ventas.
7. **Contingencia:** qué hacer cuando no hay internet o la DIAN no responde (numeración y transmisión posterior).
8. **Cambio contable relacionado** (hallazgo A3): el Estado de resultados debe tomar la base sin IVA como ingreso.

## 4. Datos que guarda cada venta (modelo)

```js
sale = {
  id, no: 'V-1234', date, time, method, total, by, session,
  items: [{ kind, id, name, qty, price /* con IVA */, iva /* 0|5|19 */, cost }],
  client: { type: 'CC|NIT|CE|PAS|TI', num, name, email, phone, regime: '48|49' },
  tax: { base, iva, total, rows: [{ rate, base, iva }] },
  doc: { type: 'pos|fe', prefix, n, full: 'POS-1945', res, resDate, from, to, validTo, code /* CUDE/CUFE demo */ },
  received, change,                       // solo efectivo
  sent: [{ date, time, phone, via: 'share|link' }], // envíos por WhatsApp
}
```
