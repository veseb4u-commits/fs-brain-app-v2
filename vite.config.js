import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Security headers plugin
function securityHeadersPlugin() {
  return {
    name: 'security-headers',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        // Content Security Policy
        res.setHeader(
          'Content-Security-Policy',
          "default-src 'self'; " +
          "script-src 'self' 'unsafe-inline'; " + // React needs inline scripts in dev
          "style-src 'self' 'unsafe-inline'; " +  // Inline styles allowed
          "img-src 'self' data: blob:; " +         // Allow data URLs for uploaded images
          "font-src 'self'; " +
          "connect-src 'self'; " +
          "frame-ancestors 'none'; " +             // Prevent clickjacking
          "base-uri 'self'; " +
          "form-action 'self';"
        );

        // Prevent MIME type sniffing
        res.setHeader('X-Content-Type-Options', 'nosniff');

        // Enable XSS Protection
        res.setHeader('X-XSS-Protection', '1; mode=block');

        // Prevent clickjacking
        res.setHeader('X-Frame-Options', 'DENY');

        // Referrer Policy
        res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');

        // Permissions Policy (formerly Feature Policy)
        res.setHeader(
          'Permissions-Policy',
          'geolocation=(), microphone=(), camera=(), payment=(), usb=()'
        );

        // Strict Transport Security (HTTPS only - commented out for local dev)
        // res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');

        next();
      });
    }
  };
}

// https://vite.dev/config/
export default defineConfig({
  plugins: [
    react(),
    securityHeadersPlugin()
  ],
  server: {
    headers: {
      // Additional headers for production build preview
      'X-Content-Type-Options': 'nosniff',
      'X-Frame-Options': 'DENY',
      'X-XSS-Protection': '1; mode=block'
    }
  }
})
