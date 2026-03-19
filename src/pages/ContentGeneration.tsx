import React, { useMemo, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { Layout } from '../components/Layout';
import { Step1SourceMaterial } from '../components/Step1SourceMaterial';
import { Step2Configuration } from '../components/Step2Configuration';
import { Step3Outline } from '../components/Step3Outline';
import { Step4Draft } from '../components/Step4Draft';
import { Step5Design } from '../components/Step5Design';
import { Step6MCC } from '../components/Step6MCC';
import { ChatAgent } from '../components/ChatAgent';
import { AnimatePresence, motion } from 'motion/react';

function AgentStepper({
  steps,
  currentStep,
}: {
  steps: { id: number; title: string }[];
  currentStep: number;
}) {
  const activeIndex = steps.findIndex(s => s.id === currentStep);
  const progressPercent = activeIndex === -1 ? 0 : (activeIndex / (steps.length - 1)) * 100;

  return (
    <div className="w-full flex justify-center pb-2">
      <div className="w-full max-w-[760px] mt-2 mb-2">
        <div className="relative flex items-center h-10">
          
          {/* Track Container */}
          <div className="w-full relative ml-4">
            {/* The Glass Tube */}
            <div className="w-full h-4 bg-[#e2e8f0]/70 backdrop-blur-sm rounded-r-full shadow-[inset_0_2px_4px_rgba(0,0,0,0.15),0_1px_1px_rgba(255,255,255,0.9)] border border-white/70 overflow-hidden relative">
              {/* Thermometer scale marks (dense) */}
              <div className="absolute inset-0 flex justify-between px-1">
                {[...Array(60)].map((_, i) => (
                  <div key={i} className={`h-full w-[1px] ${i % 5 === 0 ? 'bg-black/15' : 'bg-black/5'}`} />
                ))}
              </div>

              {/* Mercury Fill */}
              <motion.div 
                className="absolute top-0 bottom-0 left-0 bg-gradient-to-r from-[#004185] via-[#0065c7] to-[#00a3ff] shadow-[0_0_8px_rgba(0,163,255,0.4)] rounded-r-full"
                initial={{ width: '0%' }}
                animate={{ width: `${progressPercent}%` }}
                transition={{ type: "spring", stiffness: 45, damping: 14 }}
              >
                <div className="absolute inset-0 bg-[linear-gradient(90deg,transparent_0%,rgba(255,255,255,0.4)_50%,transparent_100%)] animate-[shimmer_2s_infinite]" style={{ backgroundSize: '200% 100%' }} />
              </motion.div>
            </div>

            {/* The single moving thumb indicator (Mercury Tip) */}
            <motion.div 
              className="absolute top-1/2 -translate-y-1/2 w-5 h-5 bg-white rounded-full shadow-[0_2px_6px_rgba(0,163,255,0.5),inset_0_1px_2px_rgba(255,255,255,1)] border border-[#00a3ff]/40 flex items-center justify-center z-30"
              initial={{ left: '0%' }}
              animate={{ left: `calc(${progressPercent}% - 10px)` }}
              transition={{ type: "spring", stiffness: 45, damping: 14 }}
            >
              <motion.div 
                className="w-2 h-2 bg-[#00a3ff] rounded-full shadow-[0_0_4px_rgba(0,163,255,0.8)]"
                animate={{ scale: [1, 1.3, 1], opacity: [0.7, 1, 0.7] }}
                transition={{ duration: 1.5, repeat: Infinity }}
              />
            </motion.div>

            {/* Step Labels Layer */}
            <div className="absolute left-0 right-0 -bottom-6 flex items-center justify-between pointer-events-none">
              {steps.map((s, idx) => {
                const isActive = currentStep === s.id;
                const isPast = currentStep > s.id;
                return (
                  <div key={s.id} className="relative flex flex-col items-center justify-center" style={{ width: 0 }}>
                    {/* Small tick mark under the tube for major milestones */}
                    <div className={`absolute bottom-[20px] w-0.5 h-1.5 rounded-full ${isPast || isActive ? 'bg-[#00a3ff]/60' : 'bg-black/15'}`} />
                    
                    <div className={`whitespace-nowrap text-[11px] transition-all duration-300 mt-1 ${
                      isActive 
                        ? 'text-[#004185] font-bold drop-shadow-[0_1px_1px_rgba(255,255,255,1)] scale-[1.05]' 
                        : isPast
                          ? 'text-slate-600 font-medium'
                          : 'text-slate-400'
                    }`}>
                      {s.title}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Thermometer Bulb at the start */}
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-7 h-7 bg-gradient-to-br from-[#0065c7] to-[#004185] rounded-full z-20 shadow-[inset_-2px_-2px_4px_rgba(0,0,0,0.3),inset_2px_2px_4px_rgba(255,255,255,0.4),0_2px_6px_rgba(0,65,133,0.3)] flex items-center justify-center border border-white/20">
             <div className="w-2.5 h-2.5 bg-white/25 rounded-full blur-[0.5px] absolute top-1 left-1" />
          </div>

        </div>
      </div>
    </div>
  );
}

export function ContentGeneration() {
  const [activeTab, setActiveTab] = useState<'aigc' | 'mcc'>('aigc');
  const [currentStep, setCurrentStep] = useState(1);
  const [viewMode, setViewMode] = useState<'chat' | 'split'>('chat');
  const [activeComponent, setActiveComponent] = useState<string | null>(null);
  const [lastAgentUpdate, setLastAgentUpdate] = useState<{ content: string, action: 'replace' | 'append', timestamp: number } | null>(null);
  const [chatResetKey, setChatResetKey] = useState(0);
  const [lastAigcStepBeforeMcc, setLastAigcStepBeforeMcc] = useState(5);
  const [externalAgentNotice, setExternalAgentNotice] = useState<{ id: number; content: string } | null>(null);

  const steps = useMemo(() => {
    return [
      { id: 1, title: 'Source Material' },
      { id: 2, title: 'Configuration' },
      { id: 3, title: 'Outline' },
      { id: 4, title: 'Draft' },
      { id: 5, title: 'Design' },
      { id: 6, title: 'Compliance Review' }
    ];
  }, []);

  const nextStep = () => {
    if (currentStep === 5) {
      setLastAigcStepBeforeMcc(5);
      setActiveTab('mcc');
      setActiveComponent('mcc');
      setCurrentStep(6);
    } else {
      setCurrentStep(prev => Math.min(prev + 1, 6));
      // Update active component based on step
      const stepMap: Record<number, string> = {
        1: 'source',
        2: 'config',
        3: 'outline',
        4: 'draft',
        5: 'design',
        6: 'mcc'
      };
      setActiveComponent(stepMap[currentStep + 1]);
    }
  };
  
  const prevStep = () => {
    const newStep = Math.max(currentStep - 1, 1);
    setCurrentStep(newStep);
    const stepMap: Record<number, string> = {
      1: 'source',
      2: 'config',
      3: 'outline',
      4: 'draft',
      5: 'design'
    };
    setActiveComponent(stepMap[newStep]);
  };

  const handleTabChange = (tab: 'aigc' | 'mcc') => {
    if (tab === 'aigc' && activeTab !== 'aigc') {
      // Reset to initial state when switching back to AIGC
      setCurrentStep(1);
      setActiveComponent('source');
      setChatResetKey(prev => prev + 1);
      setViewMode('chat');
    }
    setActiveTab(tab);
    if (tab === 'mcc') {
      setActiveComponent('mcc');
      setCurrentStep(6);
      setViewMode('split');
    }
  };

  const [isConfigAutoFilled, setIsConfigAutoFilled] = useState(false);

  const handleAgentAction = (action: string, payload?: any) => {
    if (action === 'apply-content') {
      setLastAgentUpdate({ ...payload, timestamp: Date.now() });
      return;
    }
    setViewMode('split');
    switch (action) {
      case 'show-source':
        setCurrentStep(1);
        setActiveComponent('source');
        break;
      case 'show-config':
        if (payload?.autoFill) {
          setIsConfigAutoFilled(true);
        }
        setCurrentStep(2);
        setActiveComponent('config');
        break;
      case 'show-outline':
        setCurrentStep(3);
        setActiveComponent('outline');
        break;
      case 'show-draft':
        setCurrentStep(4);
        setActiveComponent('draft');
        break;
      case 'show-design':
        setCurrentStep(5);
        setActiveComponent('design');
        break;
      case 'show-mcc':
        if (activeTab === 'aigc') {
          setLastAigcStepBeforeMcc(Math.min(currentStep, 5));
        }
        setActiveTab('mcc');
        setActiveComponent('mcc');
        setCurrentStep(6);
        break;
    }
  };

  const handleBackFromMcc = () => {
    const stepToReturn = Math.max(1, Math.min(lastAigcStepBeforeMcc, 5));
    const stepMap: Record<number, string> = {
      1: 'source',
      2: 'config',
      3: 'outline',
      4: 'draft',
      5: 'design'
    };
    setActiveTab('aigc');
    setCurrentStep(stepToReturn);
    setActiveComponent(stepMap[stepToReturn]);
    setViewMode('split');
  };

  const handleConfirmManualReview = () => {
    setExternalAgentNotice({
      id: Date.now(),
      content:
        '已确认进入人工审核。请给当前审批人发送邮件通知，并在邮件中附上预审结论与修订说明。'
    });
  };

  const getStepId = () => {
    if (activeTab === 'mcc') return 'show-mcc';
    const stepMap: Record<number, string> = {
      1: 'show-source',
      2: 'show-config',
      3: 'show-outline',
      4: 'show-draft',
      5: 'show-design'
    };
    return stepMap[currentStep] || 'show-source';
  };

  const resolvedComponent = (() => {
    if (activeTab === 'mcc') return 'mcc';
    if (activeComponent) return activeComponent;
    const stepMap: Record<number, string> = {
      1: 'source',
      2: 'config',
      3: 'outline',
      4: 'draft',
      5: 'design',
    };
    return stepMap[currentStep] || 'source';
  })();

  return (
    <Layout activeSubTab={activeTab} onTabChange={handleTabChange}>
      <div className="h-[calc(100vh-64px)] overflow-hidden">
        {/* Background (reference-like, minimal, keep Novartis blue) */}
        <div className="h-full w-full bg-[radial-gradient(1100px_circle_at_18%_12%,rgba(0,65,133,0.08),transparent_60%),radial-gradient(900px_circle_at_80%_30%,rgba(255,255,255,0.92),transparent_58%),linear-gradient(180deg,#F8FAFC,rgba(0,65,133,0.02))]">
          <div className="h-full w-full overflow-hidden flex flex-col">
            <div className="pt-4 px-6 flex-none">
              <AgentStepper steps={steps} currentStep={currentStep} />
            </div>

            {/* Greeting (reference-like) */}
            <AnimatePresence>
              {viewMode !== 'split' && (
                <motion.div 
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0, overflow: 'hidden' }}
                  className="px-6 pt-5 flex-none"
                >
                  <div className="max-w-[1280px] mx-auto flex items-center gap-5">
                    <div className="relative w-16 h-16 rounded-full overflow-hidden shadow-[0_16px_36px_rgba(15,23,42,0.12)] ring-2 ring-white/70">
                      <div className="absolute inset-0 bg-[radial-gradient(40px_circle_at_30%_22%,rgba(255,255,255,0.92),transparent_62%)] opacity-55" />
                      <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(244,63,94,0.08),rgba(0,65,133,0.06))]" />
                      <div className="absolute inset-0 bg-[radial-gradient(700px_circle_at_20%_0%,rgba(0,65,133,0.18),transparent_55%)] opacity-50" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <img src="/agent-avatar-new.png" alt="Zhirong" className="w-full h-full object-cover" />
                      </div>
                    </div>
                    <div className="min-w-0">
                      <div className="text-[32px] md:text-[40px] font-semibold tracking-tight text-[var(--color-novartis-blue)] leading-none">
                        Hi,
                      </div>
                      <div className="mt-2 text-[18px] md:text-[22px] text-slate-500">
                        Ready to craft something great today? Let&apos;s start with your brief.
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex-1 min-h-0 px-6 pb-4 pt-4 w-full">
              <div 
                className="h-full mx-auto transition-all duration-500 ease-[cubic-bezier(0.23,1,0.32,1)]" 
                style={{ maxWidth: viewMode === 'split' ? '1600px' : '1280px' }}
              >
                <div className="h-full rounded-3xl bg-white/86 backdrop-blur-xl border border-black/5 shadow-[0_18px_60px_rgba(15,23,42,0.08)] overflow-hidden">
                  <div className="h-full flex overflow-hidden">
                    {/* Left: preview / form (only when needed) */}
                    <AnimatePresence mode="wait">
                      {viewMode === 'split' && (
                        <motion.div
                          initial={{ width: 0, opacity: 0 }}
                          animate={{ width: '75%', opacity: 1 }}
                          exit={{ width: 0, opacity: 0 }}
                          transition={{ duration: 0.55, ease: [0.23, 1, 0.32, 1] }}
                          className="h-full overflow-y-auto border-r border-black/10 bg-white/55 shadow-[10px_0_24px_-14px_rgba(15,23,42,0.45)]"
                        >
                          <div className="p-10 max-w-[1200px] mx-auto h-full flex flex-col">
                            <div className={`flex-1 ${activeTab === 'mcc' ? 'p-0' : ''}`}>
                              {activeTab === 'aigc' && (
                                <>
                                  {resolvedComponent === 'source' && <Step1SourceMaterial onNext={nextStep} />}
                                  {resolvedComponent === 'config' && <Step2Configuration onNext={nextStep} onPrev={prevStep} isAutoFilled={isConfigAutoFilled} />}
                                  {resolvedComponent === 'outline' && <Step3Outline onNext={nextStep} onPrev={prevStep} agentUpdate={lastAgentUpdate} />}
                                  {resolvedComponent === 'draft' && <Step4Draft onNext={nextStep} onPrev={prevStep} agentUpdate={lastAgentUpdate} />}
                                  {resolvedComponent === 'design' && <Step5Design onNext={nextStep} onPrev={prevStep} />}
                                </>
                              )}
                              {activeTab === 'mcc' && (
                                <Step6MCC
                                  onPrev={handleBackFromMcc}
                                  onConfirmManualReview={handleConfirmManualReview}
                                />
                              )}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Right: chat (always present; full width in chat mode, 1/3 in split) */}
                    <motion.div
                      layout
                      animate={{
                        width: viewMode === 'split' ? '25%' : '100%',
                        padding: viewMode === 'split' ? '0' : '3.25rem',
                      }}
                      transition={{ duration: 0.55, ease: [0.23, 1, 0.32, 1] }}
                      className={`h-full flex flex-col items-center relative ${viewMode === 'split' ? 'bg-white/55 justify-start' : 'justify-center bg-white/55'}`}
                    >
                      <ChatAgent
                        key={chatResetKey}
                        onAction={handleAgentAction}
                        isSplit={viewMode === 'split'}
                        currentStep={getStepId()}
                        isFloating={false}
                        hideChrome={viewMode !== 'split'}
                        suppressInitialMessage={viewMode === 'chat'}
                        externalNotice={externalAgentNotice}
                      />
                    </motion.div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}

