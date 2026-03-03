import { PrismaClient, Rule, Condition, Action } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
// using standard fs/path 

const prisma = new PrismaClient();

export interface FileEvent {
    event: 'add' | 'change' | 'unlink';
    filePath: string;
}

export class RuleEngine {
    async processFile(event: FileEvent) {
        if (event.event === 'unlink') return; // Skip deletion events for now

        const fileName = path.basename(event.filePath);
        const fileExt = path.extname(event.filePath).toLowerCase().replace('.', '');
        const stats = fs.statSync(event.filePath);
        const fileSize = stats.size;

        // Get all active rules
        const rules = await prisma.rule.findMany({
            where: { isActive: true },
            include: { conditions: true, actions: true }
        });

        for (const rule of rules) {
            if (this.isMatch(rule.conditions, { fileName, fileExt, fileSize })) {
                await this.executeActions(rule, event.filePath);
            }
        }
    }

    private isMatch(conditions: Condition[], fileData: any): boolean {
        if (conditions.length === 0) return false;

        for (const condition of conditions) {
            const { type, operator, value } = condition;
            let actualValue: any;

            if (type === 'file_type') actualValue = fileData.fileExt;
            else if (type === 'file_name') actualValue = fileData.fileName;
            else if (type === 'file_size') actualValue = fileData.fileSize;
            else continue;

            if (!this.evaluate(actualValue, operator, value)) {
                return false; // All conditions must be met (AND logic)
            }
        }

        return true;
    }

    private evaluate(actual: any, operator: string, target: string): boolean {
        switch (operator) {
            case 'eq': return String(actual).toLowerCase() === target.toLowerCase();
            case 'contains': return String(actual).toLowerCase().includes(target.toLowerCase());
            case 'gt': return Number(actual) > Number(target);
            case 'lt': return Number(actual) < Number(target);
            case 'suffix': return String(actual).toLowerCase().endsWith(target.toLowerCase());
            default: return false;
        }
    }

    private async executeActions(rule: Rule & { actions: Action[] }, filePath: string) {
        for (const action of rule.actions) {
            try {
                const params = action.params as any;
                const fileName = path.basename(filePath);
                const dirName = path.dirname(filePath);

                switch (action.type) {
                    case 'move':
                        const targetPath = path.join(params.target, fileName);
                        if (!fs.existsSync(params.target)) {
                            fs.mkdirSync(params.target, { recursive: true });
                        }
                        fs.renameSync(filePath, targetPath);
                        filePath = targetPath; // Update path for next action
                        break;

                    case 'copy':
                        const copyPath = path.join(params.target, fileName);
                        if (!fs.existsSync(params.target)) {
                            fs.mkdirSync(params.target, { recursive: true });
                        }
                        fs.copyFileSync(filePath, copyPath);
                        break;

                    case 'rename':
                        const newName = params.template.replace('{filename}', fileName);
                        const renamedPath = path.join(dirName, newName);
                        fs.renameSync(filePath, renamedPath);
                        filePath = renamedPath;
                        break;

                    case 'delete':
                        fs.unlinkSync(filePath);
                        break;

                    default:
                        console.log(`Unknown action type: ${action.type}`);
                }

                await prisma.executionLog.create({
                    data: {
                        ruleId: rule.id,
                        filePath: filePath,
                        status: 'SUCCESS',
                        message: `Executed action: ${action.type}`
                    }
                });
            } catch (error: any) {
                console.error(`Action failed: ${error.message}`);
                await prisma.executionLog.create({
                    data: {
                        ruleId: rule.id,
                        filePath: filePath,
                        status: 'FAILED',
                        message: `Action ${action.type} failed: ${error.message}`
                    }
                });
            }
        }
    }
}
