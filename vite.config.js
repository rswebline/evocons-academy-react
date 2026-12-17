import { defineConfig } from 'vite';
import { fileURLToPath } from 'node:url';

const directusTarget = 'http://127.0.0.1:8055';

const orientationDraftProxy = {
  '^/api/academy/orientation/(quiz|next|result)$': {
    target: directusTarget,
    changeOrigin: true,

    rewrite: path =>
      path.replace(
        /^\/api\/academy\/orientation/,
        '/academy-orientation'
      ),

    configure: proxy => {
      proxy.on('proxyReq', proxyReq => {
        const token = process.env.DIRECTUS_TOKEN;

        proxyReq.removeHeader('Authorization');

        if (token) {
          proxyReq.setHeader(
            'Authorization',
            `Bearer ${token}`
          );
        }
      });
    }
  }
};

export default defineConfig(({ isPreview }) => ({
  build: {
    rollupOptions: {
      input: {
        academy: fileURLToPath(new URL('./index.html', import.meta.url)),
        materialConfirmation: fileURLToPath(new URL('./materiali/conferma/index.html', import.meta.url)),
      },
    },
  },
  server: {
    host: '127.0.0.1',
    port: 5173,
    strictPort: true,
    cors: false,

    proxy: {
      '^/api/academy/assessment/(start|complete)$': {
        target: directusTarget,
        changeOrigin: true,
        rewrite: path => path.replace('/api/academy/assessment/', '/academy-assessment/')
      },
      '/api/academy/courses': {
        target: directusTarget,
        changeOrigin: true,
        rewrite: path =>
          path.replace(
            /^\/api\/academy\/courses/,
            '/academy-catalog/courses'
          )
      },

      '^/api/academy/(job-(families|roles)|promotions)([?].*)?$': {
        target: directusTarget,
        changeOrigin: true,
        rewrite: path => path.replace(/^\/api\/academy\//, '/academy-catalog/')
      },

      ...(isPreview ? {} : orientationDraftProxy)
    }
  }
}));
