import express from 'express';
import cors from 'cors';
import morgan from 'morgan';
import * as dotenv from 'dotenv';
import chokidar from 'chokidar';
import path from 'path';
import { RuleEngine } from './engine/engine';
import ruleRoutes from './routes/rules';
import logRoutes from './routes/logs';
import systemRoutes from './routes/system';

dotenv.config();

const app = express();
const port = process.env.PORT || 8000;
const watchDir = process.env.WATCH_DIR || path.join(__dirname, '../watch/input');

// Middleware
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Routes
app.use('/api/rules', ruleRoutes);
app.use('/api/logs', logRoutes);
app.use('/api/system', systemRoutes);

// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date() });
});

// Initialize Rule Engine and Watcher
const engine = new RuleEngine();
const watcher = chokidar.watch(watchDir, {
    persistent: true,
    ignoreInitial: true,
});

watcher.on('add', (filePath) => {
    console.log(`File added: ${filePath}`);
    engine.processFile({ event: 'add', filePath });
});

watcher.on('change', (filePath) => {
    console.log(`File changed: ${filePath}`);
    engine.processFile({ event: 'change', filePath });
});

app.listen(port, () => {
    console.log(`Server is running on http://localhost:${port}`);
    console.log(`Watching directory: ${watchDir}`);
});
