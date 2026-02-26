const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true }, // Hasheada
    username: { type: String, required: true, unique: true },
    age: { type: Number },
    sex: { type: String, enum: ['Hombre', 'Mujer', 'Otro'], default: 'Otro' },
    firstName: { type: String, default: '' },
    lastName: { type: String, default: '' },
    bio: { type: String, default: '¡Hola! Soy nuevo en Yavoy.' },
    hobbies: { type: [String], default: [] },
    photoURL: { type: String, default: null }
}, {
    timestamps: true // Añade createdAt y updatedAt
});

module.exports = mongoose.model('User', userSchema);
