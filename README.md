# ✨ DailyTracker

Tu día, en un solo lugar. 🧭 DailyTracker es una app móvil para **trackear el día**, crear **tareas**, armar **listas de pendientes**, archivar lo que hiciste y a qué hora, y recibir **avisos muy visibles** de reuniones, tareas y listas hasta que marques **Hecho** o cambies el horario.

Temas de **vidrio**: Halo cristal, Perla, Hielo, Cobre, Lila, Marea, Niebla, Rosa, Arena, Oro noche, Bosque, Grafito y Nexus. Idiomas: **Español** e **English**. 🌐

---

## 🚀 Qué puedes hacer

- 👤 Crear un perfil local. Cada persona tiene su propia base de datos en el teléfono.
- ✅ Agregar tareas con **fecha y hora**. La hora se elige en un **reloj compacto** con ruedas, no se escribe.
- 🛒 Crear una **lista de pendientes**, como el supermercado, con ítems numerados: `1.` `2.` `3.` Si la lista tiene horario, el aviso llega **10 minutos antes** mientras quede algún ítem pendiente.
- 📅 Leer los calendarios de **Gmail** y **Outlook** que ya están en el teléfono, y decidir qué reuniones tomar.
- 🔔 Recibir un aviso notable **10 minutos antes**. Si varias cosas coinciden a la misma hora, aparece **una lista**. El aviso se queda hasta que marcas Hecho o cambias el horario.
- 🔊 Elegir un **sonido de alerta** propio, mp3 u otro audio, para cuando la app está abierta.
- 💧 Definir la **hora de inicio del agua**. Desde esa hora toca un vaso cada 2 horas, hasta 8 al día.
- 📦 Ver el **archivo** del día: qué se completó y a qué hora.
- 💧 Registrar agua, hábitos con racha y un anillo de foco.
- 📊 Validar el avance del día en porcentajes.
- 📱 Usarla en **móvil** y **tablet**.

---

## 🛠️ Requisitos

- Node.js 22+ (recomendado)
- npm
- Android Studio / emulador, o Expo Go en el teléfono

---

## ▶️ Cómo arrancar

```bash
npm install
npx expo start
```

Vista web:

```bash
npx expo start --web
```

App nativa en Android:

```bash
npx expo run:android
```

---

## 🧪 Validar

```bash
npm run typecheck
npm run lint
npm run format:check
npx playwright test
```

En el emulador, con la app ya instalada:

```bash
npm run test:e2e:android
```

---

## 🧼 Calidad de código

- **Prettier** da el estilo.
- **ESLint** revisa reglas.
- **Husky + lint-staged** corren ambos en el pre-commit.

```bash
npm run format
npm run lint
```

---

## 🗂️ Estructura

```text
src/
  app/           pantallas y navegación
  components/    UI, inicio, tareas, listas, reloj, agenda, avisos
  db/            SQLite por usuario
  services/      calendario, avisos, sonido y métricas
  store/         estado de sesión
  theme/         temas de vidrio
  i18n/          textos en ES / EN
```

En web, los calendarios usan reuniones de ejemplo. En el teléfono, la app lee Gmail y Outlook ya sincronizados.

Hecho para seguir el día sin perder reuniones, tareas ni listas. 💚
