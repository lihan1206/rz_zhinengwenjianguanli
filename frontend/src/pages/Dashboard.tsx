import { useState, useEffect } from 'react';
import { Rule, ExecutionLog } from '../types';
import { Activity, CheckCircle, AlertCircle, Clock, ArrowUpRight, Zap } from 'lucide-react';

export function Dashboard({ onNavigate }: { onNavigate: (tab: string) => void }) {
    const [rules, setRules] = useState<Rule[]>([]);
    const [logs, setLogs] = useState<ExecutionLog[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            try {
                const [rulesRes, logsRes] = await Promise.all([
                    fetch('http://127.0.0.1:8000/api/rules'),
                    fetch('http://127.0.0.1:8000/api/logs')
                ]);
                const rulesData = await rulesRes.json();
                const logsData = await logsRes.json();
                setRules(rulesData);
                setLogs(logsData);
            } catch (error) {
                console.error('Failed to fetch dashboard data', error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, []);

    const stats = [
        { name: '总流程数', value: rules.length || '0', icon: <Zap className="w-5 h-5 text-blue-500" />, color: 'bg-blue-50' },
        { name: '已启用', value: rules.filter(r => r.isActive).length || '0', icon: <CheckCircle className="w-5 h-5 text-emerald-500" />, color: 'bg-emerald-50' },
        { name: '今日执行', value: logs.length || '0', icon: <Activity className="w-5 h-5 text-indigo-500" />, color: 'bg-indigo-50' },
        { name: '异常记录', value: logs.filter(l => l.status === 'FAILED').length || '0', icon: <AlertCircle className="w-5 h-5 text-rose-500" />, color: 'bg-rose-50' },
    ];

    if (loading) {
        return (
            <div className="space-y-8 animate-pulse">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-32 bg-white rounded-2xl shadow-sm border border-slate-100"></div>)}
                </div>
                <div className="h-96 bg-white rounded-2xl shadow-sm border border-slate-100"></div>
            </div>
        );
    }

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div>
                <h2 className="text-2xl font-bold text-slate-800">系统概览</h2>
                <p className="text-slate-400 mt-1">实时监控文件处理流程的运行状态</p>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                {stats.map((stat) => (
                    <div key={stat.name} className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow group">
                        <div className="flex items-center justify-between mb-4">
                            <div className={`p-3 rounded-xl ${stat.color} group-hover:scale-110 transition-transform`}>
                                {stat.icon}
                            </div>
                            <ArrowUpRight className="w-4 h-4 text-slate-300" />
                        </div>
                        <p className="text-sm font-medium text-slate-400">{stat.name}</p>
                        <p className="text-3xl font-bold text-slate-800 mt-1">{stat.value}</p>
                    </div>
                ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Recent Logs */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                        <h3 className="font-bold text-slate-800">最近执行记录</h3>
                        <button
                            onClick={() => onNavigate('logs')}
                            className="text-sm text-primary font-medium hover:underline"
                        >
                            查看全部
                        </button>
                    </div>
                    <div className="divide-y divide-slate-50">
                        {logs.slice(0, 5).map((log) => (
                            <div key={log.id} className="p-4 flex items-center gap-4 hover:bg-slate-50 transition-colors">
                                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${log.status === 'SUCCESS' ? 'bg-emerald-50 text-emerald-600' : 'bg-rose-50 text-rose-600'}`}>
                                    {log.status === 'SUCCESS' ? <CheckCircle className="w-5 h-5" /> : <AlertCircle className="w-5 h-5" />}
                                </div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-semibold text-slate-800 truncate">{log.filePath}</p>
                                    <p className="text-xs text-slate-400">{log.message}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs font-medium text-slate-400 flex items-center gap-1 justify-end">
                                        <Clock className="w-3 h-3" />
                                        {new Date(log.timestamp).toLocaleTimeString()}
                                    </p>
                                </div>
                            </div>
                        ))}
                        {logs.length === 0 && (
                            <div className="p-12 text-center text-slate-400 text-sm">暂无执行记录</div>
                        )}
                    </div>
                </div>

                {/* Quick Rules Overview */}
                <div className="bg-white rounded-2xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-6 border-b border-slate-50 flex items-center justify-between">
                        <h3 className="font-bold text-slate-800">活动流程</h3>
                        <button
                            onClick={() => onNavigate('flow')}
                            className="text-sm text-primary font-medium hover:underline"
                        >
                            管理流程
                        </button>
                    </div>
                    <div className="p-6 grid grid-cols-1 gap-4">
                        {rules.slice(0, 4).map((rule) => (
                            <div key={rule.id} className="bg-slate-50 p-4 rounded-xl border border-slate-100 flex items-center justify-between">
                                <div>
                                    <p className="font-semibold text-slate-800">{rule.name}</p>
                                    <p className="text-xs text-slate-400 mt-1 line-clamp-1">{rule.description}</p>
                                </div>
                                <div className={`px-3 py-1 rounded-full text-[10px] font-bold tracking-wider uppercase ${rule.isActive ? 'bg-emerald-100 text-emerald-600' : 'bg-slate-200 text-slate-500'}`}>
                                    {rule.isActive ? '运行中' : '已停止'}
                                </div>
                            </div>
                        ))}
                        {rules.length === 0 && (
                            <div className="p-12 text-center text-slate-400 text-sm">暂无配置流程</div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
}
