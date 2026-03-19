import React, { useState } from 'react';
import { 
  UploadCloud, 
  Search, 
  Globe, 
  FileText, 
  ChevronRight, 
  Check,
  File,
  X
} from 'lucide-react';

export function Step1SourceMaterial({ onNext }: { onNext: () => void }) {
  const [selectedMethod, setSelectedMethod] = useState<'dam' | 'upload' | 'doi' | null>('dam');
  const [searchQuery, setSearchQuery] = useState('');
  const [doiInput, setDoiInput] = useState('');
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState([
    { id: 1, name: '2023_Cardiology_Guidelines.pdf', type: 'pdf', size: '2.4 MB' },
    { id: 2, name: 'Product_Monograph_v2.docx', type: 'docx', size: '1.1 MB' }
  ]);

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      alert('请输入检索关键词');
      return;
    }
    // Mock search results
    const newFile = {
      id: Date.now(),
      name: `Search_Result_${searchQuery}.pdf`,
      type: 'pdf',
      size: '1.5 MB'
    };
    setSelectedFiles(prev => [...prev, newFile]);
    setSearchQuery('');
  };

  const handleClear = () => {
    if (confirm('确定要清空已选素材吗？')) {
      setSelectedFiles([]);
    }
  };

  const handleDelete = (id: number) => {
    setSelectedFiles(prev => prev.filter(f => f.id !== id));
  };

  const handleFileUpload = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.multiple = true;
    input.onchange = (e: any) => {
      const files = Array.from(e.target.files);
      const newFiles = files.map((f: any, index) => ({
        id: Date.now() + index,
        name: f.name,
        type: f.name.split('.').pop(),
        size: `${(f.size / (1024 * 1024)).toFixed(1)} MB`
      }));
      setSelectedFiles(prev => [...prev, ...newFiles]);
      setIsUploadModalOpen(false);
    };
    input.click();
  };

  return (
    <div className="space-y-6">
      <div className="relative py-8 mb-4">
        <div className="pl-0">
          <div className="flex items-center space-x-3 mb-2">
            <span className="text-[10px] font-medium text-slate-500 uppercase tracking-widest">Phase 01</span>
            <div className="h-px w-12 bg-slate-200"></div>
          </div>
          <h2 className="text-3xl font-medium text-slate-900 tracking-tight">开始创作 (Initiate)</h2>
          <p className="text-sm text-slate-500 mt-2 max-w-2xl">请选择您的创作方式，或从下方快捷任务开始。AI 将根据您的选择自动配置创作环境。</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <MethodCard 
          icon={<Search className="text-slate-700" size={24} />}
          title="DAM 内容库检索"
          description="检索已审批的内部素材"
          selected={selectedMethod === 'dam'}
          onClick={() => setSelectedMethod('dam')}
        />
        <MethodCard 
          icon={<UploadCloud className="text-slate-700" size={24} />}
          title="上传本地文档"
          description="支持 PDF, Word, PPT"
          selected={selectedMethod === 'upload'}
          onClick={() => {
            setSelectedMethod('upload');
            setIsUploadModalOpen(true);
          }}
        />
        <MethodCard 
          icon={<Globe className="text-slate-700" size={24} />}
          title="输入 PMID/DOI 号"
          description="自动从 PubMed/DOI 获取文献"
          selected={selectedMethod === 'doi'}
          onClick={() => setSelectedMethod('doi')}
        />
      </div>

      {/* Quick Start Tasks */}
      <div className="space-y-6">
        <h3 className="text-xs font-medium text-slate-500 uppercase tracking-wider">快捷任务 (Quick Tasks)</h3>
        <div className="grid grid-cols-3 gap-4">
          <QuickTaskButton 
            title="科普文章生成" 
            description="基于临床指南生成"
            onClick={() => {
              setSelectedMethod('upload');
              setIsUploadModalOpen(true);
            }}
          />
          <QuickTaskButton 
            title="产品推文创作" 
            description="基于产品说明书"
            onClick={() => setSelectedMethod('dam')}
          />
          <QuickTaskButton 
            title="会议纪要整理" 
            description="基于会议录音/文本"
            onClick={() => {
              setSelectedMethod('upload');
              setIsUploadModalOpen(true);
            }}
          />
        </div>
      </div>

      <div className="bg-white border border-black/5 rounded-2xl p-8 mt-8 shadow-sm">
        {selectedMethod === 'dam' && (
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="flex-1 relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
                  placeholder="输入关键词、疾病领域或产品名称..." 
                  className="w-full bg-slate-50 border border-black/5 rounded-xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:border-slate-300 focus:bg-white transition-all"
                />
              </div>
              <button 
                onClick={handleSearch}
                className="novartis-btn-primary"
              >
                检索
              </button>
            </div>
          </div>
        )}

        {selectedMethod === 'upload' && (
          <div className="space-y-4">
            <div 
              onClick={() => setIsUploadModalOpen(true)}
              className="p-12 text-center border border-dashed border-slate-300 rounded-xl hover:border-slate-400 hover:bg-slate-50 transition-all cursor-pointer group"
            >
              <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform border border-black/5">
                <UploadCloud size={24} className="text-slate-400 group-hover:text-slate-600" />
              </div>
              <p className="text-sm font-medium text-slate-700">点击上传本地文档</p>
              <p className="text-xs text-slate-400 mt-1.5">支持 PDF, DOCX, PPTX (单个文件不超过 50MB)</p>
            </div>
          </div>
        )}

        {selectedMethod === 'doi' && (
          <div className="space-y-6">
            <div className="flex items-center space-x-3">
              <div className="flex-1 relative">
                <Globe className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={18} />
                <input 
                  type="text" 
                  value={doiInput}
                  onChange={(e) => setDoiInput(e.target.value)}
                  placeholder="输入文献 PMID 或 DOI 号 (如: 10.1056/NEJMoa2213274)..." 
                  className="w-full bg-slate-50 border border-black/5 rounded-xl py-3 pl-11 pr-4 text-sm focus:outline-none focus:border-slate-300 focus:bg-white transition-all"
                />
              </div>
              <button 
                onClick={() => {
                  if (doiInput.trim()) {
                    const newFile = {
                      id: Date.now(),
                      name: `Literature_${doiInput}.pdf`,
                      type: 'pdf',
                      size: 'Fetching...'
                    };
                    setSelectedFiles(prev => [...prev, newFile]);
                    setDoiInput('');
                    alert('正在获取文献信息...');
                  }
                }}
                className="novartis-btn-primary"
              >
                获取
              </button>
            </div>
          </div>
        )}

        {selectedFiles.length > 0 && (
          <div className="mt-8 border border-black/5 rounded-xl overflow-hidden bg-slate-50">
            <div className="px-5 py-3 border-b border-black/5 flex justify-between items-center bg-white">
              <h4 className="text-[10px] font-medium text-slate-500 uppercase tracking-wider">已选素材 ({selectedFiles.length})</h4>
              <button 
                onClick={handleClear}
                className="text-[10px] font-medium text-slate-500 hover:text-slate-900 transition-colors"
              >
                清空列表
              </button>
            </div>
            <ul className="divide-y divide-black/5">
              {selectedFiles.map(file => (
                <li key={file.id} className="px-5 py-3 flex items-center justify-between hover:bg-white transition-colors group">
                  <div className="flex items-center space-x-3">
                    <div className="w-8 h-8 bg-white border border-black/5 text-slate-600 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform">
                      <FileText size={16} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-700">{file.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5">{file.size} • 已解析</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(file.id)}
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-300 hover:text-red-500 hover:bg-red-50 transition-all"
                  >
                    <X size={16} />
                  </button>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {selectedFiles.length > 0 && (
        <div className="flex justify-end pt-8 mt-4">
          <button 
            type="button"
            onClick={onNext}
            className="novartis-btn-primary flex items-center space-x-2 group"
          >
            <span>确认并继续</span>
            <ChevronRight size={18} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      )}

      {/* Upload Modal */}
      {isUploadModalOpen && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-6">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in fade-in zoom-in duration-300">
            <div className="p-5 border-b border-black/5 flex justify-between items-center bg-white">
              <h3 className="text-base font-medium text-slate-900">上传本地文档</h3>
              <button type="button" onClick={() => setIsUploadModalOpen(false)} className="p-2 text-slate-400 hover:bg-slate-50 rounded-lg transition-colors">
                <X size={18} />
              </button>
            </div>
            <div className="p-6">
              <div 
                onClick={handleFileUpload}
                className="p-10 text-center border border-dashed border-slate-300 rounded-xl hover:border-slate-400 hover:bg-slate-50 transition-all cursor-pointer group"
              >
                <div className="w-12 h-12 bg-slate-50 rounded-xl flex items-center justify-center mx-auto mb-4 group-hover:scale-105 transition-transform border border-black/5">
                  <UploadCloud size={24} className="text-slate-400 group-hover:text-slate-600" />
                </div>
                <p className="text-sm font-medium text-slate-700">点击或将文件拖拽到此处上传</p>
                <p className="text-xs text-slate-400 mt-1.5">支持 PDF, DOCX, PPTX (单个文件不超过 50MB)</p>
              </div>
            </div>
            <div className="p-5 border-t border-black/5 bg-slate-50 flex justify-end">
              <button type="button" onClick={() => setIsUploadModalOpen(false)} className="secondary-btn mr-3">取消</button>
              <button type="button" onClick={() => setIsUploadModalOpen(false)} className="novartis-btn-primary">完成</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function QuickTaskButton({ title, description, onClick }: any) {
  return (
    <button 
      type="button"
      onClick={onClick}
      className="flex flex-col items-start p-5 bg-white border border-black/5 rounded-xl hover:border-[var(--color-novartis-blue)] hover:shadow-[0_0_12px_rgba(4,96,169,0.2)] transition-all text-left group relative overflow-hidden"
    >
      <span className="text-sm font-medium text-slate-900 group-hover:text-[var(--color-novartis-blue)] mb-1 transition-colors">{title}</span>
      <span className="text-xs text-slate-500">{description}</span>
    </button>
  );
}

function MethodCard({ icon, title, description, selected, onClick }: any) {
  return (
    <div 
      onClick={onClick}
      className={`cursor-pointer rounded-2xl border p-6 transition-all duration-300 relative overflow-hidden group ${
        selected 
          ? 'border-[var(--color-novartis-blue)] bg-[#F0F0F0] shadow-[0_0_15px_rgba(4,96,169,0.2)]' 
          : 'border-black/5 bg-white hover:border-[var(--color-novartis-blue)]/50 hover:shadow-[0_0_12px_rgba(4,96,169,0.1)]'
      }`}
    >
      {selected && (
        <div className="absolute top-4 right-4 text-[var(--color-novartis-blue)]">
          <Check size={20} />
        </div>
      )}
      <div className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 transition-all duration-300 ${selected ? 'bg-white border border-black/5 shadow-sm' : 'bg-slate-50 group-hover:bg-white border border-transparent group-hover:border-black/5'}`}>
        {icon}
      </div>
      <h3 className="text-base font-medium text-slate-900 mb-1">{title}</h3>
      <p className="text-xs text-slate-500">{description}</p>
    </div>
  );
}
