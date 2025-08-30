import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig({
  plugins: [
    react(),
    VitePWA({
      registerType: "autoUpdate",
      devOptions: {
        enabled: true, // Enable PWA in dev mode for testing (optional)
      },
      workbox: {
        globPatterns: [
          "**/*.{html,js,css,png,jpg,jpeg,gif,svg,woff2,woff,ttf,eot,json}",
        ],
      },
      // Optional: Include a manifest for PWA
      manifest: {
        name: "Your App Name",
        short_name: "App",
        description: "Your app description",
        theme_color: "#ffffff",
        icons: [
          {
            src: "/icon-192x192.png",
            sizes: "192x192",
            type: "image/png",
          },
          {
            src: "/icon-512x512.png",
            sizes: "512x512",
            type: "image/png",
          },
        ],
      },
    }),
  ],
  css: {
    postcss: './postcss.config.js', 
  },
  build: {
    sourcemap: false,
  },
  server: {
    https: false,
    port: 5173,
    fs: {
      strict: true,
    },
  },
  preview: {
    https: false,
    port: 4173,
  },
  resolve: {
    alias: {
      "@": "/src",
    },
  },
});