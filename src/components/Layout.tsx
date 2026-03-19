import React, { useState, useRef } from 'react';
import { 
  Bell,
  Search,
  User,
  Grid,
  Globe,
  Upload,
  Home,
  Layers,
  Video,
  ShieldCheck,
  Share2,
  Database,
  Cpu,
  BarChart3,
  Settings,
  FileText
} from 'lucide-react';
import { useLanguage } from '../contexts/LanguageContext';

interface LayoutProps {
  children: React.ReactNode;
  activeSubTab?: 'aigc' | 'mcc';
  onTabChange?: (tab: 'aigc' | 'mcc') => void;
}

export function Layout({ children, activeSubTab = 'aigc', onTabChange }: LayoutProps) {
  const [logoUrl, setLogoUrl] = useState<string | null>('/novartis-logo-4.svg');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { locale, toggleLocale } = useLanguage();
  const isEn = locale === 'en';
  const t = {
    appCenter: isEn ? 'App Center' : '应用中心',
    ecosystem: isEn ? 'Novartis Ecosystem' : 'Novartis Ecosystem',
    home: isEn ? 'Home' : '首页',
    library: isEn ? 'Asset Library' : '素材库',
    mediaApproval: isEn ? 'Media Material Approval' : '媒体传播材料审批',
    contentApproval: isEn ? 'Content Approval' : '内容审批',
    stats: isEn ? 'Statistics' : '统计',
    assetApproval: isEn ? 'Asset Approval' : '素材审批',
    handover: isEn ? 'File Handover' : '文件交接',
    configCenter: isEn ? 'Config Center' : '配置中心',
    aigc: isEn ? 'AIGC Content Generation' : 'AIGC 内容生成',
    mcc: isEn ? 'Compliance Approval (MCC)' : '合规审批 (MCC)',
    creativeCenter: isEn ? 'Creation Center' : '创作中心',
    role: isEn ? 'Marketing Manager' : '市场经理'
  };

  const handleLogoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setLogoUrl(event.target?.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-novartis-bg font-sans text-slate-900 flex flex-col">
      {/* Top Header - Clean Premium Style */}
      <header className="h-16 bg-white flex items-center justify-between px-10 shrink-0 z-50 border-b border-black/5">
        <div className="flex items-center space-x-12">
          <div className="flex items-center space-x-8">
            {/* 3x3 Dot Grid Icon with Hover Dropdown */}
            <div className="relative group h-full flex items-center px-2 -ml-2">
              <div className="cursor-pointer hover:opacity-80 flex items-center p-2 rounded-xl hover:bg-slate-50 transition-all duration-300">
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <circle cx="4" cy="4" r="2" fill="currentColor" className="text-slate-900" />
                  <circle cx="10" cy="4" r="2" fill="currentColor" className="text-slate-400" />
                  <circle cx="16" cy="4" r="2" fill="currentColor" className="text-slate-400" />
                  <circle cx="4" cy="10" r="2" fill="currentColor" className="text-slate-400" />
                  <circle cx="10" cy="10" r="2" fill="currentColor" className="text-slate-900" />
                  <circle cx="16" cy="10" r="2" fill="currentColor" className="text-slate-400" />
                  <circle cx="4" cy="16" r="2" fill="currentColor" className="text-slate-400" />
                  <circle cx="10" cy="16" r="2" fill="currentColor" className="text-slate-400" />
                  <circle cx="16" cy="16" r="2" fill="currentColor" className="text-slate-900" />
                </svg>
              </div>

              {/* Dropdown Menu - App Center */}
              <div className="absolute top-full left-0 hidden group-hover:block pt-2 z-[100]">
                <div className="bg-white rounded-2xl shadow-lg border border-black/5 p-8 w-[400px] animate-in fade-in zoom-in-95 duration-300">
                  <div className="flex items-center justify-between mb-8">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 rounded-xl bg-slate-50 flex items-center justify-center border border-black/5">
                        <Grid size={18} className="text-slate-900" />
                      </div>
                      <h3 className="text-slate-900 font-medium text-sm">{t.appCenter}</h3>
                    </div>
                    <span className="text-[10px] font-medium text-slate-400 uppercase tracking-wider">{t.ecosystem}</span>
                  </div>
                  
                  <div className="grid grid-cols-3 gap-y-10 gap-x-6">
                    <AppItem icon={<Home size={24} className="text-slate-700" />} label={t.home} />
                    <AppItem icon={<Layers size={24} className="text-slate-700" />} label={t.library} />
                    <AppItem icon={<Video size={24} className="text-slate-700" />} label={t.mediaApproval} />
                    <AppItem icon={<Grid size={24} className="text-slate-700" />} label={t.contentApproval} />
                    <AppItem icon={<BarChart3 size={24} className="text-slate-700" />} label={t.stats} />
                    <AppItem icon={<FileText size={24} className="text-slate-700" />} label={t.assetApproval} />
                    <AppItem icon={<Share2 size={24} className="text-slate-700" />} label={t.handover} />
                    <AppItem icon={<Settings size={24} className="text-slate-700" />} label={t.configCenter} />
                    <AppItem 
                      icon={<Cpu size={24} className={activeSubTab === 'aigc' ? 'text-[var(--color-novartis-blue)]' : 'text-slate-700'} />} 
                      label={t.aigc}
                      active={activeSubTab === 'aigc'}
                      onClick={() => onTabChange?.('aigc')}
                    />
                    <AppItem 
                      icon={<ShieldCheck size={24} className={activeSubTab === 'mcc' ? 'text-[var(--color-novartis-blue)]' : 'text-slate-700'} />} 
                      label={t.mcc}
                      active={activeSubTab === 'mcc'}
                      onClick={() => onTabChange?.('mcc')}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Novartis Logo Area */}
            <div 
              className="flex items-center cursor-pointer hover:opacity-80 group relative py-1 px-4 rounded-xl hover:bg-slate-50 transition-all duration-300"
              onClick={handleLogoClick}
            >
              <input 
                type="file" 
                ref={fileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleFileChange}
              />
              <img src={logoUrl || '/novartis-logo-4.svg'} alt="Novartis Logo" className="h-12 w-auto object-contain" />
              <div className="absolute -right-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <Upload size={12} className="text-slate-400" />
              </div>
            </div>
          </div>
          <nav className="flex items-center space-x-10">
            <a href="#" className="text-xs font-medium text-slate-500 hover:text-[var(--color-novartis-blue)] transition-all duration-300 relative group">
              {t.home}
              <span className="absolute -bottom-5 left-0 w-full h-0.5 bg-[var(--color-novartis-blue)] scale-x-0 group-hover:scale-x-100 transition-transform origin-left"></span>
            </a>
            <a href="#" className="text-xs font-medium text-[var(--color-novartis-blue)] relative group">
              {t.creativeCenter}
              <span className="absolute -bottom-5 left-0 w-full h-0.5 bg-[var(--color-novartis-blue)]"></span>
            </a>
          </nav>
        </div>
        
        <div className="flex items-center space-x-6">
          <div className="relative cursor-pointer hover:opacity-80 group p-2 rounded-xl hover:bg-slate-50 transition-all">
            <Bell size={18} className="text-slate-600 group-hover:text-[var(--color-novartis-blue)] transition-colors" />
            <span className="absolute top-1.5 right-1.5 bg-[var(--color-novartis-blue)] text-white text-[8px] font-bold px-1.5 py-0.5 rounded-full border-2 border-white">12</span>
          </div>
          
          <div
            className="flex items-center space-x-2 cursor-pointer hover:opacity-80 group p-2 rounded-xl hover:bg-slate-50 transition-all"
            onClick={toggleLocale}
            title={isEn ? 'Switch to Chinese' : '切换为英文'}
          >
            <div className="w-6 h-6 border border-slate-200 rounded-full flex items-center justify-center group-hover:border-[var(--color-novartis-blue)] transition-colors">
              <span className="text-[10px] font-medium text-slate-600 group-hover:text-[var(--color-novartis-blue)] transition-colors">
                {isEn ? 'EN' : 'CN'}
              </span>
            </div>
            <Globe size={16} className="text-slate-600 group-hover:text-[var(--color-novartis-blue)] transition-colors" />
          </div>

          <div className="flex items-center space-x-3 pl-6 border-l border-slate-200">
            <div className="text-right hidden sm:block">
              <p className="text-xs font-medium text-slate-900">David Zhang</p>
              <p className="text-[10px] text-slate-500">{t.role}</p>
            </div>
            <div className="w-9 h-9 rounded-full bg-slate-100 border border-slate-200 cursor-pointer hover:scale-105 transition-all flex items-center justify-center">
              <User size={18} className="text-slate-600" />
            </div>
          </div>
        </div>
      </header>

      {/* Page Content */}
      <main className="flex-1 overflow-hidden">
        {children}
      </main>
    </div>
  );
}

function AppItem({ icon, label, active = false, onClick }: { icon: React.ReactNode, label: string, active?: boolean, onClick?: () => void }) {
  return (
    <div 
      onClick={onClick}
      className={`flex flex-col items-center justify-center space-y-2 cursor-pointer group/item transition-all p-2 rounded-lg ${
        active ? 'bg-slate-100' : 'hover:bg-slate-50'
      }`}
    >
      <div className={`transition-transform group-hover/item:scale-110 duration-200 ${active ? 'opacity-100' : 'opacity-80 group-hover/item:opacity-100'}`}>
        {icon}
      </div>
      <span className={`text-[11px] text-center font-medium leading-tight transition-colors ${
        active ? 'text-[var(--color-novartis-blue)]' : 'text-slate-500 group-hover/item:text-[var(--color-novartis-blue)]'
      }`}>
        {label}
      </span>
    </div>
  );
}
