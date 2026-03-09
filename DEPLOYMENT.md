# Deployment Guide

Complete guide for deploying Question Paper Portal to production.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Firebase Hosting (Recommended)](#firebase-hosting)
3. [Netlify Deployment](#netlify-deployment)
4. [Vercel Deployment](#vercel-deployment)
5. [GitHub Pages](#github-pages)
6. [Custom Domain Setup](#custom-domain-setup)
7. [Post-Deployment](#post-deployment)

---

## Prerequisites

Before deploying:
- ✅ Firebase configured and tested locally
- ✅ Admin user created
- ✅ Test papers uploaded successfully
- ✅ All features working locally
- ✅ Firebase config in `js/firebase-config.js`

---

## Firebase Hosting

**Recommended** - Best integration with Firebase backend.

### Step 1: Install Firebase CLI

```bash
# Install globally
npm install -g firebase-tools

# Verify installation
firebase --version
```

### Step 2: Login to Firebase

```bash
firebase login
```
- Opens browser
- Select your Google account
- Grant permissions

### Step 3: Initialize Hosting

```bash
# Navigate to project directory
cd board

# Initialize Firebase
firebase init hosting
```

**Configuration:**
```
? Select Firebase project: Choose your project
? What do you want to use as your public directory? . (current directory)
? Configure as a single-page app? No
? Set up automatic builds with GitHub? No
? File index.html already exists. Overwrite? No
```

### Step 4: Configure firebase.json

Create/edit `firebase.json`:

```json
{
  "hosting": {
    "public": ".",
    "ignore": [
      "firebase.json",
      "**/.*",
      "**/node_modules/**"
    ],
    "rewrites": [
      {
        "source": "**",
        "destination": "/index.html"
      }
    ],
    "headers": [
      {
        "source": "**/*.@(jpg|jpeg|gif|png|svg|webp)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=7200"
          }
        ]
      },
      {
        "source": "**/*.@(js|css)",
        "headers": [
          {
            "key": "Cache-Control",
            "value": "max-age=604800"
          }
        ]
      }
    ]
  }
}
```

### Step 5: Deploy

```bash
# Deploy to Firebase Hosting
firebase deploy --only hosting
```

**Output:**
```
✔  Deploy complete!

Project Console: https://console.firebase.google.com/project/your-project
Hosting URL: https://your-project.web.app
```

### Step 6: Test Production

1. Visit the Hosting URL
2. Test all pages
3. Login as admin
4. Upload a test paper
5. Download a paper

### Firebase Hosting Benefits
✅ Integrated with Firebase backend
✅ Free SSL certificate
✅ Global CDN
✅ Easy rollbacks
✅ Custom domains
✅ Free tier: 10 GB storage, 360 MB/day bandwidth

---

## Netlify Deployment

Simple drag-and-drop deployment.

### Method 1: Drag and Drop

1. **Go to Netlify**
   - Visit https://app.netlify.com/
   - Sign up/login

2. **Deploy**
   - Drag the entire `board` folder
   - Drop it on Netlify dashboard
   - Wait for deployment

3. **Get URL**
   - Netlify provides URL: `https://random-name.netlify.app`

### Method 2: Git Integration

1. **Push to GitHub**
   ```bash
   git init
   git add .
   git commit -m "Initial commit"
   git remote add origin YOUR_GITHUB_URL
   git push -u origin main
   ```

2. **Connect to Netlify**
   - In Netlify, click "New site from Git"
   - Connect GitHub
   - Select repository
   - Configure:
     - Build command: (leave empty)
     - Publish directory: `.`

3. **Deploy**
   - Click "Deploy site"
   - Automatic deploys on git push

### Netlify Benefits
✅ Easy deployment
✅ Free SSL
✅ CDN included
✅ Auto-deploys from Git
✅ Free tier: 100 GB bandwidth/month

---

## Vercel Deployment

Modern hosting platform.

### Step 1: Install Vercel CLI

```bash
npm install -g vercel
```

### Step 2: Deploy

```bash
# Navigate to project
cd board

# Deploy
vercel

# Follow prompts:
# - Link to existing project? No
# - Project name? question-paper-portal
# - Directory? ./
```

### Step 3: Production Deploy

```bash
vercel --prod
```

### Vercel Benefits
✅ Fast deployments
✅ Edge network
✅ Automatic SSL
✅ GitHub integration
✅ Free tier: 100 GB bandwidth

---

## GitHub Pages

Free hosting via GitHub.

### Step 1: Create Repository

1. Go to GitHub
2. Create new repository: `question-paper-portal`
3. Make it public

### Step 2: Push Code

```bash
cd board
git init
git add .
git commit -m "Initial commit"
git branch -M main
git remote add origin https://github.com/USERNAME/question-paper-portal.git
git push -u origin main
```

### Step 3: Enable GitHub Pages

1. Go to repository settings
2. Click "Pages" in sidebar
3. Source: Deploy from branch
4. Branch: `main`
5. Folder: `/` (root)
6. Save

### Step 4: Access Site

URL: `https://USERNAME.github.io/question-paper-portal/`

### GitHub Pages Considerations
⚠️ Repository must be public (for free)
✅ Free SSL
✅ Simple setup
✅ Good for small projects
⚠️ Slower than other options

---

## Custom Domain Setup

Add your own domain to the deployment.

### For Firebase Hosting

1. **Go to Firebase Console**
   - Navigate to Hosting
   - Click "Add custom domain"

2. **Enter Domain**
   - Enter: `papers.yourdomain.com`
   - Click "Continue"

3. **Verify Ownership**
   - Add TXT record to your DNS
   - Wait for verification

4. **Configure DNS**
   - Add A records provided by Firebase
   - Wait for propagation (up to 24 hours)

5. **SSL Auto-Enabled**
   - Firebase provides free SSL

### For Netlify

1. **Domain Settings**
   - In Netlify dashboard
   - Go to Domain settings
   - Click "Add custom domain"

2. **Configure DNS**
   - Use Netlify nameservers, OR
   - Add A record to your DNS
   - Add CNAME record

3. **SSL**
   - Auto-enabled
   - Let's Encrypt certificate

### For Vercel

1. **Domains Tab**
   - Go to project settings
   - Click "Domains"
   - Add custom domain

2. **Configure DNS**
   - Add CNAME record to your DNS
   - Point to Vercel

3. **SSL**
   - Automatic

---

## Post-Deployment

### 1. Test Everything

**Student Features:**
- [ ] Homepage loads
- [ ] Board cards clickable
- [ ] Browse page filters work
- [ ] Search functionality works
- [ ] Papers download correctly
- [ ] Mobile responsive

**Admin Features:**
- [ ] Admin login works
- [ ] Upload form functions
- [ ] File upload completes
- [ ] Edit paper works
- [ ] Delete paper works
- [ ] Logout works

### 2. Update Firebase Settings

**Authorized Domains:**
1. Go to Firebase Console
2. Authentication → Settings
3. Authorized domains
4. Add your production domain

**CORS Configuration:**
- Firebase Storage auto-handles CORS
- No additional config needed

### 3. Security Review

**Firestore Rules:**
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /papers/{paperId} {
      allow read: if true;
      allow write: if request.auth != null;
    }
  }
}
```

**Storage Rules:**
```javascript
rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /papers/{allPaths=**} {
      allow read: if true;
      allow write: if request.auth != null
                   && request.resource.size < 10 * 1024 * 1024
                   && request.resource.contentType == 'application/pdf';
    }
  }
}
```

### 4. Monitor Performance

**Firebase Console:**
- Usage tab: Check daily usage
- Performance: Monitor page loads
- Analytics (if enabled): User behavior

**Browser Tools:**
- Google PageSpeed Insights
- Lighthouse audit
- GTmetrix

### 5. Set Up Monitoring

**Firebase Alerts:**
1. Go to Firebase Console
2. Set budget alerts
3. Set usage alerts

**Uptime Monitoring:**
- Use UptimeRobot (free)
- Check every 5 minutes
- Email alerts on downtime

### 6. Backup Strategy

**Automatic:**
- Firebase handles data backup
- Version control for code

**Manual:**
```bash
# Export Firestore data
firebase firestore:export gs://your-bucket/backups/$(date +%Y%m%d)

# Commit code regularly
git add .
git commit -m "Update"
git push
```

### 7. Documentation

Create a deployment log:
```
Deployment Log
--------------
Date: 2024-01-01
URL: https://papers.yourdomain.com
Firebase Project: question-paper-portal
Admin Email: admin@example.com
Hosting: Firebase Hosting
Domain: papers.yourdomain.com
SSL: Enabled
```

---

## Optimization Tips

### 1. Compress Assets

**CSS:**
```bash
# Minify CSS (optional)
npx cssnano css/main.css css/main.min.css
```

**JavaScript:**
```bash
# Minify JS (optional)
npx terser js/admin.js -o js/admin.min.js
```

### 2. Enable Caching

Already configured in firebase.json:
- Images: 2 hours
- CSS/JS: 7 days

### 3. CDN Benefits

All platforms provide CDN:
- Firebase: Global edge servers
- Netlify: Worldwide CDN
- Vercel: Edge network

### 4. Performance Budget

Keep file sizes reasonable:
- HTML: < 50 KB each
- CSS: < 100 KB total
- JS: < 200 KB total
- Images: < 500 KB each

---

## Troubleshooting Deployment

### Issue: Firebase Deploy Fails

**Error:** "Not authorized"
```bash
# Re-login
firebase logout
firebase login
```

**Error:** "Project not found"
```bash
# List projects
firebase projects:list

# Use correct project
firebase use PROJECT_ID
```

### Issue: 404 Errors

**Cause:** Routing not configured
**Solution:** Check firebase.json rewrites

### Issue: Firebase Not Connecting

**Cause:** Wrong config or CORS
**Solution:**
1. Verify firebase-config.js
2. Add domain to authorized domains
3. Check browser console

### Issue: Slow Loading

**Causes:**
- Large PDF files
- No caching
- Slow DNS

**Solutions:**
- Compress PDFs before upload
- Enable caching headers
- Use CDN (automatically enabled)

---

## Cost Considerations

### Free Tier Limits

**Firebase Hosting:**
- 10 GB storage
- 360 MB/day bandwidth
- Sufficient for 500-1000 users/day

**Firebase Firestore:**
- 1 GB storage
- 50,000 reads/day
- 20,000 writes/day
- Good for 10,000+ papers

**Firebase Storage:**
- 5 GB stored files
- 1 GB/day downloads
- ~100-200 downloads/day

### When to Upgrade

**Hosting:** When > 360 MB/day
- Pay-as-you-go: $0.15/GB

**Firestore:** When > 50,000 reads/day
- $0.06 per 100,000 reads

**Storage:** When > 1 GB/day downloads
- $0.12/GB

### Typical Costs

**Small Institution (500 students):**
- Free tier sufficient
- Cost: $0/month

**Medium (2000 students):**
- ~100,000 reads/day
- ~5 GB downloads/day
- Cost: ~$20-30/month

**Large (5000+ students):**
- ~250,000 reads/day
- ~15 GB downloads/day
- Cost: ~$50-75/month

---

## Security Checklist

Before going live:

- [ ] Firebase rules reviewed and tested
- [ ] Admin credentials secure (strong password)
- [ ] HTTPS enabled (automatic)
- [ ] Authorized domains configured
- [ ] File upload size limits enforced
- [ ] Only PDFs accepted
- [ ] Error messages don't expose sensitive info
- [ ] No API keys in public repos
- [ ] Backup strategy in place
- [ ] Monitoring alerts configured

---

## Maintenance Schedule

**Daily:**
- Monitor for errors (automatic alerts)

**Weekly:**
- Upload new papers
- Check student feedback

**Monthly:**
- Review Firebase usage
- Check performance metrics
- Backup Firestore data

**Quarterly:**
- Update documentation
- Review security
- Clean old papers if needed

**Yearly:**
- Change admin password
- Review costs and optimize
- Update copyright year

---

## Success!

Your Question Paper Portal is now live! 🎉

**Next Steps:**
1. Share URL with students
2. Train admins on upload process
3. Gather feedback
4. Iterate and improve

**Support:**
- Monitor Firebase Console
- Check error logs
- Read analytics

---

## Useful Commands

```bash
# Firebase
firebase deploy                    # Deploy everything
firebase deploy --only hosting     # Deploy only hosting
firebase hosting:channel:deploy preview  # Preview channel
firebase serve                     # Test locally
firebase projects:list             # List projects

# Git
git status                         # Check status
git add .                          # Stage all
git commit -m "message"            # Commit
git push                           # Push to remote

# Netlify
netlify deploy                     # Deploy
netlify deploy --prod              # Production
netlify open                       # Open dashboard

# Vercel
vercel                             # Deploy preview
vercel --prod                      # Production deploy
vercel ls                          # List deployments
```

---

**Deployment Complete!** 🚀

Your students can now access papers anytime, anywhere!

