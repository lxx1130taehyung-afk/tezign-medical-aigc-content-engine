import React, { useState } from 'react';
import { ChevronRight, ChevronLeft, GripVertical, Plus, Trash2, Edit2, Lock, Unlock, Sparkles, Check, X } from 'lucide-react';
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from '@dnd-kit/core';
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';

interface OutlineItem {
  id: number;
  title: string;
  level: number;
}

interface SortableItemProps {
  item: OutlineItem;
  isLocked: boolean;
  editingId: number | null;
  editValue: string;
  setEditValue: (val: string) => void;
  saveEdit: () => void;
  setEditingId: (id: number | null) => void;
  startEdit: (id: number, title: string) => void;
  handleDeleteNode: (id: number) => void;
}

const SortableItem: React.FC<SortableItemProps> = ({ 
  item, 
  isLocked, 
  editingId, 
  editValue, 
  setEditValue, 
  saveEdit, 
  setEditingId, 
  startEdit, 
  handleDeleteNode 
}) => {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: item.id, disabled: editingId !== null });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    zIndex: isDragging ? 10 : 1,
    position: 'relative' as const,
    opacity: isDragging ? 0.5 : 1,
  };

  return (
    <div 
      ref={setNodeRef} 
      style={style}
      className={`group flex items-center justify-between p-3 rounded-xl transition-all duration-300 ${
        item.level === 1 ? 'mt-2 font-medium text-slate-900 bg-white border border-black/5 shadow-sm' : 'ml-8 text-slate-600 text-sm bg-slate-50 border border-transparent'
      } ${isDragging ? 'bg-white shadow-md ring-1 ring-slate-200 scale-[1.01]' : 'hover:border-slate-200 hover:shadow-sm'}`}
    >
      <div className="flex-1 flex items-center space-x-3">
        <div 
          {...attributes} 
          {...listeners}
          className="p-1.5 text-slate-300 cursor-grab active:cursor-grabbing hover:text-slate-600 transition-colors"
        >
          <GripVertical size={16} />
        </div>
        <div className={`w-1.5 h-1.5 rounded-full shrink-0 ${item.level === 1 ? 'bg-[var(--color-novartis-blue)]' : 'bg-slate-300'}`}></div>
        
        {editingId === item.id ? (
          <div className="flex-1 flex items-center space-x-2">
            <input 
              type="text" 
              value={editValue}
              onChange={(e) => setEditValue(e.target.value)}
              className="w-full bg-slate-50 border border-black/5 rounded-lg py-1.5 px-3 text-sm focus:outline-none focus:border-slate-300 focus:bg-white transition-all flex-1"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
            />
            <button onClick={saveEdit} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"><Check size={16} /></button>
            <button onClick={() => setEditingId(null)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"><X size={16} /></button>
          </div>
        ) : (
          <span className="tracking-tight">{item.title}</span>
        )}
      </div>
      
      {editingId !== item.id && (
        <div className="flex items-center space-x-1 opacity-0 group-hover:opacity-100 transition-all duration-300">
          <button 
            onClick={() => startEdit(item.id, item.title)}
            className="p-1.5 text-slate-400 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition-all"
          >
            <Edit2 size={14} />
          </button>
          <button 
            onClick={() => handleDeleteNode(item.id)}
            className="p-1.5 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
          >
            <Trash2 size={14} />
          </button>
        </div>
      )}
    </div>
  );
}

