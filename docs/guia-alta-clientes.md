# Guía Oficial de Recomendaciones para Dar de Alta Sitios Reservables con Bókun

> **Documento reutilizable comercial y técnico** — Diseñado para entregar sitios web de experiencias turísticas **100% propiedad del cliente**, con reserva en tiempo real (Bókun + Stripe), autoadministrables (`/admin/cms/`) y con costo fijo de infraestructura de **`$0 USD/mes`**.

---

## 1. Stack Oficial Recomendado y Costos Reales Transparentes

Todo debe registrarse **a nombre y tarjeta del cliente desde el Día 1** para garantizar propiedad total y cero dependencia futura de la agencia.

| Capa | Proveedor Oficial Recomendado | Alternativa Sugerida | Costo Real Estimado | Por qué lo recomendamos |
| :--- | :--- | :--- | :--- | :--- |
| **1. Dominio** | **Cloudflare Registrar** | **Porkbun** | `$10 – $18 USD/año` (`.com` / `.mx`) | Precio de costo ICANN sin sobreprecios ocultos de renovación ni venta agresiva de extras. |
| **2. Hosting, CDN, DNS y SSL** | **Cloudflare Workers Static Assets** | Cloudflare Pages | **`$0 USD/mes`** | Ancho de banda estático ilimitado, SSL automático, 100,000 req/día en Worker (`/api/auth`) y despliegue automático en ~45s desde GitHub. |
| **3. Código, CMS y Respaldo** | **GitHub (Repositorio Privado)** + **Sveltia CMS** | — | **`$0 USD/mes`** | Historial completo de versiones con rollback en 1 clic, login seguro OAuth/PAT y formularios guiados en `/admin/cms/`. |
| **4. Correo Corporativo** | **Google Workspace** (`hola@tudominio.com`) | **Cloudflare Email Routing** (`$0/mes`) | `$6 – $7 USD/usuario/mes` (o `$0/mes` solo reenvío) | Google Workspace da bandeja profesional, Calendar y alta entregabilidad para confirmaciones; Email Routing reenvía gratis a un Gmail existente. |
| **5. Motor de Reservas** | **Bókun** (Booking Channel dedicado) | — | Según plan Bókun del operador | Widgets en tiempo real (`BokunWidgetsLoader.js`), distribución por canal y **Resource Management** contra sobreventa con OTAs. |
| **6. Pasarela de Pagos** | **Stripe México** (conectado a Bókun) | — | Comisión por transacción (`0` renta mensual) | Cobro en USD y MXN, **Apple Pay / Google Pay**, evaluación de **Stripe Adaptive Pricing** + **MSI, OXXO y SPEI** en MXN. |
| **7. Analítica en Tiempo Real** | **Triple Stack**: GA4 + GTM + Microsoft Clarity + Cloudflare Analytics | + Looker Studio embebido en `/admin/` | **`$0 USD/mes`** | Visitas en vivo, ventas `purchase` de Bókun, mapas de calor, grabaciones de sesiones y Core Web Vitals reales. |

---

## 2. Decisiones Clave y Alertas Importantes Antes de Comprar

### 2.1 Dominio: cómo evitar trampas de renovación
- **Recomendación principal:** Comprar directamente en **Cloudflare Registrar** (requiere cuenta gratuita de Cloudflare) o **Porkbun**.
- **Evitar registradores con precios gancho ("primer año $1 USD")** que luego renuevan a `$25–$40 USD/año` o cobran extra por privacidad WHOIS (Cloudflare y Porkbun incluyen privacidad WHOIS gratis).
- **Alerta sobre extensiones `.travel`:** Los dominios `.travel` suelen costar entre **`$95 y $130 USD/año`** en renovación y tienen reglas especiales de registro/transferencia. Úsalos solo si la marca ya invirtió en ese posicionamiento (como `visitcdmx.travel`); para la mayoría de tour operadores recomendamos `.com`, `.mx` o `.com.mx` (`$10–$18 USD/año`).

### 2.2 Correo Corporativo: Google Workspace vs. Cloudflare Email Routing
- **Google Workspace (`~$6–$7 USD/mes` por buzón):** Recomendado si el operador tiene equipo de ventas/concierge, responde cotizaciones desde `reservas@tudominio.com` y necesita registros SPF/DKIM/DMARC impecables para no caer en spam.
- **Cloudflare Email Routing (`$0 USD/mes`):** Ideal para operadores pequeños que arrancan con presupuesto mínimo: crea alias como `reservas@tudominio.com` y `concierge@tudominio.com` que reenvían automáticamente al Gmail personal o corporativo existente.

### 2.3 Bókun + Stripe México (Maximizar Conversión Directa)
1. **Booking Channel exclusivo por sitio web:** Crear un canal dedicado en Bókun (`Settings → Booking channels`) para separar ventas web directas de OTAs y medir exactamente el retorno del sitio.
2. **Product Distribution:** Activar explícitamente cada experiencia en ese canal (si falta este paso, el calendario no muestra fechas).
3. **Resource Management (Anti-sobreventa):** Si el operador publica un producto con **Tarifa Directa Web** más baja que en Viator/GetYourGuide, vincular ambos productos al mismo recurso compartido en `Experiences → Resource Management`.
4. **Stripe México + Adaptive Pricing + Pagos Locales:**
   - Activar tarjetas internacionales, **Apple Pay** y **Google Pay** para turistas en USD.
   - Evaluar **Stripe Adaptive Pricing** para mostrar y cobrar en la moneda local del viajero extranjero sin fricción cambiaria.
   - Habilitar **MXN** con **Meses Sin Intereses (MSI), OXXO y SPEI** para capturar turismo nacional y escapadas de fin de semana.

