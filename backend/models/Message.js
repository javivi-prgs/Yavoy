const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
    planId: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', required: true },
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    senderName: { type: String, required: true },
    text: { type: String, required: true }
}, {
    timestamps: true // Para ordenar por createdAt
});

module.exports = mongoose.model('Message', messageSchema);
