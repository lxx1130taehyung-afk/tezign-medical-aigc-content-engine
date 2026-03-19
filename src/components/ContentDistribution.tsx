import React from 'react';
import { Share2, Send, BarChart3, Globe, Users, CheckCircle2, Clock, MessageSquare, Smartphone, Laptop, Presentation, MousePointer2, TrendingUp, Eye, ChevronRight } from 'lucide-react';

export function ContentDistribution() {
  const [activeMetric, setActiveMetric] = React.useState<'exposure' | 'clicks' | 'engagement'>('exposure');

  const channels = [
    { id: 1, name: '微信公众号', icon: <Smartphone className="text-emerald-500" />, status: 'ready', count: '12.5k', trend: '+12%' },
    { id: 2, name: '企业微信', icon: <MessageSquare className="text-novartis-blue" />, status: 'ready', count: '3.2k', trend: '+5%' },
    { id: 3, name: '诺华官网', icon: <Globe className="text-blue-400" />, status: 'pending', count: '45k', trend: '+2%' },
    { id: 4, name: '学术会议平台', icon: <Presentation className="text-amber-500" />, status: 'ready', count: '1.8k', trend: '+24%' },
  ];

  const kpis = [
    { label: '总曝光量', value: '62.5k', trend: '+8.4%', icon: <Eye size={16} /> },
    { label: '平均点击率', value: '4.2%', trend: '+1.2%', icon: <MousePointer2 size={16} /> },
    { label: '用户参与度', value: '18.5%', trend: '+3.1%', icon: <Users size={16} /> },
    { label: '转化率', value: '2.8%', trend: '-0.4%', icon: <TrendingUp size={16} /> },
  ];

  return (
    <div className="flex flex-col h-[calc(100vh-320px)] min-h-[600px] space-y-6 overflow-y-auto pr-2">
      <div className="relative py-6 mb-2">
        <div className="absolute left-0 top-0 bottom-0 w-1.5 bg-novartis-blue rounded-full"></div>
        <div className="pl-6 flex items-center justify-between">
          <div>
            <div className="flex items-center space-x-2 mb-1">
              <span className="text-[10px] font-black text-novartis-blue uppercase tracking-[0.2em] opacity-70">Distribution Center</span>
              <div className="h-px w-8 bg-novartis-blue/20"></div>
            </div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">内容分发中心</h2>
            <p className="text-sm text-slate-500 mt-1 font-medium">将审核通过的物料一键分发至全渠道，并实时追踪传播效果。</p>
          </div>
          <div className="flex space-x-3">
            <button className="secondary-btn">
              分发设置
            </button>
            <button className="novartis-btn-primary flex items-center space-x-2 px-7 py-2.5 shadow-lg shadow-novartis-blue/20">
              <Send size={18} />
              <span className="text-sm">开始分发</span>
            </button>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-4 gap-4">
        {kpis.map((kpi, i) => (
          <div key={i} className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm">
            <div className="flex items-center justify-between mb-2">
              <div className="p-2 bg-slate-50 rounded-lg text-slate-400">
                {kpi.icon}
              </div>
              <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded ${kpi.trend.startsWith('+') ? 'text-emerald-600 bg-emerald-50' : 'text-rose-600 bg-rose-50'}`}>
                {kpi.trend}
              </span>
            </div>
            <p className="text-xs text-slate-500 font-medium">{kpi.label}</p>
            <p className="text-xl font-black text-slate-800 mt-1">{kpi.value}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-4 gap-6">
        {channels.map(channel => (
          <div key={channel.id} className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm hover:shadow-md hover:border-novartis-blue/20 transition-all cursor-pointer group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
              {React.cloneElement(channel.icon as React.ReactElement, { size: 64 })}
            </div>
            <div className="flex items-center justify-between mb-4 relative z-10">
              <div className="p-3 bg-slate-50 rounded-xl group-hover:bg-novartis-blue/5 transition-colors">
                {React.cloneElement(channel.icon as React.ReactElement, { size: 24 })}
              </div>
              {channel.status === 'ready' ? (
                <span className="text-[10px] font-bold text-emerald-600 bg-emerald-50 px-2 py-1 rounded border border-emerald-100">已就绪</span>
              ) : (
                <span className="text-[10px] font-bold text-amber-600 bg-amber-50 px-2 py-1 rounded border border-amber-100 animate-pulse">审批中</span>
              )}
            </div>
            <h3 className="font-bold text-slate-800 mb-1 group-hover:text-novartis-blue transition-colors relative z-10">{channel.name}</h3>
            <div className="flex items-center text-xs text-slate-500 space-x-3 mt-4 relative z-10">
              <div className="flex items-center">
                <Users size={12} className="mr-1 text-slate-400" />
                {channel.count}
              </div>
              <div className="flex items-center text-emerald-600 font-medium">
                <TrendingUp size={12} className="mr-1" />
                {channel.trend}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm flex flex-col min-h-[350px]">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <h3 className="font-bold text-slate-800 flex items-center">
              <BarChart3 size={20} className="mr-2 text-novartis-blue" />
              渠道表现实时看板
            </h3>
            <div className="flex items-center space-x-2 bg-slate-50 rounded-lg p-1">
              <button 
                onClick={() => setActiveMetric('exposure')}
                className={`px-3 py-1 text-[10px] font-bold rounded transition-all ${activeMetric === 'exposure' ? 'bg-white text-novartis-blue shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                曝光量
              </button>
              <button 
                onClick={() => setActiveMetric('clicks')}
                className={`px-3 py-1 text-[10px] font-bold rounded transition-all ${activeMetric === 'clicks' ? 'bg-white text-novartis-blue shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                点击量
              </button>
              <button 
                onClick={() => setActiveMetric('engagement')}
                className={`px-3 py-1 text-[10px] font-bold rounded transition-all ${activeMetric === 'engagement' ? 'bg-white text-novartis-blue shadow-sm' : 'text-slate-400 hover:text-slate-600'}`}
              >
                参与度
              </button>
            </div>
          </div>
          <div className="flex items-center space-x-2">
            <span className="flex items-center text-[10px] font-bold text-slate-400">
              <Clock size={12} className="mr-1" />
              实时更新中
            </span>
            <select className="text-xs border border-slate-200 rounded px-2 py-1 bg-slate-50 outline-none font-bold text-slate-600">
              <option>过去 7 天</option>
              <option>过去 30 天</option>
            </select>
          </div>
        </div>
        
        <div className="flex-1 flex space-x-8">
          {/* Mock Chart Area */}
          <div className="flex-1 flex flex-col">
            <div className="flex-1 flex items-end justify-between px-4 pb-4 border-b border-l border-slate-100 relative">
              {[40, 70, 45, 90, 65, 80, 55].map((height, i) => (
                <div key={i} className="w-10 bg-novartis-blue/10 rounded-t-lg relative group">
                  <div 
                    className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-novartis-blue to-blue-400 rounded-t-lg transition-all duration-1000 ease-out group-hover:brightness-110"
                    style={{ height: `${height}%` }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[10px] px-2 py-1 rounded shadow-xl opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap z-20">
                      <p className="font-bold">{height}k</p>
                      <p className="text-[8px] opacity-60">03-0{i+1}</p>
                    </div>
                  </div>
                </div>
              ))}
              {/* Grid lines */}
              <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-50">
                {[100, 75, 50, 25, 0].map(val => (
                  <div key={val} className="border-t border-slate-100 w-full relative">
                    <span className="absolute -left-8 -top-2 text-[8px] font-bold text-slate-300">{val}k</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-between px-4 mt-2">
              {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => (
                <span key={day} className="text-[10px] font-bold text-slate-400 w-10 text-center">{day}</span>
              ))}
            </div>
          </div>
          
          {/* Legend / Stats */}
          <div className="w-72 space-y-4">
            <div className="p-4 bg-slate-50 rounded-xl border border-slate-100">
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-4">实时分发动态</p>
              <div className="space-y-4">
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 rounded-full bg-emerald-500 mt-1 animate-pulse"></div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-700">微信公众号分发成功</p>
                    <p className="text-[9px] text-slate-400">刚刚 · 12.5k 粉丝已送达</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 rounded-full bg-novartis-blue mt-1"></div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-700">官网内容已更新</p>
                    <p className="text-[9px] text-slate-400">10 分钟前 · 自动同步完成</p>
                  </div>
                </div>
                <div className="flex items-start space-x-3">
                  <div className="w-2 h-2 rounded-full bg-slate-300 mt-1"></div>
                  <div>
                    <p className="text-[11px] font-bold text-slate-700">企业微信任务已创建</p>
                    <p className="text-[9px] text-slate-400">25 分钟前 · 等待代表确认</p>
                  </div>
                </div>
              </div>
            </div>
            
            <button 
              onClick={() => alert('正在生成完整分析报告，请稍候...')}
              className="secondary-btn w-full py-2 text-[10px] flex items-center justify-center"
            >
              查看完整分析报告
              <ChevronRight size={12} className="ml-1" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function ChannelStat({ label, percent, color }: { label: string, percent: number, color: string }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[10px] font-bold">
        <span className="text-slate-600">{label}</span>
        <span className="text-slate-400">{percent}%</span>
      </div>
      <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
        <div className={`h-full ${color}`} style={{ width: `${percent}%` }}></div>
      </div>
    </div>
  );
}
