import { defineConfig } from 'astro/config';

export default defineConfig({
  output: 'static',
  devToolbar: { enabled: false },
  vite: {
    build: {
      rolldownOptions: {
        output: {
          // One file for what all pages share. Split up, a story would wait for one more round of downloads.
          codeSplitting: { groups: [{ name: 'shared', test: /src\/lib\/(clock|env|light|now|video)\.ts$/ }] },
        },
      },
    },
  },
});
