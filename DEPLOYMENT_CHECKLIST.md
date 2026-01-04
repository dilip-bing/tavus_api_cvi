# Deployment Checklist

Complete this checklist before deploying to production.

## Backend Setup

- [ ] **Environment Variables**
  - [ ] Create `.env` file with all credentials
  - [ ] Set `NODE_ENV=production`
  - [ ] Configure `LIVEKIT_URL`, `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`
  - [ ] Configure `TAVUS_API_KEY`, `TAVUS_PERSONA_ID`, `TAVUS_REPLICA_ID`
  - [ ] Set appropriate `PORT` (usually 5000)
  - [ ] Remove `creds.txt` from production (use .env instead)

- [ ] **Dependencies**
  - [ ] Run `npm install --production`
  - [ ] Verify `package.json` has all required packages
  - [ ] Check for security vulnerabilities: `npm audit`

- [ ] **Server Configuration**
  - [ ] Update CORS settings for your domain
  - [ ] Add authentication middleware
  - [ ] Implement rate limiting
  - [ ] Add request validation
  - [ ] Setup error handling

- [ ] **Security**
  - [ ] Remove console.log statements (use logger instead)
  - [ ] Enable HTTPS/WSS (required for production)
  - [ ] Validate all user inputs
  - [ ] Protect credentials (never log them)
  - [ ] Add CORS whitelist for frontend domain
  - [ ] Implement request size limits

- [ ] **Testing**
  - [ ] Test `/start-interview` endpoint with valid credentials
  - [ ] Test `/health` endpoint
  - [ ] Verify tokens are generated correctly
  - [ ] Test error scenarios (missing credentials, API failures)
  - [ ] Test with multiple concurrent requests

- [ ] **Monitoring**
  - [ ] Setup logging (Winston, Morgan, or similar)
  - [ ] Monitor error rates
  - [ ] Setup alerts for API failures
  - [ ] Track response times
  - [ ] Monitor WebSocket connections

## Frontend Setup

