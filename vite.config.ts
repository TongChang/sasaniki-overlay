import { cpSync, rmSync } from 'node:fs';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

// できた 1ファイルを配信ごとのパスに置く。どちらを出すかは src/params.ts の readPage がパスで決める
const splitToPages = {
  name: 'split-to-pages',
  apply: 'build' as const,
  closeBundle() {
    for (const page of ['game', 'dj']) cpSync('dist/index.html', `dist/${page}/index.html`);
    rmSync('dist/index.html');
  },
};

// ビルド結果は CSS・JS・画像をすべて埋め込んだ 1ファイルで、dist/game/ と dist/dj/ に置かれる
export default defineConfig({
  base: './',
  plugins: [viteSingleFile(), splitToPages],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
  },
  test: {
    environment: 'node',
  },
});
