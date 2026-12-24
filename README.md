# Oblivion Lounge

Web de pedidos desde la mesa, ruleta de cachimbas y panel del bar en tiempo real.
Next.js 16, React 19, Tailwind 4, Framer Motion y Lucide.

## Arrancar

Necesitas Node 20.9 o superior.

```bash
npm install
npm run dev
```

- Cliente: http://localhost:3000 (o `/?mesa=12`, que es lo que abre el QR de cada mesa)
- Panel del bar: http://localhost:3000/panel (`/admin` lleva al mismo sitio)
- QR para imprimir: http://localhost:3000/panel/qr

Abre cliente y panel en dos pestañas del mismo navegador: pedidos, carbón, cuenta, reservas
y tiradas de la ruleta se sincronizan al momento. Cada pestaña de cliente puede ser una mesa distinta.

## Qué tocar

| Archivo | Para qué |
| --- | --- |
| `lib/local.ts` | Dirección, teléfono, horario, número de mesas y enlace a la playlist |
| `lib/carta.ts` | Productos, precios y sabores. `real: true` = publicado por el local; sin marcar = ejemplo por confirmar |
| `lib/ruleta.ts` | Ingredientes, perfiles de sabor, precios por tabaco y nombres de las mezclas |
| `lib/store.ts` | Estado compartido y turno de demostración |
| `app/globals.css` | Colores y tipografías |

## Antes de usarlo en el local

0. **Modo demostración.** Con `demo: true` en `lib/local.ts` la web avisa de que nada llega al bar y no sale en Google. Ponlo en `false` al estrenarla.
1. **Servidor.** Ahora los datos viven en el navegador (`localStorage` + `BroadcastChannel`), así que el móvil
   del cliente y la tablet del bar no se ven entre sí. Hay que cambiar `leer()`, `guardar()` y `escuchar()`
   de `lib/store.ts` por una base de datos en tiempo real (Supabase, por ejemplo).
2. **Acceso al panel.** `/panel` está abierto para la demo. Necesita inicio de sesión.
3. **Fotos.** Salen de la ficha de Google Maps del local y de su web de reservas. Pide permiso al bar antes de publicar.
4. **Precios.** Confirma con el bar todo lo que no lleve `real: true`, y también el número de mesas y las zonas.
5. **Datos personales.** El formulario de reserva pide nombre y teléfono: hace falta política de privacidad.
