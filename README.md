# Proyecto Orquestado con Docker

Frontend React (Vite) + Backend Django (API REST + Swagger) + MySQL 8, todo en contenedores.

## Requisitos
Solo Docker Desktop.

## Instalación y uso
1. Clona el repositorio.
2. Copia `.env.example` a `.env` y cambia los valores:
   - Windows: `copy .env.example .env`
   - Mac/Linux: `cp .env.example .env`
3. Levanta todo con un solo comando:
   ```
   docker compose up --build
   ```
4. Abre:
   - Frontend: http://localhost:5173
   - Backend (Swagger): http://localhost:8000/swagger/

## Apagar
- `docker compose down` apaga los contenedores y **conserva** los datos (volumen `datos-mysql`).
- `docker compose down -v` apaga y **borra** también los datos.
