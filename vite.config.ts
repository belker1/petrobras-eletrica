/// <reference types="vitest/config" />
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  // Caminhos relativos: o build funciona tanto em belker1.github.io/petrobras-eletrica/ quanto aberto localmente.
  // A navegação usa hash (#painel, #questoes…), então não é preciso configurar rotas no servidor.
  base: './',
  // Porta fixa: o IndexedDB é separado por origem (porta), então mudar de porta "esconde" os dados.
  server: { port: 5180, strictPort: true },
  preview: { port: 5180, strictPort: true },
  test: {
    environment: 'node',
    include: ['src/**/*.test.ts'],
  },
});
