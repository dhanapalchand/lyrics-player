import React, { useState, useCallback, useEffect } from 'react';
import { Play, Pause, RotateCcw, ArrowLeft, Download, Copy, SkipBack, SkipForward } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';

interface LyricsLine {
  id: number;
  text: string;
  isActive: boolean;
  hasPlayed: boolean;
}

interface LocationState {
  extractedText: string;
  markdownText: string;
  lyricsLines: LyricsLine[];
  fileName: string;
}

function LyricsPage() {
  const location = useLocation();
  const navigate = useNavigate();
  const state = location.state as LocationState;

  const [lyricsLines, setLyricsLines] = useState<LyricsLine[]>(state?.lyricsLines || []);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentLineIndex, setCurrentLineIndex] = useState(-1);
  const [copySuccess, setCopySuccess] = useState(false);
  const [playbackSpeed] = useState(2000); // 2 seconds per line
  const [isTransitioning, setIsTransitioning] = useState(false);

  // Redirect to upload if no data
  useEffect(() => {
    if (!state || !state.lyricsLines || state.lyricsLines.length === 0) {
      navigate('/');
    }
  }, [state, navigate]);

  const startLyricsPlayback = useCallback(() => {
    setIsPlaying(true);
    if (currentLineIndex === -1) {
      setCurrentLineIndex(0);
    }
  }, [currentLineIndex]);

  const pauseLyricsPlayback = useCallback(() => {
    setIsPlaying(false);
  }, []);

  const resetLyricsPlayback = useCallback(() => {
    setIsPlaying(false);
    setCurrentLineIndex(-1);
    setLyricsLines(prev => prev.map(line => ({
      ...line,
      isActive: false,
      hasPlayed: false
    })));
  }, []);

  const goToPreviousLine = useCallback(() => {
    if (currentLineIndex > 0) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentLineIndex(prev => prev - 1);
        setIsTransitioning(false);
      }, 150);
    }
  }, [currentLineIndex]);

  const goToNextLine = useCallback(() => {
    if (currentLineIndex < lyricsLines.length - 1) {
      setIsTransitioning(true);
      setTimeout(() => {
        setCurrentLineIndex(prev => prev + 1);
        setIsTransitioning(false);
      }, 150);
    } else if (currentLineIndex === lyricsLines.length - 1) {
      // End of lyrics
      setIsPlaying(false);
    }
  }, [currentLineIndex, lyricsLines.length]);

  const copyToClipboard = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(state.markdownText);
      setCopySuccess(true);
      setTimeout(() => setCopySuccess(false), 2000);
    } catch (err) {
      console.error('Failed to copy text:', err);
    }
  }, [state?.markdownText]);

  const downloadText = useCallback(() => {
    const blob = new Blob([state.markdownText], { type: 'text/markdown' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${state.fileName.replace('.pdf', '') || 'extracted-text'}.md`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }, [state?.markdownText, state?.fileName]);

  // Handle automatic playback
  useEffect(() => {
    let interval: NodeJS.Timeout;

    if (isPlaying && currentLineIndex < lyricsLines.length) {
      interval = setInterval(() => {
        setIsTransitioning(true);
        setTimeout(() => {
          setCurrentLineIndex(prev => {
            const next = prev + 1;
            if (next >= lyricsLines.length) {
              setIsPlaying(false);
              return prev;
            }
            return next;
          });
          setIsTransitioning(false);
        }, 150);
      }, playbackSpeed);
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isPlaying, currentLineIndex, lyricsLines.length, playbackSpeed]);

  if (!state) {
    return null;
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-900 via-purple-800 to-pink-700 relative overflow-hidden">
      {/* Animated background elements */}
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/30 to-pink-900/20"></div>
      <div className="absolute top-0 left-0 w-full h-full">
        <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-xl animate-pulse"></div>
        <div className="absolute top-1/2 right-20 w-24 h-24 bg-purple-400/20 rounded-full blur-lg animate-bounce" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-20 left-1/4 w-40 h-40 bg-pink-400/10 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        <div className="absolute top-1/4 right-1/3 w-20 h-20 bg-blue-400/20 rounded-full blur-md animate-bounce" style={{ animationDelay: '3s' }}></div>
      </div>
      
      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header with Back Button */}
        <div className="flex items-center justify-between mb-8 animate-fade-in">
          <button
            onClick={() => navigate('/')}
            className="inline-flex items-center space-x-2 text-white/80 hover:text-white transition-colors duration-300"
          >
            <ArrowLeft className="w-5 h-5" />
            <span>Back to Upload</span>
          </button>
          
        </div>

        <div className="max-w-4xl mx-auto">


          {/* Player Controls */}
          <div className="flex items-center justify-center space-x-3 mb-8">
            <button
              onClick={resetLyricsPlayback}
              className="inline-flex items-center justify-center w-12 h-12 bg-white/20 hover:bg-white/30 text-white rounded-full transition-all duration-300 backdrop-blur-sm hover:scale-110"
              title="Reset"
            >
              <RotateCcw className="w-6 h-6" />
            </button>
            
            <button
              onClick={goToPreviousLine}
              disabled={currentLineIndex <= 0}
              className="inline-flex items-center justify-center w-12 h-12 bg-white/20 hover:bg-white/30 disabled:bg-white/10 disabled:text-white/40 text-white rounded-full transition-all duration-300 backdrop-blur-sm hover:scale-110 disabled:hover:scale-100 disabled:cursor-not-allowed"
              title="Previous Line"
            >
              <SkipBack className="w-6 h-6" />
            </button>
            
            <button
              onClick={isPlaying ? pauseLyricsPlayback : startLyricsPlayback}
              className="inline-flex items-center justify-center w-16 h-16 bg-purple-600/80 hover:bg-purple-700/90 text-white rounded-full transition-all duration-300 shadow-lg backdrop-blur-sm hover:scale-110 hover:shadow-xl"
              disabled={lyricsLines.length === 0}
            >
              {isPlaying ? (
                <Pause className="w-8 h-8" />
              ) : (
                <Play className="w-8 h-8 ml-1" />
              )}
            </button>
            
            <button
              onClick={goToNextLine}
              disabled={currentLineIndex >= lyricsLines.length - 1}
              className="inline-flex items-center justify-center w-12 h-12 bg-white/20 hover:bg-white/30 disabled:bg-white/10 disabled:text-white/40 text-white rounded-full transition-all duration-300 backdrop-blur-sm hover:scale-110 disabled:hover:scale-100 disabled:cursor-not-allowed"
              title="Next Line"
            >
              <SkipForward className="w-6 h-6" />
            </button>
          </div>

          {/* Lyrics Display - Clean text only, no backgrounds */}
          <div className="h-80 flex items-center justify-center">
            {lyricsLines.length > 0 ? (
              <div className="w-full text-center">
                {isPlaying && currentLineIndex >= 0 && currentLineIndex < lyricsLines.length ? (
                  <div className="space-y-6 relative">
                    {/* Previous line (dimmed) */}
                    {currentLineIndex > 0 && (
                      <div 
                        className={`text-white/40 text-lg transition-all duration-500 ease-out transform ${
                          isTransitioning ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
                        }`}
                      >
                        {lyricsLines[currentLineIndex - 1].text}
                      </div>
                    )}
                    
                    {/* Current line (highlighted, no background) */}
                    <div 
                      className={`text-white font-bold text-2xl md:text-3xl leading-relaxed transition-all duration-500 ease-out transform ${
                        isTransitioning 
                          ? 'scale-105 opacity-60 translate-y-1' 
                          : 'scale-110 opacity-100 translate-y-0'
                      }`}
                      style={{
                        textShadow: '0 4px 20px rgba(255, 255, 255, 0.3)',
                      }}
                    >
                      {lyricsLines[currentLineIndex].text}
                    </div>
                    
                    {/* Next line (dimmed) */}
                    {currentLineIndex < lyricsLines.length - 1 && (
                      <div 
                        className={`text-white/40 text-lg transition-all duration-500 ease-out transform ${
                          isTransitioning ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
                        }`}
                      >
                        {lyricsLines[currentLineIndex + 1].text}
                      </div>
                    )}
                  </div>
                ) : !isPlaying && currentLineIndex === -1 ? (
                  <div className="text-white/70 text-xl animate-fade-in">
                    <Play className="w-20 h-20 mx-auto mb-6 text-white/50 animate-bounce" />
                    <p>Press play to start the lyrics experience</p>
                    <p className="text-sm text-white/50 mt-2">{lyricsLines.length} lines ready</p>
                  </div>
                ) : currentLineIndex >= 0 && currentLineIndex < lyricsLines.length ? (
                  <div className="space-y-6 relative">
                    {/* Previous line (dimmed) */}
                    {currentLineIndex > 0 && (
                      <div 
                        className={`text-white/40 text-lg transition-all duration-500 ease-out transform ${
                          isTransitioning ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
                        }`}
                      >
                        {lyricsLines[currentLineIndex - 1].text}
                      </div>
                    )}
                    
                    {/* Current line (highlighted, no background) */}
                    <div 
                      className={`text-white font-bold text-2xl md:text-3xl leading-relaxed transition-all duration-500 ease-out transform ${
                        isTransitioning 
                          ? 'scale-105 opacity-60 translate-y-1' 
                          : 'scale-110 opacity-100 translate-y-0'
                      }`}
                      style={{
                        textShadow: '0 4px 20px rgba(255, 255, 255, 0.3)',
                      }}
                    >
                      {lyricsLines[currentLineIndex].text}
                    </div>
                    
                    {/* Next line (dimmed) */}
                    {currentLineIndex < lyricsLines.length - 1 && (
                      <div 
                        className={`text-white/40 text-lg transition-all duration-500 ease-out transform ${
                          isTransitioning ? 'translate-y-2 opacity-0' : 'translate-y-0 opacity-100'
                        }`}
                      >
                        {lyricsLines[currentLineIndex + 1].text}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-white/70 text-xl animate-fade-in">
                    <div className="w-20 h-20 mx-auto mb-6 bg-green-400/20 rounded-full flex items-center justify-center animate-pulse">
                      <Play className="w-10 h-10 text-green-400" />
                    </div>
                    <p>Lyrics completed!</p>
                    <p className="text-sm text-white/50 mt-2">All {lyricsLines.length} lines played</p>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-center text-white/70">
                <Play className="w-20 h-20 mx-auto mb-6 text-white/50 animate-bounce" />
                <p>No lyrics available</p>
              </div>
            )}
          </div>

          {/* Progress Info */}
          {lyricsLines.length > 0 && (
            <div className="mt-6 text-sm text-white/70 text-center">
              <div className="mb-2">
                Line {Math.max(0, currentLineIndex + 1)} of {lyricsLines.length}
              </div>
              <div className="w-full bg-white/20 rounded-full h-2 backdrop-blur-sm overflow-hidden">
                <div 
                  className="bg-gradient-to-r from-purple-400 to-pink-400 h-2 rounded-full transition-all duration-1000 ease-out relative"
                  style={{ width: `${((currentLineIndex + 1) / lyricsLines.length) * 100}%` }}
                >
                  <div className="absolute inset-0 bg-white/30 rounded-full animate-pulse"></div>
                </div>
              </div>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}

export default LyricsPage;