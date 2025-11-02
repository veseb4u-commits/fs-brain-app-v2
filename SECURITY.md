# Security Configuration

This document outlines the security measures implemented in this application.

## Security Headers Implemented

### Development (via vite.config.js)

The following security headers are automatically applied during development:

1. **Content-Security-Policy (CSP)**
   - Restricts resource loading to same origin
   - Allows data URLs for uploaded images (`data:`, `blob:`)
   - Prevents inline scripts in production
   - Blocks all frames (prevents clickjacking)

2. **X-Content-Type-Options: nosniff**
   - Prevents MIME type sniffing attacks
   - Forces browser to respect declared content type

3. **X-XSS-Protection: 1; mode=block**
   - Enables browser's built-in XSS filter
   - Blocks page if XSS attack detected

4. **X-Frame-Options: DENY**
   - Prevents page from being embedded in frames/iframes
   - Protects against clickjacking attacks

5. **Referrer-Policy: strict-origin-when-cross-origin**
   - Controls referrer information sent with requests
   - Full URL for same-origin, origin only for cross-origin

6. **Permissions-Policy**
   - Disables unnecessary browser features:
     - Geolocation
     - Microphone
     - Camera
     - Payment APIs
     - USB access

7. **Strict-Transport-Security (HSTS)**
   - Commented out for local development
   - Should be enabled in production with HTTPS
   - Forces HTTPS connections for 1 year

## Production Deployment

### For Netlify/Vercel/Cloudflare Pages

The `public/_headers` file contains production-ready headers that will be automatically applied.

### For Apache

Create a `.htaccess` file:

```apache
<IfModule mod_headers.c>
    Header set Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self';"
    Header set X-Content-Type-Options "nosniff"
    Header set X-XSS-Protection "1; mode=block"
    Header set X-Frame-Options "DENY"
    Header set Referrer-Policy "strict-origin-when-cross-origin"
    Header set Permissions-Policy "geolocation=(), microphone=(), camera=(), payment=(), usb=()"
    Header always set Strict-Transport-Security "max-age=31536000; includeSubDomains; preload"
</IfModule>
```

### For Nginx

Add to your server block:

```nginx
add_header Content-Security-Policy "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'self'; form-action 'self';" always;
add_header X-Content-Type-Options "nosniff" always;
add_header X-XSS-Protection "1; mode=block" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
add_header Permissions-Policy "geolocation=(), microphone=(), camera=(), payment=(), usb=()" always;
add_header Strict-Transport-Security "max-age=31536000; includeSubDomains; preload" always;
```

## Additional Security Measures

### Client-Side Security

1. **localStorage Usage**
   - Photos stored in localStorage are isolated to domain
   - No sensitive data stored (only user-uploaded photos)
   - Data cannot be accessed by other websites

2. **Image Processing**
   - Images resized client-side to prevent memory issues
   - Maximum size enforced (800x800px)
   - File type validation (images only)

3. **No External Dependencies**
   - All game logic runs client-side
   - No third-party analytics or tracking
   - No external API calls

### Code Security

1. **React Best Practices**
   - No `dangerouslySetInnerHTML` usage
   - Proper event handling
   - Component isolation

2. **Input Validation**
   - File type checking on upload
   - Image validation before processing

## Testing Security Headers

You can verify headers are working by:

1. **Browser DevTools**
   - Open DevTools → Network tab
   - Reload page
   - Click on document request
   - Check Response Headers

2. **Command Line**
   ```bash
   curl -I http://localhost:5173
   ```

3. **Online Tools**
   - https://securityheaders.com
   - https://observatory.mozilla.org

## Security Checklist for Production

- [ ] Enable HTTPS on production server
- [ ] Uncomment Strict-Transport-Security header
- [ ] Configure server to use security headers
- [ ] Test with securityheaders.com
- [ ] Set up automated security scanning
- [ ] Keep dependencies updated (`npm audit`)
- [ ] Review CSP for production needs
- [ ] Enable HSTS preload (optional)

## OWASP Top 10 Coverage

| Risk | Status | Mitigation |
|------|--------|------------|
| Injection | ✅ Protected | CSP, no server-side code, React escaping |
| Broken Auth | N/A | No authentication system |
| Sensitive Data | ✅ Protected | No sensitive data, HTTPS enforcement |
| XML External Entities | N/A | No XML processing |
| Broken Access Control | N/A | Client-side only app |
| Security Misconfiguration | ✅ Protected | Security headers configured |
| XSS | ✅ Protected | CSP, XSS Protection header, React escaping |
| Insecure Deserialization | ✅ Protected | Only JSON.parse on trusted localStorage |
| Known Vulnerabilities | ✅ Protected | Regular dependency updates |
| Insufficient Logging | N/A | Client-side only app |

## Updates and Maintenance

Run regularly:
```bash
npm audit
npm audit fix
npm update
```

Check for outdated packages:
```bash
npm outdated
```
