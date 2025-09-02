# Protobanco – Wireframes clickeables (estáticos)

Este es un prototipo estático (HTML/CSS/JS) con navegación y micro‑interacciones para:

- Home, Pagar, Cobrar, Historial, Crédito, Frijolitos, Cash‑out
- Generación de voucher offline (QR placeholder), aceptación de voucher simulada
- Simulador de crédito y chinampa de frijolitos (animación simple)

## Cómo ejecutarlo

Opción 1: abrir el archivo `index.html` en tu navegador.

Opción 2: servirlo localmente (recomendado):

```bash
cd /workspace/prototype
python3 -m http.server 5173
# luego abre http://localhost:5173 en tu navegador
```

No requiere dependencias ni build. Solo archivos estáticos.

## Notas

- Las firmas y validaciones son simuladas para propósitos de UX.
- Los importes y estados se mantienen en memoria (no persisten).
- El "QR" es un placeholder visual.