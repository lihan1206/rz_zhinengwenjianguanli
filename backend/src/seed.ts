import { PrismaClient } from '@prisma/client';
import process from 'process';

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding initial rules...');

    // 1. PDF 归档规则
    const pdfRule = await prisma.rule.create({
        data: {
            name: '自动归档 PDF',
            description: '将所有新增的 PDF 文件移动到归档目录',
            isActive: true,
            conditions: {
                create: [
                    { type: 'file_type', operator: 'eq', value: 'pdf' }
                ]
            },
            actions: {
                create: [
                    { type: 'move', params: { target: '/app/watch/archive' } }
                ]
            }
        }
    });

    // 2. 临时文件清理
    const tempRule = await prisma.rule.create({
        data: {
            name: '清理临时文件',
            description: '自动删除包含 temp 关键字的文件',
            isActive: true,
            conditions: {
                create: [
                    { type: 'file_name', operator: 'contains', value: 'temp' }
                ]
            },
            actions: {
                create: [
                    { type: 'delete', params: {} }
                ]
            }
        }
    });

    // 3. 大文件备份
    const largeFileRule = await prisma.rule.create({
        data: {
            name: '大文件备份',
            description: '文件大于 50MB 时自动复制到备份目录',
            isActive: true,
            conditions: {
                create: [
                    { type: 'file_size', operator: 'gt', value: '52428800' } // 50MB
                ]
            },
            actions: {
                create: [
                    { type: 'copy', params: { target: '/app/watch/backup' } }
                ]
            }
        }
    });

    console.log('Seeding complete:', { pdfRule: pdfRule.name, tempRule: tempRule.name, largeFileRule: largeFileRule.name });
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