- [ ] **Environment Variables**
  - [ ] Set `REACT_APP_SERVER_URL` to production backend
  - [ ] Ensure correct WebSocket URL (wss://)
  - [ ] Remove localhost references

- [ ] **Build Optimization**
  - [ ] Run `npm run build` (for Create React App)
  - [ ] Verify bundle size is reasonable
  - [ ] Lazy load components for better performance
  - [ ] Enable gzip compression

- [ ] **Dependencies**
  - [ ] Install all required packages
  - [ ] Verify `@livekit/components-react` is installed
  - [ ] Check for outdated packages: `npm outdated`

- [ ] **Browser Compatibility**
  - [ ] Test on Chrome, Firefox, Safari, Edge
  - [ ] Test on iOS Safari and Android Chrome
  - [ ] Verify WebRTC support
  - [ ] Test microphone/camera permission flows

- [ ] **Performance**
  - [ ] Optimize images and assets
  - [ ] Lazy load AI component
  - [ ] Minimize re-renders
  - [ ] Cache static assets
  - [ ] Use CDN for assets

- [ ] **Testing**
  - [ ] Test interview start flow
  - [ ] Verify video/audio streams work
  - [ ] Test on mobile devices
  - [ ] Test with slow network (throttle)
  - [ ] Test error scenarios (network failure, no camera)

## Deployment Process

- [ ] **Pre-Deployment**
  - [ ] Backup current production
  - [ ] Create release notes
  - [ ] Notify stakeholders of maintenance window
  - [ ] Have rollback plan ready

- [ ] **Deployment**
  - [ ] Deploy backend to server/cloud
  - [ ] Verify backend is running: `GET /health`
  - [ ] Deploy frontend to CDN/hosting
  - [ ] Update DNS if needed
  - [ ] Verify both can communicate

- [ ] **Post-Deployment**
  - [ ] Run smoke tests
  - [ ] Monitor logs for errors
  - [ ] Check performance metrics
  - [ ] Verify all endpoints are working
  - [ ] Test end-to-end interview flow
  - [ ] Gather user feedback

## Server Infrastructure

### For Node.js Server

- [ ] **Hosting Options**
  - [ ] Use PM2 or similar for process management
  - [ ] Setup systemd service for auto-restart
  - [ ] Configure logging and log rotation
  - [ ] Setup automatic backups

- [ ] **Reverse Proxy** (if behind nginx/Apache)
  - [ ] Configure SSL/TLS certificates
  - [ ] Setup gzip compression
  - [ ] Configure timeouts
  - [ ] Add security headers

- [ ] **Database** (if integrated)
  - [ ] Setup automated backups
  - [ ] Configure replication if needed
  - [ ] Setup monitoring and alerts
  - [ ] Plan for scalability

- [ ] **Scaling**
  - [ ] Plan for increasing load
  - [ ] Consider load balancing
  - [ ] Setup auto-scaling if using cloud
  - [ ] Monitor resource usage

### Example PM2 Configuration

```javascript
// ecosystem.config.js
module.exports = {
  apps: [
    {
      name: 'livekit-tavus-bridge',
      script: './server.js',
      instances: 'max',
      exec_mode: 'cluster',
      env: {
        NODE_ENV: 'production',
        PORT: 5000,
      },
      error_file: './logs/err.log',
      out_file: './logs/out.log',
      log_date_format: 'YYYY-MM-DD HH:mm:ss Z',
    },
  ],
};
```

## Monitoring & Maintenance

- [ ] **Health Checks**
  - [ ] Setup regular health check pings
  - [ ] Monitor `/health` endpoint
  - [ ] Alert on failures
  - [ ] Log all errors

- [ ] **Performance Monitoring**
  - [ ] Monitor API response times
  - [ ] Track error rates
  - [ ] Monitor memory usage
  - [ ] Monitor CPU usage
  - [ ] Monitor database query performance

- [ ] **Security Monitoring**
  - [ ] Monitor for suspicious activity
  - [ ] Track failed login attempts
  - [ ] Monitor rate limiting
  - [ ] Check firewall logs

- [ ] **Maintenance**
  - [ ] Schedule regular updates
  - [ ] Update dependencies regularly
  - [ ] Monitor security advisories
  - [ ] Plan maintenance windows
  - [ ] Test disaster recovery

## CloudFlare/CDN Configuration

- [ ] **SSL/TLS**
  - [ ] Enable Full (strict) SSL mode
  - [ ] Enable HSTS
  - [ ] Renew certificates on schedule

- [ ] **Caching**
  - [ ] Cache static assets
  - [ ] Set appropriate TTLs
  - [ ] Bypass cache for API endpoints

- [ ] **Security**
  - [ ] Enable DDoS protection
  - [ ] Setup WAF rules
  - [ ] Enable Bot Management if available
  - [ ] Setup rate limiting rules

## Post-Launch

- [ ] **Day 1-7**
  - [ ] Monitor error logs closely
  - [ ] Check performance metrics
  - [ ] Gather user feedback
  - [ ] Be ready to rollback if needed

- [ ] **Week 1-4**
  - [ ] Optimize based on metrics
  - [ ] Fix reported bugs
  - [ ] Improve documentation
  - [ ] Train team on new system

- [ ] **Ongoing**
  - [ ] Regular security audits
  - [ ] Keep dependencies updated
  - [ ] Monitor and optimize performance
  - [ ] Plan improvements for next version

## Rollback Plan

If deployment fails:

1. Stop new deployment
2. Restore previous backend version
3. Restore previous frontend version
4. Verify `/health` endpoint
5. Notify stakeholders
6. Conduct post-mortem

## Contact & Support

- **On-call Engineer**: [name, phone, email]
- **Escalation Path**: [manager contact]
- **Status Page**: [URL if applicable]
- **Support Email**: [contact@company.com]

---

**Deployed Date**: _______________
**Deployed By**: _______________
**Approved By**: _______________
**Notes**: 

---

For more information, see:
- [README.md](README.md) - Full documentation
- [QUICKSTART.md](QUICKSTART.md) - Quick setup guide
- [ADVANCED_EXAMPLES.js](ADVANCED_EXAMPLES.js) - Advanced patterns
