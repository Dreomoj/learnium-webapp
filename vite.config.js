import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';
import vue from '@vitejs/plugin-vue';
import { fileURLToPath, URL } from 'node:url';
import vm from 'node:vm';

// Dev (and opt-in builds): lesson files are generated in bulk and may be mid-write or truncated.
// The loader imports them all eagerly, so one bad file would crash the whole app.
// A lesson file that does not parse is served as an empty module instead, with a warning.
const tolerantLessons = () => ({
  name: 'tolerant-lesson-files',
  apply: (_, env) => env.command === 'serve' || !!process.env.LESSON_TOLERANT, // builds stay strict unless LESSON_TOLERANT=1
  enforce: 'pre',
  transform(code, id) {
    const file = id.split('?')[0];
    if (!/\/src\/data\/lessons\/[^/]*__[^/]*\.js$/.test(file)) return null;
    try {
      new vm.Script(code.replace(/^\s*export\s+default/m, 'module.exports ='));
      return null;
    } catch (e) {
      console.warn(`[lessons] skipped ${file.split('/').pop()}: ${e.message}`);
      return { code: 'export default {};', map: null };
    }
  },
});

export default defineConfig({
  plugins: [tolerantLessons(), vue(), tailwindcss()],
  resolve: { alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) } },
});