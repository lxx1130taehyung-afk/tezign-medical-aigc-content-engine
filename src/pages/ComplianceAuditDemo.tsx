import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { CheckCircle2, AlertCircle, Loader2, FileText, ShieldAlert, Minimize2, Maximize2, Send } from 'lucide-react';

// --- Mock Data ---
const ARTICLE_CONTENT = [
  { id: 'p1', text: '诺华（Novartis）致力于探索新药，改善人们的生活质量。我们在全球拥有超过10万名员工，致力于创新疗法的研发。' },
  { id: 'p2', text: '本产品可以100%治愈所有类型的心血管疾病，无任何副作用。', hasIssue: true },
  { id: 'p3', text: '心血管疾病是全球范围内的主要健康挑战之一。我们的研发团队经过多年的努力，推出了一系列创新药物。' },
  { id: 'p4', text: '建议患者每天服用3次，每次2片，即可在一个月内彻底根除病因。', hasIssue: true },
  { id: 'p5', text: '请在医生的指导下使用本产品。如出现不适，请立即停药并就医。' },
  { id: 'p6', text: '未来，诺华将继续加大在心血管领域的研发投入，为患者带来更多希望。' }
];

const AUDIT_ISSUES = [
  { id: 'p2', type: 'critical', title: '绝对化用语与虚假承诺', desc: '“100%治愈”、“无任何副作用”违反了医疗广告合规要求，不能包含绝对化保证。' },
  { id: 'p4', type: 'warning', title: '不当的疗效断言', desc: '“彻底根除病因”属于夸大宣传，需修改为“有助于缓解症状”或提供充分的临床数据支持。' }
];

// --- Components ---

