import React, { useState, useRef } from 'react';
import { ChevronRight, ChevronLeft, MessageSquare, History, Wand2, CheckCircle2, AlertTriangle, FileText, Sparkles, X, Plus, RefreshCw } from 'lucide-react';
import { generateDraftContent } from '../services/gemini';

export function Step4Draft({ onNext, onPrev, agentUpdate }: { onNext: () => void, onPrev: () => void, agentUpdate?: { content: string, action: 'replace' | 'append', timestamp: number } | null }) {
  const [showHistory, setShowHistory] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const [content, setContent] = useState(`
    <h1 class="text-2xl font-medium text-slate-900 mb-6">突破性靶点解析：心血管疾病治疗的新纪元</h1>
    
    <h2 class="text-xl font-medium text-slate-800 mt-8 mb-4">引言：当前心血管疾病治疗的挑战</h2>
    <p class="text-slate-600 leading-relaxed mb-4">
      心血管疾病（CVD）仍然是全球范围内的主要死亡原因。尽管现有的标准疗法（如他汀类药物）在降低低密度脂蛋白胆固醇（LDL-C）方面取得了显著成效，但仍有大量患者面临着残余的心血管风险。
      <sup class="inline-flex items-center text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded cursor-pointer hover:bg-slate-200 ml-1 font-medium transition-colors" title="引用自: 2023_Cardiology_Guidelines.pdf, 段落 4">
        [1]
      </sup>
    </p>

    <div class="relative group">
      <h2 class="text-xl font-medium text-slate-800 mt-8 mb-4">核心临床数据解读</h2>
      <p class="text-slate-600 leading-relaxed mb-4">
        在最新的 III 期临床试验中，与标准疗法相比，该创新药物能显著延长患者的无进展生存期（PFS）达 4.5 个月（HR=0.68, p&lt;0.001）。这一数据不仅达到了主要终点，更在亚组分析中显示出跨人群的一致性获益。
        <sup class="inline-flex items-center text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded cursor-pointer hover:bg-slate-200 ml-1 font-medium transition-colors" title="引用自: Claims 库 (ID: CLM-2023-089)">
          [Claim]
        </sup>
      </p>
    </div>
  `);

  const [editorKey, setEditorKey] = useState(0);

  // Handle agent updates
  React.useEffect(() => {
    if (agentUpdate && agentUpdate.content) {
      if (agentUpdate.action === 'append') {
        setContent(prev => prev + agentUpdate.content);
      } else {
        setContent(agentUpdate.content);
      }
      setEditorKey(prev => prev + 1);
      showStatus('已应用 Agent 的修改建议');
    }
  }, [agentUpdate]);

  const showStatus = (msg: string) => {
    setStatusMessage(msg);
    setTimeout(() => setStatusMessage(null), 3000);
  };

  const handleAIAction = async (action: string) => {
    showStatus(`AI 正在执行: ${action}...`);
    
    let prompt = "";
    if (action === '优化') prompt = "请对当前全文进行专业术语优化和润色，使其更具权威性。";
    else if (action === '续写') prompt = "请根据当前内容，续写一个关于‘未来展望’或‘患者获益’的段落。";
    else if (action === '局部重写') {
      showStatus('请在右侧 Agent 对话框输入您的具体重写要求');
      return;
    }

    try {
      const result = await generateDraftContent(prompt, content);
      
      if (result.action === 'append') {
        const formattedText = result.content.startsWith('<') ? result.content : `<p class="text-slate-700 leading-relaxed mb-4">${result.content}</p>`;
        setContent(prev => prev + formattedText);
        setEditorKey(prev => prev + 1);
        showStatus('已追加到末尾');
      } else if (result.action === 'replace') {
        const cleanTarget = result.targetText?.trim();
        const currentContent = editorRef.current?.innerHTML || content;
        
        if (cleanTarget && currentContent.includes(cleanTarget)) {
          const newContent = currentContent.replace(cleanTarget, result.content);
          setContent(newContent);
          setEditorKey(prev => prev + 1);
          showStatus('已替换对应内容');
        } else {
          setContent(result.content);
          setEditorKey(prev => prev + 1);
          showStatus('已替换全文内容');
        }
      }
    } catch (error) {
      showStatus('AI 执行失败，请重试');
    }
  };

  const handleMCCAudit = () => {
    showStatus('正在触发 AI MCC 预审...');
    setTimeout(() => {
      showStatus('预审完成！合规性评分：98/100。建议：无风险。');
    }, 2000);
  };

  const handleFormatChange = (tag: string) => {
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand('formatBlock', false, tag);
    }
  };

  return (
    <div className="flex flex-col h-full gap-6 relative">
      {/* Status Toast */}
      {statusMessage && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-[100] bg-white border border-black/5 px-6 py-3 rounded-full text-sm font-medium shadow-lg flex items-center animate-in slide-in-from-top-4 fade-in duration-300">
          <Sparkles size={16} className="mr-3 text-slate-700 animate-pulse" />
          <span className="text-slate-700">{statusMessage}</span>
        </div>
      )}

      <div className="relative py-8 mb-4">
        <div className="pl-0">
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">Phase 04</span>
            <div className="h-px w-12 bg-slate-200"></div>
          </div>
          <h2 className="text-3xl font-medium text-slate-900 tracking-tight">AI 生成初稿 (Drafting)</h2>
          <p className="text-sm text-slate-500 mt-2 max-w-2xl">基于大纲分段生成，支持局部重写、续写与一键合规预审。</p>
        </div>
      </div>

      {/* Editor Area */}
      <div className="flex-1 flex flex-col space-y-6">
        <div className="flex items-center justify-end mb-4">
          <button 
            onClick={() => setShowHistory(true)}
            className="flex items-center space-x-2 px-5 py-2.5 bg-white border border-black/5 text-slate-600 rounded-xl text-sm font-medium hover:border-slate-300 hover:shadow-sm transition-all shadow-sm"
          >
            <History size={16} />
            <span className="tracking-wider uppercase text-xs">版本历史 (History)</span>
          </button>
        </div>

        {/* Editor Toolbar */}
        <div className="bg-white border border-black/5 rounded-2xl overflow-hidden flex flex-col flex-1 shadow-sm">
          <div className="bg-slate-50/50 border-b border-black/5 p-3 flex items-center space-x-2 shrink-0">
            <button 
              onClick={() => handleAIAction('优化')}
              className="px-4 py-2 text-slate-600 hover:bg-white hover:shadow-sm rounded-lg text-xs font-medium flex items-center transition-all group border border-transparent hover:border-black/5"
            >
              <Wand2 size={14} className="mr-2 text-slate-700 group-hover:rotate-12 transition-transform" /> AI 优化
            </button>
            <div className="w-px h-4 bg-slate-200 mx-2"></div>
            <button onClick={() => handleAIAction('续写')} className="px-4 py-2 text-slate-600 hover:bg-white hover:shadow-sm rounded-lg text-xs font-medium transition-all border border-transparent hover:border-black/5">续写</button>
            <button onClick={() => handleAIAction('局部重写')} className="px-4 py-2 text-slate-600 hover:bg-white hover:shadow-sm rounded-lg text-xs font-medium transition-all border border-transparent hover:border-black/5">局部重写</button>
            <div className="w-px h-4 bg-slate-200 mx-2"></div>
            <select 
              className="text-xs border border-transparent bg-transparent text-slate-600 outline-none cursor-pointer font-medium px-3 py-2 hover:bg-white hover:border-black/5 hover:shadow-sm rounded-lg transition-all"
              onChange={(e) => handleFormatChange(e.target.value)}
              defaultValue="p"
            >
              <option value="p">正文 (Paragraph)</option>
              <option value="h1">标题 1 (Heading 1)</option>
              <option value="h2">标题 2 (Heading 2)</option>
            </select>
          </div>

          {/* Editor Content */}
          <div 
            key={editorKey}
            ref={editorRef}
            className="flex-1 p-10 overflow-y-auto scrollbar-thin prose prose-slate max-w-none outline-none transition-all min-h-[400px] bg-white prose-headings:font-medium prose-p:text-slate-600"
            contentEditable
            dangerouslySetInnerHTML={{ __html: content }}
            onBlur={(e) => setContent(e.currentTarget.innerHTML)}
          />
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

      {/* Version History Modal */}
      {showHistory && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/20 backdrop-blur-sm p-6">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-lg max-h-[80vh] flex flex-col overflow-hidden border border-black/5 animate-in fade-in zoom-in-95 duration-200">
            <div className="p-6 border-b border-black/5 flex items-center justify-between bg-slate-50/50">
              <h3 className="text-base font-medium text-slate-900 flex items-center tracking-tight">
                <History size={18} className="mr-2 text-slate-700" />
                版本历史 (Version History)
              </h3>
              <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-slate-200 rounded-full transition-all">
                <X size={18} className="text-slate-500" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6 space-y-3 scrollbar-thin">
              <HistoryItem time="今天 10:45" user="David (AI 优化)" active />
              <HistoryItem time="今天 10:30" user="David (手动编辑)" />
              <HistoryItem time="今天 10:15" user="AI 系统 (初始生成)" />
            </div>
            <div className="p-6 border-t border-black/5 flex justify-end bg-slate-50/50">
              <button onClick={() => setShowHistory(false)} className="novartis-btn-primary">确定</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function HistoryItem({ time, user, active = false }: { time: string, user: string, active?: boolean }) {
  return (
    <div className={`p-4 border rounded-2xl flex items-center justify-between cursor-pointer transition-all duration-300 ${
      active ? 'border-[var(--color-novartis-blue)] bg-[#F0F0F0] shadow-[0_0_15px_rgba(4,96,169,0.2)]' : 'border-black/5 bg-white hover:border-[var(--color-novartis-blue)]/50 hover:shadow-[0_0_12px_rgba(4,96,169,0.1)]'
    }`}>
      <div className="flex items-center space-x-4">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${active ? 'bg-[var(--color-novartis-blue)] text-white shadow-sm' : 'bg-slate-100 text-slate-500'}`}>
          <FileText size={20} />
        </div>
        <div>
          <p className="font-medium text-slate-900 text-sm">{user}</p>
          <p className="text-xs text-slate-500 mt-0.5">{time}</p>
        </div>
      </div>
      {active && <span className="text-[10px] font-medium text-slate-700 bg-white px-2.5 py-1 rounded-md border border-black/5 uppercase tracking-wider shadow-sm">当前版本</span>}
    </div>
  );
}
