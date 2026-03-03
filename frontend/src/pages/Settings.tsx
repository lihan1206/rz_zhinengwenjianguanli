import { useState, useEffect } from 'react';
import {
    Settings as SettingsIcon,
    FolderOpen,
    Database,
    Activity,
    Trash2,
    RefreshCcw,
    Info,
    ShieldCheck,
    HardDrive,
    ChevronRight,
    AlertCircle
} from 'lucide-react';

export function Settings() {
    const [loading, setLoading] = useState(false);
    const [resetting, setResetting] = useState(false);
    const [stats, setStats] = useState({
        dbStatus: '已连接',
        ruleCount: 0,
        logCount: 0,
        uptime: '0h 0m'
    });

    // UI States for switches
    const [autoClean, setAutoClean] = useState(true);
    const [debugMode, setDebugMode] = useState(false);

    const fetchStats = async () => {
        try {
            const statusRes = await fetch('http://127.0.0.1:8000/api/system/status');
            const statusData = await statusRes.json();

            const rulesRes = await fetch('http://127.0.0.1:8000/api/rules');
            const rules = await rulesRes.json();

            const logsRes = await fetch('http://127.0.0.1:8000/api/logs');
            const logs = await logsRes.json();

            const hours = Math.floor(statusData.uptime / 3600);
            const mins = Math.floor((statusData.uptime % 3600) / 60);

            setStats({
                dbStatus: statusData.db === 'connected' ? '已连接' : '连接失败',
                ruleCount: rules.length || 0,
                logCount: logs.length || 0,
                uptime: `${hours}h ${mins}m`
            });
        } catch (error) {
            console.error('Failed to fetch stats', error);
            setStats(prev => ({ ...prev, dbStatus: '连接失败' }));
        }
    };

    useEffect(() => {
        fetchStats();
        const interval = setInterval(fetchStats, 10000); // 10s auto refresh
        return () => clearInterval(interval);
    }, []);

    const clearLogs = async () => {
        if (!window.confirm('确定要清理所有执行日志吗？此操作不可撤销。')) return;
        setLoading(true);
        try {
            await fetch('http://127.0.0.1:8000/api/logs', { method: 'DELETE' });
            fetchStats();
            alert('日志已成功清理');
        } catch (error) {
            console.error('Failed to clear logs', error);
        } finally {
            setLoading(false);
        }
    };

    const resetSystem = async () => {
        if (!window.confirm('【危险操作】确定要重置系统吗？这将删除所有规则和日志，并恢复初始演示配置。')) return;
        setResetting(true);
        try {
            const res = await fetch('http://127.0.0.1:8000/api/system/reset', { method: 'POST' });
            const data = await res.json();
            if (res.ok) {
                alert(data.message);
                fetchStats();
            } else {
                alert('重置失败: ' + data.error);
            }
        } catch (error) {
            console.error('Failed to reset system', error);
        } finally {
            setResetting(false);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">系统设置</h2>
                    <p className="text-slate-400 mt-1">全局参数配置与系统运行状态监控</p>
                </div>
                {resetting && (
                    <div className="flex items-center gap-2 text-rose-500 bg-rose-50 px-4 py-2 rounded-xl border border-rose-100 animate-pulse">
                        <RefreshCcw className="w-4 h-4 animate-spin" />
                        <span className="text-sm font-bold">系统重置中...</span>
                    </div>
                )}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    {/* Directory Settings */}
                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-50 flex items-center gap-3">
                            <div className="p-2 bg-blue-50 text-blue-600 rounded-lg">
                                <FolderOpen className="w-5 h-5" />
                            </div>
                            <h3 className="font-bold text-slate-800">监控目录配置</h3>
                        </div>
                        <div className="p-8 space-y-6">
                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-600">监听输入目录 (Input)</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        readOnly
                                        value="/app/watch/input"
                                        className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-slate-500 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    />
                                    <button onClick={() => alert('当前为 Docker 映射路径，如需修改请同步调整 docker-compose.yml')} className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors">
                                        更改
                                    </button>
                                </div>
                                <p className="text-xs text-slate-400 italic">系统将实时监控此目录下的文件变动并触发规则。</p>
                            </div>

                            <div className="space-y-2">
                                <label className="text-sm font-semibold text-slate-600">默认归档目录 (Archive)</label>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        readOnly
                                        value="/app/watch/archive"
                                        className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-slate-500 text-sm focus:ring-2 focus:ring-primary/20 outline-none transition-all"
                                    />
                                    <button onClick={() => alert('归档路径建议保持在同一物理卷以提升性能')} className="bg-slate-100 text-slate-600 px-4 py-2 rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors">
                                        更改
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Advanced Settings */}
                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                        <div className="px-8 py-6 border-b border-slate-50 flex items-center gap-3">
                            <div className="p-2 bg-amber-50 text-amber-600 rounded-lg">
                                <ShieldCheck className="w-5 h-5" />
                            </div>
                            <h3 className="font-bold text-slate-800">安全与高级选项</h3>
                        </div>
                        <div className="p-8 space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="font-bold text-slate-800">自动清理历史日志</h4>
                                    <p className="text-xs text-slate-400">保留最近 30 天的执行记录</p>
                                </div>
                                <div
                                    onClick={() => setAutoClean(!autoClean)}
                                    className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors duration-200 ${autoClean ? 'bg-primary' : 'bg-slate-200'}`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-200 ${autoClean ? 'right-1' : 'left-1'}`}></div>
                                </div>
                            </div>
                            <div className="flex items-center justify-between">
                                <div>
                                    <h4 className="font-bold text-slate-800">调试模式</h4>
                                    <p className="text-xs text-slate-400">在日志中记录更多技术细节</p>
                                </div>
                                <div
                                    onClick={() => setDebugMode(!debugMode)}
                                    className={`w-12 h-6 rounded-full relative cursor-pointer transition-colors duration-200 ${debugMode ? 'bg-primary' : 'bg-slate-200'}`}
                                >
                                    <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow-sm transition-all duration-200 ${debugMode ? 'right-1' : 'left-1'}`}></div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column: Status & Info */}
                <div className="space-y-8">
                    {/* System Status */}
                    <div className="bg-gradient-to-br from-slate-800 to-slate-900 rounded-3xl p-8 text-white shadow-xl shadow-slate-200">
                        <h3 className="text-lg font-bold mb-6 flex items-center gap-2">
                            <Activity className="w-5 h-5 text-emerald-400" />
                            运行状态
                        </h3>
                        <div className="space-y-6">
                            <div className="flex justify-between items-center pb-4 border-b border-white/10">
                                <span className="text-slate-400 text-sm">数据库连接</span>
                                <span className={`text-sm font-bold ${stats.dbStatus === '已连接' ? 'text-emerald-400' : 'text-rose-400'}`}>
                                    {stats.dbStatus}
                                </span>
                            </div>
                            <div className="flex justify-between items-center pb-4 border-b border-white/10">
                                <span className="text-slate-400 text-sm">已配置规则</span>
                                <span className="text-sm font-bold">{stats.ruleCount} 条</span>
                            </div>
                            <div className="flex justify-between items-center pb-4 border-b border-white/10">
                                <span className="text-slate-400 text-sm">历史日志总量</span>
                                <span className="text-sm font-bold">{stats.logCount} 条</span>
                            </div>
                            <div className="flex justify-between items-center">
                                <span className="text-slate-400 text-sm">运行时间</span>
                                <span className="text-sm font-bold">{stats.uptime}</span>
                            </div>
                        </div>
                        <button
                            onClick={fetchStats}
                            className="w-full mt-8 bg-white/10 hover:bg-white/20 py-3 rounded-2xl text-xs font-bold transition-colors flex items-center justify-center gap-2"
                        >
                            <RefreshCcw className="w-3.5 h-3.5" />
                            刷新状态
                        </button>
                    </div>

                    {/* Maintenance Tools */}
                    <div className="bg-white rounded-3xl border border-slate-100 shadow-sm p-8">
                        <h3 className="font-bold text-slate-800 mb-6 border-b border-slate-50 pb-4">维护工具</h3>
                        <div className="space-y-3">
                            <button
                                onClick={clearLogs}
                                disabled={loading}
                                className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-rose-50 text-rose-500 transition-all border border-transparent hover:border-rose-100 group"
                            >
                                <div className="flex items-center gap-3">
                                    <Trash2 className="w-5 h-5" />
                                    <span className="font-bold text-sm">清理所有日志</span>
                                </div>
                                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>

                            <button
                                onClick={resetSystem}
                                disabled={resetting}
                                className="w-full flex items-center justify-between p-4 rounded-2xl hover:bg-amber-50 text-amber-600 transition-all border border-transparent hover:border-amber-100 group"
                            >
                                <div className="flex items-center gap-3">
                                    <AlertCircle className="w-5 h-5" />
                                    <span className="font-bold text-sm">重新初始化数据库</span>
                                </div>
                                <ChevronRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                            </button>
                        </div>
                    </div>

                    {/* Info */}
                    <div className="bg-indigo-50 rounded-3xl p-8 flex gap-4">
                        <div className="p-3 bg-white rounded-2xl text-indigo-600 shadow-sm shrink-0">
                            <Info className="w-6 h-6" />
                        </div>
                        <div>
                            <h4 className="font-bold text-indigo-900 border-b border-indigo-100 pb-2 mb-2">SmartFlow V1.0</h4>
                            <p className="text-xs text-indigo-700/70 leading-relaxed font-medium">
                                当前运行为专业版环境。所有系统操作均已记录在审计日志中，确保数据处理流程的可追溯性。
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
