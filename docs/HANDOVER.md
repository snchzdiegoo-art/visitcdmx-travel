# Manual Maestro de Entrega, Clonación y Transferencia 100% (`HANDOVER.md`)

> **Uso interno de agencia y acta de entrega al propietario.** Este documento detalla el procedimiento exacto para:
> 1. Clonar esta plantilla maestra a un nuevo cliente en **menos de 1 hora**, o transferir el proyecto piloto `visitcdmx.travel` al 100%.
> 2. Configurar **GitHub OAuth** en el Cloudflare Worker en **2 minutos**.
> 3. Aplicar cláusulas comerciales claras (licencia 1 dominio, garantía 30 días, respaldo Git y póliza opcional).
> 4. Grabar **4 micro-videos reutilizables de 2 minutos** (Loom) para entregar a cada cliente sin repetir capacitaciones.

---

## Parte 1 — Checklist Técnico de Clonación y Transferencia 100%

### Paso 1: Dominio y DNS (Cloudflare / Porkbun / DonDominio)
- [ ] Verificar que el dominio esté registrado a nombre del cliente (Cloudflare Registrar, Porkbun o DonDominio).
- [ ] Si el registrador es externo (ej. DonDominio o Porkbun), agregar el dominio en la cuenta de **Cloudflare del cliente** y apuntar los **Nameservers** hacia Cloudflare.
- [ ] Confirmar SSL/TLS en modo **Full (strict)** y redirección **Always Use HTTPS** activada.
- [ ] Configurar correo corporativo (Google Workspace MX/SPF/DKIM/DMARC o Cloudflare Email Routing `$0/mes`).

### Paso 2: Repositorio Privado en GitHub (Clonación o Transferencia)
- [ ] **Si es un nuevo cliente:** Crear un repositorio privado en la cuenta de GitHub del cliente y subir la plantilla maestra (limpiando los archivos de `src/content/tours/*.json` de CDMX y dejando los tours del cliente).
- [ ] **Si se transfiere `visitcdmx.travel`:** Ir a `GitHub → Settings → General → Danger Zone → Transfer ownership` hacia la cuenta/organización del propietario.
- [ ] Actualizar las referencias del repositorio y dominio en 4 archivos:
  1. `astro.config.mjs` → `site: 'https://<dominio-cliente>'`
  2. `public/robots.txt` → `Sitemap: https://<dominio-cliente>/sitemap-index.xml`
  3. `public/admin/cms/config.yml` → `repo: <owner>/<repo>`, `base_url: https://<dominio-cliente>`, `site_url`, `display_url`
  4. `src/config/theme.json` + `src/config/integrations.json` → marca, operador, dominio, `repoOwner`, `repoName`, soporte y UUID de Bókun *(y `src/config/bokun.json` si el cliente usa pares de recursos compartidos)*.
- [ ] Ajustar `wrangler.jsonc` → `"name": "<slug-proyecto-cliente>"`.

### Paso 3: Despliegue en Cloudflare Workers Static Assets (`$0/mes`)
- [ ] En la cuenta de **Cloudflare del cliente**, ir a **Workers & Pages → Create → Import a repository** y seleccionar el repositorio privado de GitHub.
- [ ] Configurar build:
  - **Build command:** `npm run build`
  - **Deploy command / Output:** Cloudflare detecta automáticamente `wrangler.jsonc` (`main: ./worker/index.ts`, `assets.directory: ./dist`, `run_worker_first: ["/api/*"]`).
- [ ] Vincular el **Custom Domain** (`tudominio.com` y `www.tudominio.com` con regla de redirección al dominio canónico).
- [ ] Confirmar primer despliegue exitoso y verificar:
  - `HTTP 200` en `/` y `/es/`
  - `HTTP 200` en `/llms.txt` (generado dinámicamente con el catálogo actual)
  - `HTTP 200` en `/sitemap-index.xml` (confirmando que `/admin/` NO aparece)
  - `HTTP 200` en `/admin/`, `/admin/guia/` y `/admin/cms/`

### Paso 4: Activar Login con Usuario y Contraseña (GitHub OAuth App — 2 minutos)
- [ ] En la cuenta de GitHub del cliente, ir a **Settings → Developer settings → OAuth Apps → New OAuth App**:
  - **Application name:** `<Marca> CMS Admin`
  - **Homepage URL:** `https://<dominio-cliente>`
  - **Authorization callback URL:** `https://<dominio-cliente>/api/callback`
