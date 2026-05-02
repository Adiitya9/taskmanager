# TaskFlow Deployment on Railway

## Live Deployment Steps

### 1. Prepare MongoDB Atlas
```
1. Go to https://www.mongodb.com/cloud/atlas
2. Create a free cluster
3. Create a database user
4. Get connection string:
   mongodb+srv://username:password@cluster.mongodb.net/taskflow
```

### 2. Prepare GitHub Repository
```bash
# Initialize git
git init
git add .
git commit -m "TaskFlow: Initial deployment"

# Create GitHub repo and push
git remote add origin https://github.com/yourusername/taskflow.git
git branch -M main
git push -u origin main
```

### 3. Deploy on Railway

Visit: https://railway.app

**Step-by-step:**
1. Click "Create New Project"
2. Select "Deploy from GitHub repo"
3. Connect your GitHub account
4. Select taskflow repository
5. Railway detects the root Node.js project
6. Set environment variables:

```
PORT=5000
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:password@cluster.mongodb.net/taskflow
JWT_SECRET=use_a_strong_random_string_here
FRONTEND_URL=https://your-app.up.railway.app
```

7. Click Deploy
8. Railway builds the frontend, starts the Express server, and generates a live URL

TaskFlow is configured to deploy as one Railway service:
- `npm install` installs backend and frontend dependencies
- `npm run build` builds the React frontend
- `npm start` launches the backend, which serves the built frontend in production

### 4. Deploy Frontend Separately (Optional - Use Vercel/Netlify)

**Vercel:**
```bash
npm i -g vercel
vercel
```

Set environment variable:
```
REACT_APP_API_URL=https://taskflow-backend-prod.railway.app/api
```

**Alternative - Netlify:**
```bash
npm install -g netlify-cli
netlify deploy --prod
```

### 5. Verify Deployment

```bash
# Test backend
curl https://your-railway-url/api/health

# Test frontend
Visit https://your-railway-url
```

### 6. Configure CORS

If you use the single-service Railway deployment, set:
```env
FRONTEND_URL=https://your-app.up.railway.app
```

If you deploy the frontend separately, set `FRONTEND_URL` to that frontend domain instead.

## Environment Variables Checklist

- [ ] MONGODB_URI - MongoDB Atlas connection string
- [ ] JWT_SECRET - Strong random string (min 32 chars)
- [ ] NODE_ENV - Set to "production"
- [ ] FRONTEND_URL - Railway app URL, or your separately deployed frontend URL
- [ ] PORT - Set to 5000 (Railway default)

## Health Check

```bash
# Backend health
GET /api/health

# Should return:
{
  "status": "ok"
}
```

## Database Backup

MongoDB Atlas automatically backs up data daily.

To export data:
```bash
mongodump --uri="mongodb+srv://user:password@cluster.mongodb.net/taskflow"
```

## Monitoring

On Railway dashboard:
- View logs in real-time
- Monitor CPU/Memory usage
- Check deployment history
- View environment variables

## Troubleshooting Railway Deployment

### Issue: Build fails
**Solution:** 
- Check Node.js version
- Verify package.json exists
- Review build logs on Railway

### Issue: Connection timeout
**Solution:**
- Verify MongoDB URI
- Check IP whitelist on MongoDB Atlas
- Restart deployment

### Issue: Environmental variables not loaded
**Solution:**
- Railway restarts after variable update
- Wait 30 seconds for rebuild
- Check in deployment logs

## Custom Domain (Optional)

1. Go to Railway project settings
2. Click "Domains"
3. Add custom domain (requires DNS setup)
4. Update CORS settings

## Cost

- Railway: Free tier available (512MB RAM)
- MongoDB Atlas: Free tier available
- Vercel: Free tier available
- Custom domain: ~$10-15/year

## Post-Deployment

✅ Verify all features work
✅ Test user registration
✅ Test project creation
✅ Test task management
✅ Check analytics dashboard
✅ Test team management
✅ Monitor logs for errors

## Live URLs Format

- Combined app: https://taskflow-production.up.railway.app
- Optional separate frontend: https://taskflow-frontend.vercel.app
- Database: MongoDB Atlas (private)

---

Your app is now live! 🎉
