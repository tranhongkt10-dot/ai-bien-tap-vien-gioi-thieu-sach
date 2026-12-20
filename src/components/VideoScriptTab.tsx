import React, { useState } from 'react';
import { Film, Sparkles, Copy, Check, Download, RefreshCw, Clapperboard, Video, Image, FileType, Volume2, ShieldCheck, ShieldAlert, Palette, Info, HelpCircle } from 'lucide-react';
import { BookMetadata, BookDNA, BookReviewResult, GenerationConfig, VideoScriptResult, VideoScene } from '../types';
import { exportVideoScriptToWordDocx } from '../utils/exportUtils';

interface VideoScriptTabProps {
  metadata: BookMetadata;
  dna: BookDNA;
  reviewResult: BookReviewResult;
  config: GenerationConfig;
}

export const VideoScriptTab: React.FC<VideoScriptTabProps> = ({
  metadata,
  dna,
  reviewResult,
  config,
}) => {
  const [videoScript, setVideoScript] = useState<VideoScriptResult | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [isExportingWord, setIsExportingWord] = useState(false);
  const [targetDuration, setTargetDuration] = useState('60–90 giây');
  const [artStyle, setArtStyle] = useState('chibi_anime');
  const [copiedSceneIndex, setCopiedSceneIndex] = useState<{ [key: string]: boolean }>({});
  const [copiedAll, setCopiedAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerateScript = async () => {
    setIsGenerating(true);
    setError(null);

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL || ''}/api/generate-video-script`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          metadata,
          dna,
          reviewResult,
          config,
          targetDuration,
          artStyle,
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Không thể tạo kịch bản video.');
      }

      setVideoScript(data.data);
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Đã xảy ra lỗi khi khởi tạo kịch bản video.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleExportWord = async () => {
    if (!videoScript) return;
    setIsExportingWord(true);
    try {
      await exportVideoScriptToWordDocx(metadata, videoScript);
    } catch (err) {
      console.error(err);
      alert('Không thể xuất file Word kịch bản video.');
    } finally {
      setIsExportingWord(false);
    }
  };

  const copyToClipboard = (text: string, key: string) => {
    navigator.clipboard.writeText(text);
    setCopiedSceneIndex((prev) => ({ ...prev, [key]: true }));
    setTimeout(() => {
      setCopiedSceneIndex((prev) => ({ ...prev, [key]: false }));
    }, 2000);
  };

  const copyAllPrompts = () => {
    if (!videoScript) return;
    const allPromptsText = videoScript.scenes
      .map(
        (sc) =>
          `=== CẢNH ${sc.sceneNumber}: ${sc.sceneTitle} (${sc.duration}) ===\n[LỜI DẪN / VOICEOVER TIẾNG VIỆT]\n"${sc.voiceover}"\n\n[PROMPT DÁN TRỰC TIẾP VÀO GOOGLE GEMINI / IMAGEN 3]\n${sc.geminiPrompt || sc.imagePrompt}\n\n[KEYFRAME IMAGE PROMPT - MIDJOURNEY / FLUX / DALL-E]\n${sc.imagePrompt}\n\n[UNIVERSAL VIDEO PROMPT - KLING / RUNWAY / PIKA / LUMA / VEO]\n${sc.videoPrompt}\n\n[NEGATIVE PROMPT - ANTI REALISM / SAFE FILTER]\n${sc.negativePrompt || 'photorealistic, real human, realistic child, live action, uncanny valley, blurry, low quality'}\n`
      )
      .join('\n----------------------------------------------------\n\n');

    navigator.clipboard.writeText(allPromptsText);
    setCopiedAll(true);
    setTimeout(() => setCopiedAll(false), 2000);
  };

  const copyGeminiMasterPrompt = () => {
    if (!videoScript) return;
    const masterPrompt =
      videoScript.geminiStoryboardMasterPrompt ||
      `Bạn là một chuyên gia sáng tạo kịch bản và họa sĩ minh họa hoạt hình Chibi Anime. Hãy vẽ tranh và tạo phân cảnh video cho cuốn sách "${metadata.title}" của tác giả ${metadata.author} theo phong cách Chibi Anime 2D/3D (mắt to long lanh, biểu cảm dễ thương, ấm áp phong cách Studio Ghibli, an toàn 100% không dùng người thật để không vi phạm chính sách trẻ em):\n\n` +
        videoScript.scenes
          .map(
            (sc) =>
              `📍 CẢNH ${sc.sceneNumber}: ${sc.sceneTitle} (${sc.duration})\n• Tình huống: ${sc.visualDescription}\n• Lời dẫn thuyết minh: "${sc.voiceover}"\n• Prompt vẽ Gemini/Imagen: ${sc.geminiPrompt || sc.imagePrompt}\n`
          )
          .join('\n');

    navigator.clipboard.writeText(masterPrompt);
    setCopiedSceneIndex((prev) => ({ ...prev, master_gemini: true }));
    setTimeout(() => setCopiedSceneIndex((prev) => ({ ...prev, master_gemini: false })), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Introduction Card */}
      {!videoScript && (
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 sm:p-8 space-y-6 text-center max-w-3xl mx-auto shadow-xl">
          <div className="w-16 h-16 bg-amber-500/10 border border-amber-500/30 rounded-2xl flex items-center justify-center mx-auto text-amber-400">
            <Clapperboard className="w-8 h-8" />
          </div>

          <div className="space-y-2">
            <h3 className="text-xl font-bold text-amber-100 font-serif">
              Chuyển Bài Giới Thiệu Sách → Kịch Bản Video & Prompt Chibi Anime AI
            </h3>
            <p className="text-xs text-stone-400 leading-relaxed max-w-xl mx-auto">
              Hệ thống sẽ chuyển nội dung bài viết thành kịch bản phân cảnh kèm Lời dẫn truyền cảm và <strong className="text-amber-300">Prompt hoạt hình Chibi Anime an toàn tuyệt đối</strong> để tạo video trên Kling AI, Runway Gen-3, Luma Dream Machine, Pika, Veo, Sora... mà không bao giờ bị dính lỗi vi phạm kiểm duyệt trẻ em.
            </p>
          </div>

          {/* AI Minor Safety Protection Banner */}
          <div className="bg-gradient-to-r from-emerald-950/40 via-stone-900 to-emerald-950/40 border border-emerald-800/40 rounded-xl p-4 text-left space-y-2">
            <div className="flex items-center gap-2 text-emerald-300 font-bold text-xs">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Cơ Chế Safe-Prompting: Chống Bị Chặn Kiểm Duyệt Trẻ Em (Minor Safety Filter)</span>
            </div>
            <p className="text-[11px] text-stone-300 leading-relaxed">
              Các nền tảng AI Video thường tự động khóa hoặc từ chối tạo khi prompt có từ khóa tả người thực (như <em>"real child", "photo of a young boy"</em>). Sử dụng phong cách <strong>Hoạt hình Chibi Anime cách điệu (Stylized 2D/3D Chibi Cartoon)</strong> giúp prompt vượt qua 100% các bộ lọc an toàn, vừa đảm bảo hình ảnh dễ thương, giàu cảm xúc cho học sinh!
            </p>
          </div>

          {/* Settings Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-2xl mx-auto text-left">
            {/* Style Selection */}
            <div className="bg-stone-950 p-4 rounded-xl border border-stone-800 space-y-3">
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-amber-400" />
                Phong Cách Hoạt Hình:
              </label>
              <div className="space-y-2">
                {[
                  {
                    id: 'chibi_anime',
                    name: 'Chibi Anime 2D/3D (Khuyên Dùng)',
                    badge: 'AI Safe 100%',
                    desc: 'Nhân vật hoạt hình Chibi mắt to đáng yêu, không bị chặn trẻ em',
                  },
                  {
                    id: 'ghibli_watercolor',
                    name: 'Anime Ghibli Thơ Mộng',
                    badge: '2D Art',
                    desc: 'Minh họa màu nước nghệ thuật phong cách Studio Ghibli',
                  },
                  {
                    id: 'pixar_3d',
                    name: 'Hoạt Hình 3D Pixar / Disney',
                    badge: '3D Render',
                    desc: 'Nhân vật đất nặn / tượng hoạt hình 3D cách điệu',
                  },
                ].map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setArtStyle(s.id)}
                    className={`w-full p-2.5 rounded-lg border text-left transition flex items-center justify-between ${
                      artStyle === s.id
                        ? 'bg-amber-950/50 border-amber-500 text-amber-100 shadow-sm'
                        : 'bg-stone-900 border-stone-800 text-stone-400 hover:border-stone-700'
                    }`}
                  >
                    <div>
                      <div className="font-semibold text-xs text-stone-200">{s.name}</div>
                      <div className="text-[10px] text-stone-400">{s.desc}</div>
                    </div>
                    <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider border shrink-0 ${
                      artStyle === s.id ? 'bg-amber-500/20 text-amber-300 border-amber-500/40' : 'bg-stone-800 text-stone-500 border-stone-700'
                    }`}>
                      {s.badge}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Duration Selection */}
            <div className="bg-stone-950 p-4 rounded-xl border border-stone-800 space-y-3">
              <label className="block text-xs font-bold text-stone-300 uppercase tracking-wider">
                ⏱️ Thời Lượng Video:
              </label>
              <div className="space-y-2">
                {[
                  { label: '30–45 giây (TikTok / Reels / Shorts)', value: '30–45 giây' },
                  { label: '60–90 giây (Khuyên Dùng Chuẩn)', value: '60–90 giây' },
                  { label: '90–180 giây (Bản Chi Tiết Sâu)', value: '90–180 giây' },
                ].map((dur) => (
                  <button
                    key={dur.value}
                    type="button"
                    onClick={() => setTargetDuration(dur.value)}
                    className={`w-full py-2.5 px-3 text-xs font-semibold rounded-lg border text-left transition ${
                      targetDuration === dur.value
                        ? 'bg-amber-600 text-white border-amber-500 shadow-md'
                        : 'bg-stone-900 text-stone-400 border-stone-800 hover:border-stone-700'
                    }`}
                  >
                    {dur.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <button
            onClick={handleGenerateScript}
            disabled={isGenerating}
            className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-amber-600 to-amber-700 hover:from-amber-500 hover:to-amber-600 text-white rounded-xl font-bold text-sm shadow-lg shadow-amber-900/30 flex items-center justify-center gap-2 mx-auto transition border border-amber-400/30 cursor-pointer"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-5 h-5 animate-spin" />
                <span>Đang Biên Tập Kịch Bản & Prompt Chibi Anime...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 text-amber-200" />
                <span>Khởi Tạo Kịch Bản Video & Prompts Chibi Anime AI</span>
              </>
            )}
          </button>

          {error && (
            <div className="bg-red-950/40 border border-red-800/60 text-red-200 text-xs p-3.5 rounded-xl">
              {error}
            </div>
          )}
        </div>
      )}

      {/* Render Output when generated */}
      {videoScript && (
        <div className="space-y-6">
          {/* Controls & Summary Header */}
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-xl space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="bg-amber-500/20 text-amber-300 border border-amber-500/30 text-xs px-3 py-0.5 rounded-full font-bold uppercase tracking-wider flex items-center gap-1">
                    <Clapperboard className="w-3.5 h-3.5" />
                    Kịch Bản Video Chibi Anime
                  </span>
                  <span className="bg-emerald-500/20 text-emerald-300 text-xs px-2.5 py-0.5 rounded-full border border-emerald-500/30 flex items-center gap-1 font-semibold">
                    <ShieldCheck className="w-3.5 h-3.5" /> AI Minor Safe
                  </span>
                  <span className="bg-stone-800 text-stone-300 text-xs px-2.5 py-0.5 rounded-full border border-stone-700">
                    ⏱️ {videoScript.durationText}
                  </span>
                  <span className="bg-stone-800 text-stone-300 text-xs px-2.5 py-0.5 rounded-full border border-stone-700">
                    🎬 {videoScript.scenes.length} Cảnh quay
                  </span>
                </div>
                <h3 className="text-xl font-bold font-serif text-amber-100">
                  {videoScript.title}
                </h3>
                <p className="text-xs text-stone-400 mt-1">
                  🎯 Đối tượng: {videoScript.targetAudience} • 🎨 Phong cách: {videoScript.style}
                </p>
              </div>

              {/* Action Buttons */}
              <div className="flex flex-wrap items-center gap-2">
                <button
                  onClick={copyGeminiMasterPrompt}
                  className="px-4 py-2.5 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white rounded-xl shadow-md font-bold text-xs flex items-center gap-2 transition border border-purple-400/40 cursor-pointer"
                >
                  {copiedSceneIndex['master_gemini'] ? (
                    <Check className="w-4 h-4 text-emerald-300" />
                  ) : (
                    <Sparkles className="w-4 h-4 text-amber-200" />
                  )}
                  <span>{copiedSceneIndex['master_gemini'] ? 'Đã Sao Chép Master Prompt!' : 'Copy Master Prompt Cho Gemini'}</span>
                </button>

                <button
                  onClick={handleExportWord}
                  disabled={isExportingWord}
                  className="px-4 py-2.5 bg-blue-600 hover:bg-blue-500 text-white rounded-xl shadow-md font-bold text-xs flex items-center gap-2 transition border border-blue-400/40 cursor-pointer"
                >
                  {isExportingWord ? (
                    <RefreshCw className="w-4 h-4 animate-spin" />
                  ) : (
                    <FileType className="w-4 h-4" />
                  )}
                  <span>Tải Kịch Bản Word (.docx)</span>
                </button>

                <button
                  onClick={copyAllPrompts}
                  className="px-4 py-2.5 bg-amber-700 hover:bg-amber-600 text-white rounded-xl shadow-md font-bold text-xs flex items-center gap-2 transition border border-amber-500/40 cursor-pointer"
                >
                  {copiedAll ? <Check className="w-4 h-4 text-emerald-300" /> : <Copy className="w-4 h-4" />}
                  <span>{copiedAll ? 'Đã Sao Chép Toàn Bộ' : 'Sao Chép Tất Cả Prompt'}</span>
                </button>

                <button
                  onClick={handleGenerateScript}
                  disabled={isGenerating}
                  className="px-3.5 py-2.5 bg-stone-800 hover:bg-stone-700 text-stone-200 rounded-xl text-xs font-semibold flex items-center gap-1.5 border border-stone-700 cursor-pointer"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isGenerating ? 'animate-spin' : ''}`} />
                  <span>Tạo Lại</span>
                </button>
              </div>
            </div>

            {/* Gemini Master Storyboard Prompt Banner */}
            <div className="bg-gradient-to-r from-purple-950/40 via-stone-900 to-indigo-950/40 border border-purple-800/40 rounded-xl p-4 space-y-2.5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2 text-purple-300 font-bold text-xs">
                  <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
                  <span>🤖 Master Prompt Google Gemini: Tạo Trọn Bộ Phân Cảnh Chibi Cho Câu Chuyện</span>
                </div>
                <button
                  onClick={copyGeminiMasterPrompt}
                  className="px-3 py-1.5 bg-purple-700 hover:bg-purple-600 text-white text-[11px] font-bold rounded-lg flex items-center gap-1.5 transition self-start sm:self-auto cursor-pointer"
                >
                  {copiedSceneIndex['master_gemini'] ? (
                    <Check className="w-3.5 h-3.5 text-emerald-300" />
                  ) : (
                    <Copy className="w-3.5 h-3.5" />
                  )}
                  <span>{copiedSceneIndex['master_gemini'] ? 'Đã sao chép!' : 'Sao chép lệnh dán vào Gemini'}</span>
                </button>
              </div>
              <p className="text-[11px] text-stone-300 leading-relaxed">
                👉 <strong>Cách dùng nhanh trên Gemini:</strong> Bấm nút sao chép ở trên, sau đó mở <a href="https://gemini.google.com" target="_blank" rel="noreferrer" className="text-purple-300 underline font-semibold">Gemini</a> (hoặc Google AI Studio) và dán vào. Gemini sẽ tự động vẽ tranh hoạt hình Chibi Anime theo từng phân cảnh và hướng dẫn bạn dựng video hoàn chỉnh cho câu chuyện!
              </p>
            </div>

            {/* Quick guide for Video Tools */}
            <div className="bg-gradient-to-r from-stone-950 via-amber-950/20 to-stone-950 p-3.5 rounded-xl border border-amber-900/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-stone-300">
                <Info className="w-4 h-4 text-amber-400 shrink-0" />
                <span>
                  <strong>Quy trình làm video:</strong> 1. Dán <em>Gemini Prompt</em> vào Google Gemini để tạo tranh phân cảnh Chibi; 2. Đưa ảnh vào <strong>Kling AI / Runway / Pika / Veo / Luma</strong> kèm <em>Universal Video Prompt</em> để tạo chuyển động hoạt hình sống động!
                </span>
              </div>
            </div>

            {/* Central Story & Character Continuity Info Box */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-3 border-t border-stone-800/80 text-xs">
              <div className="bg-stone-950 p-3.5 rounded-xl border border-stone-800 space-y-1">
                <span className="font-bold text-amber-400 uppercase tracking-wider block">
                  📌 Video Central Story (Mạch Kể Chính):
                </span>
                <p className="text-stone-300 leading-relaxed">{videoScript.centralStory}</p>
              </div>
              <div className="bg-stone-950 p-3.5 rounded-xl border border-stone-800 space-y-1">
                <span className="font-bold text-blue-400 uppercase tracking-wider block">
                  🧬 Continuity Lock (Nhân Vật Chibi Thống Nhất):
                </span>
                <p className="text-stone-300 leading-relaxed italic">{videoScript.characterContinuity}</p>
              </div>
            </div>
          </div>

          {/* Scenes List */}
          <div className="space-y-4">
            {videoScript.scenes.map((scene) => (
              <div
                key={scene.sceneNumber}
                className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-lg space-y-4 hover:border-amber-900/40 transition"
              >
                {/* Scene Header */}
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-stone-800/80 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="w-7 h-7 bg-amber-500 text-stone-950 rounded-lg font-black text-xs flex items-center justify-center shadow">
                      {scene.sceneNumber}
                    </span>
                    <h4 className="font-bold text-amber-200 text-sm font-serif">
                      {scene.sceneTitle}
                    </h4>
                    <span className="bg-stone-800 text-stone-400 text-[11px] px-2 py-0.5 rounded-md border border-stone-700 font-mono">
                      ⏱️ {scene.duration}
                    </span>
                    <span className="bg-emerald-950/80 text-emerald-300 text-[10px] px-2 py-0.5 rounded border border-emerald-800/60 font-semibold flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Safe Chibi
                    </span>
                  </div>
                  <span className="text-xs text-stone-400 italic">
                    🎯 Mục đích: {scene.purpose}
                  </span>
                </div>

                {/* Scene Content Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  {/* Left Column: Visual, Camera, BGM */}
                  <div className="space-y-3 bg-stone-950/60 p-3.5 rounded-xl border border-stone-800/80">
                    <div>
                      <span className="text-amber-400 font-bold block mb-1">📷 Hình ảnh & Bối cảnh Hoạt hình:</span>
                      <p className="text-stone-300 leading-relaxed">{scene.visualDescription}</p>
                    </div>
                    <div>
                      <span className="text-blue-400 font-bold block mb-1">🎥 Góc quay & Camera:</span>
                      <p className="text-stone-300">{scene.camera}</p>
                    </div>
                    <div>
                      <span className="text-purple-400 font-bold block mb-1">🎵 Âm thanh & Nhạc nền:</span>
                      <p className="text-stone-300">{scene.audioBgm}</p>
                    </div>
                  </div>

                  {/* Right Column: Voiceover & Screen Text */}
                  <div className="space-y-3 bg-amber-950/20 p-3.5 rounded-xl border border-amber-900/30">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-amber-300 font-bold flex items-center gap-1">
                          <Volume2 className="w-3.5 h-3.5 text-amber-400" /> Lời dẫn (Voiceover Tiếng Việt):
                        </span>
                        <button
                          onClick={() => copyToClipboard(scene.voiceover, `vo_${scene.sceneNumber}`)}
                          className="text-[10px] text-amber-400 hover:underline flex items-center gap-1"
                        >
                          {copiedSceneIndex[`vo_${scene.sceneNumber}`] ? 'Đã chép' : 'Sao chép'}
                        </button>
                      </div>
                      <p className="text-amber-100 font-serif italic text-sm leading-relaxed bg-amber-950/40 p-2.5 rounded-lg border border-amber-900/40">
                        "{scene.voiceover}"
                      </p>
                    </div>
                    {scene.screenText && (
                      <div>
                        <span className="text-stone-400 font-bold block mb-1">🖥️ Text Màn Hình:</span>
                        <p className="text-amber-200 font-medium bg-stone-900 px-2.5 py-1 rounded border border-stone-800">
                          {scene.screenText}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* AI Prompts Section */}
                <div className="bg-stone-950 p-4 rounded-xl border border-stone-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5 text-amber-400" /> Prompts Chibi Anime AI (Safe for Google Gemini / Imagen 3 / Kling / Runway):
                    </span>
                  </div>

                  {/* Google Gemini Prompt */}
                  <div className="space-y-1 bg-purple-950/20 p-2.5 rounded-lg border border-purple-900/40">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-purple-300 font-bold flex items-center gap-1">
                        <Sparkles className="w-3 h-3 text-purple-400" /> 1. Prompt Dán Trực Tiếp Vào Google Gemini / Imagen 3 (Vẽ Tranh Chibi):
                      </span>
                      <button
                        onClick={() => copyToClipboard(scene.geminiPrompt || scene.imagePrompt, `gem_${scene.sceneNumber}`)}
                        className="text-purple-300 hover:text-purple-100 font-semibold flex items-center gap-1 px-2.5 py-1 rounded bg-purple-800 hover:bg-purple-700 transition cursor-pointer text-[10px]"
                      >
                        {copiedSceneIndex[`gem_${scene.sceneNumber}`] ? (
                          <Check className="w-3 h-3 text-emerald-300" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedSceneIndex[`gem_${scene.sceneNumber}`] ? 'Đã chép!' : 'Copy Prompt Cho Gemini'}</span>
                      </button>
                    </div>
                    <div className="bg-stone-900/90 p-2 rounded border border-purple-800/40 text-[11px] font-mono text-purple-200 select-all leading-relaxed">
                      {scene.geminiPrompt || scene.imagePrompt}
                    </div>
                  </div>

                  {/* Image Keyframe Prompt */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-stone-300 font-semibold flex items-center gap-1">
                        <Image className="w-3 h-3 text-blue-400" /> 2. Keyframe Image Prompt (Midjourney / Flux / DALL-E):
                      </span>
                      <button
                        onClick={() => copyToClipboard(scene.imagePrompt, `img_${scene.sceneNumber}`)}
                        className="text-stone-400 hover:text-stone-200 font-medium flex items-center gap-1 px-2 py-0.5 rounded bg-stone-900 border border-stone-700 hover:bg-stone-800 transition cursor-pointer text-[10px]"
                      >
                        {copiedSceneIndex[`img_${scene.sceneNumber}`] ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedSceneIndex[`img_${scene.sceneNumber}`] ? 'Đã chép' : 'Copy Prompt Ảnh'}</span>
                      </button>
                    </div>
                    <div className="bg-stone-900/90 p-2.5 rounded-lg border border-stone-800 text-[11px] font-mono text-stone-300 select-all leading-relaxed">
                      {scene.imagePrompt}
                    </div>
                  </div>

                  {/* Universal Video Prompt */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-emerald-300 font-semibold flex items-center gap-1">
                        <Video className="w-3 h-3 text-emerald-400" /> 3. Universal Video Motion Prompt (Kling / Runway / Veo / Pika):
                      </span>
                      <button
                        onClick={() => copyToClipboard(scene.videoPrompt, `vid_${scene.sceneNumber}`)}
                        className="text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/50 border border-emerald-800/40 hover:bg-emerald-900/50 transition cursor-pointer text-[10px]"
                      >
                        {copiedSceneIndex[`vid_${scene.sceneNumber}`] ? (
                          <Check className="w-3 h-3 text-emerald-400" />
                        ) : (
                          <Copy className="w-3 h-3" />
                        )}
                        <span>{copiedSceneIndex[`vid_${scene.sceneNumber}`] ? 'Đã chép' : 'Copy Prompt Video'}</span>
                      </button>
                    </div>
                    <div className="bg-stone-900/90 p-2.5 rounded-lg border border-emerald-900/40 text-[11px] font-mono text-emerald-200 select-all leading-relaxed">
                      {scene.videoPrompt}
                    </div>
                  </div>

                  {/* Negative Prompt */}
                  {scene.negativePrompt && (
                    <div className="text-[10px] text-stone-400 font-mono bg-stone-900/60 p-2 rounded border border-stone-800/80 flex items-center justify-between">
                      <div>
                        <span className="text-red-400 font-bold">🚫 Negative Prompt (Chống Realism & Lỗi kiểm duyệt): </span>
                        {scene.negativePrompt}
                      </div>
                      <button
                        onClick={() => copyToClipboard(scene.negativePrompt || '', `neg_${scene.sceneNumber}`)}
                        className="text-stone-400 hover:text-stone-200 text-[10px] flex items-center gap-1 ml-2 shrink-0 cursor-pointer"
                      >
                        {copiedSceneIndex[`neg_${scene.sceneNumber}`] ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                        <span>{copiedSceneIndex[`neg_${scene.sceneNumber}`] ? 'Đã chép' : 'Copy Negative'}</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
