import React, { useEffect, useRef, useState } from 'react';
import { AlertCircle, FileText, PenSquare, ShieldCheck, Trash2 } from 'lucide-react';
const preAuditLongImage = '/pre-audit-image.png';

export function Step6MCC({
  onPrev,
  onConfirmManualReview,
}: {
  onPrev: () => void;
  onConfirmManualReview: () => void;
}) {
  const [activeIssueId, setActiveIssueId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState<'all' | 'pending' | 'accepted' | 'manual'>('all');
  const issueRefs = useRef<{ [key: number]: HTMLDivElement | null }>({});
  const highlightTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (highlightTimerRef.current) {
        window.clearTimeout(highlightTimerRef.current);
      }
    };
  }, []);
  const issueRegions: Record<number, { top: string; height: string; left: string; width: string }> = {
    14: { top: '12%', height: '6.2%', left: '8%', width: '84%' },
    15: { top: '31%', height: '6.2%', left: '8%', width: '84%' },
    16: { top: '44%', height: '6.2%', left: '8%', width: '84%' },
    17: { top: '71%', height: '6.2%', left: '8%', width: '84%' },
    18: { top: '86%', height: '6.2%', left: '8%', width: '84%' },
  };

  const aiIssues = [
    {
      id: 14,
      type: '溯源',
      status: '待采纳',
      materialPage: 31,
      detail: '第31页，无角标/角标不全',
    },
    {
      id: 15,
      type: '规范',
      status: '待采纳',
      materialPage: 31,
      detail: '第31页，【安全】涉及敏感词，建议删去或修改',
    },
    {
      id: 16,
      type: '规范',
      status: '待采纳',
      materialPage: 31,
      detail: '第31页，【安全】涉及敏感词，建议删去或修改',
    },
    {
      id: 17,
      type: '溯源',
      status: '待采纳',
      materialPage: 32,
      detail: '第32页，无角标/角标不全',
    },
    {
      id: 18,
      type: '溯源',
      status: '待采纳',
      materialPage: 33,
      detail: '第33页，无角标/角标不全',
    },
  ];

  const countAll = aiIssues.length;
  const countPending = aiIssues.filter((issue) => issue.status === '待采纳').length;
  const countAccepted = aiIssues.filter((issue) => issue.status === '已采纳').length;
  const countManual = aiIssues.filter((issue) => issue.status === '人工批注').length;

  const filteredIssues = aiIssues.filter((issue) => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') return issue.status === '待采纳';
    if (activeTab === 'accepted') return issue.status === '已采纳';
    return issue.status === '人工批注';
  });

  const tabs = [
    { id: 'all' as const, label: `全部 (${countAll})` },
    { id: 'pending' as const, label: `待采纳 (${countPending})` },
    { id: 'accepted' as const, label: `已采纳 (${countAccepted})` },
    { id: 'manual' as const, label: `人工批注 (${countManual})` },
  ];

  const scrollToIssue = (id: number) => {
    const element = issueRefs.current[id];
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      element.classList.remove('highlight-pulse');
      void element.offsetWidth;
      element.classList.add('highlight-pulse');
    }
  };

  const handleIssueClick = (id: number) => {
    if (highlightTimerRef.current) {
      window.clearTimeout(highlightTimerRef.current);
    }
    setActiveIssueId(id);
    scrollToIssue(id);
    highlightTimerRef.current = window.setTimeout(() => {
      setActiveIssueId(null);
      highlightTimerRef.current = null;
    }, 3000);
  };

  return (
    <div className="flex h-full flex-col rounded-2xl bg-[#F4F7FB] p-4">
      <div className="mb-4 shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[var(--color-novartis-blue)] text-white">
              <ShieldCheck size={18} />
            </div>
            <div>
              <p className="text-[10px] uppercase tracking-widest text-slate-500">Compliance Approval System</p>
              <h2 className="text-2xl font-medium text-slate-900">AI 合规预审 (AI Pre-audit)</h2>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={onPrev} className="secondary-btn px-5 py-2 text-xs">返回创作页</button>
            <button onClick={onConfirmManualReview} className="novartis-btn-primary px-5 py-2 text-xs">
              确认进入人工审核
            </button>
          </div>
        </div>
      </div>

      <div className="flex min-h-0 flex-1 gap-4">
        <div className="flex w-[68%] min-w-0 flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-black/5 bg-[#F8FBFF] px-4 py-3">
            <div className="flex items-center gap-3">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-semibold text-white">1</span>
              <div>
                <p className="text-sm font-semibold text-slate-800">第1页/共3页</p>
                <p className="text-[11px] text-slate-500">线下活动-KV</p>
              </div>
            </div>
            <span className="rounded-full border border-[var(--color-novartis-blue)]/20 bg-[var(--color-novartis-blue)]/10 px-2.5 py-1 text-[10px] text-[var(--color-novartis-blue)]">
              审核中
            </span>
          </div>

          <div className="flex-1 overflow-hidden bg-slate-50 p-4">
            <div className="h-full w-full rounded-xl border border-black/5 bg-white p-3">
              <div className="flex h-full items-start justify-center">
                <div
                  className="h-full overflow-y-scroll rounded-lg border border-[#D2E0FA] bg-[#EEF4FF] px-1"
                  style={{ width: "min(220px, 100%)" }}
                >
                  <div className="relative mx-auto w-full">
                    <img
                      src={preAuditLongImage}
                      alt="线下活动KV长图预览"
                      className="mx-auto block h-auto w-full"
                      style={{ imageRendering: "auto" }}
                    />
                    {Object.entries(issueRegions).map(([id, region]) => {
                      const issueId = Number(id);
                      const isActive = activeIssueId === issueId;
                      return (
                        <React.Fragment key={issueId}>
                          <div
                            ref={(el) => {
                              issueRefs.current[issueId] = el;
                            }}
                            className="absolute pointer-events-none"
                            style={{
                              top: region.top,
                              left: region.left,
                              width: region.width,
                              height: region.height,
                            }}
                          />
                          {isActive && (
                            <div
                              className="absolute pointer-events-none rounded-md bg-yellow-300/45 shadow-[0_0_0_1px_rgba(234,179,8,0.45)] transition-all duration-200"
                              style={{
                                top: region.top,
                                left: region.left,
                                width: region.width,
                                height: region.height,
                              }}
                            />
                          )}
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex w-[32%] min-w-[320px] flex-col overflow-hidden rounded-2xl border border-black/5 bg-white shadow-sm">
          <div className="border-b border-black/5 bg-[#F8FBFF] px-4 py-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-semibold text-slate-800">检测结果</h3>
              <button className="text-xs font-medium text-[var(--color-novartis-blue)] hover:opacity-80">管理</button>
            </div>
            <p className="mt-2 text-[11px] leading-relaxed text-slate-600">
              AI审核意见仅供医学审核者参考，最终审批状态由医学审批者控制
            </p>
            <div className="mt-3 flex items-center gap-4 border-b border-black/5">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`pb-2 text-xs font-medium transition-colors ${
                      isActive
                        ? 'text-[var(--color-novartis-blue)] border-b-2 border-[var(--color-novartis-blue)]'
                        : 'text-slate-500 hover:text-slate-700'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex-1 space-y-3 overflow-y-auto bg-white p-3">
            {filteredIssues.map((issue) => {
              const isTrace = issue.type === '溯源';
              const isActive = activeIssueId === issue.id;
              return (
              <button
                key={issue.id}
                onClick={() => handleIssueClick(issue.id)}
                className={`w-full rounded-lg border p-3 text-left transition-all ${
                  isActive
                    ? 'border-[var(--color-novartis-blue)] shadow-[0_0_10px_rgba(0,65,133,0.12)]'
                    : 'border-black/5'
                }`}
                style={{
                  backgroundColor: isTrace ? '#F0FBEA' : '#EDF6FF',
                }}
              >
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className={`text-lg font-semibold ${isTrace ? 'text-[#68A927]' : 'text-[#57A5DA]'}`}>
                    [{issue.id}] {issue.type}
                  </span>
                  <div className="flex items-center gap-2 text-slate-400">
                    <PenSquare size={14} />
                    <span className="text-[11px]">{issue.status}</span>
                    <Trash2 size={14} />
                  </div>
                </div>
                <div className="space-y-1 text-sm">
                  <p className="text-[13px] font-semibold text-slate-700">素材页码：{issue.materialPage}</p>
                  <p className="text-[13px] text-slate-700">检测结果：{issue.detail}</p>
                </div>
              </button>
            );
            })}

            <div className="mt-2 rounded-lg border border-black/5 bg-[#F8FBFF] p-3">
              <div className="flex items-center gap-2">
                <FileText size={14} className="text-[var(--color-novartis-blue)]" />
                <p className="text-xs font-medium text-slate-700">预审结论</p>
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                已识别 {countAll} 项风险，建议完成修订并二次预审后再提交正式审批。
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