### 2.4 Triple Stack de Analítica en Tiempo Real (`$0 USD/mes`)
1. **Google Tag Manager (GTM) + Google Analytics 4 (GA4):**
   - Configurar el contenedor GTM con la **plantilla `.json` oficial de Bókun e-commerce** para registrar automáticamente eventos `view_item`, `begin_checkout` y `purchase` con monto y divisa real.
   - *Nota:* Si GA4 ya se dispara desde GTM, dejar el campo `ga4Id` vacío en el CMS para evitar doble conteo de visitas.
2. **Microsoft Clarity (`$0/mes` ilimitado):**
   - Muestra en tiempo real **mapas de calor** (clics y profundidad de scroll) y **grabaciones anónimas** de sesiones móviles/escritorio para detectar dónde dudan los viajeros.
3. **Cloudflare Web Analytics (`$0/mes`):**
   - Mide visitas sin cookies (no afectado por bloqueadores de anuncios) y los **Core Web Vitals** reales (LCP, INP, CLS).
4. **Tablero Ejecutivo Looker Studio (Opcional, `$0/mes`):**
   - Conectar GA4 a una plantilla de Looker Studio y pegar su URL `https://lookerstudio.google.com/embed/...` en `/admin/cms/` para visualizar KPIs diarios directamente dentro de `/admin/`.

---

## 3. Dos Paquetes Comerciales Sugeridos para Clientes

| Concepto | Paquete 1: Web Reservable Llave en Mano | Paquete 2: Paquete Pro (Web + Bókun/Stripe + GTTD) |
| :--- | :--- | :--- |
| **Perfil Ideal** | Tour operador que **ya tiene Bókun y Stripe activos** y necesita una web rápida, bilingüe y autoadministrable. | Operador que requiere acompañamiento integral desde el alta de dominio, canal Bókun, pagos MXN/USD y analítica de ventas. |
| **Diseño e Identidad** | Adaptación completa de marca, paleta, tipografía editorial y Hero (video o imagen) vía `theme.json`. | Todo lo del Paquete 1 + optimización visual de fotografías (WebP `<500 KB`) y redacción orientada a conversión Arival. |
| **Catálogo Inicial Cargado** | Hasta **6 experiencias bilingües EN/ES** (con *No Surprise Fees*, itinerario, FAQs y reseñas). | Hasta **12 experiencias bilingües EN/ES** (incluyendo estacionales y traslados). |
| **Integración Bókun + Pagos** | Conexión al Booking Channel UUID existente y validación de widgets diferidos + cambio EN/USD ↔ ES/MXN. | Creación de Booking Channel dedicado, configuración de **Product Distribution**, **Resource Management** anti-sobreventa y guía de **Stripe Adaptive Pricing + MSI/OXXO/SPEI**. |
| **Autoadministración (`/admin/`)** | Portal del Propietario (`/admin/`), **Sveltia CMS (`/admin/cms/`)** con GitHub OAuth nativo y Manual Marca Blanca PDF (`/admin/guia/`). | Todo lo del Paquete 1 + sesión de onboarding 1-a-1 (45 min) + 4 micro-videos de capacitación. |
| **SEO, GEO y Analítica** | HTML estático Astro 7, Schema JSON-LD (`TouristTrip`/`FAQPage`), `sitemap-index.xml`, `llms.txt` dinámico y campos listos para Triple Stack. | Todo lo del Paquete 1 + alta completa de **GA4 + GTM (eventos Bókun `purchase`) + Microsoft Clarity + Cloudflare Analytics + Looker Studio embebido** + auditoría de elegibilidad **Google Things to Do (GTTD)**. |
| **Propiedad y Costo Fijo** | **100% propiedad del cliente** · `$0 USD/mes` hosting/CMS. | **100% propiedad del cliente** · `$0 USD/mes` hosting/CMS. |
| **Tiempo Estimado de Entrega** | **7 a 10 días hábiles** (una vez recibidos textos/fotos y accesos). | **14 a 21 días hábiles**. |

---

## 4. Checklist de Prerrequisitos del Cliente (Día 1)

Antes de iniciar la implementación, solicitar al cliente:
- [ ] Cuenta gratuita creada en **GitHub** (con correo corporativo del titular).
- [ ] Cuenta gratuita creada en **Cloudflare** (con tarjeta vinculada solo si comprará ahí su dominio).
- [ ] Acceso o compra de dominio (`.com` / `.mx` / `.travel`).
- [ ] Logotipo en SVG/PNG, paleta o referencias de marca y fotografías originales de sus tours (ideal horizontal).
- [ ] Lista de **Bókun Experience IDs** y acceso de administrador (o Booking Channel UUID) en Bókun.
- [ ] Número oficial de **WhatsApp Concierge**, correo de contacto y enlace de perfil de **Google Business** (para reseñas reales).
- [ ] Cuenta de Google del propietario para crear/vincular **GA4, GTM, Search Console y Looker Studio**.
