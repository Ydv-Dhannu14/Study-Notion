// import { defineConfig } from 'vite'
// import react from '@vitejs/plugin-react'
// import tailwindcss from '@tailwindcss/vite'
// // https://vite.dev/config/
// export default defineConfig({
//   plugins: [react(),tailwindcss()],
// })




import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import path from "path";
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
  plugins: [react(),tailwindcss()],
  resolve: {
    alias: {
      // "@assets": path.resolve(__dirname, "./src/assets"),
      "@assets": path.resolve(__dirname, "./src/assets"),
    },
  }, 

server: {
    port: 5173, // change if needed
    proxy: {
      // Proxy /api/* to your backend at localhost:4000
      '/api': {
        target: 'http://localhost:4000',
        changeOrigin: true,
        secure: false,
        // no rewrite needed because we're proxying /api -> /api
      }
    }
  }


});