export function Step3Outline({ onNext, onPrev, agentUpdate }: { onNext: () => void, onPrev: () => void, agentUpdate?: { content: string, action: 'replace' | 'append', timestamp: number } | null }) {
  const [isLocked, setIsLocked] = useState(false);
  const [isGenerating, setIsGenerating] = useState(true);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editValue, setEditValue] = useState('');
  const [isAdding, setIsAdding] = useState(false);
  const [newValue, setNewValue] = useState('');

  const [outline, setOutline] = useState<OutlineItem[]>([
    { id: 1, title: '引言：当前心血管疾病治疗的挑战', level: 1 },
    { id: 2, title: '传统疗法的局限性分析', level: 2 },
    { id: 3, title: '创新机制：突破性靶点解析', level: 1 },
    { id: 4, title: '作用机理 (MoA) 动画图解说明', level: 2 },
    { id: 5, title: '核心临床数据解读 (基于最新指南)', level: 1 },
    { id: 6, title: 'PFS 与 OS 的双重获益', level: 2 },
    { id: 7, title: '安全性与耐受性分析', level: 2 },
    { id: 8, title: '总结与临床处方建议', level: 1 },
  ]);

  // Handle agent updates
  React.useEffect(() => {
    if (agentUpdate && agentUpdate.content) {
      try {
        // Try to parse as JSON if it's an outline structure
        const parsed = JSON.parse(agentUpdate.content);
        if (Array.isArray(parsed)) {
          setOutline(parsed);
        } else if (typeof agentUpdate.content === 'string') {
          // If it's just text, maybe add it as a new node or replace the first one
          // For now, let's assume the agent is smart enough to provide JSON for the outline
        }
      } catch (e) {
        // If not JSON, maybe it's a single title to add?
        setOutline(prev => [...prev, { id: Date.now(), title: agentUpdate.content, level: 1 }]);
      }
    }
  }, [agentUpdate]);

  const sensors = useSensors(
    useSensor(PointerSensor),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    })
  );

  // Simulate generation
  React.useEffect(() => {
    const timer = setTimeout(() => setIsGenerating(false), 1500);
    return () => clearTimeout(timer);
  }, []);

  const handleAddNode = () => {
    if (newValue.trim()) {
      setOutline(prev => [...prev, { id: Date.now(), title: newValue, level: 1 }]);
      setNewValue('');
      setIsAdding(false);
    }
  };

  const startEdit = (id: number, title: string) => {
    setEditingId(id);
    setEditValue(title);
  };

  const saveEdit = () => {
    if (editingId && editValue.trim()) {
      setOutline(prev => prev.map(i => i.id === editingId ? { ...i, title: editValue } : i));
      setEditingId(null);
      setEditValue('');
    }
  };

  const handleDeleteNode = (id: number) => {
    setOutline(prev => prev.filter(i => i.id !== id));
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;

    if (over && active.id !== over.id) {
      setOutline((items) => {
          const oldIndex = items.findIndex((i) => i.id === active.id);
          const newIndex = items.findIndex((i) => i.id === over.id);

          return arrayMove(items, oldIndex, newIndex);
      });
    }
  };

  if (isGenerating) {
    return (
      <div className="flex flex-col items-center justify-center h-80 space-y-6">
        <div className="relative">
          <div className="w-12 h-12 border-2 border-slate-100 border-t-slate-900 rounded-full animate-spin"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <Sparkles size={16} className="text-slate-900 animate-pulse" />
          </div>
        </div>
        <div className="text-center space-y-2">
          <p className="text-base font-medium text-slate-900 tracking-tight">AI 正在构建结构化大纲</p>
          <p className="text-sm text-slate-500 animate-pulse">基于素材与需求深度解析中...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="relative pt-2 pb-2">
        <div className="pl-0">
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">Phase 03</span>
            <div className="h-px w-12 bg-slate-200"></div>
          </div>
          <h2 className="text-2xl font-medium text-slate-900 tracking-tight">AI 生成大纲 (Outline)</h2>
          <p className="text-xs text-slate-500 mt-1 max-w-2xl">请确认或编辑大纲结构。确认无误后点击继续，进入初稿生成。</p>
        </div>
      </div>

      <div className="bg-white border border-black/5 rounded-2xl overflow-hidden shadow-sm">
        <div className="p-6 border-b border-black/5 bg-slate-50/50 flex justify-between items-center">
          <span className="text-xs font-medium text-slate-500 uppercase tracking-wider flex items-center">
            <Sparkles size={14} className="text-slate-700 mr-2" />
            结构化大纲 (Structured Outline)
          </span>
          {!isAdding && (
            <button 
              onClick={() => setIsAdding(true)}
              className="text-[10px] text-slate-600 font-medium flex items-center hover:text-slate-900 transition-colors uppercase tracking-wider"
            >
              <Plus size={14} className="mr-1.5" /> 添加一级节点
            </button>
          )}
        </div>
        
        <div className="p-6 space-y-2 bg-slate-50/30">
          <DndContext 
            sensors={sensors}
            collisionDetection={closestCenter}
            onDragEnd={handleDragEnd}
          >
            <SortableContext 
              items={outline.map(i => i.id)}
              strategy={verticalListSortingStrategy}
            >
              {outline.map((item) => (
                <SortableItem 
                  key={item.id}
                  item={item}
                  isLocked={isLocked}
                  editingId={editingId}
                  editValue={editValue}
                  setEditValue={setEditValue}
                  saveEdit={saveEdit}
                  setEditingId={setEditingId}
                  startEdit={startEdit}
                  handleDeleteNode={handleDeleteNode}
                />
              ))}
            </SortableContext>
          </DndContext>

          {isAdding && (
            <div className="mt-4 ml-8 p-3 bg-white border border-dashed border-slate-300 rounded-xl flex items-center space-x-3 shadow-sm">
              <div className="w-1.5 h-1.5 rounded-full bg-slate-400"></div>
              <input 
                type="text" 
                value={newValue}
                onChange={(e) => setNewValue(e.target.value)}
                placeholder="输入新节点标题..."
                className="w-full bg-slate-50 border border-black/5 rounded-lg py-1.5 px-3 text-sm focus:outline-none focus:border-slate-300 focus:bg-white transition-all flex-1"
                autoFocus
                onKeyDown={(e) => e.key === 'Enter' && handleAddNode()}
              />
              <button onClick={handleAddNode} className="p-1.5 text-emerald-600 hover:bg-emerald-50 rounded-lg transition-colors"><Check size={16} /></button>
              <button onClick={() => setIsAdding(false)} className="p-1.5 text-red-600 hover:bg-red-50 rounded-lg transition-colors"><X size={16} /></button>
            </div>
          )}
        </div>
      </div>

      <div className="flex justify-between pt-8">
        <button 
          onClick={onPrev}
          className="secondary-btn flex items-center space-x-2 group"
        >
          <ChevronLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
          <span>返回上一步</span>
        </button>
        <button 
          onClick={onNext}
          className="novartis-btn-primary flex items-center space-x-2 group"
        >
          <span>确认并继续</span>
          <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
}
