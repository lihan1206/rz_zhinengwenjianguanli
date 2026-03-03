import { useState } from 'react';
import { Layout, Files, Settings, Activity, ChevronRight, Bell, Search } from 'lucide-react';
import { Dashboard } from './pages/Dashboard';
import { FlowConfig } from './pages/FlowConfig';
import { Logs } from './pages/Logs';
import { Settings as SettingsPage } from './pages/Settings';

function App() {
    const [activeTab, setActiveTab] = useState('dashboard');
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const navItems = [
        { id: 'dashboard', name: '仪表盘', icon: <Layout className="w-5 h-5" /> },
        { id: 'flow', name: '流程配置', icon: <Files className="w-5 h-5" /> },
        { id: 'logs', name: '执行日志', icon: <Activity className="w-5 h-5" /> },
        { id: 'settings', name: '系统设置', icon: <Settings className="w-5 h-5" /> },
    ];

    return (
        <div className="flex h-screen bg-slate-50 text-slate-900 font-sans overflow-hidden">
            {/* Sidebar */}
            <aside className={`bg-white border-r border-slate-200 transition-all duration-300 flex flex-col ${sidebarOpen ? 'w-64' : 'w-20'}`}>
                <div className="p-6 flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white shadow-lg shadow-primary/30">
                        <Files className="w-6 h-6" />
                    </div>
                </div>

                <nav className="flex-1 px-4 py-4 space-y-2">
                    {navItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={() => setActiveTab(item.id)}
                            className={`w-full flex items-center gap-4 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === item.id
                                ? 'bg-primary text-white shadow-md shadow-primary/20'
                                : 'text-slate-500 hover:bg-slate-100 hover:text-slate-800'
                                }`}
                        >
                            <div className="shrink-0">{item.icon}</div>
                            {sidebarOpen && <span className="font-medium">{item.name}</span>}
                        </button>
                    ))}
                </nav>

                <div className="p-4 border-t border-slate-100">
                    <button
                        onClick={() => setSidebarOpen(!sidebarOpen)}
                        className="w-full flex items-center justify-center p-2 rounded-lg hover:bg-slate-100 text-slate-400"
                    >
                        <ChevronRight className={`w-5 h-5 transition-transform duration-300 ${sidebarOpen ? 'rotate-180' : ''}`} />
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col overflow-hidden">
                {/* Header */}
                <header className="h-20 bg-white border-b border-slate-100 flex items-center justify-between px-8 shrink-0">
                    <div className="flex items-center gap-4 bg-slate-50 px-4 py-2 rounded-full border border-slate-100 w-96">
                        <Search className="w-4 h-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="搜索流程或日志..."
                            className="bg-transparent border-none outline-none text-sm w-full placeholder:text-slate-400"
                        />
                    </div>

                    <div className="flex items-center gap-4">
                        <button className="p-2.5 rounded-full hover:bg-slate-50 text-slate-500 relative">
                            <Bell className="w-5 h-5" />
                            <span className="absolute top-2 right-2 w-2 h-2 bg-destructive rounded-full border-2 border-white"></span>
                        </button>
                        <div className="h-8 w-[1px] bg-slate-200 mx-2"></div>
                        <div className="flex items-center gap-3">
                            <div className="text-right hidden md:block">
                                <p className="text-sm font-semibold text-slate-800">管理员</p>
                                <p className="text-xs text-slate-400">系统维护者</p>
                            </div>
                            <div className="w-10 h-10 rounded-full bg-slate-200 border-2 border-white shadow-sm overflow-hidden">
                                <img src="https://api.dicebear.com/7.x/avataaars/svg?seed=Felix" alt="avatar" />
                            </div>
                        </div>
                    </div>
                </header>

                {/* Dynamic Page Rendering */}
                <div className="flex-1 overflow-auto p-8">
                    {activeTab === 'dashboard' && <Dashboard onNavigate={(tab) => setActiveTab(tab)} />}
                    {activeTab === 'flow' && <FlowConfig />}
                    {activeTab === 'logs' && <Logs />}
                    {activeTab === 'settings' && <SettingsPage />}
                </div>
            </main>
        </div>
    );
}

export default App;
