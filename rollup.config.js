import commonjs from '@rollup/plugin-commonjs';
import typescript from '@rollup/plugin-typescript';
import babel from '@rollup/plugin-babel';
import terser from '@rollup/plugin-terser';
import resolve from '@rollup/plugin-node-resolve';
import json from '@rollup/plugin-json';
import woff2 from './rollup/woff2.js';

const plugins = [
  resolve({}),
  json(),
  woff2(),
  commonjs(),
  typescript(),
  babel({
    exclude: 'node_modules/**',
  }),
  terser(),
];

export default [
  {
    input: 'src/gcclock-words.ts',
    output: {
      dir: 'dist',
      format: 'es',
    },
    plugins: [...plugins],
  },
];
