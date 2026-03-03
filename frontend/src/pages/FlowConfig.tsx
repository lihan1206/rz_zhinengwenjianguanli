import { useState, useEffect } from 'react';
import { Rule } from '../types';
import { Plus, Trash2, Edit2, Power, FileText, ChevronRight, AlertTriangle, Files, X, Check } from 'lucide-react';

export function FlowConfig() {
    const [rules, setRules] = useState<Rule[]>([]);
    const [loading, setLoading] = useState(true);
    const [deleteId, setDeleteId] = useState<string | null>(null);
    const [showModal, setShowModal] = useState(false);
    const [editingRule, setEditingRule] = useState<Partial<Rule> | null>(null);

    // Form State
    const [formData, setFormData] = useState({
        name: '',
        description: '',
        conditions: [{ type: 'file_type', operator: 'eq', value: '' }],
        actions: [{ type: 'move', params: { target: '/app/watch/archive' } }]
    });

    const fetchRules = async () => {
        try {
            const res = await fetch('http://127.0.0.1:8000/api/rules');
            const data = await res.json();
            setRules(data);
        } catch (error) {
            console.error('Failed to fetch rules', error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRules();
    }, []);

    const handleOpenModal = (rule?: Rule) => {
        if (rule) {
            setEditingRule(rule);
            setFormData({
                name: rule.name,
                description: rule.description || '',
                conditions: rule.conditions.length > 0 ? rule.conditions.map(c => ({ type: c.type, operator: c.operator, value: c.value })) : [{ type: 'file_type', operator: 'eq', value: '' }],
                actions: rule.actions.length > 0 ? rule.actions.map(a => ({ type: a.type, params: a.params })) : [{ type: 'move', params: { target: '/app/watch/archive' } }]
            });
        } else {
            setEditingRule(null);
            setFormData({
                name: '',
                description: '',
                conditions: [{ type: 'file_type', operator: 'eq', value: '' }],
                actions: [{ type: 'move', params: { target: '/app/watch/archive' } }]
            });
        }
        setShowModal(true);
    };

    const saveRule = async () => {
        if (!formData.name) return alert('请填写流程名称');

        const method = editingRule ? 'PUT' : 'POST';
        const url = editingRule ? `http://127.0.0.1:8000/api/rules/${editingRule.id}` : 'http://127.0.0.1:8000/api/rules';

        try {
            const res = await fetch(url, {
                method,
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(formData)
            });
            if (res.ok) {
                setShowModal(false);
                fetchRules();
            }
        } catch (error) {
            console.error('Failed to save rule', error);
        }
    };

    const toggleRule = async (id: string) => {
        try {
            await fetch(`http://127.0.0.1:8000/api/rules/${id}/toggle`, { method: 'PATCH' });
            fetchRules();
        } catch (error) {
            console.error('Failed to toggle rule', error);
        }
    };

    const deleteRule = async (id: string) => {
        try {
            await fetch(`http://127.0.0.1:8000/api/rules/${id}`, { method: 'DELETE' });
            setDeleteId(null);
            fetchRules();
        } catch (error) {
            console.error('Failed to delete rule', error);
        }
    };

    return (
        <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-slate-800">流程配置</h2>
                    <p className="text-slate-400 mt-1">创建和管理自动化文件处理规则</p>
                </div>
                <button
                    onClick={() => handleOpenModal()}
                    className="flex items-center gap-2 bg-primary text-white px-5 py-2.5 rounded-xl font-semibold shadow-lg shadow-primary/30 hover:scale-105 transition-transform active:scale-95"
                >
                    <Plus className="w-5 h-5" />
                    创建新流程
                </button>
            </div>

            {loading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-pulse">
                    {[1, 2, 3, 4].map(i => <div key={i} className="h-48 bg-white rounded-2xl border border-slate-100"></div>)}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {rules.map((rule: Rule) => (
                        <div key={rule.id} className="bg-white rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-all group p-6 flex flex-col justify-between">
                            <div>
                                <div className="flex items-center justify-between mb-4">
                                    <div className={`p-2.5 rounded-xl ${rule.isActive ? 'bg-blue-50 text-blue-600' : 'bg-slate-50 text-slate-400'}`}>
                                        <FileText className="w-6 h-6" />
                                    </div>
                                    <button
                                        onClick={() => toggleRule(rule.id)}
                                        className={`flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-bold transition-colors ${rule.isActive ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-slate-100 text-slate-500 hover:bg-slate-200'
                                            }`}
                                    >
                                        <Power className="w-3.5 h-3.5" />
                                        {rule.isActive ? '已启用' : '已停用'}
                                    </button>
                                </div>
                                <h3 className="text-lg font-bold text-slate-800 group-hover:text-primary transition-colors">{rule.name}</h3>
                                <p className="text-sm text-slate-400 mt-2 line-clamp-2 leading-relaxed">{rule.description || '暂无描述'}</p>

                                <div className="mt-4 flex flex-wrap gap-2">
                                    {rule.conditions?.map((c: any, i: number) => (
                                        <span key={i} className="text-[10px] font-bold bg-slate-50 text-slate-500 px-2 py-1 rounded border border-slate-100 italic">
                                            IF {c.type} {c.operator} {c.value}
                                        </span>
                                    ))}
                                    {rule.actions?.map((a: any, i: number) => (
                                        <span key={i} className="text-[10px] font-bold bg-blue-50 text-blue-500 px-2 py-1 rounded border border-blue-100 italic">
                                            THEN {a.type}
                                        </span>
                                    ))}
                                </div>
                            </div>

                            <div className="mt-6 pt-6 border-t border-slate-50 flex items-center justify-between">
                                <div className="flex items-center gap-2">
                                    <button
                                        onClick={() => handleOpenModal(rule)}
                                        className="p-2 rounded-lg hover:bg-slate-50 text-slate-400 hover:text-slate-600 transition-colors"
                                    >
                                        <Edit2 className="w-4 h-4" />
                                    </button>
                                    <button
                                        onClick={() => setDeleteId(rule.id)}
                                        className="p-2 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-500 transition-colors"
                                    >
                                        <Trash2 className="w-4 h-4" />
                                    </button>
                                </div>
                                <button
                                    onClick={() => handleOpenModal(rule)}
                                    className="text-sm font-bold text-slate-800 flex items-center gap-1 hover:gap-2 transition-all"
                                >
                                    查看详情
                                    <ChevronRight className="w-4 h-4" />
                                </button>
                            </div>
                        </div>
                    ))}

                    {rules.length === 0 && (
                        <div className="col-span-full py-20 bg-white rounded-2xl border-2 border-dashed border-slate-200 flex flex-col items-center justify-center text-slate-400">
                            <Files className="w-16 h-16 mb-4 opacity-10" />
                            <p>尚未配置任何自动化流程</p>
                            <button onClick={() => handleOpenModal()} className="mt-4 text-primary font-bold hover:underline">开始创建第一个流程</button>
                        </div>
                    )}
                </div>
            )}

            {/* Create/Edit Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden animate-in zoom-in-95 duration-200 flex flex-col max-h-[90vh]">
                        <div className="p-8 border-b border-slate-50 flex items-center justify-between shrink-0">
                            <div>
                                <h3 className="text-xl font-bold text-slate-800">{editingRule ? '编辑管理流程' : '创建新管理流程'}</h3>
                                <p className="text-sm text-slate-400 mt-1">定义触发条件与自动化处理动作</p>
                            </div>
                            <button
                                onClick={() => setShowModal(false)}
                                className="p-2 rounded-xl hover:bg-slate-100 text-slate-400"
                            >
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="p-8 overflow-y-auto space-y-6">
                            <div className="space-y-4">
                                <div className="grid grid-cols-1 gap-4">
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-slate-600">流程名称</label>
                                        <input
                                            type="text"
                                            placeholder="例如：PDF 自动分类"
                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-slate-800 focus:ring-2 focus:ring-primary/20 outline-none"
                                            value={formData.name}
                                            onChange={e => setFormData({ ...formData, name: e.target.value })}
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <label className="text-sm font-semibold text-slate-600">描述 (选填)</label>
                                        <textarea
                                            placeholder="简单说明该流程的作用..."
                                            className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-slate-800 focus:ring-2 focus:ring-primary/20 outline-none h-24 resize-none"
                                            value={formData.description}
                                            onChange={e => setFormData({ ...formData, description: e.target.value })}
                                        />
                                    </div>
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-semibold text-slate-600">触发条件 (IF)</label>
                                    </div>
                                    {formData.conditions.map((condition, idx) => (
                                        <div key={idx} className="flex gap-3 items-center bg-slate-50 p-4 rounded-2xl border border-slate-100">
                                            <select
                                                className="bg-white border border-slate-100 rounded-lg px-3 py-2 text-sm outline-none"
                                                value={condition.type}
                                                onChange={e => {
                                                    const newConds = [...formData.conditions];
                                                    newConds[idx].type = e.target.value;
                                                    setFormData({ ...formData, conditions: newConds });
                                                }}
                                            >
                                                <option value="file_type">文件类型</option>
                                                <option value="file_name">文件名包含</option>
                                                <option value="file_size">文件大小 (byte)</option>
                                            </select>
                                            <select
                                                className="bg-white border border-slate-100 rounded-lg px-3 py-2 text-sm outline-none"
                                                value={condition.operator}
                                                onChange={e => {
                                                    const newConds = [...formData.conditions];
                                                    newConds[idx].operator = e.target.value;
                                                    setFormData({ ...formData, conditions: newConds });
                                                }}
                                            >
                                                <option value="eq">等于</option>
                                                <option value="contains">包含</option>
                                                <option value="gt">大于</option>
                                                <option value="lt">小于</option>
                                                <option value="suffix">后缀</option>
                                            </select>
                                            <input
                                                type="text"
                                                placeholder="分值"
                                                className="flex-1 bg-white border border-slate-100 rounded-lg px-3 py-2 text-sm outline-none"
                                                value={condition.value}
                                                onChange={e => {
                                                    const newConds = [...formData.conditions];
                                                    newConds[idx].value = e.target.value;
                                                    setFormData({ ...formData, conditions: newConds });
                                                }}
                                            />
                                        </div>
                                    ))}
                                </div>

                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <label className="text-sm font-semibold text-slate-600">处理动作 (THEN)</label>
                                    </div>
                                    {formData.actions.map((action, idx) => (
                                        <div key={idx} className="flex gap-3 items-center bg-blue-50/50 p-4 rounded-2xl border border-blue-100">
                                            <select
                                                className="bg-white border border-slate-100 rounded-lg px-3 py-2 text-sm outline-none"
                                                value={action.type}
                                                onChange={e => {
                                                    const newActions = [...formData.actions];
                                                    newActions[idx].type = e.target.value;
                                                    setFormData({ ...formData, actions: newActions });
                                                }}
                                            >
                                                <option value="move">移动到</option>
                                                <option value="copy">复制到</option>
                                                <option value="rename">重命名</option>
                                                <option value="delete">删除</option>
                                                <option value="notify">消息通知</option>
                                            </select>
                                            {(action.type === 'move' || action.type === 'copy') && (
                                                <input
                                                    type="text"
                                                    placeholder="目标路径"
                                                    className="flex-1 bg-white border border-slate-100 rounded-lg px-3 py-2 text-sm outline-none"
                                                    value={action.params.target || ''}
                                                    onChange={e => {
                                                        const newActions = [...formData.actions];
                                                        newActions[idx].params = { ...newActions[idx].params, target: e.target.value };
                                                        setFormData({ ...formData, actions: newActions });
                                                    }}
                                                />
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>

                        <div className="p-8 bg-slate-50 flex gap-4 justify-end shrink-0">
                            <button
                                onClick={() => setShowModal(false)}
                                className="px-6 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
                            >
                                取消
                            </button>
                            <button
                                onClick={saveRule}
                                className="px-8 py-2.5 rounded-xl font-bold bg-primary text-white shadow-lg shadow-primary/20 hover:scale-105 transition-transform active:scale-95 flex items-center gap-2"
                            >
                                <Check className="w-5 h-5" />
                                保存流程
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Delete Confirmation Modal */}
            {deleteId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden animate-in zoom-in-95 duration-200">
                        <div className="p-8">
                            <div className="w-12 h-12 bg-rose-50 text-rose-500 rounded-full flex items-center justify-center mb-6">
                                <AlertTriangle className="w-6 h-6" />
                            </div>
                            <h3 className="text-xl font-bold text-slate-800">确认删除流程？</h3>
                            <p className="text-slate-500 mt-2 leading-relaxed">
                                此操作将永久删除该文件管理流程及其所有配置。相关的执行日志将保留在历史记录中。
                            </p>
                        </div>
                        <div className="p-6 bg-slate-50 flex gap-3 justify-end">
                            <button
                                onClick={() => setDeleteId(null)}
                                className="px-6 py-2.5 rounded-xl font-semibold text-slate-600 hover:bg-slate-200 transition-colors"
                            >
                                取消
                            </button>
                            <button
                                onClick={() => deleteRule(deleteId)}
                                className="px-6 py-2.5 rounded-xl font-semibold bg-rose-500 text-white shadow-lg shadow-rose-200 hover:bg-rose-600 transition-colors"
                            >
                                确认删除
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
