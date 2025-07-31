import React, { useState, useRef, useEffect } from 'react';
import { format } from 'date-fns';
import { 
  Play, 
  Pause, 
  Volume2, 
  VolumeX, 
  Maximize,
  Calendar,
  Camera,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';

const VideoPlayer = ({ 
  videoUrl, 
  thumbnail, 
  autoplay = true, 
  loop = true,
  controls = true,
  className = ''
}) => {
  const videoRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(autoplay);
  const [isMuted, setIsMuted] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const updateTime = () => setCurrentTime(video.currentTime);
    const updateDuration = () => setDuration(video.duration);

    video.addEventListener('timeupdate', updateTime);
    video.addEventListener('loadedmetadata', updateDuration);

    return () => {
      video.removeEventListener('timeupdate', updateTime);
      video.removeEventListener('loadedmetadata', updateDuration);
    };
  }, []);

  const togglePlay = () => {
    const video = videoRef.current;
    if (video.paused) {
      video.play();
      setIsPlaying(true);
    } else {
      video.pause();
      setIsPlaying(false);
    }
  };

  const toggleMute = () => {
    const video = videoRef.current;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  };

  const toggleFullscreen = () => {
    const video = videoRef.current;
    if (!document.fullscreenElement) {
      video.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const formatTime = (time) => {
    const minutes = Math.floor(time / 60);
    const seconds = Math.floor(time % 60);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  return (
    <div className={`relative bg-gray-900 rounded-lg overflow-hidden ${className}`}>
      <video
        ref={videoRef}
        src={videoUrl}
        poster={thumbnail}
        autoPlay={autoplay}
        loop={loop}
        muted={isMuted}
        className="w-full h-full object-cover"
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
      />
      
      {controls && (
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
          {/* Progress Bar */}
          <div className="mb-3">
            <div className="w-full bg-gray-600 rounded-full h-1">
              <div 
                className="bg-aqua-500 h-1 rounded-full transition-all duration-300" 
                style={{ width: `${(currentTime / duration) * 100}%` }}
              ></div>
            </div>
          </div>
          
          {/* Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <button
                onClick={togglePlay}
                className="text-white hover:text-aqua-400 transition-colors"
              >
                {isPlaying ? <Pause size={20} /> : <Play size={20} />}
              </button>
              
              <button
                onClick={toggleMute}
                className="text-white hover:text-aqua-400 transition-colors"
              >
                {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
              </button>
              
              <span className="text-white text-sm">
                {formatTime(currentTime)} / {formatTime(duration)}
              </span>
            </div>
            
            <button
              onClick={toggleFullscreen}
              className="text-white hover:text-aqua-400 transition-colors"
            >
              <Maximize size={20} />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

const FeedSelector = ({ feeds, selectedFeed, onFeedSelect, className = '' }) => {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    const selectedIndex = feeds.findIndex(feed => feed.id === selectedFeed?.id);
    if (selectedIndex !== -1) {
      setCurrentIndex(selectedIndex);
    }
  }, [selectedFeed, feeds]);

  const nextFeed = () => {
    const newIndex = (currentIndex + 1) % feeds.length;
    setCurrentIndex(newIndex);
    onFeedSelect(feeds[newIndex]);
  };

  const prevFeed = () => {
    const newIndex = currentIndex === 0 ? feeds.length - 1 : currentIndex - 1;
    setCurrentIndex(newIndex);
    onFeedSelect(feeds[newIndex]);
  };

  return (
    <div className={`bg-white rounded-lg shadow-md p-4 ${className}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          <Camera className="mr-2" size={20} />
          Feed History
        </h3>
        <div className="flex items-center space-x-2">
          <button
            onClick={prevFeed}
            disabled={feeds.length <= 1}
            className="p-1 rounded-md bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="text-sm text-gray-600">
            {currentIndex + 1} of {feeds.length}
          </span>
          <button
            onClick={nextFeed}
            disabled={feeds.length <= 1}
            className="p-1 rounded-md bg-gray-100 text-gray-600 hover:bg-gray-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <ChevronRight size={16} />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
        {feeds.map((feed, index) => (
          <div
            key={feed.id}
            onClick={() => onFeedSelect(feed)}
            className={`relative cursor-pointer rounded-lg overflow-hidden border-2 transition-all duration-200 ${
              feed.id === selectedFeed?.id 
                ? 'border-aqua-500 ring-2 ring-aqua-200' 
                : 'border-gray-200 hover:border-gray-300'
            }`}
          >
            <img
              src={feed.thumbnail}
              alt={`Feed ${index + 1}`}
              className="w-full h-20 object-cover"
            />
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
              <div className="flex items-center text-white text-xs">
                <Calendar size={12} className="mr-1" />
                {format(feed.timestamp, 'MMM dd, HH:mm')}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const LiveFeedSection = ({ 
  feeds = [], 
  className = '',
  autoplay = true 
}) => {
  const [selectedFeed, setSelectedFeed] = useState(feeds[0] || null);

  useEffect(() => {
    if (feeds.length > 0 && !selectedFeed) {
      setSelectedFeed(feeds[0]);
    }
  }, [feeds, selectedFeed]);

  if (!feeds.length) {
    return (
      <div className={`bg-white rounded-lg shadow-md p-8 text-center ${className}`}>
        <Camera size={48} className="mx-auto mb-4 text-gray-300" />
        <h3 className="text-lg font-semibold text-gray-700 mb-2">No Video Feeds Available</h3>
        <p className="text-gray-500">Video feeds will appear here when the system is recording.</p>
      </div>
    );
  }

  return (
    <div className={`space-y-6 ${className}`}>
      {/* Main Video Player */}
      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold text-gray-800">Live Feed</h2>
          <div className="flex items-center space-x-2">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-gray-600">
              {selectedFeed ? format(selectedFeed.timestamp, 'MMM dd, HH:mm') : 'No feed selected'}
            </span>
          </div>
        </div>
        
        {selectedFeed && (
          <VideoPlayer
            videoUrl={selectedFeed.url}
            thumbnail={selectedFeed.thumbnail}
            autoplay={autoplay}
            loop={true}
            className="aspect-video"
          />
        )}
      </div>

      {/* Feed Selector */}
      <FeedSelector
        feeds={feeds}
        selectedFeed={selectedFeed}
        onFeedSelect={setSelectedFeed}
      />
    </div>
  );
};

export default LiveFeedSection;
