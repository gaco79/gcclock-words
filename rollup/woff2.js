import { readFileSync } from 'node:fs';

/** Rollup plugin: `import url from './x.woff2'` yields a base64 data URI of the file. */
export default function woff2() {
  return {
    name: 'woff2-data-uri',
    load(id) {
      if (!id.endsWith('.woff2')) return null;
      const data = readFileSync(id).toString('base64');
      return `export default "data:font/woff2;base64,${data}";`;
    },
  };
}
