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
      args: 'dev -p 3000',
      instances: 1,
      exec_mode: 'fork',
      env: {
        NODE_ENV: 'development',
        TZ: 'Europe/Istanbul',
      },
    },
  ],
};
