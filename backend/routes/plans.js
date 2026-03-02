const express = require('express');
const router = express.Router();
const Plan = require('../models/Plan');
const Message = require('../models/Message');
const authMiddleware = require('../middleware/authMiddleware');

// @route GET /api/plans
// Get all plans
router.get('/', authMiddleware, async (req, res) => {
    try {
        const plans = await Plan.find().sort({ createdAt: -1 });
        res.json(plans);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// @route POST /api/plans
// Create a plan
router.post('/', authMiddleware, async (req, res) => {
    try {
        const { title, description, location, date, category, maxParticipants } = req.body;

        const newPlan = new Plan({
            title,
            description,
            location,
            date,
            category,
            maxParticipants,
            createdBy: req.user.id,
            creatorName: req.user.username,
            participants: [req.user.id]
        });

        const plan = await newPlan.save();
        res.json(plan);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// @route PUT /api/plans/:id/join
// Toggle participate in a plan
router.put('/:id/join', authMiddleware, async (req, res) => {
    try {
        const plan = await Plan.findById(req.params.id);
        if (!plan) return res.status(404).json({ message: 'Plan no encontrado' });

        if (plan.participants.includes(req.user.id)) {
            // Leave plan
            plan.participants = plan.participants.filter(p => p.toString() !== req.user.id);

            if (plan.participants.length === 0) {
                // If empty, delete it
                await Plan.findByIdAndDelete(req.params.id);
                await Message.deleteMany({ planId: req.params.id });
                return res.json({ message: 'Plan eliminado porque ya no quedan participantes', deleted: true });
            } else if (plan.createdBy.toString() === req.user.id) {
                // Pass creation to another user
                plan.createdBy = plan.participants[0];
                // Simple creatorName change for now, ideally fetch the new user's username
                plan.creatorName = "Nuevo Organizador";
            }

            const updatedPlan = await plan.save();
            return res.json(updatedPlan);
        }

        // Join plan
        if (plan.maxParticipants && plan.participants.length >= plan.maxParticipants) {
            return res.status(400).json({ message: 'El plan está completo' });
        }

        plan.participants.push(req.user.id);
        const updatedPlan = await plan.save();
        res.json(updatedPlan);

    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// @route DELETE /api/plans/:id
// Delete a plan
router.delete('/:id', authMiddleware, async (req, res) => {
    try {
        const plan = await Plan.findById(req.params.id);
        if (!plan) return res.status(404).json({ message: 'Plan no encontrado' });

        if (plan.createdBy.toString() !== req.user.id) {
            return res.status(401).json({ message: 'Usuario no autorizado' });
        }

        await Plan.findByIdAndDelete(req.params.id);
        await Message.deleteMany({ planId: req.params.id });

        res.json({ message: 'Plan eliminado' });
    } catch (err) {
        console.error(err.message);
        if (err.name === 'CastError') {
            return res.status(404).json({ message: 'Plan no encontrado' });
        }
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// ----- PLAN MESSAGES -----

// @route GET /api/plans/:id/messages
router.get('/:id/messages', authMiddleware, async (req, res) => {
    try {
        const messages = await Message.find({ planId: req.params.id }).sort({ createdAt: 1 });
        res.json(messages);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

// @route POST /api/plans/:id/messages
router.post('/:id/messages', authMiddleware, async (req, res) => {
    try {
        const { text } = req.body;
        if (!text || !text.trim()) {
            return res.status(400).json({ message: 'El mensaje no puede estar vacío' });
        }

        const newMessage = new Message({
            planId: req.params.id,
            senderId: req.user.id,
            senderName: req.user.username,
            text
        });

        const msg = await newMessage.save();
        res.json(msg);
    } catch (err) {
        console.error(err.message);
        res.status(500).json({ message: 'Error en el servidor' });
    }
});

module.exports = router;
