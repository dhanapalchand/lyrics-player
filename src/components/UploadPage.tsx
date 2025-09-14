import React, { useState, useCallback } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import pdfToText from 'react-pdftotext';

function UploadPage() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string>('');
  const navigate = useNavigate();

  const handleFileSelect = useCallback((file: File) => {
    if (file && file.type === 'application/pdf') {
      setSelectedFile(file);
      setError('');
    } else {
      setError('Please select a valid PDF file.');
      setSelectedFile(null);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const handleFileInput = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      handleFileSelect(files[0]);
    }
  }, [handleFileSelect]);

  const convertToMarkdown = useCallback((text: string): string => {
    let markdown = text
      .split(/\r?\n|\r/)
      .map(line => line.trim())
      .filter(line => line.length > 0)
      .map(line => {
        if (/^[A-Z][A-Z\s]{3,}$/.test(line)) {
          return `## ${line}`;
        }
        if (/^\d+\.\s+/.test(line)) {
          return line;
        }
        if (/^[•·-]\s+/.test(line)) {
          return line.replace(/^[•·-]\s+/, '- ');
        }
        return line.replace(/\(([^)]+)\)/g, '*($1)*');
      })
      .join('\n')
      .replace(/\n\n+/g, '\n\n')
      .replace(/[ \t]+/g, ' ')
      .trim();

    return markdown;
  }, []);

  const createLyricsLines = useCallback((text: string) => {
    console.log('Original text:', text);
    console.log('Text length:', text.length);
    
    const lines = text
      .split(/\r?\n|\r/)
      .map(line => line.trim())
      .filter(line => line.length > 0);
    
    console.log('Split lines:', lines);
    console.log('Number of lines:', lines.length);
    
    if (lines.length < 5) {
      const sentenceLines = text
        .split(/[.!?]+/)
        .map(line => line.trim())
        .filter(line => line.length > 10);
      
      console.log('Sentence-based lines:', sentenceLines);
      
      if (sentenceLines.length > lines.length) {
        return sentenceLines.map((line, index) => ({
          id: index,
          text: line.trim(),
          isActive: false,
          hasPlayed: false
        }));
      }
    }
    
    return lines.map((line, index) => ({
      id: index,
      text: line.trim(),
      isActive: false,
      hasPlayed: false
    }));
  }, []);

  const extractText = useCallback(async () => {
    if (!selectedFile) return;

    setIsProcessing(true);
    setError('');

    try {
      const text = await pdfToText(selectedFile);
      const markdown = convertToMarkdown(text);
      const lyrics = createLyricsLines(markdown);
      
      // Navigate to lyrics page with data
      navigate('/lyrics', { 
        state: { 
          extractedText: text,
          markdownText: markdown,
          lyricsLines: lyrics,
          fileName: selectedFile.name
        } 
      });
    } catch (err) {
      setError('Failed to extract text from PDF. Please try another file.');
      console.error('PDF extraction error:', err);
    } finally {
      setIsProcessing(false);
    }
  }, [selectedFile, convertToMarkdown, createLyricsLines, navigate]);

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
        {/* Header */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-white/20 backdrop-blur-sm rounded-full mb-4 transition-all duration-500 hover:bg-white/30 hover:scale-110">
            <FileText className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 transition-all duration-700 hover:scale-105">
            PDF to Markdown Lyrics
          </h1>
          <p className="text-white/80 max-w-2xl mx-auto transition-all duration-500 hover:text-white">
            Convert PDF documents to markdown format and experience them like Spotify lyrics 
            with line-by-line playback.
          </p>
        </div>

        <div className="max-w-4xl mx-auto">
          {/* Upload Section */}
          <div className="bg-white/10 backdrop-blur-md rounded-2xl shadow-2xl p-6 md:p-8 border border-white/20 transition-all duration-500 hover:bg-white/15 hover:shadow-3xl animate-slide-up">
            <h2 className="text-xl font-semibold text-white mb-4">Upload PDF File</h2>
            
            <div
              className={`border-2 border-dashed rounded-xl p-8 text-center transition-all duration-500 ${
                selectedFile
                  ? 'border-green-300/60 bg-green-400/20 backdrop-blur-sm'
                  : 'border-white/30 bg-white/10 backdrop-blur-sm hover:border-purple-300/60 hover:bg-purple-400/20'
              }`}
              onDragOver={handleDragOver}
              onDrop={handleDrop}
            >
              <div className="flex flex-col items-center space-y-4">
                <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full transition-all duration-500 hover:scale-110 ${
                  selectedFile ? 'bg-green-400/30' : 'bg-white/20'
                }`}>
                  <Upload className={`w-6 h-6 ${selectedFile ? 'text-green-200' : 'text-white/70'} transition-colors duration-300`} />
                </div>
                
                {selectedFile ? (
                  <div className="text-center animate-fade-in">
                    <p className="text-green-200 font-medium transition-all duration-300">{selectedFile.name}</p>
                    <p className="text-sm text-green-300/80">
                      {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>
                ) : (
                  <div className="text-center">
                    <p className="text-white font-medium">
                      Drag and drop your PDF file here
                    </p>
                    <p className="text-sm text-white/70">
                      or click to browse files
                    </p>
                  </div>
                )}
                
                <input
                  type="file"
                  accept=".pdf"
                  onChange={handleFileInput}
                  className="hidden"
                  id="pdf-upload"
                />
                <label
                  htmlFor="pdf-upload"
                  className="inline-flex items-center px-4 py-2 bg-purple-600/80 hover:bg-purple-700/90 text-white font-medium rounded-lg cursor-pointer transition-all duration-300 backdrop-blur-sm hover:scale-105 hover:shadow-lg"
                >
                  Choose File
                </label>
              </div>
            </div>

            {error && (
              <div className="mt-4 flex items-center space-x-2 text-red-200 bg-red-500/20 backdrop-blur-sm p-3 rounded-lg border border-red-400/30 animate-shake">
                <AlertCircle className="w-5 h-5" />
                <p className="text-sm">{error}</p>
              </div>
            )}

            {selectedFile && !isProcessing && (
              <div className="mt-6 text-center animate-fade-in">
                <button
                  onClick={extractText}
                  className="inline-flex items-center px-6 py-3 bg-green-600/80 hover:bg-green-700/90 text-white font-medium rounded-lg transition-all duration-300 space-x-2 backdrop-blur-sm hover:scale-105 hover:shadow-lg"
                >
                  <FileText className="w-5 h-5" />
                  <span>Extract & Convert to Lyrics</span>
                </button>
              </div>
            )}

            {isProcessing && (
              <div className="mt-6 text-center animate-fade-in">
                <div className="inline-flex items-center space-x-3 text-purple-200">
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-200"></div>
                  <span className="font-medium">Processing PDF...</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="text-center mt-12 text-white/60 text-sm animate-fade-in">
          <p>PDF to Markdown Lyrics • Built with React & Tailwind CSS</p>
        </div>
      </div>

      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(20px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(30px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-2px); }
          20%, 40%, 60%, 80% { transform: translateX(2px); }
        }
        .animate-fade-in { animation: fade-in 0.8s ease-out; }
        .animate-slide-up { animation: slide-up 0.6s ease-out; }
        .animate-shake { animation: shake 0.5s ease-in-out; }
      `}</style>
    </div>
  );
}

export default UploadPage;