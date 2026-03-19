import React, { useState } from 'react';
import { Database, Search, Filter, Plus, FileText, CheckCircle2, AlertCircle, Clock, ExternalLink, Tag, BookOpen, ShieldCheck, History, ChevronRight } from 'lucide-react';

export function ClaimsLibrary() {
  const [selectedClaim, setSelectedClaim] = useState<any>(null);

  const claims = [
    { id: 1, title: '心血管保护', content: '本品可显著降低心血管事件风险达 25%。', status: 'approved', source: 'Clinical Study A', date: '2024-01-15', tags: ['心血管', '临床数据'], usageCount: 124 },
    { id: 2, title: '安全性数据', content: '长期使用具有良好的耐受性，不良反应发生率低于 5%。', status: 'approved', source: 'Safety Report B', date: '2024-02-20', tags: ['安全性', '不良反应'], usageCount: 89 },
    { id: 3, title: '适应症扩展', content: '适用于 18 岁及以上患有慢性心力衰竭的成年患者。', status: 'pending', source: 'FDA Submission C', date: '2024-03-05', tags: ['适应症', '心衰'], usageCount: 0 },
    { id: 4, title: '给药方案', content: '每日一次，口服，不受进食影响。', status: 'approved', source: 'Package Insert D', date: '2023-12-10', tags: ['给药', '用法用量'], usageCount: 256 },
  ];

  const stats = [
    { label: '总 Claims', value: '1,284', icon: <Database size={16} />, color: 'text-novartis-blue' },
    { label: '已审核', value: '1,120', icon: <ShieldCheck size={16} />, color: 'text-emerald-600' },
    { label: '本月新增', value: '42', icon: <Plus size={16} />, color: 'text-amber-600' },
    { label: '引用次数', value: '8.5k', icon: <History size={16} />, color: 'text-purple-600' },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-240px)] space-y-6 overflow-hidden">
      <div className="relative py-6 mb-2">
        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-novartis-blue rounded-full"></div>
        <div className="pl-6 flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <span className="text-[10px] font-black text-novartis-blue uppercase tracking-[0.2em] opacity-70">Claims Assets Library</span>
              <div className="h-px w-8 bg-novartis-blue/20"></div>
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Claims 资产库</h2>
            <p className="text-sm text-slate-500 mt-1 font-medium">管理并复用经过医学合规审核的 Claims，确保内容的一致性与合规性。</p>
          </div>
          <div className="flex space-x-3">
            <button className="secondary-btn">
              批量导入
            </button>
            <button className="novartis-btn-primary flex items-center space-x-2 px-7 py-2.5 shadow-lg shadow-novartis-blue/20">
              <Plus size={18} />
              <span className="text-sm">新增 Claim</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center space-x-4">
            <div className={`p-3 rounded-xl bg-slate-50 ${stat.color}`}>
              {stat.icon}
            </div>
            <div>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{stat.label}</p>
              <p className="text-xl font-black text-slate-800">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="flex-1 flex space-x-6 overflow-hidden">
        {/* Table Area */}
        <div className="flex-1 bg-white border border-slate-200 rounded-xl shadow-sm overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-100 flex items-center space-x-4">
            <div className="flex-1 flex items-center bg-slate-50 border border-slate-200 rounded-lg px-3 py-1.5 focus-within:ring-2 focus-within:ring-novartis-blue/20 transition-all">
              <Search size={16} className="text-slate-400 mr-2" />
              <input 
                type="text" 
                placeholder="搜索标题、内容或来源..." 
                className="bg-transparent border-none outline-none text-xs w-full text-slate-700 placeholder:text-slate-400"
              />
            </div>
            <button className="secondary-btn px-3 py-1.5 text-xs flex items-center">
              <Filter size={14} className="mr-2" />
              筛选
            </button>
          </div>

          <div className="flex-1 overflow-y-auto">
            <table className="w-full text-left border-collapse">
              <thead className="sticky top-0 bg-white z-10">
                <tr className="bg-slate-50/50 border-b border-slate-100">
                  <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">标题 / 内容</th>
                  <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">状态</th>
                  <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider">标签</th>
                  <th className="px-6 py-3 text-[10px] font-bold text-slate-400 uppercase tracking-wider text-right">引用</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-50">
                {claims.map(claim => (
                  <tr 
                    key={claim.id} 
                    onClick={() => setSelectedClaim(claim)}
                    className={`hover:bg-novartis-blue/5 transition-colors cursor-pointer ${selectedClaim?.id === claim.id ? 'bg-novartis-blue/5' : ''}`}
                  >
                    <td className="px-6 py-4">
                      <div className="space-y-1">
                        <p className="text-sm font-bold text-slate-800">{claim.title}</p>
                        <p className="text-xs text-slate-500 line-clamp-1">{claim.content}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      {claim.status === 'approved' ? (
                        <span className="inline-flex items-center text-emerald-600 text-[10px] font-bold bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-100">
                          已审核
                        </span>
                      ) : (
                        <span className="inline-flex items-center text-amber-600 text-[10px] font-bold bg-amber-50 px-2 py-0.5 rounded-full border border-amber-100">
                          待审核
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-wrap gap-1">
                        {claim.tags.map((tag: string) => (
                          <span key={tag} className="text-[9px] bg-slate-100 text-slate-500 px-1.5 py-0.5 rounded">
                            {tag}
                          </span>
                        ))}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <span className="text-xs font-bold text-slate-400">{claim.usageCount}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Preview Panel */}
        <div className="w-80 space-y-6 overflow-y-auto pr-2">
          {selectedClaim ? (
            <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6 animate-in fade-in slide-in-from-right-4 duration-300">
              <div className="flex items-center justify-between">
                <h3 className="font-bold text-slate-900">Claim 详情</h3>
                <button onClick={() => setSelectedClaim(null)} className="text-slate-400 hover:text-slate-600">
                  <AlertCircle size={16} />
                </button>
              </div>

              <div className="space-y-4">
                <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">核心内容</p>
                  <p className="text-sm text-slate-800 leading-relaxed font-medium">
                    “{selectedClaim.content}”
                  </p>
                </div>

                <div className="space-y-3">
                  <DetailRow label="来源文档" value={selectedClaim.source} icon={<BookOpen size={12} />} />
                  <DetailRow label="更新日期" value={selectedClaim.date} icon={<Clock size={12} />} />
                  <DetailRow label="合规编号" value={`CL-${selectedClaim.id}00${selectedClaim.id}`} icon={<ShieldCheck size={12} />} />
                </div>

                <div className="pt-4 border-t border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-3">引用历史</p>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600">心血管学术长图文</span>
                      <span className="text-slate-400">2024-03-01</span>
                    </div>
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-600">产品 A 介绍 PPT</span>
                      <span className="text-slate-400">2024-02-15</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="pt-4 space-y-2">
                <button className="w-full novartis-btn-primary py-2 text-xs">
                  复制并引用
                </button>
                <button className="secondary-btn w-full py-2 text-xs flex items-center justify-center">
                  <ExternalLink size={14} className="mr-2" />
                  查看源文件
                </button>
              </div>
            </div>
          ) : (
            <div className="h-full bg-slate-50 border border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-8 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center text-slate-300">
                <Database size={24} />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-500">未选择 Claim</p>
                <p className="text-xs text-slate-400 mt-1">从左侧列表中选择一个 Claim 以查看详细信息和引用历史</p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function DetailRow({ label, value, icon }: { label: string, value: string, icon: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between">
      <div className="flex items-center text-slate-500 text-xs">
        <span className="mr-2">{icon}</span>
        <span>{label}</span>
      </div>
      <span className="text-xs font-bold text-slate-700">{value}</span>
    </div>
  );
}
