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

if (watchMode) {
  const ctx = await esbuild.context(buildOptions);
  await ctx.watch();
  console.log('Watching frontend/src -> frontend/assets/resilia.{js,css}');
} else {
  await esbuild.build(buildOptions);
  console.log('Built standalone universal bundle: frontend/assets/resilia.js & frontend/assets/resilia.css');
}
