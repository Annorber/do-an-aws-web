module.exports = {
  apps: [
    {
      name: 'cinescale-cinema',
      // Principle #3: Runs the lightweight standalone bundle directly
      script: 'server.js',
      cwd: '/var/www/cinescale/.next/standalone',
      instances: 1,
      autorestart: true,
      watch: false,
      max_memory_restart: '800M',
      env: {
        NODE_ENV: 'production',
        PORT: 3000,
      },
    },
  ],
};
