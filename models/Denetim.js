// backend/models/Denetim.js

const mongoose = require('mongoose');

const denetimSchema = new mongoose.Schema({
    tarih: {
        type: Date,
        default: Date.now
    },
    konum: {
        latitude: Number,
        longitude: Number
    },
    formData: [{
        id: Number,
        metin: String,
        durum: String,
        not: String,
        foto: String // Fotoğrafın Base64 verisi olarak saklanacak
    }],
    createdAt: {
        type: Date,
        default: Date.now
    }
});

const Denetim = mongoose.model('Denetim', denetimSchema);

module.exports = Denetim;