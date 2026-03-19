import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Send, User, Bot, Sparkles, PlusCircle, ChevronRight, Check, X, Search } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { getAgentResponse } from '../services/gemini';
import { useLanguage } from '../contexts/LanguageContext';

const TypewriterText = ({ text, onType, onComplete }: { text: string, onType?: () => void, onComplete?: () => void }) => {
  const [displayedText, setDisplayedText] = useState('');
  const onTypeRef = useRef(onType);
  const onCompleteRef = useRef(onComplete);

  useEffect(() => {
    onTypeRef.current = onType;
    onCompleteRef.current = onComplete;
  }, [onType, onComplete]);
  
  useEffect(() => {
    let i = 0;
    setDisplayedText('');
    const timer = setInterval(() => {
      if (i < text.length) {
        setDisplayedText(prev => prev + text.charAt(i));
        i++;
        if (onTypeRef.current) onTypeRef.current();
      } else {
        clearInterval(timer);
        if (onCompleteRef.current) onCompleteRef.current();
      }
    }, 30);
    
    return () => clearInterval(timer);
  }, [text]);

  return <span>{displayedText}</span>;
};

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
  guidance?: string;
  suggestions?: string[];
  proposedContent?: string;
  proposedAction?: 'replace' | 'append';
  approvalAssetName?: string;
  approvalThumb?: string;
  approvalProgressImage?: string;
  isApplied?: boolean;
  isTypingOut?: boolean;
}

interface ChatAgentProps {
  key?: React.Key;
  onAction: (action: string, payload?: any) => void;
  isSplit: boolean;
  currentStep: string;
  isFloating?: boolean;
  hideChrome?: boolean;
  suppressInitialMessage?: boolean;
  externalNotice?: { id: number; content: string } | null;
}