// 1. Stepper Component
const Stepper = ({ currentStep }: { currentStep: number }) => {
  const steps = ['生成 Brief', '编辑长图文', '合规审核'];
  return (
    <div className="flex items-center justify-center space-x-4 p-4 bg-white/80 backdrop-blur-md border-b border-black/5 sticky top-0 z-10">
      {steps.map((step, index) => {
        const stepNum = index + 1;
        const isActive = currentStep === stepNum;
        const isPast = currentStep > stepNum;
        return (
          <div key={step} className="flex items-center">
            <div className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium transition-all duration-500 ${
              isPast ? 'bg-[#004185] text-white' : 
              isActive ? 'bg-[#004185] text-white animate-pulse shadow-[0_0_12px_rgba(0,65,133,0.6)]' : 
              'bg-gray-200 text-gray-500'
            }`}>
              {isPast ? <CheckCircle2 size={16} /> : stepNum}
            </div>
            <span className={`ml-2 text-sm font-medium transition-colors duration-300 ${isActive || isPast ? 'text-[#004185]' : 'text-gray-500'}`}>
              {step}
            </span>
            {index < steps.length - 1 && (
              <div className={`w-12 h-0.5 mx-4 transition-colors duration-500 ${isPast ? 'bg-[#004185]' : 'bg-gray-200'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
};

// 2. Typewriter Effect Component
const TypewriterText = ({ text, speed = 30, onComplete }: { text: string, speed?: number, onComplete?: () => void }) => {
  const [displayedText, setDisplayedText] = useState('');
  
  useEffect(() => {
    let i = 0;
    setDisplayedText('');
    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayedText((prev) => prev + text.charAt(i));
        i++;
      } else {
        clearInterval(timer);
        if (onComplete) onComplete();
      }
    }, speed);
    return () => clearInterval(timer);
  }, [text, speed, onComplete]);
  
  return <span>{displayedText}</span>;
};

// 3. Structured Audit Card Component (Embedded in Chat)
const AuditCard = ({ issues, onIssueClick }: { issues: typeof AUDIT_ISSUES, onIssueClick: (id: string) => void }) => {
  return (
    <div className="mt-4 bg-white rounded-xl border border-black/5 shadow-sm overflow-hidden">
      <div className="bg-gradient-to-r from-[#F5F7F9] to-white px-4 py-3 border-b border-black/5 flex items-center justify-between">
        <div className="flex items-center text-[#004185] font-medium">
          <ShieldAlert size={18} className="mr-2" />
          合规预审报告
        </div>
        <div className="text-xs font-medium bg-red-50 text-red-600 px-2.5 py-1 rounded-full border border-red-100">
          发现 {issues.length} 个风险点
        </div>
      </div>
      <div className="p-2">
        {issues.map((issue) => (
          <div 
            key={issue.id}
            onClick={() => onIssueClick(issue.id)}
            className="p-3 mb-2 rounded-lg cursor-pointer transition-all duration-200 hover:bg-[#F5F7F9] hover:shadow-[0_2px_8px_rgba(0,65,133,0.1)] border border-transparent hover:border-[#004185]/20 group"
          >
            <div className="flex items-start">
              {issue.type === 'critical' ? 
                <AlertCircle size={16} className="text-red-500 mt-0.5 mr-2 flex-shrink-0" /> : 
                <AlertCircle size={16} className="text-amber-500 mt-0.5 mr-2 flex-shrink-0" />
              }
              <div>
                <h4 className="text-sm font-medium text-slate-800 group-hover:text-[#004185] transition-colors">{issue.title}</h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">{issue.desc}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- Main Page Component ---
export function ComplianceAuditDemo() {
  const [chatState, setChatState] = useState<'idle' | 'thinking' | 'typing' | 'done'>('idle');
  const [highlightedId, setHighlightedId] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  // Handle clicking an issue to scroll and highlight
  const handleIssueClick = (id: string) => {
    setHighlightedId(id);
    const element = document.getElementById(`content-${id}`);
    if (element) {
      // Scroll to view with smooth behavior
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      
      // Optional: Remove highlight after a delay if desired
      // setTimeout(() => setHighlightedId(null), 3000);
    }
  };

  // Simulate the audit process
  const startAudit = () => {
    setChatState('thinking');
    // Simulate API call / thinking time
    setTimeout(() => {
      setChatState('typing');
    }, 2500); 
  };

  return (
    <div className="h-screen flex flex-col font-sans overflow-hidden">
      <Stepper currentStep={3} />
      
      <div className="flex-1 flex overflow-hidden p-4 gap-4 max-w-[1600px] mx-auto w-full">
        
        {/* Left Panel: Content View */}
        <div className="flex-1 bg-white rounded-2xl shadow-sm border border-black/5 flex flex-col overflow-hidden relative">
          <div className="p-4 border-b border-black/5 bg-white flex items-center justify-between z-10">
            <div className="flex items-center">
              <FileText size={18} className="text-[#004185] mr-2" />
              <h2 className="font-medium text-slate-800">图文内容预览</h2>
            </div>
            <div className="text-xs text-slate-400">自动保存于 14:02</div>
          </div>
          
          <div className="flex-1 overflow-y-auto p-8 md:p-12 scroll-smooth">
            <div className="max-w-3xl mx-auto space-y-6">
              <h1 className="text-2xl font-bold text-slate-900 mb-8 text-center">心血管疾病创新疗法介绍</h1>
              {ARTICLE_CONTENT.map((p) => (
                <p 
                  key={p.id} 
                  id={`content-${p.id}`}
                  className={`p-3 rounded-lg transition-all duration-500 text-slate-700 leading-relaxed text-base
                    ${highlightedId === p.id 
                      ? 'bg-yellow-50 ring-2 ring-yellow-400 shadow-sm text-slate-900 transform scale-[1.01]' 
                      : 'hover:bg-gray-50'
                    }
                  `}
                >
                  {p.text}
                </p>
              ))}
            </div>
          </div>
        </div>

        {/* Right Panel: Chat/Audit Sidebar */}
        <AnimatePresence initial={false}>
          {sidebarOpen ? (
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 420, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              transition={{ type: 'spring', bounce: 0, duration: 0.4 }}
              className="bg-white rounded-2xl shadow-sm border border-black/5 flex flex-col overflow-hidden flex-shrink-0"
            >
              <div className="p-4 border-b border-black/5 bg-white flex items-center justify-between z-10">
                <div className="flex items-center">
                  <div className="w-2 h-2 rounded-full bg-green-500 mr-2 animate-pulse"></div>
                  <h2 className="font-medium text-slate-800">AI 合规助手</h2>
                </div>
                <button 
                  onClick={() => setSidebarOpen(false)} 
                  className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                  title="收起侧边栏"
                >
                  <Minimize2 size={16} />
                </button>
              </div>
              
              <div className="flex-1 overflow-y-auto p-4 space-y-6 bg-gradient-to-b from-[#F5F7F9]/50 to-white">
                
                {/* User Message */}
                <div className="flex justify-end">
                  <div className="bg-[#004185] text-white px-4 py-3 rounded-2xl rounded-tr-sm max-w-[85%] shadow-sm">
                    <p className="text-sm leading-relaxed">请帮我审核这篇内容的合规性，特别是医疗广告相关的用语。</p>
                  </div>
                </div>

                {/* AI Response */}
                {chatState !== 'idle' && (
                  <div className="flex justify-start">
                    <div className="bg-white border border-black/5 px-4 py-4 rounded-2xl rounded-tl-sm max-w-[95%] shadow-sm">
                      {chatState === 'thinking' ? (
                        <div className="flex items-center text-[#004185] space-x-3 py-1">
                          <Loader2 size={18} className="animate-spin" />
                          <span className="text-sm font-medium">深度思考中，正在扫描合规风险...</span>
                        </div>
                      ) : (
                        <div>
                          <div className="text-sm text-slate-700 leading-relaxed">
                            <TypewriterText 
                              text="我已经完成了对该图文内容的合规预审。发现了一些潜在的风险点，主要集中在绝对化用语和疗效断言上。点击下方卡片中的风险项，即可在左侧原文中定位并高亮显示：" 
                              speed={20}
                              onComplete={() => setChatState('done')}
                            />
                          </div>
                          
                          {chatState === 'done' && (
                            <motion.div 
                              initial={{ opacity: 0, y: 10 }} 
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ duration: 0.4 }}
                            >
                              <AuditCard issues={AUDIT_ISSUES} onIssueClick={handleIssueClick} />
                            </motion.div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
              
              {/* Input Area */}
              <div className="p-4 border-t border-black/5 bg-white">
                {chatState === 'idle' ? (
                  <button 
                    onClick={startAudit}
                    className="w-full flex items-center justify-center bg-[#004185] text-white py-3 rounded-xl font-medium text-sm transition-all duration-300 hover:bg-[#003366] hover:shadow-[0_0_15px_rgba(0,65,133,0.4)] active:scale-95"
                  >
                    <ShieldAlert size={16} className="mr-2" />
                    开始合规预审
                  </button>
                ) : (
                  <div className="relative flex items-center">
                    <input 
                      type="text" 
                      placeholder="输入其他修改指令..." 
                      disabled={chatState !== 'done'}
                      className="w-full pl-4 pr-10 py-3 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#004185]/20 focus:border-[#004185]/50 transition-all disabled:opacity-50"
                    />
                    <button 
                      disabled={chatState !== 'done'}
                      className="absolute right-2 p-1.5 text-[#004185] hover:bg-blue-50 rounded-lg transition-colors disabled:opacity-50"
                    >
                      <Send size={16} />
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <motion.div 
              initial={{ width: 0, opacity: 0 }}
              animate={{ width: 64, opacity: 1 }}
              exit={{ width: 0, opacity: 0 }}
              className="bg-white rounded-2xl shadow-sm border border-black/5 flex flex-col items-center py-4 flex-shrink-0"
            >
              <button 
                onClick={() => setSidebarOpen(true)} 
                className="p-3 text-[#004185] hover:bg-blue-50 rounded-xl transition-colors relative group" 
                title="展开合规助手"
              >
                <ShieldAlert size={20} />
                {chatState === 'done' && (
                  <span className="absolute top-2 right-2 w-2 h-2 bg-red-500 rounded-full border-2 border-white"></span>
                )}
                <div className="absolute left-full ml-2 px-2 py-1 bg-gray-800 text-white text-xs rounded opacity-0 group-hover:opacity-100 whitespace-nowrap pointer-events-none transition-opacity">
                  展开合规助手
                </div>
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