- [ ] Copiar el **Client ID** y generar un **Client Secret**.
- [ ] En Cloudflare (**Workers & Pages → proyecto → Settings → Variables and Secrets**), agregar 2 secretos (tipo **Secret**, encriptados):
  - `GITHUB_CLIENT_ID`
  - `GITHUB_CLIENT_SECRET`
  *(Opcional: `OAUTH_ALLOWED_ORIGIN` con orígenes separados por coma si deseas habilitar login OAuth también en URLs de preview `*.workers.dev`. Vía CLI: `npx wrangler secret put GITHUB_CLIENT_ID` y `npx wrangler secret put GITHUB_CLIENT_SECRET`).*
- [ ] Probar flujo real: abrir `https://<dominio-cliente>/admin/cms/` → **Iniciar sesión con GitHub** → autorizar → confirmar acceso al listado de tours.

### Paso 5: Activar Bókun, Stripe México y Triple Stack de Analítica
- [ ] En **Bókun → Settings → Booking channels**, crear/seleccionar el canal del sitio, activar todos los productos en **Product distribution** y conectar **Stripe México** (USD + MXN, evaluando Adaptive Pricing y MSI/OXXO/SPEI).
- [ ] Vincular productos duplicados Web vs. OTA en **Bókun → Experiences → Resource Management** para impedir sobreventa.
- [ ] Pegar `bokunChannelUuid`, `whatsappNumber`, `gtmId`, `ga4Id`, `clarityProjectId`, `cloudflareBeaconToken` y `lookerStudioEmbedUrl` en `/admin/cms/` (o como variables `PUBLIC_*` en Cloudflare).
- [ ] Confirmar en **Google Search Console** el envío de `https://<dominio-cliente>/sitemap-index.xml`.
- [ ] Realizar una reserva de prueba (o validación de calendario en vivo en móvil iOS/Android) confirmando cambio dinámico `EN/USD ↔ ES/MXN` y registro de eventos en GA4 / Clarity.

### Paso 6: Acta de Entrega Final al Propietario
- [ ] Entregar el enlace del **Portal del Propietario** (`https://<dominio-cliente>/admin/`).
- [ ] Entregar copia PDF del **Manual Oficial** (generada desde `https://<dominio-cliente>/admin/guia/` → botón *Imprimir / Guardar como PDF*).
- [ ] Entregar los **4 micro-videos Loom** de 2 minutos.
- [ ] Realizar prueba en vivo donde el propietario inicia sesión con su propio usuario y contraseña en `/admin/cms/`, edita un texto menor y verifica el auto-despliegue en ~45 segundos.
- [ ] Si el cliente eligió **administración 100% independiente**, revocar el acceso de colaborador de la agencia en GitHub y Cloudflare dejando constancia por escrito.

---

## Parte 2 — Marco Comercial y Cláusulas Operativas Recomendadas

> *Sugerencia operativa para incluir en la propuesta comercial / contrato de prestación de servicios (validar redacción legal final con abogado local).*

1. **Propiedad 100% de Activos y Licencia de Uso de Plantilla (1 Dominio):**
   - El cliente es propietario exclusivo al 100% de su dominio, cuentas de Cloudflare/GitHub/Bókun/Stripe/Analytics, textos, fotografías, base de clientes y del sitio desplegado en su dominio contratado.
   - La arquitectura base y plantillas reutilizables se licencian al cliente para uso comercial perpetuo en **un (1) dominio principal** (`tudominio.com`), quedando prohibida la reventa, sublicenciamiento o clonación masiva de la plantilla maestra para terceros o fines de agencia sin autorización escrita.
2. **Garantía Técnica de 30 Días Naturales:**
   - Incluye corrección sin costo de cualquier fallo de maquetación, compilación Astro, Worker OAuth o integración inicial dentro de los **30 días naturales** posteriores a la firma del Acta de Entrega.
   - *Exclusiones claras:* interrupciones externas de Bókun, Stripe, GitHub o Cloudflare; modificaciones directas al código fuente realizadas por terceros; o bloqueos por falta de pago de dominio/servicios del cliente.
3. **Respaldo e Historial en Git (Rollback en 1 Clic):**
   - Cada edición realizada desde `/admin/cms/` genera un commit versionado en el repositorio privado de GitHub del cliente, permitiendo revertir cualquier error editorial en menos de 1 minuto.
4. **Póliza Mensual Opcional de Soporte y Evolución (No Obligatoria):**
   - El cliente no está atado a ninguna renta mensual obligatoria (`$0 USD/mes` de hosting/CMS).
   - Opcionalmente, puede contratar una póliza mensual (ej. mantenimiento evolutivo, carga de nuevos tours/promociones estacionales, reporte mensual de conversión GA4/Clarity y soporte prioritario por WhatsApp) cancelable con 15 días de aviso.

---

## Parte 3 — Guion Completo de 4 Micro-Videos Reutilizables (Loom · 2 Minutos c/u)

