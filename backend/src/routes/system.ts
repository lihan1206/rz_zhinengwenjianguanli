import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { exec } from 'child_process';
import path from 'path';

const router = Router();
const prisma = new PrismaClient();

// Get system status
router.get('/status', async (req, res) => {
    try {
        await prisma.$queryRaw`SELECT 1`;
        res.json({ status: 'ok', db: 'connected', uptime: process.uptime() });
    } catch (error: any) {
        res.status(500).json({ status: 'error', db: 'disconnected', error: error.message });
    }
});

// Reset database (Clear and re-seed)
router.post('/reset', async (req, res) => {
    try {
        // Clear all data
        await prisma.executionLog.deleteMany();
        await prisma.condition.deleteMany();
        await prisma.action.deleteMany();
        await prisma.rule.deleteMany();

        // Run seed script (assuming compiled dist/seed.js exists in container)
        // Or just respond and let the frontend show it is cleared.
        // For a more robust "Reset", we use the seed logic.
        
        exec('node dist/seed.js', (error, stdout, stderr) => {
            if (error) {
                console.error('Seed execution failed:', error);
                return res.status(500).json({ error: 'Reset failed during seeding' });
            }
            res.json({ message: 'System reset and re-seeded successfully' });
        });
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

export default router;
