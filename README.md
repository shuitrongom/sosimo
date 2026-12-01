# SOSIMO® · Sitio web administrable

Sitio de **www.sosimosm.com**: Astro (estático) + Sanity (administrador) + Cloudflare Pages (hosting).

| Carpeta | Qué es |
|---|---|
| `web/` | Sitio público (Astro, Three.js, TypeScript) |
| `studio/` | Panel de administración (Sanity Studio) |

- Instalación, despliegue y configuración: [GUIA-TECNICA.md](GUIA-TECNICA.md)
- Manual para el equipo de SOSIMO®: [MANUAL-DEL-CLIENTE.md](MANUAL-DEL-CLIENTE.md)

## Arranque rápido

```cmd
cd studio && npm install && npm run dev
cd web && copy .env.example .env && npm install && npm run dev
```

En Cloudflare Pages: *Root directory* `web`, *Build command* `npm run build`, *Output* `dist`.
