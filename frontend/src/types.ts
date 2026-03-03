export interface Rule {
    id: string;
    name: string;
    description?: string;
    isActive: boolean;
    conditions: Condition[];
    actions: Action[];
    createdAt: string;
}

export interface Condition {
    id?: string;
    type: 'file_type' | 'file_name' | 'file_size';
    operator: 'eq' | 'contains' | 'gt' | 'lt' | 'suffix';
    value: string;
}

export interface Action {
    id?: string;
    type: 'move' | 'copy' | 'rename' | 'delete' | 'notify';
    params: any;
}

export interface ExecutionLog {
    id: string;
    ruleId: string;
    rule: Rule;
    filePath: string;
    status: 'SUCCESS' | 'FAILED';
    message?: string;
    timestamp: string;
}
