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
- Calendario de reservas: http://localhost:3000/panel#reservas
- QR para imprimir: http://localhost:3000/panel/qr

Abre cliente y panel en dos pestañas del mismo navegador: pedidos, carbón, cuenta, reservas
y tiradas de la ruleta se sincronizan al momento. Cada pestaña de cliente puede ser una mesa distinta.

## Reservas

El cliente toca un sofá en el plano y elige noche y hora. La reserva entra en el panel como pendiente, en la fila de ese sofá.
Mientras está pendiente o confirmada nadie más puede pedir ese sofá a esa hora.

- **Noche**: una fila por sofá. Toca un hueco para apuntar una reserva, arrastra una para cambiarla de sofá o de hora
  (en tablet, mantén pulsado) y tira del borde derecho para alargarla.
- **Semana**, **Mes** y **Lista**: ocupación por sofá y día, vista general y agenda con buscador.
- Se pueden bloquear sofás, avisar por WhatsApp, deshacer cambios y sacar la lista para Excel.
- La madrugada cuenta como la noche anterior: la 1:00 del sábado sale en el viernes.

## Qué tocar

| Archivo | Para qué |
| --- | --- |
| `lib/local.ts` | Dirección, teléfono, horario, número de mesas y enlace a la playlist |
| `lib/sofas.ts` | Plano del local: zonas, sofás, plazas y posición. Es relleno hasta tener el real |
| `/admin` | Para el día a día: agotar o quitar sabores, bebidas y comida, precios, shisha del mes y añadir cosas nuevas. Sin tocar código |
| `lib/carta.ts` | Carta de partida: productos, precios y sabores por tabaco. `precio: null` = lo tiene que dar el bar. Lo que se cambia en `/admin` manda sobre esto |
| `lib/menu.ts` | Junta la carta de partida con los cambios del panel, y revisa cada cambio antes de guardarlo |
| `lib/pendiente.ts` | El texto que sale en lugar de cada dato sin confirmar |
| `lib/ruleta.ts` | Cómo se reparten los sabores en los carretes, perfiles orientativos y nombres de las mezclas |
| `lib/reservas.ts` | Horas disponibles, solapes y estados de las reservas |
| `lib/store.ts` | Estado compartido y comandas de ejemplo. No hay reservas de ejemplo |
| `app/globals.css` | Colores y tipografías |

## Panel de la carta (`/admin`)

No está enlazado en ningún sitio y pide contraseña. La primera vez se crea con el enlace de activación, que solo sirve una vez.
Si se olvida, borra `production/acceso.json` en Vercel, Storage, `oblivion-carta`, y vuelve a abrir el enlace.

Los cambios se guardan en Vercel Blob (`production/carta.json`) y las webs abiertas los recogen solas en unos segundos.
Para probarlo en local: `CARTA_DISCO=./.datos ALTA_HUELLA=$(printf prueba | sha256sum | cut -d' ' -f1) npm run dev` y abre `/admin#alta=prueba`.

## Antes de usarlo en el local

0. **Modo demostración.** Con `demo: true` en `lib/local.ts` la web avisa de que nada llega al bar y no sale en Google. Ponlo en `false` al estrenarla.
1. **Servidor.** Ahora los datos viven en el navegador (`localStorage` + `BroadcastChannel`), así que el móvil
   del cliente y la tablet del bar no se ven entre sí (la carta sí, porque va aparte). Hay que cambiar `leer()`, `guardar()` y `escuchar()`
   de `lib/store.ts` por una base de datos en tiempo real (Supabase, por ejemplo).
2. **Acceso al panel.** `/panel` está abierto para la demo. Necesita inicio de sesión.
3. **Fotos.** Salen de la ficha de Google Maps del local y de su web de reservas. Pide permiso al bar antes de publicar.
4. **Datos por especificar.** Todo lo que el bar no ha publicado sale como «sergio especifíca amor». Falta:
   - Precio de la mezcla del mes: el bar la anuncia sin él.
   - Suplemento por hielo extra y por zumo, un tercer gestor de calor y la explicación de Kaloud y Provost.
   - Qué cócteles, cubatas, batidos, gofres, tartas y tapas hay, y su precio. Se rellena en `/admin`.
   - La lista de sabores de tabaco negro: ahora salen los que publica en su web.
   - Número de mesas, zonas, sofás, plazas y plano. Al tenerlos, pon `mesasConfirmadas: true` en `lib/local.ts`.
   - Cuánto dura una reserva (`DURACION_RESERVA`, ahora 2 h 30 de relleno).
5. **Datos personales.** El formulario de reserva pide nombre y teléfono: hace falta política de privacidad.
