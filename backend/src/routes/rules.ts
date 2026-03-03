import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Get all rules
router.get('/', async (req, res) => {
    try {
        const rules = await prisma.rule.findMany({
            include: { conditions: true, actions: true },
            orderBy: { createdAt: 'desc' }
        });
        res.json(rules);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Create a rule
router.post('/', async (req, res) => {
    const { name, description, conditions, actions } = req.body;
    try {
        const rule = await prisma.rule.create({
            data: {
                name,
                description,
                conditions: {
                    create: conditions
                },
                actions: {
                    create: actions
                }
            },
            include: { conditions: true, actions: true }
        });
        res.status(201).json(rule);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Update a rule
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { name, description, isActive, conditions, actions } = req.body;
    try {
        // Basic implementation: delete old associations and create new ones for simplicity
        // A better way would be to sync them, but for a prototype this works.
        await prisma.condition.deleteMany({ where: { ruleId: id } });
        await prisma.action.deleteMany({ where: { ruleId: id } });

        const rule = await prisma.rule.update({
            where: { id },
            data: {
                name,
                description,
                isActive,
                conditions: {
                    create: conditions
                },
                actions: {
                    create: actions
                }
            },
            include: { conditions: true, actions: true }
        });
        res.json(rule);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Delete a rule
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        await prisma.rule.delete({ where: { id } });
        res.status(204).send();
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Toggle rule status
router.patch('/:id/toggle', async (req, res) => {
    const { id } = req.params;
    try {
        const current = await prisma.rule.findUnique({ where: { id } });
        if (!current) return res.status(404).json({ error: 'Rule not found' });

        const rule = await prisma.rule.update({
            where: { id },
            data: { isActive: !current.isActive }
        });
        res.json(rule);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
