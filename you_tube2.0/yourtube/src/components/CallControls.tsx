import React, { useState } from 'react';
import { Mic, MicOff, Video, VideoOff, MonitorUp, PhoneOff, Circle, Square } from 'lucide-react';

interface CallControlsProps {
  onLeave: () => void;
  onScreenShare: () => void;
  isScreenSharing: boolean;
  onRecordToggle: () => void;
  isRecording: boolean;
}

export default function CallControls({
  onLeave,
  onScreenShare,
  isScreenSharing,
  onRecordToggle,
  isRecording,
}: CallControlsProps) {
  const [isMicOn, setIsMicOn] = useState(true);
  const [isVideoOn, setIsVideoOn] = useState(true);

  return (
    <div className="flex items-center justify-center gap-4 bg-gray-900 p-4 rounded-xl shadow-lg border border-gray-800 flex-wrap">
      <button
        onClick={() => setIsMicOn(!isMicOn)}
        className={`p-3 rounded-full transition-colors ${
          isMicOn ? 'bg-gray-700 hover:bg-gray-600' : 'bg-red-600 hover:bg-red-700'
        }`}
        title={isMicOn ? "Mute Microphone" : "Unmute Microphone"}
      >
        {isMicOn ? <Mic className="w-5 h-5 text-white" /> : <MicOff className="w-5 h-5 text-white" />}
      </button>

      <button
        onClick={() => setIsVideoOn(!isVideoOn)}
        className={`p-3 rounded-full transition-colors ${
          isVideoOn ? 'bg-gray-700 hover:bg-gray-600' : 'bg-red-600 hover:bg-red-700'
        }`}
        title={isVideoOn ? "Turn Camera Off" : "Turn Camera On"}
      >
        {isVideoOn ? <Video className="w-5 h-5 text-white" /> : <VideoOff className="w-5 h-5 text-white" />}
      </button>

      <button
        onClick={onScreenShare}
        className={`p-3 rounded-full transition-colors ${
          isScreenSharing ? 'bg-blue-600 hover:bg-blue-700' : 'bg-gray-700 hover:bg-gray-600'
        }`}
        title={isScreenSharing ? "Stop Sharing Screen" : "Share Screen"}
      >
        <MonitorUp className="w-5 h-5 text-white" />
      </button>

      <button
        onClick={onRecordToggle}
        className={`p-3 rounded-full transition-colors ${
          isRecording ? 'bg-red-600 animate-pulse hover:bg-red-700' : 'bg-gray-700 hover:bg-gray-600'
        }`}
        title={isRecording ? "Stop Recording" : "Start Recording"}
      >
        {isRecording ? <Square className="w-5 h-5 text-white" /> : <Circle className="w-5 h-5 text-red-500" />}
      </button>

      <div className="w-px h-8 bg-gray-700 mx-2"></div>

      <button
        onClick={onLeave}
        className="px-6 py-2 bg-red-600 hover:bg-red-700 text-white rounded-full font-medium flex items-center gap-2 transition-colors"
      >
        <PhoneOff className="w-4 h-4" />
        <span className="hidden sm:inline">Leave Party</span>
      </button>
    </div>
  );
}
