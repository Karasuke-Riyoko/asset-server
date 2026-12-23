import { bootstrap, VendureConfig } from '@vendure/core';
import { AssetServerPlugin } from '@vendure/asset-server-plugin';
import path from 'path';
import express from 'express';
import fs from 'fs';
import { createProxyMiddleware } from 'http-proxy-middleware';

const assetDir = "/app/assets";

const config: VendureConfig = {
  apiOptions: {
    port: 3001,
    hostname: '0.0.0.0',
    adminApiPath: 'disabled-admin-api',
    shopApiPath: 'disabled-shop-api',
  },
  authOptions: {
    tokenMethod: 'bearer',
    requireVerification: false,
    disableAuth: true
  },
  dbConnectionOptions: {
    type: 'sqlite',
    synchronize: false,
    logging: false,
    database: path.join('data', 'vendure.sqlite'),
  },
  paymentOptions: {
    paymentMethodHandlers: [],
  },
  plugins: [
    AssetServerPlugin.init({
      route: 'assets',
      assetUploadDir: assetDir,
    }),
  ],
};

// Express app (port 3000)
const app = express();

// Homepage with asset links
app.get('/', (_req, res) => {
  const files = fs.readdirSync(assetDir);
  const links = files.map(f => `<li><a href="/assets/${f}">${f}</a></li>`).join('');
  res.send(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>Internal Asset Server</title>
      <style>
        body {
          background-color: #f8f9fa;
          font-family: 'Segoe UI', sans-serif;
          margin: 0;
          padding: 0;
        }
        .container {
          max-width: 720px;
          margin: 60px auto;
          background: white;
          padding: 40px;
          border-radius: 16px;
          box-shadow: 0 0 25px rgba(0, 0, 0, 0.05);
        }
        h1 {
          margin-bottom: 20px;
          font-size: 2rem;
          color: #343a40;
        }
        ul {
          list-style: none;
          padding: 0;
        }
        li {
          padding: 8px 0;
          border-bottom: 1px solid #dee2e6;
        }
        a {
          text-decoration: none;
          color: #007bff;
          font-weight: 500;
        }
        a:hover {
          text-decoration: underline;
        }
        .footer {
          margin-top: 30px;
          font-size: 0.9rem;
          color: #6c757d;
          text-align: center;
        }
      </style>
    </head>
    <body>
      <div class="container">
        <h1>Internal Asset Server</h1>
        <p>Available files:</p>
        <ul>${links}</ul>
        <div class="footer">Asset delivery for internal use only</div>
      </div>
    </body>
    </html>
  `);
});

// Proxy /assets to Vendure server (port 3001)
app.use('/assets', createProxyMiddleware({
  target: 'http://127.0.0.1:3001',
  changeOrigin: true,
  pathRewrite: { '^/assets': '/assets' },
}));

// Bootstrap both
(async () => {
  await bootstrap(config); // Vendure runs at port 3001
  app.listen(80, () => {
    console.log('Express server running at http://localhost:80');
  });
})();

