const express = require('express');
const router = express.Router();
const User = require('../models/User');
const authMiddleware = require('../middleware/authMiddleware');

// @route GET /api/users/:id
// Get public profile
router.get('/:id', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.params.id).select('-password -email'); // Don't expose email or password
        if (!user) return res.status(404).json({ message: 'Usuario no encontrado' });
        res.json(user);
    } catch (err) {
        console.error(err.message);
        if (err.kind === 'ObjectId') return res.status(404).json({ message: 'Usuario no encontrado' });
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// @route PUT /api/users/profile
// Update my profile
router.put('/profile', authMiddleware, async (req, res) => {
    try {
        const { username, firstName, lastName, bio, hobbies, photoURL } = req.body;

        if (username) {
            let existingUser = await User.findOne({ username });
            if (existingUser && existingUser.id !== req.user.id) {
                return res.status(400).json({ message: 'El nombre de usuario ya está en uso' });
            }
        }

        const updateFields = {};
        if (username) updateFields.username = username;
        if (firstName !== undefined) updateFields.firstName = firstName;
        if (lastName !== undefined) updateFields.lastName = lastName;
        if (bio !== undefined) updateFields.bio = bio;
        if (hobbies) updateFields.hobbies = hobbies;
        if (photoURL !== undefined) updateFields.photoURL = photoURL;

        const user = await User.findByIdAndUpdate(
            req.user.id,
            { $set: updateFields },
            { new: true }
        ).select('-password');

        res.json(user);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

module.exports = router;
