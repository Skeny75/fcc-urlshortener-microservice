require('dotenv').config();
const express = require('express');
const cors = require('cors');
const dns = require('dns');
const { URL } = require('url');
const app = express();

const port = process.env.PORT || 3000;

app.set('trust proxy', true);
app.use(cors());
app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use('/public', express.static(`${process.cwd()}/public`));

const urls = new Map();
let nextId = 1;

app.get('/', function (req, res) {
  res.sendFile(process.cwd() + '/views/index.html');
});

app.get('/api/hello', function (req, res) {
  res.json({ greeting: 'hello API' });
});

app.post('/api/shorturl', function (req, res) {
  const inputUrl = req.body.url;

  let parsed;
  try {
    parsed = new URL(inputUrl);
  } catch (err) {
    return res.json({ error: 'invalid url' });
  }

  if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
    return res.json({ error: 'invalid url' });
  }

  dns.lookup(parsed.hostname, function (err) {
    if (err) {
      return res.json({ error: 'invalid url' });
    }

    const shortUrl = nextId++;
    urls.set(shortUrl, inputUrl);

    res.json({
      original_url: inputUrl,
      short_url: shortUrl
    });
  });
});

app.get('/api/shorturl/:short_url', function (req, res) {
  const id = Number(req.params.short_url);
  const originalUrl = urls.get(id);

  if (!originalUrl) {
    return res.json({ error: 'No short URL found for the given input' });
  }

  res.redirect(originalUrl);
});

app.listen(port, function () {
  console.log(`Listening on port ${port}`);
});
