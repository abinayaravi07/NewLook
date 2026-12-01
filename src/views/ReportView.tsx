import React, { useState } from 'react';
import { Simulation, ViewMode } from '../types';

interface ReportViewProps {
  currentSimulation: Simulation | null;
  setView: (v: ViewMode) => void;
  onRerunSimulation?: (sim: Simulation) => void;
}

export const ReportView: React.FC<ReportViewProps> = ({
  currentSimulation,
  setView,
  onRerunSimulation,
}) => {
  const [isRationaleExpanded, setIsRationaleExpanded] = useState(false);

  const report = currentSimulation?.report || {
    overallRiskScore: 78,
    riskStatus: 'HIGH RISK' as const,
    statusPill: 'PROCEED WITH CAUTION',
    statusPillColor: 'yellow' as const,
    breakdown: {
      competitionPct: 85,
      financialPct: 60,
      customerPct: 40,
      technicalPct: 30,
      compliancePct: 25,
    },
    topRisks: [
      {
        id: 'r1',
        title: 'Intense Competition',
        description: 'Market saturation indicates high probability of feature commoditization within 6 months.',
        severity: 'high' as const,
        icon: 'warning',
      },
      {
        id: 'r2',
        title: 'Pricing Sensitivity',
        description: 'Target demographic shows 40% drop-off at proposed price point during simulated checkout.',
        severity: 'medium' as const,
        icon: 'trending_down',
      },
    ],
    recommendation: '"Run a limited pilot with 50-100 users before full deployment."',
    confidenceLevelPct: 92,
    rationale:
      'Historical analog models show that early user cohorts provide crucial telemetry on usage frequency and viral loop efficiency before scaling paid acquisition channels.',
  };

  const scoreColorClass =
    report.overallRiskScore >= 75
      ? 'text-[#ffb4ab]'
      : report.overallRiskScore >= 45
      ? 'text-[#F59E0B]'
      : 'text-[#10B981]';

  const statusBadgeClass =
    report.statusPillColor === 'red'
      ? 'bg-[#93000a]/20 border-[#93000a]/50 text-[#ffb4ab]'
      : report.statusPillColor === 'green'
      ? 'bg-[#10B981]/20 border-[#10B981]/50 text-[#10B981]'
      : 'bg-[#F59E0B]/20 border-[#F59E0B]/50 text-[#F59E0B]';

  const handleDownloadJson = () => {
    const reportData = JSON.stringify(currentSimulation || report, null, 2);
    const blob = new Blob([reportData], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NewLook_Executive_Report_${currentSimulation?.id || 'SAMPLE'}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleDownloadMarkdown = () => {
    const sim = currentSimulation;
    const lines = [
      `# NewLook Executive Strategy Report`,
      ``,
      `- **Simulation ID**: ${sim?.id || 'SAMPLE'}`,
      `- **Title**: ${sim?.title || 'Sample Strategy Review'}`,
      `- **Industry**: ${sim?.industry || 'SaaS'}`,
      `- **Target Audience**: ${sim?.audience || 'General'}`,
      `- **Goal**: ${sim?.goal || 'Growth'}`,
      `- **Overall Risk Score**: ${report.overallRiskScore}/100 (${report.riskStatus})`,
      `- **Verdict**: ${report.statusPill}`,
      `- **Confidence Level**: ${report.confidenceLevelPct}%`,
      ``,
      `## Strategy Proposal`,
      `${sim?.idea || 'N/A'}`,
      ``,
      `## Executive Recommendation`,
      `${report.recommendation}`,
      ``,
      `### Rationale`,
      `${report.rationale}`,
      ``,
      `## Risk Breakdown`,
      `- Competition Threat: ${report.breakdown.competitionPct}%`,
      `- Financial Sustainability: ${report.breakdown.financialPct}%`,
      `- Customer Adoption Friction: ${report.breakdown.customerPct}%`,
      `- Technical Complexity: ${report.breakdown.technicalPct}%`,
      `- Regulatory Exposure: ${report.breakdown.compliancePct}%`,
      ``,
      `## Top Identified Risks`,
      ...report.topRisks.map((r) => `- **${r.title}** (${r.severity.toUpperCase()}): ${r.description}`),
      ``,
      `## Board Debate Transcript`,
      ...(sim?.messages || []).map((m) => `- **${m.agentName}** (${m.timeAgo}): ${m.message}`),
    ];

    const blob = new Blob([lines.join('\n')], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `NewLook_Executive_Brief_${sim?.id || 'SAMPLE'}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 lg:ml-[280px] pt-20 md:pt-24 pb-24 px-4 sm:px-6 md:px-8 max-w-6xl mx-auto w-full">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <div className="flex items-center gap-3 mb-1">
            <span className="font-mono text-xs text-[#c2c6d6]">
              Simulation ID: {currentSimulation?.id || 'SIM-SAMPLE'}
            </span>
            <span className="font-mono text-xs text-[#8c909f]">|</span>
            <span className="font-mono text-xs text-[#8c909f]">
              {currentSimulation?.date || 'Completed'}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-[#dfe2f3]">Executive Report</h1>
            <span className={`px-3 py-1 rounded-full border font-mono text-xs font-semibold tracking-wider ${statusBadgeClass}`}>
              {report.statusPill || 'PROCEED WITH CAUTION'}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          <button
            onClick={() => setView('live-simulation')}
            className="px-3.5 py-2 rounded-lg border border-[#424754] text-[#dfe2f3] hover:bg-[#313442] font-mono text-xs uppercase cursor-pointer"
          >
            Debate
          </button>
          <button
            onClick={() => setView('sentiment')}
            className="px-3.5 py-2 rounded-lg border border-[#424754] text-[#dfe2f3] hover:bg-[#313442] font-mono text-xs uppercase cursor-pointer"
          >
            Sentiment
          </button>
          {currentSimulation && onRerunSimulation && (
            <button
              onClick={() => onRerunSimulation(currentSimulation)}
              className="px-3.5 py-2 rounded-lg border border-[#3B82F6]/50 text-[#adc6ff] hover:bg-[#3B82F6]/10 font-mono text-xs uppercase cursor-pointer"
            >
              Refine & Re-run
            </button>
          )}
          <button
            onClick={handleDownloadMarkdown}
            className="px-3.5 py-2 rounded-lg border border-[#424754] text-[#dfe2f3] hover:bg-[#313442] font-mono text-xs uppercase cursor-pointer flex items-center gap-1.5"
          >
            <span className="material-symbols-outlined text-[15px]">description</span>
            <span>Brief (.md)</span>
          </button>
          <button
            onClick={handleDownloadJson}
            className="bg-[#3B82F6] hover:bg-[#2563eb] text-white font-semibold text-xs px-4 py-2 rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(59,130,246,0.4)]"
          >
            <span className="material-symbols-outlined text-[15px]">download</span>
            <span>Export JSON</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-6 flex flex-col items-center justify-center text-center relative overflow-hidden shadow-lg">
          <div className="absolute top-0 right-0 w-32 h-32 bg-[#93000a]/10 rounded-full blur-2xl pointer-events-none" />

          <h3 className="font-mono text-xs text-[#c2c6d6] uppercase tracking-wider mb-6">
            Overall Risk Score
          </h3>

          <div className="relative w-48 h-48 mb-4">
            <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
              <circle className="text-[#313442]" cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="8" />
              <circle
                className={scoreColorClass}
                cx="50"
                cy="50"
                r="40"
                fill="none"
                stroke="currentColor"
                strokeWidth="8"
                strokeDasharray="251.2"
                strokeDashoffset={251.2 * (1 - report.overallRiskScore / 100)}
                strokeLinecap="round"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className={`text-4xl font-bold font-mono ${scoreColorClass}`}>
                {report.overallRiskScore}
              </span>
              <span className="text-xs font-mono text-[#8c909f]">/ 100</span>
            </div>
          </div>

          <div
            className={`px-3 py-1 rounded border font-mono text-xs font-bold uppercase tracking-wider ${
              report.overallRiskScore >= 75
                ? 'bg-[#93000a]/20 border-[#93000a]/50 text-[#ffb4ab]'
                : report.overallRiskScore >= 45
                ? 'bg-[#F59E0B]/20 border-[#F59E0B]/50 text-[#F59E0B]'
                : 'bg-[#10B981]/20 border-[#10B981]/50 text-[#10B981]'
            }`}
          >
            {report.riskStatus}
          </div>
        </div>

        <div className="lg:col-span-7 bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-6 flex flex-col justify-between shadow-lg">
          <h3 className="font-mono text-xs text-[#c2c6d6] uppercase tracking-wider mb-6">
            Risk Breakdown Matrix
          </h3>

          <div className="flex flex-col gap-4">
            <div>
              <div className="flex justify-between text-xs font-mono text-[#dfe2f3] mb-1">
                <span>Competition Threat</span>
                <span className="text-[#ffb4ab]">{report.breakdown.competitionPct}%</span>
              </div>
              <div className="w-full h-2 bg-[#313442] rounded-full overflow-hidden">
                <div className="h-full bg-[#ffb4ab] rounded-full" style={{ width: `${report.breakdown.competitionPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-[#dfe2f3] mb-1">
                <span>Financial Sustainability</span>
                <span className="text-[#F59E0B]">{report.breakdown.financialPct}%</span>
              </div>
              <div className="w-full h-2 bg-[#313442] rounded-full overflow-hidden">
                <div className="h-full bg-[#F59E0B] rounded-full" style={{ width: `${report.breakdown.financialPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-[#dfe2f3] mb-1">
                <span>Customer Adoption Friction</span>
                <span className="text-[#3B82F6]">{report.breakdown.customerPct}%</span>
              </div>
              <div className="w-full h-2 bg-[#313442] rounded-full overflow-hidden">
                <div className="h-full bg-[#3B82F6] rounded-full" style={{ width: `${report.breakdown.customerPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-[#dfe2f3] mb-1">
                <span>Technical Debt / Complexity</span>
                <span className="text-[#10B981]">{report.breakdown.technicalPct}%</span>
              </div>
              <div className="w-full h-2 bg-[#313442] rounded-full overflow-hidden">
                <div className="h-full bg-[#10B981] rounded-full" style={{ width: `${report.breakdown.technicalPct}%` }} />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-mono text-[#dfe2f3] mb-1">
                <span>Regulatory Exposure</span>
                <span className="text-[#d0bcff]">{report.breakdown.compliancePct}%</span>
              </div>
              <div className="w-full h-2 bg-[#313442] rounded-full overflow-hidden">
                <div className="h-full bg-[#d0bcff] rounded-full" style={{ width: `${report.breakdown.compliancePct}%` }} />
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-12 bg-[#0a0e1a] border border-[#424754]/40 rounded-xl p-6 shadow-lg">
          <h3 className="font-mono text-xs text-[#c2c6d6] uppercase tracking-wider mb-4 flex items-center gap-2">
            <span className="material-symbols-outlined text-[#ffb4ab] text-sm">report_problem</span>
            <span>Top Identified Risks</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {report.topRisks.map((risk) => (
              <div key={risk.id} className="bg-[#1b1f2c] p-4 rounded-lg border border-[#424754]/30 flex items-start gap-3">
                <div className="w-8 h-8 rounded bg-[#93000a]/20 border border-[#93000a]/50 flex items-center justify-center shrink-0">
                  <span className="material-symbols-outlined text-[#ffb4ab] text-sm">
                    {risk.icon || 'warning'}
                  </span>
                </div>
                <div>
                  <h4 className="text-sm font-bold text-[#dfe2f3]">{risk.title}</h4>
                  <p className="text-xs text-[#c2c6d6] mt-1 leading-relaxed">{risk.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-12 bg-gradient-to-r from-[#1b1f2c] to-[#0a0e1a] border border-[#3B82F6]/40 rounded-xl p-6 relative overflow-hidden shadow-xl">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-4">
            <div className="flex items-center gap-2">
              <span className="material-symbols-outlined text-[#3B82F6]">smart_toy</span>
              <h3 className="text-base font-bold text-[#dfe2f3]">AI Executive Recommendation</h3>
            </div>

            <div className="font-mono text-xs text-[#adc6ff] bg-[#3B82F6]/10 px-3 py-1 rounded-full border border-[#3B82F6]/30">
              Confidence Level: {report.confidenceLevelPct}%
            </div>
          </div>

          <p className="text-lg text-[#dfe2f3] font-semibold italic mb-4 leading-relaxed">
            {report.recommendation}
          </p>

          <button
            onClick={() => setIsRationaleExpanded(!isRationaleExpanded)}
            className="text-xs font-mono text-[#adc6ff] hover:underline flex items-center gap-1 cursor-pointer"
          >
            <span>{isRationaleExpanded ? 'Hide Detailed Rationale' : 'View Detailed Rationale'}</span>
            <span className="material-symbols-outlined text-sm">
              {isRationaleExpanded ? 'expand_less' : 'expand_more'}
            </span>
          </button>

          {isRationaleExpanded && (
            <div className="mt-4 p-4 rounded-lg bg-[#0a0e1a] border border-[#424754]/40 text-xs text-[#c2c6d6] leading-relaxed">
              {report.rationale}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
