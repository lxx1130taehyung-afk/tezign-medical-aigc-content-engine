import React, { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, LayoutTemplate, Type, Image as ImageIcon, Palette, CheckCircle2, AlertCircle, Bold, Italic, Underline, List, ListOrdered } from 'lucide-react';

export function Step5Design({ onPrev, onNext }: { onPrev: () => void, onNext: () => void }) {
  const [activeTab, setActiveTab] = useState('template');
  const [selectedTemplate, setSelectedTemplate] = useState('学术长图文 A');
  const [themeColor, setThemeColor] = useState('#0066A1');
  const [fontSize, setFontSize] = useState(15);
  const [spacing, setSpacing] = useState(1.6);
  const [isEditingPreview, setIsEditingPreview] = useState(false);
  const [hasManualEdit, setHasManualEdit] = useState(false);
  const [previewHtml, setPreviewHtml] = useState('');
  const editorRef = useRef<HTMLDivElement>(null);

  // New state for modules
  const [enabledModules, setEnabledModules] = useState({
    pi: true,
    warning: true,
    references: false,
    disclaimer: true
  });

  const toggleModule = (moduleId: keyof typeof enabledModules) => {
    setEnabledModules(prev => ({
      ...prev,
      [moduleId]: !prev[moduleId]
    }));
  };

  const getTemplateContent = () => {
    switch (selectedTemplate) {
      case '学术长图文 A':
      case '学术长图文 B':
        return {
          title: '突破性靶点解析：心血管疾病治疗的新纪元',
          subtitle: '核心临床数据',
          body: '与标准疗法相比，该创新药物能显著延长患者的无进展生存期（PFS）达 4.5 个月（HR=0.68, p<0.001）。',
          intro: '心血管疾病（CVD）仍然是全球范围内的主要死亡原因。尽管现有的标准疗法在降低LDL-C方面取得了显著成效，但仍有大量患者面临着残余的心血管风险。',
          details: '在最近的一项多中心、随机、双盲、安慰剂对照的 III 期临床试验中，我们评估了该药物在患有高胆固醇血症且具有高心血管风险的成人患者中的疗效和安全性。结果显示，该药物不仅在降低 LDL-C 方面表现优异，而且在次要终点（如非 HDL-C 和载脂蛋白 B 的降低）上也显示出统计学意义的显著改善。'
        };
      case '患者教育 A':
        return {
          title: '守护心脏健康：您的康复指南',
          subtitle: '为什么这款新药对您有帮助？',
          body: '在最新的临床研究中，我们发现这款新药能有效控制病情发展，让患者的稳定期平均延长了4个半月。这个好消息不仅达到了我们的预期目标，而且对不同年龄和体质的患者都同样有效。',
          intro: '心脏是生命的发动机。了解您的病情并积极配合治疗，是重返健康生活的关键第一步。',
          details: '除了药物治疗，健康的生活方式也至关重要。建议您保持低盐、低脂饮食，适度进行有氧运动，并定期监测血压和心率。如果您在服药过程中感到任何不适，请及时联系您的医生或药剂师。'
        };
      case '会议邀请函':
        return {
          title: '2024 心血管学术研讨会邀请函',
          subtitle: '会议日程安排',
          body: '诚邀您参加将于 2024 年 5 月 20 日举行的心血管前沿技术研讨会。届时将有国内外顶尖专家分享最新临床研究成果。',
          intro: '尊敬的专家：我们诚挚邀请您出席本次学术盛会，共同探讨心血管疾病治疗的新未来。',
          details: '会议议程：\n09:00 - 09:30 开幕致辞\n09:30 - 10:30 专题报告：心血管治疗新趋势\n10:30 - 11:00 茶歇与交流\n11:00 - 12:00 临床案例分享与讨论\n12:00 - 13:30 工作午餐'
        };
      default:
        return {
          title: '突破性靶点解析',
          subtitle: '临床数据',
          body: '数据加载中...',
          intro: '引言内容...'
        };
    }
  };

  const content = getTemplateContent();

  const escapeHtml = (text: string) =>
    text
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;')
      .replace(/\n/g, '<br/>');

  const buildPreviewHtml = () => {
    const headingAccent = themeColor === '#0066A1' ? '#E74A21' : themeColor;
    return `
      <div class="p-6 space-y-8">
        <h1 style="color:${themeColor}; font-size:28px; line-height:1.2; font-weight:500; letter-spacing:-0.02em;">${escapeHtml(content.title)}</h1>
        <div style="display:flex; flex-direction:column; gap:12px;">
          <h2 style="font-size:18px; font-weight:500; color:#1f2937; border-left:2px solid ${headingAccent}; padding-left:12px;">
            ${selectedTemplate === '会议邀请函' ? '会议背景' : '当前治疗的挑战'}
          </h2>
          <p style="color:#475569; font-size:${fontSize}px; line-height:${spacing};">${escapeHtml(content.intro)}</p>
        </div>
        <div style="padding:24px; border-radius:12px; border:1px solid ${themeColor}26; background:${themeColor}0D;">
          <h2 style="font-size:18px; font-weight:500; margin-bottom:12px; color:${themeColor};">${escapeHtml(content.subtitle)}</h2>
          <p style="color:#334155; font-weight:500; font-size:${fontSize}px; line-height:${spacing};">${escapeHtml(content.body)}</p>
        </div>
        <div style="display:flex; flex-direction:column; gap:12px;">
          <h2 style="font-size:18px; font-weight:500; color:#1f2937; border-left:2px solid ${headingAccent}; padding-left:12px;">
            ${selectedTemplate === '会议邀请函' ? '日程详情' : '详细说明'}
          </h2>
          <p style="color:#475569; font-size:${fontSize}px; line-height:${spacing};">${escapeHtml((content as any).details || '')}</p>
        </div>
        <div style="display:flex; flex-direction:column; gap:12px;">
          <h2 style="font-size:18px; font-weight:500; color:#1f2937; border-left:2px solid ${headingAccent}; padding-left:12px;">安全信息</h2>
          <p style="color:#475569; font-size:${fontSize}px; line-height:${spacing};">
            本药物的安全性已在多项临床研究中得到证实。最常见的不良反应包括注射部位反应、鼻咽炎和关节痛。大多数不良反应为轻度至中度，且不影响继续治疗。
          </p>
        </div>
      </div>
    `;
  };

  useEffect(() => {
    if (!hasManualEdit) {
      setPreviewHtml(buildPreviewHtml());
    }
  }, [selectedTemplate, themeColor, fontSize, spacing, hasManualEdit]);

  const applyFormat = (command: string) => {
    if (!editorRef.current) return;
    editorRef.current.focus();
    document.execCommand(command, false);
    setHasManualEdit(true);
  };

  const themeColors = [
    { name: 'Novartis Blue', value: '#0066A1' },
    { name: 'Novartis Orange', value: '#E74A21' },
    { name: 'Novartis Teal', value: '#00827F' },
    { name: 'Novartis Purple', value: '#652D86' },
  ];

  return (
    <div className="flex flex-col h-full gap-6">
      <div className="relative py-8 mb-4">
        <div className="pl-0">
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">Phase 05</span>
            <div className="h-px w-12 bg-slate-200"></div>
          </div>
          <h2 className="text-3xl font-medium text-slate-900 tracking-tight">创意设计 (Creative Design)</h2>
          <p className="text-sm text-slate-500 mt-2 max-w-2xl">选择品牌模板，调整视觉风格与合规模块，实时预览最终呈现效果。</p>
        </div>
      </div>

      {/* Material Info Top Bar */}
      <div className="bg-white border border-black/5 rounded-2xl p-5 flex items-center justify-between shrink-0 shadow-sm mb-2">
        <div className="flex items-center space-x-12">
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 rounded-xl bg-slate-50 flex items-center justify-center text-slate-500">
              <LayoutTemplate size={18} />
            </div>
            <div>
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-0.5">格式</p>
              <p className="text-sm font-medium text-slate-700">微信长图文</p>
            </div>
          </div>
          <div className="w-px h-8 bg-slate-100"></div>
          <div className="flex items-center space-x-4">
            <div className="w-10 h-10 rounded-xl flex items-center justify-center bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={18} />
            </div>
            <div>
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-0.5">品牌校验</p>
              <p className="text-sm font-medium text-emerald-600">通过</p>
            </div>
          </div>
          <div className="w-px h-8 bg-slate-100"></div>
          <div className="flex items-center space-x-4">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${enabledModules.pi && enabledModules.warning && enabledModules.disclaimer ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'}`}>
              {enabledModules.pi && enabledModules.warning && enabledModules.disclaimer ? <CheckCircle2 size={18} /> : <AlertCircle size={18} />}
            </div>
            <div>
              <p className="text-[10px] font-medium text-slate-400 uppercase tracking-wider mb-0.5">必填模块</p>
              <p className={`text-sm font-medium ${enabledModules.pi && enabledModules.warning && enabledModules.disclaimer ? 'text-emerald-600' : 'text-amber-600'}`}>
                {enabledModules.pi && enabledModules.warning && enabledModules.disclaimer ? '完整' : '缺失必填项'}
              </p>
            </div>
          </div>
        </div>
        <div className="text-[10px] font-medium text-slate-400 uppercase tracking-wider px-4">物料信息 (Material Info)</div>
      </div>

      <div className="flex flex-1 gap-6 min-h-0">
        {/* Left Sidebar: Design Tools */}
        <div className="w-80 bg-white border border-black/5 rounded-2xl flex flex-col shrink-0 overflow-hidden shadow-sm">
          <div className="flex bg-slate-50/50 border-b border-black/5">
            <TabButton active={activeTab === 'template'} onClick={() => setActiveTab('template')} icon={<LayoutTemplate size={16} />} label="模板" />
            <TabButton active={activeTab === 'style'} onClick={() => setActiveTab('style')} icon={<Palette size={16} />} label="样式" />
            <TabButton active={activeTab === 'modules'} onClick={() => setActiveTab('modules')} icon={<Type size={16} />} label="模块" />
          </div>

          <div className="flex-1 overflow-y-auto p-6 scrollbar-thin">
            {activeTab === 'template' && (
              <div className="space-y-6">
                <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wider">品牌合规模板 (Brand Book)</h3>
                <div className="grid grid-cols-2 gap-4">
                  <TemplateCard 
                    name="学术长图文 A" 
                    active={selectedTemplate === '学术长图文 A'} 
                    onClick={() => setSelectedTemplate('学术长图文 A')}
                  />
                  <TemplateCard 
                    name="学术长图文 B" 
                    active={selectedTemplate === '学术长图文 B'} 
                    onClick={() => setSelectedTemplate('学术长图文 B')}
                  />
                  <TemplateCard 
                    name="患者教育 A" 
                    active={selectedTemplate === '患者教育 A'} 
                    onClick={() => setSelectedTemplate('患者教育 A')}
                  />
                  <TemplateCard 
                    name="会议邀请函" 
                    active={selectedTemplate === '会议邀请函'} 
                    onClick={() => setSelectedTemplate('会议邀请函')}
                  />
                </div>
              </div>
            )}

            {activeTab === 'style' && (
              <div className="space-y-8">
                <div className="space-y-4">
                  <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wider">主题色 (Novartis Brand)</h3>
                  <div className="flex space-x-3">
                    {themeColors.map(color => (
                      <div 
                        key={color.value}
                        onClick={() => setThemeColor(color.value)}
                        className={`w-8 h-8 rounded-full cursor-pointer transition-all duration-300 ${
                          themeColor === color.value ? 'ring-2 ring-offset-2 ring-slate-900 scale-110' : 'hover:scale-110 border border-black/10'
                        }`}
                        style={{ backgroundColor: color.value }}
                        title={color.name}
                      ></div>
                    ))}
                  </div>
                </div>
                
                <div className="space-y-6">
                  <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wider">排版设置 (Typography)</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">正文字号 ({fontSize}px)</label>
                    </div>
                    <input 
                      type="range" 
                      min="12" 
                      max="20" 
                      value={fontSize}
                      onChange={(e) => setFontSize(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-slate-900" 
                    />
                  </div>
                  <div className="space-y-3">
                    <div className="flex justify-between">
                      <label className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">行高 ({spacing})</label>
                    </div>
                    <input 
                      type="range" 
                      min="1" 
                      max="2.5" 
                      step="0.1"
                      value={spacing}
                      onChange={(e) => setSpacing(parseFloat(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 rounded-full appearance-none cursor-pointer accent-slate-900" 
                    />
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'modules' && (
              <div className="space-y-6">
                <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wider">合规预设模块</h3>
                <div className="space-y-3">
                  <ModuleItem 
                    name="简明处方信息 (PI)" 
                    required 
                    active={enabledModules.pi} 
                    onClick={() => toggleModule('pi')}
                  />
                  <ModuleItem 
                    name="不良反应警示 (Boxed Warning)" 
                    required 
                    active={enabledModules.warning} 
                    onClick={() => toggleModule('warning')}
                  />
                  <ModuleItem 
                    name="参考文献列表" 
                    active={enabledModules.references} 
                    onClick={() => toggleModule('references')}
                  />
                  <ModuleItem 
                    name="医学免责声明" 
                    required 
                    active={enabledModules.disclaimer} 
                    onClick={() => toggleModule('disclaimer')}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Center: Preview Area */}
        <div className="flex-1 bg-slate-50/50 border border-black/5 rounded-2xl flex items-center justify-center p-8 overflow-hidden relative">
          <div className="absolute top-6 left-6 bg-white border border-black/5 px-4 py-2 rounded-full text-[10px] font-medium text-slate-500 z-10 flex items-center shadow-sm">
            <div className="w-2 h-2 bg-emerald-500 rounded-full mr-2 animate-pulse"></div>
            长图文预览 (Scrollable Preview)
          </div>
          
          <div className="w-[375px] h-full max-h-[700px] bg-white shadow-sm rounded-2xl border border-black/10 overflow-hidden relative flex flex-col shrink-0">
            <div className="flex-1 overflow-y-auto scrollbar-thin pb-12">
              <div className="h-56 relative flex items-center justify-center text-white/50 shrink-0" style={{ backgroundColor: themeColor }}>
                <ImageIcon size={40} strokeWidth={1.5} />
                <div className="absolute top-4 left-4 font-medium text-white tracking-widest text-xs">NOVARTIS</div>
                <div className="absolute bottom-4 left-4 text-white text-[10px] font-medium uppercase tracking-wider bg-black/20 backdrop-blur-sm px-3 py-1.5 rounded-full">{selectedTemplate}</div>
              </div>

              <div className="px-6 pt-4">
                <div className="flex items-center justify-between rounded-xl border border-black/5 bg-slate-50 px-3 py-2">
                  <div className="flex items-center space-x-2 text-xs text-slate-500">
                    <span className="font-medium">{isEditingPreview ? '编辑中' : '预览模式'}</span>
                    <span>双击正文即可编辑</span>
                  </div>
                  {isEditingPreview && (
                    <div className="flex items-center space-x-1">
                      <button onClick={() => applyFormat('bold')} className="p-1.5 rounded-md hover:bg-slate-200 text-slate-600" title="加粗"><Bold size={14} /></button>
                      <button onClick={() => applyFormat('italic')} className="p-1.5 rounded-md hover:bg-slate-200 text-slate-600" title="倾斜"><Italic size={14} /></button>
                      <button onClick={() => applyFormat('underline')} className="p-1.5 rounded-md hover:bg-slate-200 text-slate-600" title="下划线"><Underline size={14} /></button>
                      <button onClick={() => applyFormat('insertUnorderedList')} className="p-1.5 rounded-md hover:bg-slate-200 text-slate-600" title="无序列表"><List size={14} /></button>
                      <button onClick={() => applyFormat('insertOrderedList')} className="p-1.5 rounded-md hover:bg-slate-200 text-slate-600" title="有序列表"><ListOrdered size={14} /></button>
                      <button onClick={() => setIsEditingPreview(false)} className="ml-2 px-2 py-1 text-[11px] rounded-md bg-[var(--color-novartis-blue)] text-white">完成</button>
                    </div>
                  )}
                </div>
              </div>

              <div
                ref={editorRef}
                className={`mx-6 mt-4 rounded-xl transition-all ${isEditingPreview ? 'ring-2 ring-[var(--color-novartis-blue)]/20 bg-white' : 'bg-white'}`}
                contentEditable={isEditingPreview}
                suppressContentEditableWarning
                dangerouslySetInnerHTML={{ __html: previewHtml }}
                onDoubleClick={() => {
                  setIsEditingPreview(true);
                  setTimeout(() => editorRef.current?.focus(), 0);
                }}
                onInput={(e) => {
                  setPreviewHtml((e.currentTarget as HTMLDivElement).innerHTML);
                  setHasManualEdit(true);
                }}
              />

              <div className="mx-6 mt-10 pt-8 border-t border-slate-100 space-y-5">
                {enabledModules.pi && (
                  <div className="bg-slate-50 p-4 text-[10px] text-slate-500 leading-relaxed rounded-xl border border-slate-100">
                    <strong className="block mb-1.5 text-slate-700 font-medium text-xs uppercase tracking-wider">简明处方信息 (PI)</strong>
                    请参阅完整处方信息。禁忌症：对本品活性成份或任何辅料过敏者禁用。注意事项：...
                  </div>
                )}

                {enabledModules.warning && (
                  <div className="bg-red-50/50 p-4 text-[10px] text-red-700 leading-relaxed rounded-xl border border-red-100">
                    <strong className="block mb-1.5 text-red-800 font-medium text-xs uppercase tracking-wider">不良反应警示 (Boxed Warning)</strong>
                    警告：本品可能引起严重的心血管事件。在使用过程中应密切监测患者的生命体征。
                  </div>
                )}

                {enabledModules.references && (
                  <div className="bg-slate-50 p-4 text-[10px] text-slate-500 leading-relaxed rounded-xl border border-slate-100">
                    <strong className="block mb-1.5 text-slate-700 font-medium text-xs uppercase tracking-wider">参考文献列表</strong>
                    1. Smith J, et al. N Engl J Med. 2023;388:123-134.<br/>
                    2. Doe A, et al. Lancet. 2024;403:456-467.
                  </div>
                )}

                {enabledModules.disclaimer && (
                  <div className="bg-slate-50/50 p-4 text-[10px] text-slate-400 italic leading-relaxed rounded-xl">
                    <strong className="block mb-1.5 text-slate-500 font-medium not-italic text-xs uppercase tracking-wider">医学免责声明</strong>
                    本材料仅供医疗卫生专业人士参考。不应作为临床决策的唯一依据。
                  </div>
                )}
              </div>
            </div>
          </div>
      </div>
      </div>

      <div className="flex justify-end space-x-4 pt-6">
        <button 
          onClick={onPrev}
          className="secondary-btn"
        >
          取消
        </button>
        <button 
          onClick={onNext}
          className="novartis-btn-primary"
        >
          确认
        </button>
      </div>
    </div>
  );
}

function TabButton({ active, onClick, icon, label }: any) {
  return (
    <button 
      onClick={onClick}
      className={`flex-1 flex items-center justify-center space-x-2 py-3.5 text-[10px] font-medium uppercase tracking-wider border-b-2 transition-all duration-300 ${
        active ? 'border-[var(--color-novartis-blue)] text-[var(--color-novartis-blue)] bg-white' : 'border-transparent text-slate-500 hover:text-[var(--color-novartis-blue)] hover:bg-slate-50'
      }`}
    >
      {icon}
      <span>{label}</span>
    </button>
  );
}

function TemplateCard({ name, active, onClick }: { name: string, active?: boolean, onClick?: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={`cursor-pointer border rounded-xl p-3 transition-all duration-300 ${
        active ? 'border-[var(--color-novartis-blue)] bg-[#F0F0F0] shadow-[0_0_15px_rgba(4,96,169,0.2)]' : 'border-black/5 bg-white hover:border-[var(--color-novartis-blue)]/50 hover:shadow-[0_0_12px_rgba(4,96,169,0.1)]'
      }`}
    >
      <div className="aspect-[3/4] bg-slate-50 rounded-lg mb-3 overflow-hidden relative border border-black/5">
        {/* Mock template visual */}
        <div className="absolute top-0 w-full h-1/4 bg-slate-800"></div>
        <div className="absolute top-1/4 w-full p-3 space-y-2">
          <div className="w-3/4 h-1.5 bg-slate-200 rounded-full"></div>
          <div className="w-1/2 h-1.5 bg-slate-200 rounded-full"></div>
          <div className="w-full h-8 bg-slate-100 rounded-md mt-2"></div>
        </div>
      </div>
      <p className="text-[10px] text-center font-medium text-slate-600 truncate uppercase tracking-wider">{name}</p>
    </div>
  );
}

function ModuleItem({ name, required, active, onClick }: { name: string, required?: boolean, active?: boolean, onClick?: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={`flex items-center justify-between p-3.5 border rounded-xl cursor-pointer transition-all duration-300 ${
        active ? 'border-[var(--color-novartis-blue)] bg-[#F0F0F0]' : 'border-black/5 bg-white hover:border-[var(--color-novartis-blue)]/50 hover:shadow-[0_0_12px_rgba(4,96,169,0.1)]'
      }`}
    >
      <div className="flex items-center space-x-3">
        <div className={`w-4 h-4 rounded border flex items-center justify-center transition-all duration-300 ${
          active ? 'bg-[var(--color-novartis-blue)] border-[var(--color-novartis-blue)]' : 'bg-white border-slate-300'
        }`}>
          {active && <CheckCircle2 size={12} className="text-white" />}
        </div>
        <span className="text-xs font-medium text-slate-700">{name}</span>
      </div>
      {required && <span className="text-[9px] bg-red-50 text-red-600 px-2 py-0.5 rounded-md font-medium uppercase tracking-wider">必填</span>}
    </div>
  );
}
