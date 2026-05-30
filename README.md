# Encuesta Curiosa

Sistema de encuestas moderno conectado a Supabase. Los participantes ingresan su nombre, responden dos preguntas y los resultados se almacenan y visualizan en una tabla en tiempo real.

## Tecnologías

- HTML5, CSS3, JavaScript (vanilla)
- Supabase (PostgreSQL + API REST)
- Diseño responsivo (mobile-first)

## Archivos del proyecto

```
├── index.html          # Estructura HTML (single-page)
├── style.css           # Estilos modernos tipo SaaS
├── app.js              # Lógica de navegación, encuesta y Supabase
├── config.js           # Configuración de conexión a Supabase
├── supabase-schema.sql # Script SQL para crear la tabla en Supabase
├── vercel.json         # Configuración para desplegar en Vercel
└── .env.example        # Variables de entorno de ejemplo
```

## Configuración paso a paso

### 1. Crear un proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) e inicia sesión.
2. Crea un nuevo proyecto y guarda la **URL del proyecto** y la **anon key** (se encuentran en Settings > API).
3. En el SQL Editor, abre y ejecuta el contenido de `supabase-schema.sql`.

### 2. Configurar la conexión

Abre `config.js` y reemplaza los valores:

```js
const CONFIG = {
    supabaseUrl: 'https://TU_PROYECTO.supabase.co',
    supabaseKey: 'tu-anon-key-de-supabase',
    tableName: 'respuestas_encuesta',
};
```

### 3. Probar localmente

Abre `index.html` directamente en el navegador o sirve el proyecto con un servidor local:

```bash
npx serve .
```

## Desplegar en Vercel

### Opción 1: Desde la web de Vercel

1. Sube los archivos a un repositorio de GitHub.
2. Ve a [vercel.com](https://vercel.com) e importa el repositorio.
3. Vercel detectará automáticamente la configuración de `vercel.json`.
4. Haz clic en **Deploy**.

### Opción 2: Desde la terminal

```bash
npm install -g vercel
vercel login
vercel --prod
```

### Opción 3: CLI de Vercel con GitHub

```bash
vercel --prod
```

Vercel desplegará los archivos estáticos automáticamente. No se requiere configuración adicional.

## Estructura de la base de datos

| Columna             | Tipo       | Descripción                       |
|---------------------|------------|-----------------------------------|
| id                  | BIGINT     | Identificador único (autoincremental) |
| nombre_participante | TEXT       | Nombre del participante           |
| comida_favorita     | TEXT       | Comida favorita seleccionada      |
| actividad_favorita  | TEXT       | Actividad favorita seleccionada   |
| fecha_registro      | TIMESTAMPTZ| Fecha y hora del registro         |

## Funcionalidades

- Validación de nombre completo
- Validación de respuestas obligatorias
- Guardado en Supabase con confirmación visual
- Tabla de resultados con búsqueda y paginación
- Estadísticas rápidas (total, comida y actividad más populares)
- Diseño responsivo para celular y escritorio
- Actualización automática de la tabla tras cada envío
