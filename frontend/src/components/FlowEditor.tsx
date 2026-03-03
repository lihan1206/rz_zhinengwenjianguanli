import ReactFlow, {
    Background,
    Controls,
    addEdge,
    Node,
    Edge,
    applyNodeChanges,
    applyEdgeChanges,
    OnNodesChange,
    OnEdgesChange,
    OnConnect
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useState, useCallback } from 'react';

const initialNodes: Node[] = [
    {
        id: '1',
        type: 'input',
        data: { label: '文件监听 (Input)' },
        position: { x: 250, y: 5 },
        className: 'bg-white border-2 border-primary rounded-xl shadow-sm font-bold p-2'
    },
];

const initialEdges: Edge[] = [];

export function FlowEditor() {
    const [nodes, setNodes] = useState<Node[]>(initialNodes);
    const [edges, setEdges] = useState<Edge[]>(initialEdges);

    const onNodesChange: OnNodesChange = useCallback(
        (changes) => setNodes((nds) => applyNodeChanges(changes, nds)),
        []
    );

    const onEdgesChange: OnEdgesChange = useCallback(
        (changes) => setEdges((eds) => applyEdgeChanges(changes, eds)),
        []
    );

    const onConnect: OnConnect = useCallback(
        (params) => setEdges((eds) => addEdge(params, eds)),
        []
    );

    return (
        <div className="h-[400px] w-full bg-slate-50 border border-slate-200 rounded-2xl overflow-hidden">
            <ReactFlow
                nodes={nodes}
                edges={edges}
                onNodesChange={onNodesChange}
                onEdgesChange={onEdgesChange}
                onConnect={onConnect}
                fitView
            >
                <Background color="#cbd5e1" gap={20} />
                <Controls />
            </ReactFlow>
        </div>
    );
}
