import React, { useState, useEffect } from 'react';
import { ChevronRight, ChevronLeft, Info, Database, X } from 'lucide-react';

export function Step2Configuration({ onNext, onPrev, isAutoFilled }: { onNext: () => void, onPrev: () => void, isAutoFilled?: boolean }) {
  const [tone, setTone] = useState(50);
  const [tags, setTags] = useState<string[]>([]);
  const [inputValue, setInputValue] = useState('');
  
  const [projectName, setProjectName] = useState('');
  const [department, setDepartment] = useState('');
  const [domain, setDomain] = useState('');
  const [product, setProduct] = useState('');
  const [materialType, setMaterialType] = useState('推广资料');
  const [format, setFormat] = useState('');
  const [audience, setAudience] = useState('');
  const [purpose, setPurpose] = useState('');

  useEffect(() => {
    if (isAutoFilled) {
      setProjectName('2024 Q1 Cosentyx Promotion Material');
      setDepartment('市场部');
      setDomain('免疫');
      setProduct('Cosentyx');
      setMaterialType('推广资料');
      setFormat('长图文文章');
      setAudience('肿瘤专科医生');
      setPurpose('学术推广');
      setTags(['HR+/HER2- 晚期乳腺癌', '一线治疗推荐', 'CDK4/6 抑制剂']);
      setTone(80); // 严谨学术
    }
  }, [isAutoFilled]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && inputValue.trim()) {
      e.preventDefault();
      if (!tags.includes(inputValue.trim())) {
        setTags([...tags, inputValue.trim()]);
      }
      setInputValue('');
    }
  };

  const removeTag = (tagToRemove: string) => {
    setTags(tags.filter(tag => tag !== tagToRemove));
  };

  return (
    <div className="space-y-6">
      <div className="relative pt-2 pb-2">
        <div className="pl-0">
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">Phase 02</span>
            <div className="h-px w-12 bg-slate-200"></div>
          </div>
          <h2 className="text-2xl font-medium text-slate-900 tracking-tight">项目信息</h2>
        </div>
      </div>

      <div className="bg-white border border-black/5 rounded-2xl p-8 space-y-8 shadow-sm">
        
          {/* Row 1 */}
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center">
              项目名称 *
            </label>
            <input 
              type="text" 
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              placeholder="请输入项目标题" 
              className="w-full bg-white border border-slate-200 rounded-lg py-2.5 px-3 text-sm text-slate-700 focus:outline-none focus:border-[var(--color-novartis-blue)] transition-all"
            />
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center">
              项目描述
            </label>
            <textarea 
              placeholder="请输入项目描述" 
              rows={2}
              className="w-full bg-white border border-slate-200 rounded-lg py-2 px-3 text-sm text-slate-700 focus:outline-none focus:border-[var(--color-novartis-blue)] transition-all resize-none"
            ></textarea>
          </div>
        </div>

        {/* Row 2 */}
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center">
              部门 *
            </label>
            <select 
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg py-2.5 px-3 text-sm text-slate-700 focus:outline-none focus:border-[var(--color-novartis-blue)] transition-all appearance-none"
            >
              <option value="" disabled selected>请选择部门</option>
              <option value="医学部">医学部</option>
              <option value="市场部">市场部</option>
              <option value="销售部">销售部</option>
            </select>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center">
              领域 *
            </label>
            <select 
              value={domain}
              onChange={(e) => setDomain(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg py-2.5 px-3 text-sm text-slate-700 focus:outline-none focus:border-[var(--color-novartis-blue)] transition-all appearance-none"
            >
              <option value="" disabled selected>请选择领域</option>
              <option value="肿瘤">肿瘤</option>
              <option value="心血管">心血管</option>
              <option value="免疫">免疫</option>
            </select>
          </div>
        </div>

        {/* Row 3 */}
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center">
              产品 *
            </label>
            <select 
              value={product}
              onChange={(e) => setProduct(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg py-2.5 px-3 text-sm text-slate-700 focus:outline-none focus:border-[var(--color-novartis-blue)] transition-all appearance-none"
            >
              <option value="" disabled selected>请选择产品</option>
              <option value="Cosentyx">Cosentyx</option>
              <option value="Entresto">Entresto</option>
              <option value="Kisqali">Kisqali</option>
            </select>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center">
              资料类型 *
            </label>
            <div className="flex items-center gap-6 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="materialType" 
                  value="推广资料" 
                  checked={materialType === '推广资料'}
                  onChange={(e) => setMaterialType(e.target.value)}
                  className="accent-[var(--color-novartis-blue)] w-4 h-4" 
                />
                <span className="text-sm text-slate-700">推广资料</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input 
                  type="radio" 
                  name="materialType" 
                  value="非推广资料" 
                  checked={materialType === '非推广资料'}
                  onChange={(e) => setMaterialType(e.target.value)}
                  className="accent-[var(--color-novartis-blue)] w-4 h-4" 
                />
                <span className="text-sm text-slate-700">非推广资料</span>
              </label>
            </div>
          </div>
        </div>

        <div className="border-t border-black/5 my-4 pt-4"></div>

        {/* Row 4 */}
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center">
              内容形式 *
            </label>
            <select 
              value={format}
              onChange={(e) => setFormat(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg py-2.5 px-3 text-sm text-slate-700 focus:outline-none focus:border-[var(--color-novartis-blue)] transition-all appearance-none"
            >
              <option value="" disabled>请选择内容形式</option>
              <option value="长图文文章">长图文文章</option>
              <option value="微信推文">微信推文</option>
              <option value="幻灯片">幻灯片</option>
              <option value="海报">海报</option>
            </select>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center">
              内容使用范围 *
            </label>
            <div className="flex items-center gap-6 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="contentScope" value="internal" className="accent-[var(--color-novartis-blue)] w-4 h-4" />
                <span className="text-sm text-slate-700">内部</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="contentScope" value="external" className="accent-[var(--color-novartis-blue)] w-4 h-4" defaultChecked />
                <span className="text-sm text-slate-700">外部</span>
              </label>
            </div>
          </div>
        </div>

        {/* Row 5 */}
        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center">
              内容使用区域 *
            </label>
            <div className="flex items-center gap-6 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="contentRegion" value="National" className="accent-[var(--color-novartis-blue)] w-4 h-4" defaultChecked />
                <span className="text-sm text-slate-700">National</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="contentRegion" value="Regional" className="accent-[var(--color-novartis-blue)] w-4 h-4" />
                <span className="text-sm text-slate-700">Regional</span>
              </label>
            </div>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center">
              是否要开小会 *
            </label>
            <div className="flex items-center gap-6 pt-2">
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="needMeeting" value="yes" className="accent-[var(--color-novartis-blue)] w-4 h-4" />
                <span className="text-sm text-slate-700">是</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input type="radio" name="needMeeting" value="no" className="accent-[var(--color-novartis-blue)] w-4 h-4" defaultChecked />
                <span className="text-sm text-slate-700">否</span>
              </label>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-8">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center">
              申请人邮箱 *
            </label>
            <div className="relative">
              <input 
                type="text" 
                placeholder="@novartis.com" 
                defaultValue="zhirong.wang@novartis.com"
                className="w-full bg-white border border-slate-200 rounded-lg py-2.5 px-3 text-sm text-slate-700 focus:outline-none focus:border-[var(--color-novartis-blue)] transition-all text-right pr-16"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400">28/255</span>
            </div>
          </div>
        </div>

        <div className="border-t border-black/5 my-4 pt-4"></div>

        {/* Row 4 */}
        <div className="grid grid-cols-2 gap-8 mt-6">
          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center">
              目标受众 *
            </label>
            <select 
              value={audience}
              onChange={(e) => setAudience(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg py-2.5 px-3 text-sm text-slate-700 focus:outline-none focus:border-[var(--color-novartis-blue)] transition-all appearance-none"
            >
              <option value="" disabled>请选择目标受众</option>
              <option value="肿瘤专科医生">肿瘤专科医生</option>
              <option value="心血管专科医生">心血管专科医生</option>
              <option value="全科医生">全科医生</option>
              <option value="患者/公众">患者/公众</option>
            </select>
          </div>

          <div className="space-y-3">
            <label className="text-sm font-semibold text-slate-700 flex items-center">核心目的 *</label>
            <select 
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full bg-white border border-slate-200 rounded-lg py-2.5 px-3 text-sm text-slate-700 focus:outline-none focus:border-[var(--color-novartis-blue)] transition-all appearance-none"
            >
              <option value="" disabled>请选择核心目的</option>
              <option value="学术推广">学术推广</option>
              <option value="品牌建设">品牌建设</option>
              <option value="患者教育">患者教育</option>
              <option value="产品上市推广">产品上市推广</option>
            </select>
          </div>
        </div>

        {/* Key Messages Tags */}
        <div className="space-y-3">
          <label className="text-sm font-semibold text-slate-700">关键信息 (Key Messages)</label>
          <div className="w-full bg-white border border-slate-200 rounded-lg p-2 min-h-[46px] flex flex-wrap items-center gap-2 focus-within:border-[var(--color-novartis-blue)] transition-colors">
            {tags.map((tag) => (
              <span key={tag} className="flex items-center gap-1 bg-[#f0f4fa] text-[var(--color-novartis-blue)] px-2.5 py-1 rounded-md text-xs font-medium">
                {tag}
                <button onClick={() => removeTag(tag)} className="text-[var(--color-novartis-blue)]/60 hover:text-[var(--color-novartis-blue)] focus:outline-none">
                  <X size={12} />
                </button>
              </span>
            ))}
            <input 
              type="text" 
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={tags.length === 0 ? "输入后按回车添加..." : ""}
              className="flex-1 min-w-[150px] bg-transparent border-none outline-none text-sm text-slate-700 placeholder:text-slate-400 py-1 px-1"
            />
          </div>
          <p className="text-[11px] text-slate-400">输入希望传达的核心信息点，系统将自动优化内容相关性</p>
        </div>


        {/* Tone Slider */}
        <div className="space-y-5 pt-2">
          <label className="text-sm font-semibold text-slate-700 block">语气风格 (Tone of Voice)</label>
          <div className="relative pt-2 pb-6">
            <div className="flex justify-between text-xs font-medium text-slate-500 mb-3 px-1">
              <span>严谨学术</span>
              <span>通俗易懂</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              value={tone}
              onChange={(e) => setTone(parseInt(e.target.value))}
              className="w-full h-1.5 bg-[#e2e8f0] rounded-full appearance-none cursor-pointer accent-[var(--color-novartis-blue)]"
              style={{
                background: `linear-gradient(to right, var(--color-novartis-blue) ${tone}%, #e2e8f0 ${tone}%)`
              }}
            />
            <style dangerouslySetInnerHTML={{__html: `
              input[type=range]::-webkit-slider-thumb {
                appearance: none;
                width: 16px;
                height: 16px;
                border-radius: 50%;
                background: var(--color-novartis-blue);
                cursor: pointer;
                border: 2px solid white;
                box-shadow: 0 1px 3px rgba(0,0,0,0.3);
              }
            `}} />
          </div>
        </div>
      </div>

      <div className="flex justify-between pt-4">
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
