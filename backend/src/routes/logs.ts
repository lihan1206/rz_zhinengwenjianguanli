import { Router } from 'express';
import { PrismaClient } from '@prisma/client';

const router = Router();
const prisma = new PrismaClient();

// Get execution logs
router.get('/', async (req, res) => {
    try {
        const logs = await prisma.executionLog.findMany({
            include: { rule: true },
            orderBy: { timestamp: 'desc' },
            take: 100 // Limit to last 100 logs
        });
        res.json(logs);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Clear logs
router.delete('/', async (req, res) => {
    try {
        await prisma.executionLog.deleteMany();
        res.status(204).send();
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
