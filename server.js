require('dotenv').config();
const express = require('express');
const cors = require('cors');
const axios = require('axios');
const crypto = require('crypto');

const app = express();
app.use(cors());
app.use(express.json());

async function getToken() {
    const res = await axios.post('https://ngw.devices.sberbank.ru:9443/api/v2/oauth',
        'scope=GIGACHAT_API_PERS',
        {
            headers: {
                'Authorization': `Basic ${process.env.GIGACHAT_AUTH_KEY}`,
                'RqUID': crypto.randomUUID(),
                'Content-Type': 'application/x-www-form-urlencoded'
            },
            httpsAgent: new (require('https').Agent)({ rejectUnauthorized: false })
        }
    );
    return res.data.access_token;
}

app.post('/api/chat', async (req, res) => {
    try {
        const token = await getToken();
        const response = await axios.post('https://api.giga.chat/v1/chat/completions', {
            model: 'GigaChat-2',
            messages: [{ role: 'user', content: req.body.message }]
        }, {
            headers: { 'Authorization': `Bearer ${token}` },
            httpsAgent: new (require('https').Agent)({ rejectUnauthorized: false })
        });
        res.json({ reply: response.data.choices[0].message.content });
    } catch (e) {
        console.error(e.response?.data || e.message);
        res.status(500).json({ error: 'Ошибка сервера' });
    }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Сервер запущен на порту ${PORT}`));