> **Consejo de grabación:** Graba los 4 videos usando `visitcdmx.travel` como ejemplo genérico ("tu sitio web"). Así podrás reutilizar los mismos 4 enlaces con todos tus clientes sin volver a grabar capacitaciones repetitivas.

### Video 1 (2:00) — Tu Portal del Propietario (`/admin/`) y Acceso Seguro al CMS
- **0:00–0:20 (Gancho):** *"¡Felicidades por tu nuevo sitio reservable! En 2 minutos te muestro cómo entrar a tu centro de control privado sin depender de nadie."*
- **0:20–0:55 (Recorrido `/admin/`):** Mostrar `/admin/`: tarjetas de inventario en vivo, semáforo de Bókun, accesos rápidos a analítica en tiempo real y botón del Manual PDF (`/admin/guia/`). Explicar que `/admin/` es invisible para Google (`noindex`) y no ensucia las estadísticas.
- **0:55–1:40 (Login en `/admin/cms/`):** Clic en **Abrir CMS** → clic en **Iniciar sesión con GitHub** → mostrar pantalla de usuario/contraseña (mencionar también la opción rápida de Token y cómo quitar a un ex-colaborador desde GitHub en 30 segundos).
- **1:40–2:00 (Cierre):** *"Listo, ya estás dentro de tu Administrador de Recursos. En el siguiente video subimos un tour nuevo en menos de 2 minutos."*

### Video 2 (2:00) — Cómo Subir o Editar un Tour Bilingüe sin Romper el Diseño
- **0:00–0:20 (Gancho):** *"Aquí nunca verás código ni podrás descuadrar la versión móvil. Todo funciona con formularios guiados."*
- **0:20–1:00 (Crear/editar):** Abrir **Experiencias y Tours**, mostrar los campos clave: Título EN/ES, Precio Directo USD (y comparativo OTA opcional), bloque *No Surprise Fees* (`Incluye` / `No Incluye`), itinerario y mínimo 2 reseñas 5★.
- **1:00–1:35 (Regla de oro de fotos):** Mostrar cómo subir la foto principal (recordar: **WebP o JPG menor a 500 KB** en `1600×1000 px` + texto `Alt` obligatorio para mantener velocidad ≥90 en celular).
- **1:35–2:00 (Publicación automática):** Clic en **Publicar** → explicar que Cloudflare reconstruye el sitio en ~45 segundos y actualiza automáticamente páginas EN/ES, mapa del sitio (`sitemap`) y `llms.txt` para IA.

### Video 3 (2:00) — Cómo Conectar un Nuevo Widget de Bókun en Tiempo Real
- **0:00–0:25 (Gancho):** *"¿Creaste un nuevo tour en Bókun y quieres venderlo hoy mismo en tu web? Solo necesitas un número y un clic."*
- **0:25–0:55 (Copiar ID en Bókun):** En Bókun ir a *Products → Experiences* y señalar el **Experience ID** numérico (ej. `1230577`).
- **0:55–1:25 (Paso crítico — Product Distribution):** Ir en Bókun a *Booking channels → tu canal → Product distribution* y marcar la casilla del nuevo tour. Advertir: *"Si no lo activas aquí, el calendario aparecerá sin fechas."* Mencionar brevemente *Resource Management* si el tour se comparte con Viator/GYG.
- **1:25–2:00 (Pegar en el CMS y verificar):** Pegar el número en **Bókun Experience ID** (dejando el tipo en *Calendario de Reserva Directa*), publicar y mostrar el calendario en vivo sincronizando `EN/USD ↔ ES/MXN`.

### Video 4 (2:00) — Cómo Leer tus Visitas, Mapas de Calor y Ventas en Vivo
- **0:00–0:20 (Gancho):** *"Tu sitio incluye gratis 3 herramientas profesionales para saber exactamente cuánta gente entra, dónde hace clic y qué tours están vendiendo más."*
- **0:20–0:55 (Google Analytics 4):** Desde `/admin/` abrir GA4 → *Informes → Tiempo real* (usuarios activos ahora mismo, país, tiempo de permanencia y eventos de venta `purchase` de Bókun).
- **0:55–1:30 (Microsoft Clarity):** Abrir Clarity → mostrar un **Mapa de Calor** (donde tocan los dedos en móvil) y una **Grabación de sesión** real para detectar oportunidades de mejora.
- **1:30–2:00 (Cloudflare Analytics + Looker Studio):** Mostrar Cloudflare Web Analytics (velocidad y tráfico sin bloqueadores) y señalar el recuadro de **Looker Studio** en `/admin/` donde pueden consultar su tablero ejecutivo unificado cada mañana.
