
import React, { useState, useCallback, useEffect, useRef } from 'react';
import { Sparkles, Languages, Volume2, Eraser, Mic, MicOff, CheckCircle2 } from 'lucide-react';
import CharacterCard from './components/CharacterCard';
import { convertToPinyinPairs, speakText } from './services/pinyinService';
import { PinyinPair } from './types';

const App: React.FC = () => {
  const [inputText, setInputText] = useState<string>('');
  const [result, setResult] = useState<PinyinPair[]>([]);
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  // Initialize Speech Recognition
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (SpeechRecognition) {
      const recognition = new SpeechRecognition();
      recognition.lang = 'zh-CN';
      recognition.interimResults = false;
      recognition.continuous = false;

      recognition.onstart = () => {
        setIsRecording(true);
        setError(null);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        setInputText((prev) => prev + transcript);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setError('请允许使用麦克风权限');
        } else {
          setError('语音识别出错，请重试');
        }
        setIsRecording(false);
      };

      recognition.onend = () => {
        setIsRecording(false);
      };

      recognitionRef.current = recognition;
    }
  }, []);

  const toggleRecording = () => {
    if (!recognitionRef.current) {
      alert('您的浏览器不支持语音输入，建议使用 Chrome 或在手机端微信打开。');
      return;
    }

    if (isRecording) {
      recognitionRef.current.stop();
    } else {
      try {
        recognitionRef.current.start();
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleGenerate = useCallback(() => {
    if (!inputText.trim()) {
      setResult([]);
      return;
    }
    const pairs = convertToPinyinPairs(inputText);
    setResult(pairs);
    // Auto scroll to results on mobile
    setTimeout(() => {
      window.scrollTo({ top: document.body.scrollHeight, behavior: 'smooth' });
    }, 100);
  }, [inputText]);

  const handleClear = useCallback(() => {
    setInputText('');
    setResult([]);
    setError(null);
  }, []);

  const handleSpeak = useCallback(() => {
    if (inputText) {
      speakText(inputText);
    }
  }, [inputText]);

  const isEmpty = result.length === 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      {/* Mobile Top Bar */}
      <header className="sticky top-0 z-10 bg-white/80 backdrop-blur-md border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="bg-blue-500 p-2 rounded-lg text-white">
            <Languages size={20} />
          </div>
          <h1 className="text-xl font-bold text-slate-800">拼音助手</h1>
        </div>
        <div className="text-[10px] font-medium px-2 py-1 bg-blue-50 text-blue-600 rounded-full border border-blue-100">
          MOBILE v2.0
        </div>
      </header>

      <main className="flex-1 w-full max-w-2xl mx-auto p-4 space-y-4">
        {/* Input Card */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-4 space-y-4">
          <div className="relative">
            <textarea
              id="chinese-input"
              className="w-full h-32 p-4 text-lg bg-slate-50 border-none rounded-xl focus:ring-2 focus:ring-blue-100 outline-none transition-all resize-none placeholder-slate-300 text-slate-700"
              placeholder="在这里输入或说一段话..."
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
            />
            
            {/* Voice Input Trigger */}
            <button
              onClick={toggleRecording}
              className={`absolute bottom-3 right-3 p-4 rounded-full shadow-lg transition-all ${
                isRecording 
                ? 'bg-red-500 text-white recording-pulse scale-110' 
                : 'bg-white text-blue-500 border border-slate-100 hover:bg-blue-50'
              }`}
            >
              {isRecording ? <MicOff size={24} /> : <Mic size={24} />}
            </button>
          </div>

          {error && (
            <p className="text-xs text-red-500 text-center px-2">{error}</p>
          )}

          <div className="flex gap-2">
            <button
              onClick={handleGenerate}
              className="flex-1 bg-blue-500 active:bg-blue-600 text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 shadow-sm transition-transform active:scale-[0.98]"
            >
              <Sparkles size={18} />
              生成拼音
            </button>
            
            <button
              onClick={handleSpeak}
              disabled={!inputText}
              className="bg-green-500 active:bg-green-600 disabled:bg-slate-200 text-white font-bold px-5 rounded-xl flex items-center justify-center shadow-sm transition-transform active:scale-[0.98]"
            >
              <Volume2 size={20} />
            </button>

            <button
              onClick={handleClear}
              className="bg-slate-100 active:bg-slate-200 text-slate-500 px-5 rounded-xl flex items-center justify-center transition-transform active:scale-[0.98]"
            >
              <Eraser size={20} />
            </button>
          </div>
        </div>

        {/* Results Container */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 min-h-[300px]">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-slate-50">
            <h2 className="text-sm font-bold text-slate-500 uppercase tracking-wider">转换结果 Result</h2>
            {!isEmpty && (
              <span className="flex items-center gap-1 text-[10px] text-green-500 font-bold bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                <CheckCircle2 size={12} /> 已完成
              </span>
            )}
          </div>

          {isEmpty ? (
            <div className="flex flex-col items-center justify-center py-12 text-center text-slate-300">
              <div className="mb-3 opacity-20">
                <Languages size={48} />
              </div>
              <p className="text-sm">点击麦克风说话，或手动输入文字</p>
              <p className="text-xs mt-1 italic">Click microphone to speak or type here</p>
            </div>
          ) : (
            <div className="flex flex-wrap justify-start items-end gap-y-2">
              {result.map((pair, index) => (
                <CharacterCard key={`${pair.char}-${index}`} pair={pair} />
              ))}
            </div>
          )}
        </div>

        {/* Tips for WeChat */}
        <div className="p-4 bg-blue-50 rounded-xl border border-blue-100 flex gap-3">
          <div className="text-blue-500 shrink-0">
            <Sparkles size={18} />
          </div>
          <p className="text-xs text-blue-700 leading-relaxed">
            <b>小技巧：</b>在微信中点击右上角「···」选择「收藏」，方便下次快速打开。语音输入支持普通话。
          </p>
        </div>
      </main>

      <footer className="py-8 text-center text-slate-400 text-[10px] space-y-1">
        <p>© 2024 Pinyin Master Mobile - 专为儿童与初学者设计</p>
        <p className="flex justify-center items-center gap-2 opacity-50">
          <span>WeChat Ready</span>
          <span className="w-1 h-1 rounded-full bg-slate-300"></span>
          <span>Web Speech API</span>
        </p>
      </footer>
    </div>
  );
};

export default App;
