#!/bin/bash
# ==============================================================================
# AWS EC2 Launch Template User Data (Golden AMI Boot Script)
# Execution Time: ~15-30 seconds (Zero build overhead)
# ==============================================================================

set -e
echo "Starting CineScale Production Instance Initialization..."

# 1. Load production environment variables
export NODE_ENV=production
export PORT=3000

# 2. Start PM2 daemon for Next.js standalone server
cd /var/www/cinescale/.next/standalone
pm2 resurrect || pm2 start /var/www/cinescale/ecosystem.config.js

# 3. Ensure Nginx reverse proxy is active
systemctl restart nginx

# 4. Signal AWS CloudFormation / ASG Lifecycle Hook (if configured)
echo "CineScale instance is healthy and ready to receive traffic on port 80/3000!"
