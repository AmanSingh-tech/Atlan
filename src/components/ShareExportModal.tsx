import React, { useState, useRef } from 'react';
import { Share2, Download, Calendar, Image, X, Copy, Twitter, Facebook, Instagram, Mail, MessageCircle } from 'lucide-react';
import { ScheduleItem } from '../types';
import { generateWeekendPoster } from '../utils/posterGenerator';
import { exportToCalendar } from '../utils/calendarExporter';
import { generateShareableLink, shareViaEmail, shareViaWhatsApp, copyPlanToClipboard, generateWhatsAppMessage } from '../utils/shareUtils';
import toast from 'react-hot-toast';

interface ShareExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  weekendPlan: {
    saturday: ScheduleItem[];
    sunday: ScheduleItem[];
  };
  userPreferences: {
    theme: string;
    mood: string;
    name?: string;
  };
}

export const ShareExportModal: React.FC<ShareExportModalProps> = ({
  isOpen,
  onClose,
  weekendPlan,
  userPreferences
}) => {
  const [activeTab, setActiveTab] = useState<'poster' | 'share' | 'export'>('poster');
  const [isGenerating, setIsGenerating] = useState(false);
  const [posterUrl, setPosterUrl] = useState<string | null>(null);
  const [shareableLink, setShareableLink] = useState<string | null>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  if (!isOpen) return null;

  const handleGeneratePoster = async () => {
    setIsGenerating(true);
    try {
      const posterDataUrl = await generateWeekendPoster(
        weekendPlan,
        userPreferences,
        canvasRef.current
      );
      setPosterUrl(posterDataUrl);
      toast.success('Poster generated successfully!');
    } catch (error) {
      console.error('Error generating poster:', error);
      toast.error('Failed to generate poster. Please try again.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleDownloadPoster = () => {
    if (posterUrl) {
      const link = document.createElement('a');
      link.download = 'weekend-plan.png';
      link.href = posterUrl;
      link.click();
      toast.success('Poster downloaded successfully!');
    }
  };

  const handleExportCalendar = () => {
    const icsData = exportToCalendar(weekendPlan);
    const blob = new Blob([icsData], { type: 'text/calendar' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.download = 'weekend-plan.ics';
    link.href = url;
    link.click();
    URL.revokeObjectURL(url);
    toast.success('Calendar file downloaded! You can now import it to your calendar app.');
  };

  const handleGenerateLink = async () => {
    try {
      const link = await generateShareableLink(weekendPlan, userPreferences);
      setShareableLink(link);
      toast.success('Shareable link generated!');
    } catch (error) {
      console.error('Error generating shareable link:', error);
      toast.error('Failed to generate shareable link. Please try again.');
    }
  };

  const handleCopyLink = async () => {
    if (shareableLink) {
      try {
        await navigator.clipboard.writeText(shareableLink);
        toast.success('Link copied to clipboard!');
      } catch (error) {
        toast.error('Failed to copy link to clipboard.');
      }
    }
  };

  const handleSocialShare = (platform: 'twitter' | 'facebook' | 'instagram') => {
    const text = `Check out my weekend plan! 🎉`;
    const url = shareableLink || window.location.href;
    
    switch (platform) {
      case 'twitter':
        window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`);
        toast.success('Opening Twitter to share your plan!');
        break;
      case 'facebook':
        window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
        toast.success('Opening Facebook to share your plan!');
        break;
      case 'instagram':
        // Instagram doesn't support direct sharing via URL, show instructions
        toast('Save the poster image and share it on Instagram!', {
          icon: '📸',
          duration: 4000
        });
        break;
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-gray-900 rounded-lg p-6 w-full max-w-4xl max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">Share & Export</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white transition-colors"
          >
            <X size={24} />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex space-x-4 mb-6">
          {[
            { id: 'poster', label: 'Poster', icon: Image },
            { id: 'share', label: 'Share', icon: Share2 },
            { id: 'export', label: 'Export', icon: Download }
          ].map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              onClick={() => setActiveTab(id as typeof activeTab)}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                activeTab === id
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
              }`}
            >
              <Icon size={20} />
              <span>{label}</span>
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-6">
          {activeTab === 'poster' && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white">Generate Weekend Poster</h3>
              <p className="text-gray-300">
                Create a beautiful visual representation of your weekend plan to share on social media.
              </p>
              
              <div className="flex space-x-4">
                <button
                  onClick={handleGeneratePoster}
                  disabled={isGenerating}
                  className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors disabled:opacity-50"
                >
                  {isGenerating ? 'Generating...' : 'Generate Poster'}
                </button>
                
                {posterUrl && (
                  <button
                    onClick={handleDownloadPoster}
                    className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-colors"
                  >
                    Download Poster
                  </button>
                )}
              </div>

              {posterUrl && (
                <div className="mt-4">
                  <img
                    src={posterUrl}
                    alt="Weekend Plan Poster"
                    className="max-w-full h-auto rounded-lg border border-gray-700"
                  />
                </div>
              )}

              {/* Hidden canvas for poster generation */}
              <canvas
                ref={canvasRef}
                width={1080}
                height={1080}
                className="hidden"
              />
            </div>
          )}

          {activeTab === 'share' && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white">Share Your Plan</h3>
              <p className="text-gray-300">
                Share your weekend plan with friends and family through social media or direct links.
              </p>

              <div className="space-y-4">
                <div>
                  <button
                    onClick={handleGenerateLink}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-colors"
                  >
                    Generate Shareable Link
                  </button>
                </div>

                {shareableLink && (
                  <div className="bg-gray-800 p-4 rounded-lg">
                    <div className="flex items-center space-x-2">
                      <input
                        type="text"
                        value={shareableLink}
                        readOnly
                        className="flex-1 bg-gray-700 text-white px-3 py-2 rounded border border-gray-600"
                      />
                      <button
                        onClick={handleCopyLink}
                        className="bg-gray-600 hover:bg-gray-500 text-white px-4 py-2 rounded transition-colors"
                      >
                        <Copy size={16} />
                      </button>
                    </div>
                  </div>
                )}

                <div className="flex space-x-4">
                  <button
                    onClick={async () => {
                      const success = await copyPlanToClipboard(weekendPlan, userPreferences);
                      if (success) {
                        toast.success('Plan copied to clipboard!');
                      } else {
                        toast.error('Failed to copy plan to clipboard.');
                      }
                    }}
                    className="bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition-colors"
                  >
                    Copy Plan as Text
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <button
                    onClick={() => handleSocialShare('twitter')}
                    className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
                  >
                    <Twitter size={20} />
                    <span>Twitter</span>
                  </button>
                  
                  <button
                    onClick={() => handleSocialShare('facebook')}
                    className="bg-blue-700 hover:bg-blue-800 text-white px-4 py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
                  >
                    <Facebook size={20} />
                    <span>Facebook</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      const message = generateWhatsAppMessage(weekendPlan, userPreferences);
                      shareViaWhatsApp(message);
                      toast.success('Opening WhatsApp to share your plan!');
                    }}
                    className="bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
                  >
                    <MessageCircle size={20} />
                    <span>WhatsApp</span>
                  </button>
                  
                  <button
                    onClick={() => {
                      shareViaEmail(weekendPlan, userPreferences);
                      toast.success('Opening email to share your plan!');
                    }}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-3 rounded-lg transition-colors flex items-center justify-center space-x-2"
                  >
                    <Mail size={20} />
                    <span>Email</span>
                  </button>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'export' && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-white">Export to Calendar</h3>
              <p className="text-gray-300">
                Export your weekend plan to your calendar app (Google Calendar, Apple Calendar, Outlook, etc.).
              </p>

              <div className="space-y-4">
                <button
                  onClick={handleExportCalendar}
                  className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg transition-colors flex items-center space-x-2"
                >
                  <Calendar size={20} />
                  <span>Download Calendar File (.ics)</span>
                </button>

                <div className="bg-gray-800 p-4 rounded-lg">
                  <h4 className="font-semibold text-white mb-2">How to import:</h4>
                  <ul className="text-gray-300 space-y-1 text-sm">
                    <li>• <strong>Google Calendar:</strong> Open Google Calendar → Settings → Import & Export → Select file</li>
                    <li>• <strong>Apple Calendar:</strong> Double-click the downloaded file or drag it to Calendar app</li>
                    <li>• <strong>Outlook:</strong> File → Open & Export → Import/Export → Import iCalendar file</li>
                  </ul>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
