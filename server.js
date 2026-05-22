const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();

app.use(cors({
    origin: '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// เชื่อมต่อฐานข้อมูล mutelu_shop
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', 
    database: 'mutelu_shop'
});

db.connect((err) => {
    if (err) console.error('❌ [MySQL Error]:', err.message);
    else console.log('✅ [Database]: เชื่อมต่อฐานข้อมูลสำเร็จ!');
});

// === API LOGIN ===
app.post('/api/login', (req, res) => {
    const { username, password } = req.body;
    const sql = 'SELECT * FROM users WHERE username = ? AND password = ?';
    db.query(sql, [username, password], (err, results) => {
        if (err) return res.status(500).json({ success: false, error: err.message });
        if (results.length > 0) {
            res.json({ success: true, message: 'เข้าสู่ระบบสำเร็จ', user: results[0].username });
        } else {
            res.status(401).json({ success: false, message: 'Username หรือ Password ไม่ถูกต้อง' });
        }
    });
});

// === API LIPSTICKS ===
// 1. ดึงข้อมูลสินค้า (รองรับ image_url)
app.get('/api/lipsticks', (req, res) => {
    const sql = 'SELECT id, name, color_code, price, stock, lucky_day AS amulet_day, amulet_type AS benefit, image_url FROM lipsticks';
    db.query(sql, (err, results) => {
        if (err) return res.status(500).send(err);
        res.json(results);
    });
});

// 2. เพิ่มสินค้า
app.post('/api/lipsticks', (req, res) => {
    const { name, color_code, price, stock, amulet_day, benefit, image_url } = req.body;
    const sql = 'INSERT INTO lipsticks (name, color_code, price, stock, lucky_day, amulet_type, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)';
    db.query(sql, [name, color_code, price, stock, amulet_day, benefit, image_url], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json({ message: 'เพิ่มข้อมูลสำเร็จ!', id: result.insertId });
    });
});

// 3. แก้ไขสินค้า
app.put('/api/lipsticks/:id', (req, res) => {
    const { id } = req.params;
    const { name, color_code, price, stock, amulet_day, benefit, image_url } = req.body;
    const sql = 'UPDATE lipsticks SET name=?, color_code=?, price=?, stock=?, lucky_day=?, amulet_type=?, image_url=? WHERE id=?';
    db.query(sql, [name, color_code, price, stock, amulet_day, benefit, image_url, id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json({ message: 'อัปเดตข้อมูลสำเร็จ!' });
    });
});

// 4. ลบสินค้า
app.delete('/api/lipsticks/:id', (req, res) => {
    const { id } = req.params;
    db.query('DELETE FROM lipsticks WHERE id = ?', [id], (err, result) => {
        if (err) return res.status(500).send(err);
        res.json({ message: 'ลบข้อมูลสำเร็จ!' });
    });
});

app.listen(5000, () => console.log('🚀 Server running on port 5000'));