# Santa Victoria · web, encuesta de satisfacción y panel

Next.js, React, Tailwind CSS y Supabase (PostgreSQL, Auth y Storage).

## Puesta en marcha

1. **Crear el proyecto** en [supabase.com](https://supabase.com).
2. **Crear las tablas.** En *SQL Editor*, ejecutar en este orden:
   1. `supabase/migrations/0001_init.sql` (tablas, permisos y seguridad)
   2. `supabase/seed.sql` (carta inicial)
3. **Cerrar el registro público.** En *Authentication → Sign In / Providers*, desactivar "Allow new users to sign up".
4. **Crear la cuenta del dueño.** En *Authentication → Users → Add user*, con "Auto Confirm User" activado. Después, en *SQL Editor*, con el correo real:
   ```sql
   insert into public.admin_users (user_id)
   select id from auth.users where email = 'correo-del-dueño@ejemplo.com';
   ```
5. **Cargar las claves.** Copiar `.env.example` como `.env.local` y completarlo con los datos de *Project Settings → API Keys*.
6. **Probar:**
   ```
   npm install
   npm run dev
   ```
   Sitio: http://localhost:3000 · Panel: http://localhost:3000/admin

Para publicarlo (por ejemplo en Vercel), cargar las mismas variables en el hosting. `SITE_URL` debe ser la dirección definitiva **antes** de imprimir los códigos QR.

Sin las claves, el sitio público funciona con el contenido inicial, pero no registra opiniones y el panel no abre.

## Páginas

| Ruta | Qué es |
|---|---|
| `/` | Bienvenida y accesos |
| `/carta`, `/carta/fijo`, `/carta/vegetariano`, `/carta/sin-tacc` | Carta digital |
| `/reservas` | Reserva por WhatsApp |
| `/cumpleanos` | Promoción de cumpleaños |
| `/voucher` | Voucher para imprimir |
| `/resena` | Encuesta. El QR de las mesas usa `/resena?o=mesa` |
| `/admin` | Panel privado: resumen, opiniones, estadísticas, carta, QR y configuración |

## Cómo se cuidan las opiniones

- La estrella se guarda apenas se toca. El comentario completa esa misma opinión, así que un doble toque o un reintento no la duplica.
- Si se corta internet, la opinión queda en el teléfono y se envía cuando vuelve la conexión o se abre de nuevo la encuesta.
- El público no puede leer ni escribir la tabla `customer_feedback`. Las altas pasan por el servidor, que valida y limita la cantidad de envíos.
- El administrador lee las opiniones y cambia su estado, pero no puede editarlas ni borrarlas desde el panel.
- No se guarda la dirección IP: el control anti-spam usa una huella anónima que cambia cada día y se borra con los envíos posteriores a las 24 horas.
- El enlace a Google aparece siempre, con cualquier puntuación.

## Para desarrollo

- Contenido inicial: `data/default-content.json`. Si se cambia, `node scripts/generate-seed.mjs` regenera `supabase/seed.sql`.
- Textos y enlaces por defecto: `lib/settings.ts`.
- Análisis con IA (futuro): la tabla `feedback_insights` y `lib/insights.ts` ya están preparadas; Estadísticas muestra el último análisis guardado.
