import fs from 'node:fs/promises';
import path from 'node:path';
import esbuild from 'esbuild';

const watchMode = process.argv.includes('--watch');

const buildOptions = {
  entryPoints: ['src/main.tsx'],
  bundle: true,
  minify: !watchMode,
  sourcemap: watchMode ? 'inline' : false,
  format: 'iife',
  target: ['es2022'],
  jsx: 'automatic',
  loader: {
    '.module.css': 'local-css',
  },
  outfile: 'assets/resilia.js',
  define: {
    'process.env.NODE_ENV': JSON.stringify(watchMode ? 'development' : 'production'),
  },
};

async function syncDistMirror() {
  await fs.rm('dist', { recursive: true, force: true });
  await fs.mkdir(path.join('dist', 'assets'), { recursive: true });
  await fs.copyFile('index.html', path.join('dist', 'index.html'));
  await fs.copyFile(path.join('assets', 'resilia.js'), path.join('dist', 'assets', 'resilia.js'));
  await fs.copyFile(path.join('assets', 'resilia.css'), path.join('dist', 'assets', 'resilia.css'));
}

if (watchMode) {
  const ctx = await esbuild.context(buildOptions);
  await ctx.watch();
  console.log('Watching frontend/src -> frontend/assets/resilia.{js,css}');
} else {
  await esbuild.build(buildOptions);
  await syncDistMirror();
  console.log('Built standalone universal bundle into frontend/assets and frontend/dist');
}
