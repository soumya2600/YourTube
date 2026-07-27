import React, { useEffect, useRef } from 'react';
import { User } from 'lucide-react';

interface Participant {
  id: string;
  name: string;
  stream?: MediaStream;
}

interface VideoCallProps {
  participants: Participant[];
  localStream: MediaStream | null;
}

const VideoStream = ({ stream, isLocal, name }: { stream: MediaStream | null, isLocal?: boolean, name: string }) => {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream;
    }
  }, [stream]);

  return (
    <div className="relative aspect-video bg-gray-800 rounded-lg overflow-hidden border border-gray-700 shadow-sm flex items-center justify-center">
      {stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted={isLocal}
          className={`w-full h-full object-cover ${isLocal ? 'scale-x-[-1]' : ''}`}
        />
      ) : (
        <User className="w-12 h-12 text-gray-500" />
      )}
      <div className="absolute bottom-2 left-2 bg-black/60 px-2 py-1 rounded text-xs text-white font-medium flex items-center gap-1 backdrop-blur-sm">
        {name} {isLocal && "(You)"}
      </div>
    </div>
  );
};

export default function VideoCall({ participants, localStream }: VideoCallProps) {
  return (
    <div className="bg-gray-900 rounded-xl p-4 border border-gray-800 shadow-md">
      <h3 className="text-white font-semibold mb-3 flex items-center gap-2">
        <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
        Video Call ({participants.length + 1})
      </h3>
      <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-1 gap-3">
        <VideoStream stream={localStream} isLocal name="Me" />
        {participants.map((p) => (
          <VideoStream key={p.id} stream={p.stream || null} name={p.name} />
        ))}
      </div>
    </div>
  );
}
