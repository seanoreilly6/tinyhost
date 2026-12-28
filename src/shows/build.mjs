// Bundles the scenes into sites/seansolves.com/shows.js and shows.css. Then run src/seansolves/versions.py.
import { build } from 'esbuild'
await build({ entryPoints: ['shows.tsx'], outfile: '../../sites/seansolves.com/shows.js', bundle: true, minify: true, format: 'iife', target: 'safari16', jsx: 'automatic', define: { 'process.env.NODE_ENV': '"production"', 'import.meta.env': '{"DEV":false}' }, external: ['/fonts/*'], loader: { '.svg': 'dataurl' }, logLevel: 'info', legalComments: 'none' })
