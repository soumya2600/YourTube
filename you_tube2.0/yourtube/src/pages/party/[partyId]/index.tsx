import React, { useState, useEffect, useRef } from 'react';
import { useRouter } from 'next/router';
import Head from 'next/head';
import { io, Socket } from 'socket.io-client';
import VideoPlayer from '@/components/Videopplayer';
import ChatBox from '@/components/ChatBox';
import VideoCall from '@/components/VideoCall';
import CallControls from '@/components/CallControls';
import Header from '@/components/Header';
import Sidebar from '@/components/Sidebar';

export default function WatchParty() {
  const router = useRouter();
  const { partyId } = router.query;
  const [socket, setSocket] = useState<Socket | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [isScreenSharing, setIsScreenSharing] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  // Dummy participants for UI showcasing (WebRTC is complex to fully mock in a single file)
  const [participants] = useState([
    { id: '1', name: 'Alice' },
    { id: '2', name: 'Bob' },
  ]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunks = useRef<Blob[]>([]);

  useEffect(() => {
    // Initialize socket connection
    const newSocket = io(process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000');
    setSocket(newSocket);

    // Get local webcam stream
    navigator.mediaDevices.getUserMedia({ video: true, audio: true })
      .then((stream) => setLocalStream(stream))
      .catch((err) => console.error("Error accessing media devices.", err));

    return () => {
      newSocket.close();
      if (localStream) {
        localStream.getTracks().forEach(track => track.stop());
      }
    };
  }, []);

  useEffect(() => {
    if (socket && partyId) {
      socket.emit('join-party', partyId, 'my-user-id');
    }
  }, [socket, partyId]);

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  const handleScreenShare = async () => {
    if (!isScreenSharing) {
      try {
        const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
        // In a real app, you would replace the video track in the RTCPeerConnection
        setLocalStream(screenStream);
        setIsScreenSharing(true);

        screenStream.getVideoTracks()[0].onended = () => {
          setIsScreenSharing(false);
          navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then(setLocalStream);
        };
      } catch (err) {
        console.error("Error sharing screen", err);
      }
    } else {
      setIsScreenSharing(false);
      navigator.mediaDevices.getUserMedia({ video: true, audio: true }).then(setLocalStream);
    }
  };

  const handleRecordToggle = async () => {
    if (!isRecording) {
      try {
        const stream = await navigator.mediaDevices.getDisplayMedia({ video: true, audio: true });
        const mediaRecorder = new MediaRecorder(stream);
        mediaRecorderRef.current = mediaRecorder;

        mediaRecorder.ondataavailable = (event) => {
          if (event.data.size > 0) {
            recordedChunks.current.push(event.data);
          }
        };

        mediaRecorder.onstop = () => {
          const blob = new Blob(recordedChunks.current, { type: 'video/webm' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.style.display = 'none';
          a.href = url;
          a.download = `watch-party-${partyId}.webm`;
          document.body.appendChild(a);
          a.click();
          URL.revokeObjectURL(url);
          recordedChunks.current = [];
        };

        mediaRecorder.start();
        setIsRecording(true);

        stream.getVideoTracks()[0].onended = () => {
          mediaRecorder.stop();
          setIsRecording(false);
        };
      } catch (err) {
        console.error("Error starting recording", err);
      }
    } else {
      if (mediaRecorderRef.current) {
        mediaRecorderRef.current.stop();
        setIsRecording(false);
      }
    }
  };

  const dummyVideo = {
    _id: "demo",
    videotitle: "Watch Party Demo Video",
    filepath: "uploads/demo.mp4"
  };

  return (
    <div className="min-h-screen bg-black text-white flex flex-col">
      <Head>
        <title>Watch Party - YourTube</title>
      </Head>
      
      <Header />
      
      <div className="flex flex-1 overflow-hidden pt-14">
        <Sidebar />
        
        <main className={`flex-1 transition-all duration-300 ${isSidebarOpen ? 'md:ml-64' : ''} overflow-y-auto p-4`}>
          <div className="max-w-[1600px] mx-auto h-full flex flex-col xl:flex-row gap-6">
            
            {/* Left side: Video Player and Controls */}
            <div className="flex-1 flex flex-col min-w-0">
              <div className="mb-4">
                <h1 className="text-2xl font-bold text-white mb-2">Watch Party: {partyId}</h1>
                <p className="text-gray-400 text-sm">You are watching with your friends. Chat and call controls are on the right.</p>
              </div>

              {/* Video Player */}
              <div className="w-full bg-gray-900 rounded-xl overflow-hidden shadow-xl mb-4 border border-gray-800">
                {/* We use our previously built custom VideoPlayer */}
                <VideoPlayer video={dummyVideo} />
              </div>

              {/* Call Controls */}
              <div className="mt-auto">
                <CallControls 
                  onLeave={() => router.push('/')}
                  onScreenShare={handleScreenShare}
                  isScreenSharing={isScreenSharing}
                  onRecordToggle={handleRecordToggle}
                  isRecording={isRecording}
                />
              </div>
            </div>

            {/* Right side: Video Grid and Chat (Sidebar-like layout) */}
            <div className="w-full xl:w-[400px] flex flex-col md:flex-row xl:flex-col gap-4 flex-shrink-0">
              
              {/* Video Grid */}
              <div className="flex-1 xl:flex-none">
                <VideoCall participants={participants} localStream={localStream} />
              </div>

              {/* Chat Box */}
              <div className="flex-1 xl:flex-1 h-[400px] xl:h-auto rounded-xl overflow-hidden shadow-xl border border-gray-800">
                <ChatBox socket={socket} roomId={partyId as string} />
              </div>

            </div>

          </div>
        </main>
      </div>
    </div>
  );
}
