// backend/server.js

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const Denetim = require('./models/Denetim'); // Yeni eklenen satır

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware (Ortak yazılımlar)
app.use(cors());
app.use(bodyParser.json({ limit: '50mb' })); // Fotoğraflar için boyutu artırıyoruz

// MongoDB bağlantısı
const mongoURI = 'mongodb+srv://edyakampus2:Kal-2023*Edya@kalitekontrol.ouqtck4.mongodb.net/?retryWrites=true&w=majority&appName=KaliteKontrol';
mongoose.connect(mongoURI, {
    useNewUrlParser: true,
    useUnifiedTopology: true
})
.then(() => console.log('MongoDB bağlantısı başarılı.'))
.catch(err => console.error('MongoDB bağlantı hatası:', err));

// Yeni denetim verisini kaydetmek için API uç noktası
app.post('/api/denetimler', async (req, res) => {
    try {
        console.log('Gelen veri:', req.body); // Hata ayıklama için eklendi
        const yeniDenetim = new Denetim(req.body);
        await yeniDenetim.validate(); // Veriyi kaydetmeden önce şemaya göre doğrular
        await yeniDenetim.save();
        res.status(201).json({ message: 'Denetim verisi başarıyla kaydedildi.', data: yeniDenetim });
    } catch (error) {
        // Hata türüne göre daha detaylı loglama yapalım
        if (error.name === 'ValidationError') {
            console.error('Şema doğrulama hatası:', error.message);
            res.status(400).json({ message: 'Gönderilen veri, şemaya uygun değil.', error: error.message });
        } else {
            console.error('Veri kaydedilirken hata oluştu:', error);
            res.status(500).json({ message: 'Veri kaydedilirken bir hata oluştu.', error: error.message });
        }
    }
});

// Tüm denetim verilerini getirmek için API uç noktası
app.get('/api/denetimler', async (req, res) => {
    try {
        const denetimler = await Denetim.find();
        res.status(200).json({ data: denetimler });
    } catch (error) {
        console.error('Veriler getirilirken hata oluştu:', error);
        res.status(500).json({ message: 'Veriler getirilirken bir hata oluştu.', error: error.message });
    }
});

// backend/server.js

// Denetim verilerinin özeti için API uç noktası
app.get('/api/dashboard', async (req, res) => {
    try {
        const denetimler = await Denetim.find();

        // Olası hata durumlarının sayımı
        const hatalar = {};
        const fotograflar = [];

        denetimler.forEach(denetim => {
            denetim.formData.forEach(madde => {
                if (madde.durum === 'Uygun Değil') {
                    if (hatalar[madde.metin]) {
                        hatalar[madde.metin]++;
                    } else {
                        hatalar[madde.metin] = 1;
                    }
                    if (madde.foto) {
                        fotograflar.push({
                            madde: madde.metin,
                            not: madde.not,
                            foto: madde.foto,
                            tarih: denetim.tarih
                        });
                    }
                }
            });
        });

        res.status(200).json({
            data: denetimler,
            ozet: {
                toplamDenetim: denetimler.length,
                hataSayilari: hatalar,
                hataFotograflari: fotograflar
            }
        });

    } catch (error) {
        console.error('Dashboard verileri getirilirken hata oluştu:', error);
        res.status(500).json({ message: 'Dashboard verileri getirilirken bir hata oluştu.', error: error.message });
    }
});

// Sunucuyu başlat
app.listen(PORT, () => {
    console.log(`Sunucu http://localhost:${PORT} adresinde çalışıyor.`);
});