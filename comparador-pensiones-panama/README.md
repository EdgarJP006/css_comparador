# Comparador de Pensiones Panama

Primera version de un sistema web para cargar un PDF de aportaciones de la CSS, extraer datos basicos, mostrarlos en una vista editable y preparar la estructura para comparar escenarios de pension.

El proyecto no usa base de datos, no incluye autenticacion y no esta disenado para guardar informacion personal.

## Estructura

```text
comparador-pensiones-panama/
├── frontend/
├── backend/
├── docs/
├── README.md
└── .gitignore
```

## Backend

Requisitos:

- Python 3.11+

Instalacion y ejecucion local:

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Endpoints:

- `GET /api/health`
- `POST /api/pdf/extract`

Para Render, el backend puede ejecutarse con:

```bash
uvicorn app.main:app --host 0.0.0.0 --port $PORT
```

## Frontend

Requisitos:

- Node.js 20+

Instalacion y ejecucion local:

```bash
cd frontend
npm install
copy .env.example .env
npm run dev
```

Variable de entorno:

```env
VITE_API_URL=http://localhost:8000
```

Para Vercel, configurar `VITE_API_URL` con la URL publica del backend.

Si Vercel detecta el monorepo como un proyecto con multiples servicios, usar el
`vercel.json` de la raiz del repositorio. El frontend queda servido desde
`frontend/` y el backend se mantiene separado para Render.

## Advertencia legal

Este proyecto es una herramienta informativa en etapa inicial. No ofrece asesoria legal, financiera, actuarial ni previsional. Los resultados futuros dependeran de formulas oficiales, validaciones y supuestos que todavia no estan implementados.

## Principio de privacidad

El sistema procesa el PDF temporalmente y lo elimina al finalizar la solicitud. No debe almacenar PDFs, datos personales, cedulas, salarios ni texto completo extraido.

## Primer commit sugerido

```bash
git add .
git commit -m "feat: crear primera version del comparador de pensiones"
```
