# ProERP Deployment Guide

This guide covers different deployment options for the ProERP system.

## 🚀 Quick Start with Docker

### Prerequisites
- Docker and Docker Compose installed
- At least 4GB RAM available
- 10GB free disk space

### 1. Clone and Setup
```bash
git clone https://github.com/your-username/proerp.git
cd proerp
```

### 2. Environment Configuration
```bash
cp .env.example .env.local
```

Update the environment variables in `.env.local`:
```env
DATABASE_URL="mysql://proerp:proerppassword@mysql:3306/proerp_saas"
JWT_SECRET="your-super-secret-jwt-key"
NEXTAUTH_SECRET="your-nextauth-secret"
```

### 3. Start Services
```bash
docker-compose up -d
```

### 4. Initialize Database
```bash
# Generate Prisma client
docker-compose exec app npx prisma generate

# Push database schema
docker-compose exec app npx prisma db push

# Seed sample data (optional)
docker-compose exec app npm run db:seed
```

### 5. Access Application
- **Application**: http://localhost:3000
- **Database Admin**: http://localhost:8080 (Adminer)

## 🌐 Production Deployment

### Option 1: Vercel (Recommended for Next.js)

1. **Prepare Database**
   - Set up MySQL database (PlanetScale, AWS RDS, etc.)
   - Update `DATABASE_URL` in environment variables

2. **Deploy to Vercel**
   ```bash
   npm install -g vercel
   vercel login
   vercel --prod
   ```

3. **Environment Variables**
   Set these in Vercel dashboard:
   ```
   DATABASE_URL=your-production-database-url
   JWT_SECRET=your-production-jwt-secret
   NEXTAUTH_SECRET=your-production-nextauth-secret
   NEXTAUTH_URL=https://your-domain.vercel.app
   ```

### Option 2: AWS Deployment

#### Infrastructure Setup
1. **RDS MySQL Database**
   - Create MySQL 8.0 instance
   - Configure security groups
   - Note connection details

2. **EC2 Instance**
   - Launch Ubuntu 20.04 LTS
   - Install Docker and Docker Compose
   - Configure security groups (ports 80, 443, 22)

3. **S3 Bucket** (for file uploads)
   - Create bucket for file storage
   - Configure IAM permissions

#### Application Deployment
```bash
# On EC2 instance
git clone https://github.com/your-username/proerp.git
cd proerp

# Configure environment
cp .env.example .env.production
# Update with production values

# Deploy with Docker
docker-compose -f docker-compose.prod.yml up -d
```

### Option 3: Google Cloud Platform

1. **Cloud SQL MySQL**
   ```bash
   gcloud sql instances create proerp-db \
     --database-version=MYSQL_8_0 \
     --tier=db-n1-standard-1 \
     --region=us-central1
   ```

2. **Cloud Run Deployment**
   ```bash
   # Build and push to Container Registry
   gcloud builds submit --tag gcr.io/PROJECT-ID/proerp

   # Deploy to Cloud Run
   gcloud run deploy proerp \
     --image gcr.io/PROJECT-ID/proerp \
     --platform managed \
     --region us-central1 \
     --allow-unauthenticated
   ```

## 🔧 Manual Deployment

### Prerequisites
- Node.js 18+
- MySQL 8.0+
- PM2 (for process management)

### Steps
1. **Server Setup**
   ```bash
   # Install Node.js
   curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
   sudo apt-get install -y nodejs

   # Install PM2
   npm install -g pm2

   # Install MySQL
   sudo apt update
   sudo apt install mysql-server
   ```

2. **Application Setup**
   ```bash
   git clone https://github.com/your-username/proerp.git
   cd proerp
   npm install
   npm run build
   ```

3. **Database Setup**
   ```bash
   # Create database
   mysql -u root -p
   CREATE DATABASE proerp_saas;
   CREATE USER 'proerp'@'localhost' IDENTIFIED BY 'secure_password';
   GRANT ALL PRIVILEGES ON proerp_saas.* TO 'proerp'@'localhost';
   FLUSH PRIVILEGES;
   EXIT;

   # Initialize schema
   npx prisma db push
   npm run db:seed
   ```

4. **Start Application**
   ```bash
   pm2 start npm --name "proerp" -- start
   pm2 startup
   pm2 save
   ```

## 🔒 Security Considerations

### Environment Variables
Never commit sensitive data. Use environment-specific files:
- `.env.local` - Development
- `.env.production` - Production
- `.env.staging` - Staging

### Database Security
- Use strong passwords
- Enable SSL connections
- Restrict network access
- Regular backups
- Monitor access logs

### Application Security
- Keep dependencies updated
- Use HTTPS in production
- Implement rate limiting
- Regular security audits
- Monitor error logs

## 📊 Monitoring & Maintenance

### Health Checks
```bash
# Application health
curl http://localhost:3000/api/health

# Database connection
npx prisma db pull
```

### Backup Strategy
```bash
# Database backup
mysqldump -u proerp -p proerp_saas > backup_$(date +%Y%m%d).sql

# Automated backup script
#!/bin/bash
BACKUP_DIR="/backups"
DATE=$(date +%Y%m%d_%H%M%S)
mysqldump -u proerp -p proerp_saas > $BACKUP_DIR/proerp_$DATE.sql
find $BACKUP_DIR -name "proerp_*.sql" -mtime +7 -delete
```

### Log Management
```bash
# PM2 logs
pm2 logs proerp

# Docker logs
docker-compose logs -f app

# System logs
tail -f /var/log/nginx/access.log
```

## 🚀 Performance Optimization

### Database Optimization
- Add proper indexes
- Optimize queries
- Use connection pooling
- Regular maintenance

### Application Optimization
- Enable caching
- Optimize images
- Use CDN
- Implement compression

### Infrastructure Optimization
- Load balancing
- Auto-scaling
- Database replicas
- Monitoring alerts

## 🔄 CI/CD Pipeline

### GitHub Actions Example
```yaml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Setup Node.js
        uses: actions/setup-node@v2
        with:
          node-version: '18'
          
      - name: Install dependencies
        run: npm ci
        
      - name: Run tests
        run: npm test
        
      - name: Build application
        run: npm run build
        
      - name: Deploy to server
        run: |
          # Your deployment script here
```

## 📞 Support

For deployment issues:
- Check logs first
- Review environment variables
- Verify database connectivity
- Contact support: support@proerp.com

## 📚 Additional Resources

- [Next.js Deployment](https://nextjs.org/docs/deployment)
- [Prisma Deployment](https://www.prisma.io/docs/guides/deployment)
- [Docker Best Practices](https://docs.docker.com/develop/dev-best-practices/)
- [MySQL Performance Tuning](https://dev.mysql.com/doc/refman/8.0/en/optimization.html)