// @ts-check
import path from 'node:path';
import { defineConfig } from 'astro/config';
import { loadEnv } from 'vite';

import tailwind from '@astrojs/tailwind';

import react from '@astrojs/react';
import keystatic from '@keystatic/astro';

// Keystatic (panel en /keystatic) solo en `astro dev`: guarda en modo local, escribiendo los YAML
// de src/data/demo-veterinaria/. Así el build de producción sigue 100% estático, sin adapter.
const isDev = process.argv.includes('dev');

// Solo en dev: los YAML no pasan por Vite, así que al guardar en el panel la página no se enteraba.
// Vigila la carpeta y recarga el navegador para ver el cambio al instante.
const recargaDatos = {
  name: 'recarga-datos-keystatic',
  hooks: {
    'astro:server:setup': ({ server }) => {
      const carpeta = path.resolve('src/data/demo-veterinaria');
      server.watcher.add(carpeta);
      const recargar = (archivo) => {
        const relativo = path.relative(carpeta, path.resolve(archivo));
        const dentro = relativo && !relativo.startsWith('..') && !path.isAbsolute(relativo);
        if (dentro) server.ws.send({ type: 'full-reload' });
      };
      server.watcher.on('change', recargar).on('add', recargar).on('unlink', recargar);
    },
  },
};

// Solo en `npm run dev`: sirve las funciones de Vercel de /api (hoy, /api/contact) con el mismo código
// que producción. Las claves salen de .env (ver .env.example); sin ellas responde "no configurado".
const devApi = {
  name: 'dev-api',
  hooks: {
    'astro:server:setup': ({ server }) => {
      for (const [key, value] of Object.entries(loadEnv('development', process.cwd(), ''))) process.env[key] ??= value;
      server.middlewares.use('/api/contact', async (req, res) => {
        const chunks = [];
        for await (const chunk of req) chunks.push(chunk);
        const raw = Buffer.concat(chunks).toString('utf8');
        let body = raw;
        try { body = raw ? JSON.parse(raw) : {}; } catch {}
        const response = Object.assign(res, {
          status(code) { res.statusCode = code; return response; },
          json(data) { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(data)); return response; },
        });
        const { default: handler } = await server.ssrLoadModule('/api/contact.js');
        await handler(Object.assign(req, { body }), response);
      });
    },
  },
};

// https://astro.build/config
export default defineConfig({
  // Dominio canónico: base para <link rel="canonical"> y URLs absolutas de OG
  site: 'https://itsmich.com.mx',
  // Static pages paint without waiting for a chain of small CSS requests.
  build: { inlineStylesheets: 'always' },
  devToolbar: { enabled: false },
  integrations: [tailwind(), react(), devApi, ...(isDev ? [keystatic(), recargaDatos] : [])]
});
