import { useState } from 'react';
import { WeekendPlan } from '../types';
import { exportPlanAsText } from '../utils';

interface ExportModalProps {
  isOpen: boolean;
  plan: WeekendPlan;
  onClose: () => void;
}

export const ExportModal = ({ isOpen, plan, onClose }: ExportModalProps) => {
  if (!isOpen) return null;
  const [exportFormat, setExportFormat] = useState<'text' | 'json' | 'calendar' | 'pdf'>('text');
  const [copied, setCopied] = useState(false);

  const generateExportContent = () => {
    if (exportFormat === 'text') {
      return exportPlanAsText(plan);
    } else if (exportFormat === 'calendar') {
      return generateCalendarFormat(plan);
    } else if (exportFormat === 'pdf') {
      return generatePDFContent(plan);
    } else {
      return JSON.stringify(plan, null, 2);
    }
  };

  const generateCalendarFormat = (plan: WeekendPlan) => {
    const events = [...plan.saturday, ...plan.sunday];
    let icsContent = 'BEGIN:VCALENDAR\nVERSION:2.0\nPRODID:-//Weekend Planner//EN\n';
    
    events.forEach(item => {
      const date = item.day === 'saturday' ? 'SATURDAY' : 'SUNDAY';
      icsContent += `BEGIN:VEVENT\n`;
      icsContent += `SUMMARY:${item.activity.name}\n`;
      icsContent += `DESCRIPTION:${item.activity.description}\n`;
      icsContent += `DTSTART:${date}T${item.startTime.replace(':', '')}00\n`;
      icsContent += `DTEND:${date}T${item.endTime.replace(':', '')}00\n`;
      icsContent += `END:VEVENT\n`;
    });
    
    icsContent += 'END:VCALENDAR';
    return icsContent;
  };

  const generatePDFContent = (plan: WeekendPlan) => {
    return `
🎯 ${plan.name} - ${plan.theme.toUpperCase()} WEEKEND

📅 SCHEDULE OVERVIEW
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

🌅 SATURDAY (${plan.saturday.length} activities)
${plan.saturday.map(item => 
  `⏰ ${item.startTime} - ${item.endTime}
   ${item.activity.icon} ${item.activity.name}
   📍 ${item.activity.description}
   💰 ${item.activity.cost} | 🏃 ${item.activity.mood}
`).join('\n')}

🌇 SUNDAY (${plan.sunday.length} activities)
${plan.sunday.map(item => 
  `⏰ ${item.startTime} - ${item.endTime}
   ${item.activity.icon} ${item.activity.name}
   📍 ${item.activity.description}
   💰 ${item.activity.cost} | 🏃 ${item.activity.mood}
`).join('\n')}

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Generated on ${new Date().toLocaleDateString()}
    `;
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generateExportContent());
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy to clipboard:', error);
    }
  };

  const handleDownload = () => {
    const content = generateExportContent();
    const mimeType = exportFormat === 'calendar' ? 'text/calendar' : 'text/plain';
    const fileExtension = exportFormat === 'calendar' ? 'ics' : exportFormat;
    
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${plan.name.replace(/\s+/g, '-').toLowerCase()}.${fileExtension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: plan.name,
          text: generateExportContent(),
        });
      } catch (error) {
        console.error('Error sharing:', error);
        handleCopy(); // Fallback to copy
      }
    } else {
      handleCopy(); // Fallback for browsers without Web Share API
    }
  };

  const generateShareableLink = () => {
    const encodedPlan = btoa(JSON.stringify(plan));
    const shareableUrl = `${window.location.origin}${window.location.pathname}?plan=${encodedPlan}`;
    return shareableUrl;
  };

  const handleShareLink = async () => {
    const shareableUrl = generateShareableLink();
    try {
      await navigator.clipboard.writeText(shareableUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      console.error('Failed to copy link to clipboard:', error);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content max-w-4xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-3xl font-bold text-gradient flex items-center gap-3">
            <span className="floating-element">📤</span>
            Export Weekend Plan
          </h2>
          <button 
            onClick={onClose} 
            className="btn btn-secondary btn-sm interactive-scale"
          >
            <span className="text-lg">✕</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Format Selection */}
          <div className="space-y-6">
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span>⚙️</span>
                Export Format
              </h3>
              <div className="grid grid-cols-2 gap-3">
                <button
                  className={`px-4 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    exportFormat === 'text' 
                      ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg transform scale-105' 
                      : 'glass-card text-white/80 hover:text-white hover:scale-105'
                  }`}
                  onClick={() => setExportFormat('text')}
                >
                  📄 Text
                </button>
                <button
                  className={`px-4 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    exportFormat === 'json' 
                      ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg transform scale-105' 
                      : 'glass-card text-white/80 hover:text-white hover:scale-105'
                  }`}
                  onClick={() => setExportFormat('json')}
                >
                  🔧 JSON
                </button>
                <button
                  className={`px-4 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    exportFormat === 'calendar' 
                      ? 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg transform scale-105' 
                      : 'glass-card text-white/80 hover:text-white hover:scale-105'
                  }`}
                  onClick={() => setExportFormat('calendar')}
                >
                  📅 Calendar
                </button>
                <button
                  className={`px-4 py-3 rounded-xl font-semibold transition-all duration-300 ${
                    exportFormat === 'pdf' 
                      ? 'bg-gradient-to-r from-red-500 to-orange-500 text-white shadow-lg transform scale-105' 
                      : 'glass-card text-white/80 hover:text-white hover:scale-105'
                  }`}
                  onClick={() => setExportFormat('pdf')}
                >
                  📋 PDF
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="glass-card p-6">
              <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                <span>🚀</span>
                Quick Actions
              </h3>
              <div className="space-y-3">
                <button 
                  onClick={handleCopy} 
                  className="btn btn-secondary w-full group/btn"
                >
                  <span className="mr-2 group-hover/btn:scale-110 transition-transform duration-200">
                    {copied ? '✅' : '📋'}
                  </span>
                  {copied ? 'Copied!' : 'Copy to Clipboard'}
                </button>
                <button 
                  onClick={handleDownload} 
                  className="btn btn-primary w-full group/btn"
                >
                  <span className="mr-2 group-hover/btn:scale-110 transition-transform duration-200">💾</span>
                  Download File
                </button>
                <button 
                  onClick={handleShare} 
                  className="btn btn-success w-full group/btn"
                >
                  <span className="mr-2 group-hover/btn:scale-110 transition-transform duration-200">📱</span>
                  Share Plan
                </button>
                <button 
                  onClick={handleShareLink} 
                  className="btn btn-accent w-full group/btn"
                >
                  <span className="mr-2 group-hover/btn:scale-110 transition-transform duration-200">🔗</span>
                  Copy Shareable Link
                </button>
              </div>
            </div>
          </div>

          {/* Preview */}
          <div className="glass-card p-6">
            <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <span>�️</span>
              Preview
            </h3>
            <div className="glass-card-solid p-4 max-h-96 overflow-y-auto">
              <pre className="font-mono text-sm leading-relaxed text-white/90 whitespace-pre-wrap break-words">
                {generateExportContent()}
              </pre>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ExportModal;
