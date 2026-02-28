const express = require('express');
const cors = require('cors');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static('public'));

const dataDir = path.join(__dirname, 'data');
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir);
}

const configPath = path.join(dataDir, 'config.json');
const productsPath = path.join(dataDir, 'products.json');

// Config Endpoints
app.get('/api/config', (req, res) => {
  if (!fs.existsSync(configPath)) return res.json({});
  const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
  res.json(config);
});

app.post('/api/config', (req, res) => {
  fs.writeFileSync(configPath, JSON.stringify(req.body, null, 2));
  res.json({ success: true });
});

// Products Endpoints
app.get('/api/products', (req, res) => {
  if (!fs.existsSync(productsPath)) return res.json([]);
  const products = JSON.parse(fs.readFileSync(productsPath, 'utf8'));
  res.json(products);
});

app.post('/api/products', (req, res) => {
  fs.writeFileSync(productsPath, JSON.stringify(req.body, null, 2));
  res.json({ success: true });
});

// Upload Endpoint
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'public', 'uploads');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});

const upload = multer({ storage });
app.post('/api/upload', upload.single('image'), (req, res) => {
  if (req.file) {
    res.json({ url: `/uploads/${req.file.filename}` });
  } else {
    res.status(400).json({ error: 'No file uploaded' });
  }
});

app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});
