const http = require('http');
const https = require('https');

const PORT = 3000;
// API Key Google Gemini
const API_KEY = 'AIzaSyAyN9uqxPotfbNI-k01yrUIqrtMQQwxHY8'; 

const server = http.createServer((req, res) => {
  // CORS configuration agar Frontend dapat menembak Backend ini
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // Handle Preflight Request
  if (req.method === 'OPTIONS') {
    res.writeHead(204);
    return res.end();
  }

  // API Generate Endpoint
  if (req.method === 'POST' && req.url === '/api/generate') {
    let body = '';
    
    req.on('data', chunk => {
      body += chunk.toString();
    });
    
    req.on('end', () => {
      try {
        const { prompt, type, style, lang } = JSON.parse(body);
        
        // Payload khusus Google Gemini API
        const googlePayload = JSON.stringify({
          contents: [{
            parts: [{
              text: `Buatkan konsep visual pendek untuk desain ${type} bergaya ${style} tentang: "${prompt}" dalam bahasa ${lang}. Fokuskan deskripsi pada layout, elemen visual, dan sebutkan minimal 2 warna utamanya.`
            }]
          }]
        });

        const options = {
          hostname: 'generativelanguage.googleapis.com',
          path: `/v1beta/models/gemini-flash-latest:generateContent?key=${API_KEY}`,
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Content-Length': Buffer.byteLength(googlePayload)
          }
        };

        const proxyReq = https.request(options, (proxyRes) => {
          let proxyData = '';
          proxyRes.on('data', chunk => proxyData += chunk);
          proxyRes.on('end', () => {
            res.writeHead(proxyRes.statusCode, { 'Content-Type': 'application/json' });
            res.end(proxyData);
          });
        });

        proxyReq.on('error', (e) => {
          console.error(e);
          res.writeHead(500);
          res.end(JSON.stringify({ error: { message: 'Gagal menghubungi Google Gemini API' } }));
        });

        proxyReq.write(googlePayload);
        proxyReq.end();

      } catch (err) {
        res.writeHead(400);
        res.end(JSON.stringify({ error: { message: 'Invalid JSON body' } }));
      }
    });
  } else {
    res.writeHead(404);
    res.end();
  }
});

server.listen(PORT, () => {
  console.log(`Backend Server VIZORA sedang berjalan!`);
  console.log(`Endpoint: http://localhost:${PORT}/api/generate`);
});
