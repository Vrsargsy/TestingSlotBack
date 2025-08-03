const express = require('express');
const fs = require('fs');
const cors = require('cors');
const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

const DB_FILE = './users.json';

// Функция загрузки базы данных
function loadDB() {
  if (!fs.existsSync(DB_FILE)) return {};
  const raw = fs.readFileSync(DB_FILE);
  return JSON.parse(raw);
}

// Функция сохранения базы данных
function saveDB(data) {
  fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

// Получить баланс по токену
app.get('/get_balance', (req, res) => {
  const { token } = req.query;
  const db = loadDB();
  if (!token || !db[token]) return res.status(400).json({ error: 'Invalid token' });
  res.json({ balance: db[token].balance });
});

// Спин слота
app.post('/spin', (req, res) => {
  const { token } = req.query;
  const db = loadDB();
  if (!token || !db[token]) return res.status(400).json({ error: 'Invalid token' });

  if (db[token].balance < 10) return res.status(403).json({ error: 'Insufficient funds' });

  db[token].balance -= 10;

  const symbols = ['🍒', '🍋', '🔔', '🍇', '💎'];
  const resultArr = [
    symbols[Math.floor(Math.random() * symbols.length)],
    symbols[Math.floor(Math.random() * symbols.length)],
    symbols[Math.floor(Math.random() * symbols.length)]
  ];
  const result = resultArr.join('');

  // Простая логика выигрыша
  if (resultArr[0] === resultArr[1] && resultArr[1] === resultArr[2]) {
    db[token].balance += 100;
  }

  saveDB(db);
  res.json({ result, newBalance: db[token].balance });
});

// Запуск сервера
app.listen(PORT, () => console.log(`SilenSlots backend running on port ${PORT}`));