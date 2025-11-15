module.exports = {
  apps: [
    {
      name: 'yedekparca-backend',
      cwd: '/var/yedekparca/server',
      script: 'dist/src/main.js',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'production',
        TZ: 'Europe/Istanbul',
      },
    },
    {
      name: 'yedekparca-frontend',
      cwd: '/var/yedekparca/client',
      script: 'node_modules/next/dist/bin/next',
      args: 'start -p 3000', // Production mode - RAM kullanımını düşürür
      instances: 1,
      exec_mode: 'fork',
      max_memory_restart: '1.5G', // Production'da daha az RAM kullanır
      env: {
        NODE_ENV: 'production', // Production mode
        TZ: 'Europe/Istanbul',
        NODE_OPTIONS: '--max-old-space-size=1536', // Node.js memory limit (1.5GB)
        // Next.js build için webpack kullan (config'de webpack var)
        NEXT_PRIVATE_STANDALONE: 'true', // Standalone build için
      },
    },
  ],
};