export function ChatAgent({ onAction, isSplit, currentStep, isFloating, hideChrome, suppressInitialMessage, externalNotice }: ChatAgentProps) {
  const { locale } = useLanguage();
  const isEn = locale === 'en';
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [isExpanded, setIsExpanded] = useState(Boolean(isFloating));
  const [isManuallyCollapsed, setIsManuallyCollapsed] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isFirstRender = useRef(true);

  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isKnowledgeModalOpen, setIsKnowledgeModalOpen] = useState(false);
  const [selectedKnowledgeIds, setSelectedKnowledgeIds] = useState<number[]>([]);
  const messageIdCounterRef = useRef(0);
  const initialAssistantMessage = isEn
    ? 'I am your AI content copilot. Tell me what you need and I will assist your creation.'
    : '我是你的AI创作助手，告诉我你的需求，我将协助你完成创作。';
  const knowledgeAssets = [
    { 
      id: 1, 
      status: '已通过', 
      statusColor: 'text-green-600 bg-green-50 border-green-200', 
      name: '2024 Q1 Cosentyx Promotion Material ...', 
      projectCode: 'MLT0058664', 
      domain: 'IMMU', 
      product: 'Cosentyx', 
      type: '推广资料', 
      indication: 'PsO,PsA', 
      files: ['JPG'] 
    },
    { 
      id: 2, 
      status: '待提交', 
      statusColor: 'text-slate-600 bg-slate-50 border-slate-200', 
      name: '2024 Q4 Leqvio Promotion Material ...', 
      projectCode: 'MLT0058663', 
      domain: 'NEURO', 
      product: 'Leqvio', 
      type: '推广资料', 
      indication: 'Hyperlipidemia', 
      files: ['JPG', 'MP4'] 
    },
    { 
      id: 3, 
      status: '审批中', 
      statusColor: 'text-amber-600 bg-amber-50 border-amber-200', 
      name: '2024 Q3 Kisqali Promotion', 
      projectCode: 'MLT0058662', 
      domain: 'ONCO', 
      product: 'Kisqali', 
      type: '推广资料', 
      indication: 'Breast Cancer', 
      files: ['JPG', 'PNG'] 
    },
    { 
      id: 4, 
      status: '未通过', 
      statusColor: 'text-red-600 bg-red-50 border-red-200', 
      name: '2024 Q2 Entresto Promotion', 
      projectCode: 'MLT0058661', 
      domain: 'CARDIO', 
      product: 'Entresto', 
      type: '推广资料', 
      indication: 'Heart Failure', 
      files: ['JPG', 'MP4'] 
    },
    { 
      id: 5, 
      status: '已通过', 
      statusColor: 'text-green-600 bg-green-50 border-green-200', 
      name: '2024 Q1 Cosentyx Promotion', 
      projectCode: 'MLT0058660', 
      domain: 'IMMU', 
      product: 'Cosentyx', 
      type: '推广资料', 
      indication: 'PsO,PsA', 
      files: ['JPG', 'PNG'] 
    },
    { 
      id: 6, 
      status: '待提交', 
      statusColor: 'text-slate-600 bg-slate-50 border-slate-200', 
      name: '2024 Q4 Leqvio Promotion', 
      projectCode: 'MLT0058659', 
      domain: 'NEURO', 
      product: 'Leqvio', 
      type: '推广资料', 
      indication: 'Hyperlipidemia', 
      files: ['JPG'] 
    }
  ];
  const sleep = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));
  const nextMessageId = () => {
    messageIdCounterRef.current += 1;
    return `msg-${Date.now()}-${messageIdCounterRef.current}`;
  };

  useEffect(() => {
    if (suppressInitialMessage) return;
    setMessages(prev => {
      if (prev.length === 0) {
        return [
          {
            id: `welcome-${nextMessageId()}`,
            role: 'assistant',
            content: initialAssistantMessage,
            timestamp: new Date(),
            isTypingOut: true
          }
        ];
      }

      if (prev[0]?.id.startsWith('welcome-')) {
        const next = [...prev];
        next[0] = {
          ...next[0],
          content: initialAssistantMessage,
          isTypingOut: false
        };
        return next;
      }

      return prev;
    });
  }, [initialAssistantMessage, suppressInitialMessage]);

  // Auto-respond when step changes
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    // Avoid noisy system prompt when returning to source stage.
    if (currentStep === 'show-source') {
      return;
    }
    
    const triggerAutoResponse = async () => {
      setIsTyping(true);
      try {
        const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));
        // Send a system-like message to get the next step's guidance
        const response = await getAgentResponse(`[SYSTEM_EVENT] User moved to ${currentStep}`, currentStep, history, locale);
        if (!response?.reply || response.reply.includes('已回到素材准备阶段')) {
          return;
        }
        
        const assistantMsg: Message = {
          id: nextMessageId(),
          role: 'assistant',
          content: response.reply,
          timestamp: new Date(),
          guidance: response.guidance,
          suggestions: response.suggestions,
          approvalAssetName: response.approvalAssetName,
          approvalThumb: response.approvalThumb,
          approvalProgressImage: response.approvalProgressImage,
          isTypingOut: true
        };

        setMessages(prev => [...prev, assistantMsg]);
      } catch (error) {
        console.error("Auto-response Error:", error);
      } finally {
        setIsTyping(false);
      }
    };

    triggerAutoResponse();
  }, [currentStep]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  useEffect(() => {
    // Entering floating mode: expand by default unless user explicitly collapsed in current session.
    if (isFloating && !isManuallyCollapsed) {
      setIsExpanded(true);
    }
    // Leaving floating mode resets collapse memory so next entry auto-expands again.
    if (!isFloating) {
      setIsManuallyCollapsed(false);
      setIsExpanded(false);
    }
  }, [isFloating, isManuallyCollapsed]);

  useEffect(() => {
    if (!externalNotice?.content) return;
    const assistantMsg: Message = {
      id: nextMessageId(),
      role: 'assistant',
      content: externalNotice.content,
      timestamp: new Date(),
      suggestions: isEn
        ? ['Back to creation and revise', 'Notify approvers by email']
        : ['返回创作区修改', '给审批人发送邮件通知'],
      isTypingOut: true
    };
    setMessages(prev => [...prev, assistantMsg]);
  }, [externalNotice?.id, externalNotice?.content, isEn]);

  const handleSend = async (text?: string) => {
    const messageText = text || input;
    if (!messageText.trim() || isTyping) return;
    const normalized = messageText.replace(/\s+/g, '').replace(/[。！？!?,，]/g, '');
    const normalizedLower = normalized.toLowerCase();
    const isLongformIntent =
      normalized.includes('长图文') ||
      (normalized.includes('制作') && normalized.includes('图文')) ||
      (normalized.includes('生成') && normalized.includes('图文')) ||
      normalizedLower.includes('longform') ||
      normalizedLower.includes('longarticle') ||
      ((normalizedLower.includes('generate') || normalizedLower.includes('create')) &&
        (normalizedLower.includes('article') || normalizedLower.includes('content')));

    const userMsg: Message = {
      id: nextMessageId(),
      role: 'user',
      content: messageText,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMsg]);
    if (!text) setInput('');

    if (isLongformIntent) {
      const assistantMsg: Message = {
        id: nextMessageId(),
        role: 'assistant',
        content: isEn
          ? 'You can upload files, choose DAM assets, or generate directly without materials.'
          : '你可以选择上传文件、选择DAM素材，或不需要素材直接生成。',
        timestamp: new Date(),
        suggestions: isEn
          ? ['Upload Files', 'Choose DAM Assets', 'Generate Without Materials']
          : ['上传文件', '选择DAM素材', '不需要素材直接生成'],
        isTypingOut: true
      };
      setMessages(prev => [...prev, assistantMsg]);
      return;
    }

    if (normalized === '上传文件' || normalizedLower === 'uploadfiles' || normalizedLower === 'uploadlocalreferences') {
      setIsUploadModalOpen(true);
      const assistantMsg: Message = {
        id: nextMessageId(),
        role: 'assistant',
        content: isEn
          ? 'Please upload files. I will parse them and deeply understand your requirement.'
          : '请上传文件，我会解析并深度理解你的需求。',
        timestamp: new Date(),
        isTypingOut: true
      };
      setMessages(prev => [...prev, assistantMsg]);
      return;
    }

    if (
      normalized === '选择DAM素材' ||
      ((normalized.includes('素材') || normalized.includes('知识库')) &&
        normalizedLower.includes('dam') &&
        (normalized.includes('选择') || normalized.includes('检索') || normalized.includes('搜索'))) ||
      normalizedLower === 'choosedamassets' ||
      normalizedLower === 'searchassetsfromdam' ||
      normalizedLower === 'selectdamassets' ||
      (normalizedLower.includes('dam') &&
        normalizedLower.includes('asset') &&
        (normalizedLower.includes('choose') ||
          normalizedLower.includes('search') ||
          normalizedLower.includes('select')))
    ) {
      setIsKnowledgeModalOpen(true);
      const assistantMsg: Message = {
        id: nextMessageId(),
        role: 'assistant',
        content: isEn
          ? 'Great, please select the DAM assets you need in the selector.'
          : '好的，请在素材选择器中勾选需要使用的DAM素材。',
        timestamp: new Date(),
        isTypingOut: true
      };
      setMessages(prev => [...prev, assistantMsg]);
      return;
    }

    if (normalized === '进入配置确认' || normalizedLower === 'proceedtoconfiguration') {
      setIsTyping(true);
      setTimeout(() => {
        const assistantMsg: Message = {
          id: nextMessageId(),
          role: 'assistant',
          content: isEn 
            ? 'I have auto-filled the configuration based on the DAM assets. Please review and proceed.' 
            : '已根据DAM素材自动填充配置信息，请在左侧面板核对，然后进入大纲生成。',
          timestamp: new Date(),
          isTypingOut: true
        };
        setMessages(prev => [...prev, assistantMsg]);
        onAction('show-config', { autoFill: true });
        setIsTyping(false);
      }, 800);
      return;
    }

    if (normalized === '不需要素材直接生成' || normalizedLower === 'generatewithoutmaterials') {
      setIsTyping(true);
      try {
        const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));
        const response = await getAgentResponse(
          isEn ? 'Please help me generate a long-form article' : '请你帮我生成一个长图文',
          currentStep,
          history,
          locale
        );
        const assistantMsg: Message = {
          id: nextMessageId(),
          role: 'assistant',
          content: response.reply,
          timestamp: new Date(),
          guidance: response.guidance,
          suggestions: response.suggestions,
          proposedContent: response.proposedContent,
          proposedAction: response.proposedAction,
          approvalAssetName: response.approvalAssetName,
          approvalThumb: response.approvalThumb,
          approvalProgressImage: response.approvalProgressImage,
          isTypingOut: true
        };
        setMessages(prev => [...prev, assistantMsg]);
        if (response.action && response.action !== currentStep) {
          onAction(response.action);
        }
      } catch (error) {
        console.error("Agent Error:", error);
      } finally {
        setIsTyping(false);
      }
      return;
    }

    if (
      normalized.includes('我上传了以下文件') ||
      (normalized.includes('上传') && normalized.includes('文件')) ||
      normalizedLower.includes('iuploadedthefollowingfiles') ||
      (normalizedLower.includes('upload') && normalizedLower.includes('file'))
    ) {
      setIsTyping(true);
      const parsingMsg: Message = {
        id: nextMessageId(),
        role: 'assistant',
        content: isEn
          ? 'Parsing in progress, deeply understanding your requirement...'
          : '正在解析文件中，并深度理解您的需求...',
        timestamp: new Date(),
        isTypingOut: true
      };
      setMessages(prev => [...prev, parsingMsg]);
      await sleep(1500);

      const doneMsg: Message = {
        id: nextMessageId(),
        role: 'assistant',
        content: isEn
          ? 'Material parsing completed. Please review the configuration before generating the outline.'
          : '已完成文件解析，请在左侧面板完成相关字段的配置，然后进入大纲生成。',
        timestamp: new Date(),
        isTypingOut: true
      };
      setMessages(prev => [...prev, doneMsg]);
      onAction('show-config', { autoFill: false });
      setIsTyping(false);
      return;
    }

    setIsTyping(true);

    try {
      const history = messages.slice(-10).map(m => ({ role: m.role, content: m.content }));
      const response = await getAgentResponse(messageText, currentStep, history, locale);
      
      // Parse suggestions from reply if any (simple heuristic or update gemini.ts)
      // For now, let's assume the agent might return them in a specific format or we just extract them
      // Actually, let's update gemini.ts to return suggestions explicitly.
      
      const assistantMsg: Message = {
        id: nextMessageId(),
        role: 'assistant',
        content: response.reply,
        timestamp: new Date(),
        guidance: response.guidance,
        suggestions: response.suggestions,
        proposedContent: response.proposedContent,
        proposedAction: response.proposedAction,
        approvalAssetName: response.approvalAssetName,
        approvalThumb: response.approvalThumb,
        approvalProgressImage: response.approvalProgressImage,
        isTypingOut: true
      };

      setMessages(prev => [...prev, assistantMsg]);
      
      if (response.action && response.action !== currentStep) {
        onAction(response.action);
      }
    } catch (error) {
      console.error("Agent Error:", error);
    } finally {
      setIsTyping(false);
    }
  };

  const handleApply = (msgId: string, content: string, action: 'replace' | 'append') => {
    setMessages(prev => prev.map(m => m.id === msgId ? { ...m, isApplied: true } : m));
    onAction('apply-content', { content, action });
  };

  const handleFileUploadClick = () => {
    setIsUploadModalOpen(true);
  };

  const handleToggleKnowledge = (id: number) => {
    setSelectedKnowledgeIds(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  const handleConfirmKnowledgeSelection = () => {
    const selectedAssets = knowledgeAssets.filter(asset => selectedKnowledgeIds.includes(asset.id));
    if (selectedAssets.length === 0) return;
    const names = selectedAssets.map(asset => asset.name).join('、');
    setIsKnowledgeModalOpen(false);
    
    setIsTyping(true);
    const parsingMsg: Message = {
      id: nextMessageId(),
      role: 'assistant',
      content: isEn
        ? `Selected DAM assets: ${names}. Parsing and extracting tags...`
        : `已选择以下DAM素材：${names}。正在解析并提取相关信息...`,
      timestamp: new Date(),
      isTypingOut: true
    };
    setMessages(prev => [...prev, parsingMsg]);
    
    setTimeout(() => {
      const assistantMsg: Message = {
        id: nextMessageId(),
        role: 'assistant',
        content: isEn
          ? 'I have auto-filled the configuration based on the DAM assets. Please review and proceed.'
          : '我已根据DAM素材自动回填了相关字段，请在左侧面板补充选择其他字段，然后进入大纲生成。',
        timestamp: new Date(),
        isTypingOut: true
      };
      setMessages(prev => [...prev, assistantMsg]);
      onAction('show-config', { autoFill: true });
      setIsTyping(false);
    }, 1500);
  };

  const handleFileSelect = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = (e: any) => {
      const files = Array.from(e.target.files);
      const fileNames = files.map((f: any) => f.name).join(', ');
      setIsUploadModalOpen(false);
      handleSend(`我上传了以下文件：${fileNames}`);
    };
    input.click();
  };

  const Avatar = ({ role }: { role: 'user' | 'assistant' }) => {
    const isUser = role === 'user';
    return (
      <div className="relative w-9 h-9 rounded-full shrink-0">
        <div
          className={[
            'absolute inset-0 rounded-full overflow-hidden',
            'shadow-[0_14px_28px_rgba(15,23,42,0.12)]',
            'ring-1 ring-black/5',
            isUser
              ? 'bg-[linear-gradient(135deg,rgba(148,163,184,0.75),rgba(255,255,255,0.95))]'
              : 'bg-[linear-gradient(135deg,rgba(0,65,133,1),rgba(6,95,170,0.85))]',
          ].join(' ')}
        >
          {/* corner highlight */}
          <div className="absolute -inset-4 bg-[radial-gradient(32px_circle_at_30%_20%,rgba(255,255,255,0.95),transparent_62%)] opacity-55" />
          {/* subtle vignette */}
          <div className="absolute inset-0 bg-[radial-gradient(28px_circle_at_70%_80%,rgba(0,0,0,0.18),transparent_60%)] opacity-35" />
          {/* crisp inner rim */}
          <div className="absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.40)]" />
        </div>
        <div className="absolute inset-0 flex items-center justify-center">
          <div
            className={[
              'w-6 h-6 rounded-full flex items-center justify-center',
              isUser ? 'bg-white/60 text-slate-700' : 'bg-white/18 text-white',
              'shadow-[inset_0_0_0_1px_rgba(255,255,255,0.25)]',
            ].join(' ')}
          >
            {isUser ? <User size={16} /> : <Bot size={16} />}
          </div>
        </div>
      </div>
    );
  };

  const chatContent = (
    <div className={`flex flex-col h-full transition-all duration-700 ${
      hideChrome ? 'bg-transparent' : 'bg-white border-l border-black/5'
    } ${
      isFloating 
        ? 'w-[400px] h-[600px] rounded-2xl border-t border-r border-b overflow-hidden shadow-xl shadow-floating-chat' 
        : (isSplit
            ? 'w-full'
            : (hideChrome ? 'w-full' : 'max-w-4xl mx-auto w-full rounded-2xl border-t border-r border-b overflow-hidden shadow-sm shadow-chat-chrome'))
    }`}>
      {/* Header */}
      {!hideChrome && (
        <div className="p-5 border-b border-black/5 flex items-center justify-between bg-white">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-900 border border-black/5">
              <Bot size={20} />
            </div>
            <div>
              <h3 className="text-sm font-medium text-slate-900">Al Content Engine of Novartis</h3>
              <div className="flex items-center space-x-2 mt-0.5">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                <span className="text-[10px] text-slate-500 font-medium">System Online</span>
              </div>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            {isFloating && (
              <button 
                onClick={() => {
                  setIsExpanded(false);
                  setIsManuallyCollapsed(true);
                }}
                className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all"
              >
                <X size={18} />
              </button>
            )}
            {!isFloating && (
              <button className="p-2 text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-lg transition-all">
                <Sparkles size={18} />
              </button>
            )}
          </div>
        </div>
      )}

      {/* Messages */}
      <div className={`flex-1 overflow-y-auto space-y-6 scrollbar-thin scrollbar-thumb-slate-200 scroll-smooth ${
        hideChrome ? 'p-10' : 'p-6'
      }`}>
        <AnimatePresence initial={false}>
          {messages.map((msg) => (
            <motion.div
              key={msg.id}
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
              className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
            >
              <div className={`flex ${msg.role === 'user' ? 'max-w-[85%]' : 'max-w-full'} ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'} items-start gap-3`}>
                <Avatar role={msg.role} />
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-slate-100 text-slate-900 rounded-tr-sm' 
                    : 'bg-white border border-[var(--color-novartis-blue)]/20 text-slate-700 rounded-tl-sm chat-bubble-ai'
                }`}>
                  {msg.isTypingOut ? (
                    <TypewriterText 
                      text={msg.content} 
                      onType={scrollToBottom}
                      onComplete={() => {
                        setMessages(prev => prev.map(m => m.id === msg.id ? { ...m, isTypingOut: false } : m));
                      }} 
                    />
                  ) : (
                    msg.content
                  )}

                  {msg.approvalAssetName && msg.approvalThumb && !msg.isTypingOut && (
                    <div className="mt-4 rounded-xl border border-black/5 bg-slate-50 p-3 space-y-3">
                      <div className="text-xs font-medium text-slate-500">素材审批信息</div>
                      <div className="flex flex-col gap-2 rounded-lg border border-black/5 bg-white p-2 sm:flex-row sm:items-center">
                        <img src={msg.approvalThumb} alt="素材缩略图" className="w-12 h-16 object-cover rounded-md border border-black/5 bg-white" />
                        <div className="min-w-0">
                          <div className="text-[11px] text-slate-500">素材名称</div>
                          <div className="text-xs font-medium text-slate-700 leading-snug break-all">{msg.approvalAssetName}</div>
                        </div>
                      </div>
                      <div className="rounded-lg border border-black/5 bg-white p-2">
                        <div className="text-[11px] text-slate-500 mb-2">审批进度</div>
                        <div className="rounded-md border border-black/5 bg-white p-3">
                          <div className="space-y-4">
                            <div className="grid grid-cols-[18px_1fr] gap-3 items-start">
                              <div className="flex flex-col items-center">
                                <span className="w-4 h-4 rounded-full bg-[var(--color-novartis-blue)] text-white text-[10px] flex items-center justify-center">
                                  <Check size={10} />
                                </span>
                                <span className="mt-1 w-[2px] h-10 bg-[var(--color-novartis-blue)]/60" />
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-slate-800">发起审批</p>
                                <p className="text-xs text-slate-500 mt-0.5">1人</p>
                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                  <span className="w-7 h-7 rounded-full border-2 border-[var(--color-novartis-blue)] flex items-center justify-center text-[10px] text-slate-500 bg-white">赵</span>
                                  <span className="text-xs text-slate-500 break-all">Zhao.Zh...</span>
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-[18px_1fr] gap-3 items-start">
                              <div className="flex flex-col items-center">
                                <span className="w-4 h-4 rounded-full bg-[var(--color-novartis-blue)] text-white text-[10px] flex items-center justify-center">
                                  <Check size={10} />
                                </span>
                                <span className="mt-1 w-[2px] h-10 bg-[var(--color-novartis-blue)]/60" />
                              </div>
                              <div>
                                <p className="text-sm font-semibold text-slate-800">LM审批</p>
                                <p className="text-xs text-slate-500 mt-0.5">1人</p>
                                <div className="mt-2 flex flex-wrap items-center gap-2">
                                  <span className="w-7 h-7 rounded-full border-2 border-[var(--color-novartis-blue)] flex items-center justify-center text-[10px] text-slate-500 bg-white">高</span>
                                  <span className="text-xs text-slate-500 break-all">Gao.Zo...</span>
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-[18px_1fr] gap-3 items-start">
                              <div className="flex flex-col items-center">
                                <span className="w-4 h-4 rounded-full bg-[var(--color-novartis-blue)] text-white text-[10px] flex items-center justify-center">
                                  <Check size={10} />
                                </span>
                              </div>
                              <div>
                                <div className="flex items-center justify-between">
                                  <p className="text-sm font-semibold text-slate-800">医学审批1</p>
                                  <span className="text-xs text-slate-500">4人</span>
                                </div>
                                <div className="mt-2 grid grid-cols-1 gap-2 text-xs text-slate-500">
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center bg-white shrink-0">杨</span>
                                    <span className="truncate">Yang.Sh...</span>
                                  </div>
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center bg-white shrink-0">李</span>
                                    <span className="truncate">Li.Xingyu</span>
                                  </div>
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="w-7 h-7 rounded-full border border-slate-200 flex items-center justify-center bg-white shrink-0">龚</span>
                                    <span className="truncate">Gong.Li...</span>
                                  </div>
                                  <div className="flex items-center gap-2 min-w-0">
                                    <span className="w-7 h-7 rounded-full border-2 border-[var(--color-novartis-blue)] flex items-center justify-center bg-white shrink-0">王</span>
                                    <span className="truncate">Wang.Ji...</span>
                                  </div>
                                </div>
                              </div>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
              
              {msg.suggestions && msg.role === 'assistant' && !msg.isTypingOut && (
                <div className="mt-3 ml-11 flex flex-wrap gap-2">
                  {msg.suggestions.map((suggestion, idx) => (
                    <button
                      key={idx}
                      onClick={() => {
                        if (suggestion.includes('上传本地参考文件') || suggestion.includes('Upload')) {
                          setIsUploadModalOpen(true);
                        } else {
                          handleSend(suggestion);
                        }
                      }}
                      className="text-xs font-medium bg-white border border-black/5 text-slate-600 px-4 py-2 rounded-full hover:border-[var(--color-novartis-blue)]/35 hover:text-[var(--color-novartis-blue)] hover:bg-white hover:shadow-[0_12px_28px_rgba(15,23,42,0.10)] transition-all"
                    >
                      {suggestion}
                    </button>
                  ))}
                </div>
              )}

              {msg.guidance && !msg.isTypingOut && (
                <div className="mt-2 ml-11 flex items-center space-x-1.5 text-[10px] font-medium text-slate-500">
                  <ChevronRight size={12} />
                  <span>{msg.guidance}</span>
                </div>
              )}
            </motion.div>
          ))}
          {isTyping && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-start gap-3"
            >
              <Avatar role="assistant" />
              <div className="bg-white border border-[var(--color-novartis-blue)]/15 p-4 rounded-2xl rounded-tl-sm flex items-center space-x-3 shadow-[0_12px_28px_rgba(15,23,42,0.10)]">
                <div className="w-4 h-4 border-2 border-[var(--color-novartis-blue)] border-t-transparent rounded-full animate-spin"></div>
                <span className="text-xs text-slate-500 font-medium">
                  {isEn ? 'AI is reasoning deeply, please wait...' : 'AI 正在深度思考，请稍候...'}
                </span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className={`${hideChrome ? 'p-10 pt-0 bg-transparent border-0' : 'p-5 border-t border-black/5 bg-white'}`}>
        <div
          className={[
            'relative flex items-center transition-all p-2 group',
            hideChrome
              ? 'bg-transparent border-0 shadow-none rounded-none hover:shadow-[0_8px_24px_rgba(0,0,0,0.06),0_0_0_4px_rgba(0,65,133,0.05)] rounded-full'
              : 'bg-white rounded-full border border-slate-300 shadow-[0_4px_12px_rgba(0,0,0,0.03),inset_0_2px_4px_rgba(0,0,0,0.02)] hover:shadow-[0_0_0_4px_rgba(0,65,133,0.08),0_8px_24px_rgba(0,65,133,0.1)] focus-within:border-[#739dd0]/40 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(115,157,208,0.1),0_8px_24px_rgba(0,65,133,0.08)]',
          ].join(' ')}
        >
          <button 
            onClick={handleFileUploadClick}
            className={[
              'p-2.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-all rounded-full',
              hideChrome ? 'hover:bg-transparent' : '',
            ].join(' ')}
            title="上传文件"
          >
            <PlusCircle size={22} strokeWidth={1.5} />
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            placeholder={isEn ? "Type your instruction, e.g. 'Make the tone more professional'..." : "输入你的指令，例如：'帮我把语气调得更专业一些'..."}
            className="flex-1 bg-transparent border-none outline-none px-4 py-3 text-sm text-slate-700 placeholder:text-slate-400 focus:outline-none focus:ring-0"
            disabled={isTyping}
          />
          <button 
            onClick={() => handleSend()}
            disabled={!input.trim() || isTyping}
            className={[
              'p-2.5 bg-[#8da7c7] text-white rounded-full',
              'hover:bg-[#739dd0] disabled:opacity-50 disabled:hover:bg-[#8da7c7] disabled:hover:shadow-none transition-all ml-2 shadow-sm',
            ].join(' ')}
          >
            <Send size={18} className="transform -translate-y-[1px] translate-x-[1px]" />
          </button>
        </div>
        <p className="text-[10px] text-slate-400 mt-3 text-center font-medium">
          {isEn
            ? 'AI Agent may produce inaccuracies. Please verify critical information.'
            : 'AI 生成内容可能存在偏差，请核验关键信息。'}
        </p>
      </div>

      {/* Upload Modal */}
      {isUploadModalOpen && createPortal(
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-6">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-5 border-b border-black/5 flex justify-between items-center bg-white">
              <h3 className="text-base font-medium text-slate-900">{isEn ? 'Upload Reference Files' : '上传参考文件'}</h3>
              <button type="button" onClick={() => setIsUploadModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-6">
              <div 
                onClick={handleFileSelect}
                className="p-10 text-center border border-dashed border-slate-300 rounded-xl hover:border-slate-400 hover:bg-slate-50 transition-all cursor-pointer group"
              >
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform border border-black/5">
                  <PlusCircle size={24} className="text-slate-400 group-hover:text-slate-600" />
                </div>
                <p className="text-sm font-medium text-slate-700">
                  {isEn ? 'Click or drag files here to upload' : '点击或将文件拖拽到此处上传'}
                </p>
                <p className="text-xs text-slate-400 mt-1.5">
                  {isEn ? 'Supports PDF, DOCX, PPTX (max 50MB each)' : '支持 PDF, DOCX, PPTX (单个文件不超过 50MB)'}
                </p>
              </div>
            </div>
            <div className="p-5 border-t border-black/5 bg-slate-50 flex justify-end">
              <button type="button" onClick={() => setIsUploadModalOpen(false)} className="px-5 py-2 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-200 transition-colors mr-3">{isEn ? 'Cancel' : '取消'}</button>
              <button type="button" onClick={handleFileSelect} className="novartis-btn-primary px-5 py-2 text-sm">{isEn ? 'Select Files' : '选择文件'}</button>
            </div>
          </div>
        </div>,
        document.body
      )}

      {/* Knowledge Selector Modal */}
      {isKnowledgeModalOpen && createPortal(
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 md:p-6">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-[1000px] overflow-hidden animate-in fade-in zoom-in duration-300 flex flex-col h-auto max-h-[85vh] md:max-h-[80vh]">
            <div className="p-4 md:p-5 border-b border-black/5 flex flex-wrap justify-between items-center gap-3 bg-white flex-shrink-0">
              <div className="flex items-center gap-2 md:gap-4">
                <h3 className="text-base md:text-lg font-medium text-slate-900">请选择内容审批素材</h3>
                <span className="text-[10px] md:text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded-full whitespace-nowrap">共 1,022 项</span>
              </div>
              <div className="flex items-center gap-3 md:gap-4 ml-auto">
                <span className="text-sm text-slate-600">已选 <span className="font-semibold text-[var(--color-novartis-blue)]">{selectedKnowledgeIds.length}</span> 项</span>
                <button
                  type="button"
                  onClick={handleConfirmKnowledgeSelection}
                  disabled={selectedKnowledgeIds.length === 0}
                  className="bg-[var(--color-novartis-blue)] text-white px-5 py-1.5 rounded-md text-sm font-medium disabled:opacity-50 hover:bg-[#003366] transition-colors"
                >
                  确认
                </button>
                <div className="w-px h-4 bg-slate-300"></div>
                <button
                  type="button"
                  onClick={() => setIsKnowledgeModalOpen(false)}
                  className="text-slate-400 hover:text-slate-600 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>
            </div>

            <div className="p-3 md:p-4 border-b border-black/5 bg-slate-50/50 flex flex-wrap justify-between items-center gap-3 flex-shrink-0">
              <div className="flex flex-wrap items-center gap-2 md:gap-3">
                <div className="relative w-full md:w-auto">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                  <input 
                    type="text" 
                    placeholder="搜索项目名称..." 
                    className="pl-9 pr-4 py-1.5 border border-black/10 rounded-md text-sm w-full md:w-48 focus:outline-none focus:border-[var(--color-novartis-blue)] focus:ring-1 focus:ring-[var(--color-novartis-blue)]"
                  />
                </div>
                <select className="border border-black/10 rounded-md px-3 py-1.5 text-sm text-slate-600 bg-white focus:outline-none flex-1 md:flex-none">
                  <option>全部状态</option>
                </select>
                <select className="border border-black/10 rounded-md px-3 py-1.5 text-sm text-slate-600 bg-white focus:outline-none flex-1 md:flex-none">
                  <option>全部产品</option>
                </select>
                <select className="border border-black/10 rounded-md px-3 py-1.5 text-sm text-slate-600 bg-white focus:outline-none flex-1 md:flex-none">
                  <option>全部适应症</option>
                </select>
              </div>
              <div className="flex items-center gap-2 text-sm text-slate-500 cursor-pointer hover:text-slate-700 whitespace-nowrap ml-auto">
                <span>创建时间</span>
                <span className="text-[10px]">↑↓</span>
              </div>
            </div>

            <div className="p-4 md:p-6 overflow-y-auto flex-1 bg-slate-50/30">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                {knowledgeAssets.map((asset) => {
                  const checked = selectedKnowledgeIds.includes(asset.id);
                  return (
                    <div
                      key={asset.id}
                      onClick={() => handleToggleKnowledge(asset.id)}
                      className={`cursor-pointer rounded-xl border p-5 transition-all bg-white ${
                        checked
                          ? 'border-[var(--color-novartis-blue)] shadow-[0_0_0_1px_rgba(0,65,133,1),0_8px_24px_rgba(0,0,0,0.06)]'
                          : 'border-black/10 hover:border-black/20 hover:shadow-md'
                      }`}
                    >
                      <div className="flex items-start justify-between mb-4">
                        <div className="flex items-center gap-2 overflow-hidden pr-2">
                          <span className={`px-2 py-0.5 rounded text-[10px] font-medium border whitespace-nowrap ${asset.statusColor}`}>
                            {asset.status}
                          </span>
                          <h4 className="text-sm font-semibold text-slate-800 truncate">{asset.name}</h4>
                        </div>
                        <button 
                          className={`flex items-center gap-1.5 px-2 py-1 rounded border text-xs transition-colors shrink-0 ${
                            checked ? 'bg-[var(--color-novartis-blue)] border-[var(--color-novartis-blue)] text-white' : 'bg-white border-black/10 text-slate-500 hover:bg-slate-50'
                          }`}
                        >
                          <Check size={12} className={checked ? 'opacity-100' : 'opacity-0'} />
                          {checked ? '已选' : '全选'}
                        </button>
                      </div>

                      <div className="grid grid-cols-2 gap-y-3 gap-x-4 text-xs text-slate-500 mb-5">
                        <div className="flex gap-1"><span className="text-slate-400">项目代码:</span> <span className="truncate">{asset.projectCode}</span></div>
                        <div className="flex gap-1"><span className="text-slate-400">领域:</span> <span className="truncate">{asset.domain}</span></div>
                        <div className="flex gap-1"><span className="text-slate-400">产品:</span> <span className="truncate">{asset.product}</span></div>
                        <div className="flex gap-1"><span className="text-slate-400">类型:</span> <span className="truncate">{asset.type}</span></div>
                        <div className="flex gap-1 col-span-2"><span className="text-slate-400">适应症:</span> <span className="truncate">{asset.indication}</span></div>
                      </div>

                      <div className="flex gap-3 overflow-x-auto pb-2 scrollbar-thin">
                        {asset.files.map((f, i) => (
                          <div key={i} className="w-[120px] h-[80px] bg-slate-100 rounded-lg flex-shrink-0 relative border border-black/5 overflow-hidden">
                            <span className="absolute top-1.5 right-1.5 bg-slate-700 text-white text-[9px] font-bold px-1.5 py-0.5 rounded shadow-sm opacity-80">{f}</span>
                            <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-transparent"></div>
                            {/* Dummy preview icon/image place */}
                            <div className="absolute bottom-2 left-2 text-[8px] text-slate-400 font-medium">Asset_{i+1}.{f.toLowerCase()}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
            
            <div className="p-3 md:p-4 border-t border-black/5 bg-white flex flex-wrap justify-between items-center gap-4 flex-shrink-0">
              <div className="flex items-center gap-2 text-sm text-slate-600">
                <span className="hidden sm:inline">共 1,022 项</span>
              </div>
              <div className="flex flex-wrap items-center gap-4 ml-auto">
                <div className="flex items-center gap-1">
                  <button className="w-7 h-7 flex items-center justify-center border border-black/10 rounded hover:bg-slate-50">{"<"}</button>
                  <button className="hidden sm:flex w-7 h-7 items-center justify-center border border-black/10 rounded hover:bg-slate-50">1</button>
                  <span className="hidden sm:inline">...</span>
                  <button className="hidden sm:flex w-7 h-7 items-center justify-center border border-black/10 rounded hover:bg-slate-50">4</button>
                  <button className="w-7 h-7 flex items-center justify-center border border-black/10 rounded hover:bg-slate-50">5</button>
                  <button className="w-7 h-7 flex items-center justify-center bg-[var(--color-novartis-blue)] text-white rounded">6</button>
                  <button className="w-7 h-7 flex items-center justify-center border border-black/10 rounded hover:bg-slate-50">7</button>
                  <button className="hidden sm:flex w-7 h-7 items-center justify-center border border-black/10 rounded hover:bg-slate-50">8</button>
                  <span className="hidden sm:inline">...</span>
                  <button className="hidden sm:flex w-7 h-7 items-center justify-center border border-black/10 rounded hover:bg-slate-50">52</button>
                  <button className="w-7 h-7 flex items-center justify-center border border-black/10 rounded hover:bg-slate-50">{">"}</button>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-sm text-slate-600 hidden sm:inline">跳转至</span>
                  <input type="text" className="w-12 h-7 border border-black/10 rounded px-2 text-center text-sm" />
                </div>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );

  if (isFloating) {
    return (
      <div className="fixed bottom-8 right-8 z-50 flex flex-col items-end">
        <AnimatePresence>
          {isExpanded && (
            <motion.div
              initial={{ opacity: 0, y: 20, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 20, scale: 0.95 }}
              transition={{ duration: 0.3 }}
              className="mb-4 origin-bottom-right"
            >
              {chatContent}
            </motion.div>
          )}
        </AnimatePresence>
        
        <button
          onClick={() => {
            const next = !isExpanded;
            setIsExpanded(next);
            if (next) setIsManuallyCollapsed(false);
          }}
          className={`w-14 h-14 rounded-full bg-[var(--color-novartis-blue)] text-white shadow-lg flex items-center justify-center hover:scale-105 hover:shadow-[0_0_20px_rgba(4,96,169,0.5)] transition-all active:scale-95 relative border border-black/10 ${isExpanded ? 'bg-[#034f8c]' : ''}`}
        >
          {isExpanded ? <X size={24} /> : <Bot size={24} />}
          {!isExpanded && (
            <span className="absolute top-0 right-0 w-3 h-3 bg-emerald-500 border-2 border-white rounded-full"></span>
          )}
        </button>
      </div>
    );
  }

  return chatContent;
}
