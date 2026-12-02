import { defineConfig } from 'vite';
import { resolve } from 'path';

export default defineConfig({
  build: {
    rollupOptions: {
      input: {
        login: resolve(import.meta.dirname, 'index.html'),
        dashboard: resolve(import.meta.dirname, 'dashboard.html'),
        students: resolve(import.meta.dirname, 'students.html'),
        courses: resolve(import.meta.dirname, 'courses.html'),
        departments: resolve(import.meta.dirname, 'departments.html'),
        logout: resolve(import.meta.dirname, 'logout.html'),
      },
    },
  },
});
