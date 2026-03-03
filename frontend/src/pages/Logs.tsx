import { useState, useEffect } from 'react';
import { ExecutionLog } from '../types';
import { Search, Download, Trash2, CheckCircle2, XCircle, Clock, FileText, Filter, Activity } from 'lucide-react';

export function Logs() {
    const [logs, setLogs] = useState<ExecutionLog[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchLogs = async () => {
        try {
            const res = await fetch('http://127.0.0.1:8000/api/logs');
            const data = await res.json();
            setLogs(data);
        } catch (error) {
            console.error('Failed to fetch logs', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchLogs();
    }, []);

    const clearLogs = async () => {
        if (!window.confirm('确定要清空所有执行日志吗？')) return;
        try {
            await fetch('http://127.0.0.1:8000/api/logs', { method: 'DELETE' });
            fetchLogs();
        } catch (error) {
            console.error('Failed to clear logs', error);
        }
    };

    const exportCSV = () => {
        if (logs.length === 0) return alert('无日志可导出');

        const headers = ['ID', '时间', '文件路径', '关联规则', '状态', '消息'];
        const rows = logs.map(log => [
            log.id,
            new Date(log.timestamp).toLocaleString(),
            log.filePath,
            log.rule?.name || '未知规则',
            log.status,
            log.message || ''
        ]);

        const csvContent = [
            headers.join(','),
            ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
        ].join('\n');

        const blob = new Blob(['\ufeff' + csvContent], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `SmartFileFlow_Logs_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const [showFilters, setShowFilters] = useState(false);
    const [statusFilter, setStatusFilter] = useState<'ALL' | 'SUCCESS' | 'FAILED'>('ALL');

    const filteredLogs = logs.filter(log => {
        const matchesSearch = log.filePath.toLowerCase().includes(searchTerm.toLowerCase()) ||
            log.rule?.name.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'ALL' || log.status === statusFilter;
        return matchesSearch && matchesStatus;
    });

    return (
        <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">执行日志</h2>
                    <p className="text-slate-400 mt-1">系统全量自动化操作审计记录</p>
                </div>
                <div className="flex gap-3">
                    <button
                        onClick={exportCSV}
                        className="flex items-center gap-2 bg-white border border-slate-200 text-slate-600 px-4 py-2 rounded-xl font-semibold hover:bg-slate-50 transition-colors"
                    >
                        <Download className="w-4 h-4" />
                        导出 CSV
                    </button>
                    <button
                        onClick={clearLogs}
                        className="flex items-center gap-2 bg-rose-50 text-rose-600 px-4 py-2 rounded-xl font-semibold hover:bg-rose-100 transition-colors"
                    >
                        <Trash2 className="w-4 h-4" />
                        清空日志
                    </button>
                </div>
            </div>

            <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden flex flex-col h-[calc(100vh-250px)]">
                <div className="p-6 border-b border-slate-50 space-y-4">
                    <div className="flex gap-4">
                        <div className="flex-1 flex items-center gap-3 bg-slate-50 px-4 py-2 rounded-xl border border-slate-100 group focus-within:ring-2 focus-within:ring-primary/20 transition-all">
                            <Search className="w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="搜索路径或规则名称..."
                                className="bg-transparent border-none outline-none text-sm w-full"
                                value={searchTerm}
                                onChange={e => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <button
                            onClick={() => setShowFilters(!showFilters)}
                            className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-all ${showFilters ? 'bg-primary text-white border-primary' : 'bg-slate-50 text-slate-600 border-slate-100 hover:bg-slate-100'}`}
                        >
                            <Filter className="w-4 h-4" />
                            高级筛选
                        </button>
                    </div>

                    {showFilters && (
                        <div className="flex items-center gap-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-100 animate-in slide-in-from-top-2 duration-200">
                            <span className="text-sm font-semibold text-slate-500">执行状态:</span>
                            <div className="flex gap-2">
                                {(['ALL', 'SUCCESS', 'FAILED'] as const).map(status => (
                                    <button
                                        key={status}
                                        onClick={() => setStatusFilter(status)}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all ${statusFilter === status ? 'bg-white text-primary shadow-sm ring-1 ring-slate-200' : 'text-slate-400 hover:text-slate-600'}`}
                                    >
                                        {status === 'ALL' ? '全部' : status === 'SUCCESS' ? '成功' : '失败'}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                <div className="flex-1 overflow-auto">
                    {loading ? (
                        <div className="p-10 space-y-4">
                            {[1, 2, 3, 4, 5].map(i => <div key={i} className="h-12 bg-slate-50 rounded-lg animate-pulse"></div>)}
                        </div>
                    ) : (
                        <table className="w-full text-left border-collapse">
                            <thead className="bg-slate-50/50 sticky top-0 backdrop-blur-md z-10">
                                <tr>
                                    <th className="px-8 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">状态</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">时间</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">文件路径</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider">匹配规则</th>
                                    <th className="px-6 py-4 text-xs font-bold text-slate-400 uppercase tracking-wider text-right">结果消息</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-50">
                                {filteredLogs.map((log) => (
                                    <tr key={log.id} className="hover:bg-slate-50/50 transition-colors group">
                                        <td className="px-8 py-4">
                                            {log.status === 'SUCCESS' ? (
                                                <div className="flex items-center gap-2 text-emerald-600 bg-emerald-50 px-2 py-1 rounded-full w-fit">
                                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                                    <span className="text-[10px] font-bold">成功</span>
                                                </div>
                                            ) : (
                                                <div className="flex items-center gap-2 text-rose-600 bg-rose-50 px-2 py-1 rounded-full w-fit">
                                                    <XCircle className="w-3.5 h-3.5" />
                                                    <span className="text-[10px] font-bold">失败</span>
                                                </div>
                                            )}
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 text-slate-500 text-xs">
                                                <Clock className="w-3.5 h-3.5" />
                                                {new Date(log.timestamp).toLocaleString()}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center gap-2 max-w-xs xl:max-w-md truncate">
                                                <FileText className="w-4 h-4 text-slate-300" />
                                                <span className="text-sm font-medium text-slate-700">{log.filePath}</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-xs font-bold bg-blue-50 text-blue-600 px-2 py-1 rounded border border-blue-100">
                                                {log.rule?.name || '未知规则'}
                                            </span>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                            <p className="text-xs text-slate-400 font-medium italic">{log.message || '-'}</p>
                                        </td>
                                    </tr>
                                ))}
                                {!loading && filteredLogs.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="py-20 text-center">
                                            <Activity className="w-12 h-12 text-slate-100 mx-auto mb-4" />
                                            <p className="text-slate-400 text-sm">此时间段内无匹配日志</p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>
        </div>
    );
}
