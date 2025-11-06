# DataNikso - SaaS Platform for Public Data Scraping

DataNikso es una plataforma SaaS para recopilar datos públicos de múltiples fuentes (Instagram, TikTok, Facebook, Google Maps, YouTube, LinkedIn, etc.) y permitir a usuarios obtener, almacenar y exportar datos con fines de análisis.

## 🚀 Características Principales

- **Autenticación**: Registro/Login con email y Google OAuth2
- **Dashboard**: Visualización de proyectos y créditos
- **Scraping Multi-fuente**: Instagram, TikTok, Facebook, Google Maps, YouTube, LinkedIn
- **Sistema de Créditos**: Modelo de negocio basado en créditos por uso
- **Pagos**: Integración con Stripe y MercadoPago
- **Exportación**: CSV y JSON
- **Almacenamiento**: AWS S3 para resultados

## 📁 Estructura del Proyecto

```
DataNikso/
├── frontend/          # React app (dashboard)
├── backend/           # Node.js (API REST)
├── scrapers/          # Python scrapers
├── database/          # PostgreSQL schemas y migraciones
└── docs/              # Documentación
```

## 🛠️ Stack Tecnológico

- **Frontend**: React + TailwindCSS
- **Backend**: Node.js + Express
- **Scraping**: Python (Playwright + Requests + BeautifulSoup)
- **Database**: PostgreSQL
- **Storage**: AWS S3
- **Autenticación**: JWT + OAuth (Google)
- **Pagos**: Stripe + MercadoPago

## 🚦 Inicio Rápido

### Prerrequisitos

- Node.js 18+
- Python 3.9+
- PostgreSQL 14+
- npm o yarn

### Instalación

1. Clonar el repositorio
2. Instalar dependencias:
```bash
npm run install:all
```

3. Configurar variables de entorno (ver `.env.example` en cada directorio)

4. Configurar base de datos:
```bash
npm run setup:db
```

5. Iniciar backend:
```bash
npm run dev:backend
```

6. Iniciar frontend (en otra terminal):
```bash
npm run dev:frontend
```

## 📚 Documentación

- [API Reference](./docs/api_reference.md)
- [Architecture](./docs/architecture.md)

## ⚖️ Requerimientos Legales

- Solo recolectamos datos públicos
- Cumplimos con GDPR y términos de uso de plataformas
- Ver [Política de Uso](./docs/legal_policy.md)

## 📝 Licencia

MIT

