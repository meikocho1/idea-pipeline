const esbuild = require('esbuild')

const isWatch = process.argv.includes('--watch')
const isWebviewOnly = process.argv.includes('--webview')

/** @type {import('esbuild').BuildOptions} */
const extensionConfig = {
  entryPoints: ['src/extension.ts'],
  bundle: true,
  outfile: 'dist/extension.js',
  external: ['vscode'],
  format: 'cjs',
  platform: 'node',
  target: 'node18',
  sourcemap: true,
  minify: !isWatch,
}

/** @type {import('esbuild').BuildOptions} */
const webviewConfig = {
  entryPoints: ['src/webview/main.tsx'],
  bundle: true,
  outfile: 'dist/webview.js',
  format: 'esm',
  platform: 'browser',
  target: 'es2022',
  sourcemap: true,
  minify: !isWatch,
  define: {
    'process.env.NODE_ENV': isWatch ? '"development"' : '"production"',
  },
}

async function build() {
  const configs = isWebviewOnly ? [webviewConfig] : [extensionConfig, webviewConfig]

  if (isWatch) {
    for (const config of configs) {
      const ctx = await esbuild.context(config)
      await ctx.watch()
    }
    console.log('Watching for changes...')
  } else {
    for (const config of configs) {
      await esbuild.build(config)
    }
    console.log('Build complete.')
  }
}

build().catch((e) => {
  console.error(e)
  process.exit(1)
})
