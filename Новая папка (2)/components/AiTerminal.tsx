import React, { useState, useRef, useEffect } from 'react';
import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { ArrowLeft, MessageSquare, Image as ImageIcon, Video, Send, Upload, Sparkles, Loader2, Play, Bot, AlertTriangle } from 'lucide-react';

interface Props {
  onClose: () => void;
}

export const AiTerminal: React.FC<Props> = ({ onClose }) => {
  const [activeTab, setActiveTab] = useState<'CHAT' | 'IMAGE' | 'VIDEO'>('CHAT');
  
  // Chat State
  const [chatInput, setChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [isChatLoading, setIsChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatSessionRef = useRef<Chat | null>(null);

  // Image State
  const [imgInput, setImgInput] = useState<File | null>(null);
  const [imgPreview, setImgPreview] = useState<string | null>(null);
  const [imgPrompt, setImgPrompt] = useState('');
  const [editedImg, setEditedImg] = useState<string | null>(null);
  const [isImgLoading, setIsImgLoading] = useState(false);

  // Video State
  const [vidInput, setVidInput] = useState<File | null>(null);
  const [vidPreview, setVidPreview] = useState<string | null>(null);
  const [vidPrompt, setVidPrompt] = useState('');
  const [aspectRatio, setAspectRatio] = useState<'16:9' | '9:16'>('16:9');
  const [generatedVideoUrl, setGeneratedVideoUrl] = useState<string | null>(null);
  const [isVidLoading, setIsVidLoading] = useState(false);
  const [vidStatus, setVidStatus] = useState('');

  // Initialize Chat
  useEffect(() => {
    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        chatSessionRef.current = ai.chats.create({ 
            model: 'gemini-3-pro-preview',
            config: {
                systemInstruction: "You are the central AI of the 'Project Survival' simulation. Speak in a robotic, analytical, yet helpful tone. Keep responses concise and lore-friendly."
            }
        });
        setChatHistory([{ role: 'model', text: "Neural Uplink established. Identity verified. How may I assist you, Operator?" }]);
    } catch (e) {
        console.error("Failed to initialize chat", e);
        setChatHistory([{ role: 'model', text: "ERROR: Neural Link offline." }]);
    }
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory, isChatLoading]);

  const handleChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim() || !chatSessionRef.current) return;

    const userText = chatInput;
    setChatHistory(prev => [...prev, { role: 'user', text: userText }]);
    setChatInput('');
    setIsChatLoading(true);

    try {
      const response: GenerateContentResponse = await chatSessionRef.current.sendMessage({ message: userText });
      setChatHistory(prev => [...prev, { role: 'model', text: response.text || "No response data received." }]);
    } catch (error) {
      console.error(error);
      setChatHistory(prev => [...prev, { role: 'model', text: "Connection error. Re-aligning neural pathways..." }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
      if (e.target.files && e.target.files[0]) {
          const file = e.target.files[0];
          setImgInput(file);
          const reader = new FileReader();
          reader.onload = (ev) => setImgPreview(ev.target?.result as string);
          reader.readAsDataURL(file);
          setEditedImg(null);
      }
  }

  const handleImageEdit = async () => {
    // Note: If no input image is provided, we can still generate new images from scratch based on prompt
    if (!imgPrompt) return;
    
    // API Key Selection Check for Pro models
    try {
        const win = window as any;
        if (win.aistudio) {
            const hasKey = await win.aistudio.hasSelectedApiKey();
            if (!hasKey) {
                await win.aistudio.openSelectKey();
            }
        }
    } catch (e) {
        console.warn("AI Studio key check failed", e);
    }

    setIsImgLoading(true);
    setEditedImg(null);

    const processResponse = (res: any) => {
        if (res.candidates?.[0]?.content?.parts) {
            let foundImage = false;
            for (const part of res.candidates[0].content.parts) {
                if (part.inlineData) {
                    setEditedImg(`data:image/png;base64,${part.inlineData.data}`);
                    foundImage = true;
                    break;
                }
            }
            if (!foundImage) {
                 console.warn("Model returned text instead of image:", res.text);
                 alert("Processing failed. The model did not return an image.");
            }
        }
        setIsImgLoading(false);
    };

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        let response;

        if (imgInput) {
            // Edit Mode with Image
            const reader = new FileReader();
            reader.readAsDataURL(imgInput);
            reader.onloadend = async () => {
                const base64Data = (reader.result as string).split(',')[1];
                response = await ai.models.generateContent({
                    model: 'gemini-3-pro-image-preview', // Banana Pro for High Quality Editing
                    contents: {
                        parts: [
                            { inlineData: { mimeType: imgInput.type, data: base64Data } },
                            { text: `Edit this image: ${imgPrompt}` }
                        ]
                    }
                });
                processResponse(response);
            };
        } else {
            // Generation Mode (Text to Image)
            response = await ai.models.generateContent({
                model: 'gemini-3-pro-image-preview', // Banana Pro
                contents: {
                    parts: [{ text: imgPrompt }]
                }
            });
            processResponse(response);
        }
    } catch (error) {
      console.error(error);
      setIsImgLoading(false);
      alert("Image processing failed.");
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
        const file = e.target.files[0];
        setVidInput(file);
        const reader = new FileReader();
        reader.onload = (ev) => setVidPreview(ev.target?.result as string);
        reader.readAsDataURL(file);
        setGeneratedVideoUrl(null);
    }
  }

  const handleVideoGeneration = async () => {
    // API Key Selection for Veo
    try {
        const win = window as any;
        if (win.aistudio) {
            const hasKey = await win.aistudio.hasSelectedApiKey();
            if (!hasKey) {
                await win.aistudio.openSelectKey();
            }
        }
    } catch (e) {
        console.warn("AI Studio key check failed", e);
    }

    setIsVidLoading(true);
    setGeneratedVideoUrl(null);
    setVidStatus('Initializing Veo Uplink...');

    try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        let operation;

        if (vidInput) {
             const reader = new FileReader();
             reader.readAsDataURL(vidInput);
             reader.onloadend = async () => {
                const base64Data = (reader.result as string).split(',')[1];
                setVidStatus('Uploading visual data...');
                operation = await ai.models.generateVideos({
                    model: 'veo-3.1-fast-generate-preview',
                    prompt: vidPrompt || 'Animate this image cinematically',
                    image: {
                        imageBytes: base64Data,
                        mimeType: vidInput.type
                    },
                    config: {
                        numberOfVideos: 1,
                        resolution: '720p',
                        aspectRatio: aspectRatio
                    }
                });
                await pollVideo(operation, ai);
             };
        } else {
             // Text to Video
             setVidStatus('Generating from prompt...');
             operation = await ai.models.generateVideos({
                model: 'veo-3.1-fast-generate-preview',
                prompt: vidPrompt,
                config: {
                    numberOfVideos: 1,
                    resolution: '720p',
                    aspectRatio: aspectRatio
                }
            });
            await pollVideo(operation, ai);
        }
    } catch (e) {
        console.error(e);
        setVidStatus('Critical Error in Video Pipeline.');
        setIsVidLoading(false);
    }
  };

  const pollVideo = async (initialOp: any, ai: any) => {
      let operation = initialOp;
      setVidStatus('Dreaming... (Est. 60s)');
      while (!operation.done) {
          await new Promise(resolve => setTimeout(resolve, 5000));
          operation = await ai.operations.getVideosOperation({operation: operation});
      }

      if (operation.response?.generatedVideos?.[0]?.video?.uri) {
          setVidStatus('Downloading simulation...');
          const downloadLink = operation.response.generatedVideos[0].video.uri;
          const response = await fetch(`${downloadLink}&key=${process.env.API_KEY}`);
          const blob = await response.blob();
          const url = URL.createObjectURL(blob);
          setGeneratedVideoUrl(url);
          setVidStatus('Complete.');
      } else {
          setVidStatus('Failed: No video data returned.');
      }
      setIsVidLoading(false);
  }

  return (
    <div className="absolute inset-0 bg-slate-950 flex flex-col z-[100] font-sans">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900">
        <div className="flex items-center gap-4">
            <button onClick={onClose} className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-full transition-colors">
                <ArrowLeft />
            </button>
            <div className="flex items-center gap-3">
                <Bot className="text-indigo-400" />
                <div>
                    <h2 className="font-black text-white uppercase tracking-widest text-lg">Neural Uplink Terminal</h2>
                    <div className="flex items-center gap-2 text-[10px] text-emerald-400 font-mono">
                        <span className="relative flex h-2 w-2">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
                        </span>
                        CONNECTED: GEMINI-3-PRO
                    </div>
                </div>
            </div>
        </div>
        
        <div className="flex bg-slate-950 p-1 rounded-lg border border-slate-800">
            <button 
                onClick={() => setActiveTab('CHAT')} 
                className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${activeTab === 'CHAT' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
                <MessageSquare size={14} /> CHAT
            </button>
            <button 
                onClick={() => setActiveTab('IMAGE')} 
                className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${activeTab === 'IMAGE' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
                <ImageIcon size={14} /> IMAGEN
            </button>
            <button 
                onClick={() => setActiveTab('VIDEO')} 
                className={`flex items-center gap-2 px-4 py-2 rounded text-xs font-bold transition-all ${activeTab === 'VIDEO' ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
                <Video size={14} /> VEO
            </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative bg-black/50">
        <div className="absolute inset-0 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')] opacity-20 pointer-events-none"></div>
        
        {/* CHAT TAB */}
        {activeTab === 'CHAT' && (
            <div className="h-full flex flex-col max-w-4xl mx-auto w-full">
                <div className="flex-1 overflow-y-auto p-6 space-y-6">
                    {chatHistory.map((msg, i) => (
                        <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                            <div className={`max-w-[80%] p-4 rounded-xl border ${
                                msg.role === 'user' 
                                ? 'bg-slate-800 border-slate-700 text-slate-100 rounded-tr-none' 
                                : 'bg-indigo-950/30 border-indigo-500/30 text-indigo-100 rounded-tl-none'
                            }`}>
                                <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                            </div>
                        </div>
                    ))}
                    {isChatLoading && (
                        <div className="flex justify-start">
                            <div className="bg-indigo-950/30 border border-indigo-500/30 p-4 rounded-xl rounded-tl-none flex items-center gap-2 text-indigo-300">
                                <Loader2 className="animate-spin w-4 h-4" />
                                <span className="text-xs font-mono animate-pulse">PROCESSING...</span>
                            </div>
                        </div>
                    )}
                    <div ref={chatEndRef} />
                </div>
                <form onSubmit={handleChatSubmit} className="p-4 bg-slate-900 border-t border-slate-800 flex gap-4">
                    <input 
                        type="text" 
                        value={chatInput}
                        onChange={(e) => setChatInput(e.target.value)}
                        placeholder="Enter query..."
                        className="flex-1 bg-slate-950 border border-slate-700 rounded-lg px-4 text-white focus:outline-none focus:border-indigo-500 transition-colors"
                    />
                    <button 
                        type="submit" 
                        disabled={!chatInput.trim() || isChatLoading}
                        className="bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white px-6 rounded-lg font-bold flex items-center gap-2 transition-all"
                    >
                        <Send size={16} /> SEND
                    </button>
                </form>
            </div>
        )}

        {/* IMAGE TAB */}
        {activeTab === 'IMAGE' && (
            <div className="h-full overflow-y-auto p-8 max-w-6xl mx-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8 h-full">
                    <div className="flex flex-col gap-6">
                        <div className="bg-slate-900 border-2 border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center text-slate-500 hover:border-indigo-500 hover:bg-slate-800/50 transition-all cursor-pointer relative group h-80">
                            <input type="file" accept="image/*" onChange={handleImageUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                            {imgPreview ? (
                                <img src={imgPreview} alt="Preview" className="h-full w-full object-contain rounded-lg" />
                            ) : (
                                <>
                                    <Upload size={48} className="mb-4 group-hover:scale-110 transition-transform" />
                                    <p className="font-bold">UPLOAD SOURCE IMAGE (OPTIONAL)</p>
                                    <p className="text-xs mt-2">Leave empty to generate from text</p>
                                </>
                            )}
                        </div>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Creation / Modification Prompt</label>
                                <textarea 
                                    value={imgPrompt}
                                    onChange={(e) => setImgPrompt(e.target.value)}
                                    placeholder="Describe the image you want to generate or how to modify the uploaded one."
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-white focus:outline-none focus:border-indigo-500 min-h-[100px]"
                                />
                            </div>
                            <button 
                                onClick={handleImageEdit}
                                disabled={!imgPrompt || isImgLoading}
                                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white py-4 rounded-lg font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-900/20"
                            >
                                {isImgLoading ? <Loader2 className="animate-spin" /> : <Sparkles />}
                                GENERATE / EDIT (BANANA PRO)
                            </button>
                        </div>
                    </div>

                    <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col h-full">
                        <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-4">
                            <h3 className="font-bold text-white uppercase tracking-wider">Output Result</h3>
                            {isImgLoading && <span className="text-xs text-indigo-400 animate-pulse font-mono">GENERATING...</span>}
                        </div>
                        <div className="flex-1 flex items-center justify-center bg-slate-900/50 rounded-lg border border-slate-800 overflow-hidden relative">
                            {editedImg ? (
                                <img src={editedImg} alt="Edited" className="max-w-full max-h-full object-contain shadow-2xl" />
                            ) : (
                                <div className="text-slate-600 flex flex-col items-center">
                                    <ImageIcon size={48} className="opacity-20 mb-2" />
                                    <span className="text-xs font-mono">NO OUTPUT DATA</span>
                                </div>
                            )}
                        </div>
                        {editedImg && (
                             <a href={editedImg} download="gemini_asset.png" className="mt-4 block w-full text-center py-3 bg-slate-800 hover:bg-slate-700 text-white rounded font-bold transition-colors">
                                 DOWNLOAD ASSET
                             </a>
                        )}
                    </div>
                </div>
            </div>
        )}

        {/* VIDEO TAB */}
        {activeTab === 'VIDEO' && (
            <div className="h-full overflow-y-auto p-8 max-w-6xl mx-auto">
                 <div className="bg-indigo-900/20 border border-indigo-500/30 p-4 rounded-lg mb-8 flex items-start gap-4">
                    <AlertTriangle className="text-indigo-400 shrink-0 mt-1" />
                    <div>
                        <h4 className="font-bold text-indigo-200">Veo Video Generation</h4>
                        <p className="text-sm text-indigo-300/80">
                            Video generation requires a paid billing project. You may be prompted to select a Google Cloud project API key.
                            Generation typically takes 60-90 seconds.
                        </p>
                        <a href="https://ai.google.dev/gemini-api/docs/billing" target="_blank" rel="noreferrer" className="text-xs text-indigo-400 underline hover:text-white mt-1 block">
                            Billing Documentation
                        </a>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                     <div className="flex flex-col gap-6">
                        <div className="bg-slate-900 border-2 border-dashed border-slate-700 rounded-xl p-8 flex flex-col items-center justify-center text-slate-500 hover:border-indigo-500 hover:bg-slate-800/50 transition-all cursor-pointer relative group h-64">
                            <input type="file" accept="image/*" onChange={handleVideoUpload} className="absolute inset-0 opacity-0 cursor-pointer" />
                            {vidPreview ? (
                                <img src={vidPreview} alt="Preview" className="h-full w-full object-contain rounded-lg" />
                            ) : (
                                <>
                                    <Video size={48} className="mb-4 group-hover:scale-110 transition-transform" />
                                    <p className="font-bold">UPLOAD REFERENCE IMAGE (OPTIONAL)</p>
                                    <p className="text-xs mt-2">Supports JPG, PNG</p>
                                </>
                            )}
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-xs font-bold text-slate-400 mb-2 uppercase tracking-wider">Animation Prompt</label>
                                <textarea 
                                    value={vidPrompt}
                                    onChange={(e) => setVidPrompt(e.target.value)}
                                    placeholder="Describe the motion (e.g., 'Camera pans right', 'The character waves', 'Cyberpunk city rain')"
                                    className="w-full bg-slate-900 border border-slate-700 rounded-lg p-4 text-white focus:outline-none focus:border-indigo-500 min-h-[100px]"
                                />
                            </div>

                            <div className="flex gap-4">
                                <label className="flex-1 cursor-pointer">
                                    <input type="radio" name="aspect" checked={aspectRatio === '16:9'} onChange={() => setAspectRatio('16:9')} className="hidden peer" />
                                    <div className="bg-slate-900 border border-slate-700 p-3 rounded text-center text-slate-400 peer-checked:bg-indigo-600 peer-checked:text-white peer-checked:border-indigo-500 transition-all">
                                        16:9 Landscape
                                    </div>
                                </label>
                                <label className="flex-1 cursor-pointer">
                                    <input type="radio" name="aspect" checked={aspectRatio === '9:16'} onChange={() => setAspectRatio('9:16')} className="hidden peer" />
                                    <div className="bg-slate-900 border border-slate-700 p-3 rounded text-center text-slate-400 peer-checked:bg-indigo-600 peer-checked:text-white peer-checked:border-indigo-500 transition-all">
                                        9:16 Portrait
                                    </div>
                                </label>
                            </div>

                            <button 
                                onClick={handleVideoGeneration}
                                disabled={isVidLoading}
                                className="w-full bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 text-white py-4 rounded-lg font-bold flex items-center justify-center gap-2 transition-all shadow-lg shadow-indigo-900/20"
                            >
                                {isVidLoading ? <Loader2 className="animate-spin" /> : <Play />}
                                GENERATE VIDEO SEQUENCE
                            </button>
                        </div>
                     </div>

                     <div className="bg-slate-950 rounded-xl border border-slate-800 p-4 flex flex-col h-full min-h-[400px]">
                        <div className="flex items-center justify-between mb-4 border-b border-slate-800 pb-4">
                            <h3 className="font-bold text-white uppercase tracking-wider">Veo Output</h3>
                            <span className="text-xs font-mono text-indigo-400">{vidStatus}</span>
                        </div>
                        <div className="flex-1 flex items-center justify-center bg-slate-900/50 rounded-lg border border-slate-800 overflow-hidden relative">
                            {generatedVideoUrl ? (
                                <video controls autoPlay loop className="max-w-full max-h-full rounded shadow-2xl">
                                    <source src={generatedVideoUrl} type="video/mp4" />
                                    Your browser does not support the video tag.
                                </video>
                            ) : (
                                <div className="text-slate-600 flex flex-col items-center">
                                    {isVidLoading ? (
                                        <div className="flex flex-col items-center gap-4">
                                            <div className="w-16 h-16 border-4 border-indigo-500/30 border-t-indigo-500 rounded-full animate-spin"></div>
                                            <p className="text-xs font-mono animate-pulse">RENDERING...</p>
                                        </div>
                                    ) : (
                                        <>
                                            <Video size={48} className="opacity-20 mb-2" />
                                            <span className="text-xs font-mono">AWAITING INPUT</span>
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                        {generatedVideoUrl && (
                             <a href={generatedVideoUrl} download="veo_generation.mp4" className="mt-4 block w-full text-center py-3 bg-slate-800 hover:bg-slate-700 text-white rounded font-bold transition-colors">
                                 DOWNLOAD MP4
                             </a>
                        )}
                    </div>
                </div>
            </div>
        )}
      </div>
    </div>
  );
};