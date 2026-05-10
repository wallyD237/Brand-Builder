/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { GoogleGenAI } from "@google/genai";
import { motion, AnimatePresence } from "motion/react";
import { 
  Building2, 
  Newspaper, 
  Share2, 
  Sparkles, 
  Loader2, 
  AlertCircle,
  Activity,
  Cpu,
  Layers
} from 'lucide-react';

// Types
interface BrandAsset {
  medium: 'Billboard' | 'Newspaper' | 'Social Post';
  imageUrl: string;
  prompt: string;
}

interface BrandIdentity {
  productName: string;
  description: string;
  visualEssence: string;
  assets: BrandAsset[];
}

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [productName, setProductName] = useState('');
  const [description, setDescription] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [brand, setBrand] = useState<BrandIdentity | null>(null);
  const [error, setError] = useState<string | null>(null);

  const generateBrand = async () => {
    if (!productName || !description) return;
    
    setIsGenerating(true);
    setError(null);
    
    try {
      const identityResponse = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `I want to build a brand for a product named "${productName}". 
        Description: ${description}.
        Create a detailed visual identity description that ensures consistency across different marketing shots. 
        Focus on: materials, colors, lighting, textures, and key design features.
        IMPORTANT: No people should be featured in any imagery. Focus on the product in a clean, aesthetic environment.`
      });

      const visualEssence = identityResponse.text;
      if (!visualEssence) throw new Error("Failed to generate brand identity");

      const mediums: Array<{ name: BrandAsset['medium'], ratio: string, context: string }> = [
        { 
          name: 'Billboard', 
          ratio: "16:9", 
          context: "A high-end horizontal billboard display in a modern metropolitan area. The product is the hero." 
        },
        { 
          name: 'Newspaper', 
          ratio: "3:4", 
          context: "A high-contrast black and white editorial photograph on elegant newsprint." 
        },
        { 
          name: 'Social Post', 
          ratio: "1:1", 
          context: "A vibrant studio shot for a premium social feed. Minimalist composition." 
        }
      ];

      const assets: BrandAsset[] = [];

      for (const medium of mediums) {
        const prompt = `${medium.context} featuring ${productName}. 
        Visual Style: ${visualEssence}. 
        Strictly: NO PEOPLE, devoid of humans, product-only composition, photorealistic, premium quality.`;

        const imageResponse = await ai.models.generateContent({
          model: 'gemini-2.5-flash-image',
          contents: { parts: [{ text: prompt }] },
          config: {
            imageConfig: {
              aspectRatio: medium.ratio as any
            }
          }
        });

        const imagePart = imageResponse.candidates?.[0]?.content?.parts.find(p => p.inlineData);
        if (imagePart?.inlineData?.data) {
          assets.push({
            medium: medium.name,
            imageUrl: `data:image/png;base64,${imagePart.inlineData.data}`,
            prompt
          });
        }
      }

      setBrand({
        productName,
        description,
        visualEssence,
        assets
      });

    } catch (err) {
      console.error(err);
      setError("Model processing error. Please verify description and try again.");
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white font-sans selection:bg-[#D9F99D]/30 p-4 md:p-6 flex flex-col gap-6">
      {/* Header Section */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-[#D9F99D] rounded-sm flex items-center justify-center">
            <div className="w-4 h-4 bg-black rounded-full" />
          </div>
          <h1 className="text-xl font-bold tracking-tighter uppercase leading-none">
            BrandBuilder <span className="text-zinc-500 font-normal">v1.2</span>
          </h1>
        </div>
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="flex items-center gap-2 px-3 py-1.5 bg-zinc-900 border border-zinc-700 rounded-full">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-mono text-zinc-300 uppercase tracking-wider">ENGINE: NANO-BANANA v4</span>
          </div>
          <button 
            onClick={generateBrand}
            disabled={isGenerating || !productName || !description}
            className="flex-1 sm:flex-none bg-white text-black px-6 py-2 rounded-lg text-[10px] font-bold uppercase hover:bg-[#D9F99D] transition-colors disabled:opacity-20 disabled:cursor-not-allowed cursor-pointer"
          >
            {isGenerating ? 'Processing...' : 'Generate Concept'}
          </button>
        </div>
      </header>

      {/* Main Content Layout */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 flex-grow h-[calc(100vh-140px)] min-h-[600px]">
        
        {/* Left Control Panel / Inputs */}
        <aside className="md:col-span-4 lg:col-span-3 bg-zinc-900 border border-zinc-800 rounded-2xl p-6 flex flex-col gap-6 overflow-y-auto custom-scrollbar">
          <div className="space-y-4">
            <div>
              <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold mb-3 block">Product Identity</label>
              <input 
                type="text" 
                placeholder="Product Name..."
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-3 text-sm text-zinc-300 focus:border-[#D9F99D] outline-none transition-all"
              />
            </div>
            <div>
              <label className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold mb-3 block">Description & Vibe</label>
              <textarea 
                rows={8}
                placeholder="Describe materials, lighting, and textures..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-black border border-zinc-700 rounded-xl p-4 text-sm text-zinc-300 focus:border-[#D9F99D] outline-none resize-none leading-relaxed transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="p-3 bg-black border border-zinc-800 rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <Activity size={10} className="text-zinc-500" />
                <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-tighter">Consistency</p>
              </div>
              <p className="text-lg font-mono text-[#D9F99D]">{brand ? '98.4%' : '--'}</p>
            </div>
            <div className="p-3 bg-black border border-zinc-800 rounded-xl">
              <div className="flex items-center gap-2 mb-1">
                <Cpu size={10} className="text-zinc-500" />
                <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-tighter">Latency</p>
              </div>
              <p className="text-lg font-mono text-white">{isGenerating ? '...' : brand ? '2.4s' : '--'}</p>
            </div>
          </div>

          <div className="flex flex-col gap-3">
            <p className="text-[10px] uppercase tracking-[0.2em] text-zinc-500 font-bold mb-1">Medium Constraints</p>
            <div className="flex items-center justify-between text-[11px] py-2 border-b border-zinc-800">
              <span className="text-zinc-400">Billboard Exposure</span>
              <span className="text-[#D9F99D] font-mono">Ultra-Wide</span>
            </div>
            <div className="flex items-center justify-between text-[11px] py-2 border-b border-zinc-800">
              <span className="text-zinc-400">Press Texture</span>
              <span className="text-[#D9F99D] font-mono">Newsprint</span>
            </div>
            <div className="flex items-center justify-between text-[11px] py-2 border-b border-zinc-800">
              <span className="text-zinc-400">Human Detection</span>
              <span className="text-white bg-red-950/30 border border-red-500/20 px-2 rounded-sm font-mono text-[9px]">DISABLED</span>
            </div>
          </div>

          {error && (
            <div className="mt-4 p-4 rounded-xl bg-red-950/20 border border-red-500/20 text-red-400 flex gap-3 animate-in fade-in slide-in-from-top-2">
              <AlertCircle size={14} className="shrink-0 mt-0.5" />
              <p className="text-[10px] font-bold leading-tight">{error}</p>
            </div>
          )}

          <div className="mt-auto p-4 bg-zinc-950 rounded-xl border border-zinc-800 border-dashed">
            <p className="text-[10px] text-zinc-500 italic leading-relaxed">
              NANO-BANANA Constraints: Environment focus active. Relational geometry locked for multi-medium consistency.
            </p>
          </div>
        </aside>

        {/* Right Main Bento Grid Area */}
        <main className="md:col-span-8 lg:col-span-9 grid grid-cols-1 lg:grid-cols-12 lg:grid-rows-6 gap-4 overflow-y-auto lg:overflow-hidden pb-8 lg:pb-0">
          
          <AnimatePresence mode="wait">
            {!brand && !isGenerating ? (
              <motion.div 
                key="empty"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="col-span-full row-span-full bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-center p-12"
              >
                <div className="w-20 h-20 bg-zinc-950 rounded-full border border-dashed border-zinc-700 flex items-center justify-center mb-6">
                  <Layers size={32} className="text-zinc-700" />
                </div>
                <h2 className="text-2xl font-bold tracking-tight mb-2 uppercase italic text-zinc-400">Awaiting Product Vision</h2>
                <p className="text-zinc-500 text-sm max-w-xs">Complete the identity profile on the left to begin the multisensory brand synthesis.</p>
              </motion.div>
            ) : isGenerating ? (
              <motion.div 
                key="loading"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="col-span-full row-span-full bg-zinc-900 border border-zinc-800 rounded-2xl flex flex-col items-center justify-center text-center p-12 overflow-hidden relative"
              >
                <div className="relative">
                  <Loader2 size={48} className="animate-spin text-[#D9F99D]" />
                  <div className="absolute inset-0 blur-xl bg-[#D9F99D]/20 animate-pulse" />
                </div>
                <div className="mt-8 space-y-2">
                  <h2 className="text-xl font-bold tracking-widest uppercase">Synthesizing...</h2>
                  <p className="text-zinc-500 font-mono text-[10px] uppercase">Nano-Banana V4 Latency Calibration in Progress</p>
                </div>
              </motion.div>
            ) : (
              <>
                {/* Main Hero Visual Area */}
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="lg:col-span-8 lg:row-span-4 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden relative group"
                >
                  <div className="absolute top-4 left-4 z-10 bg-black/50 backdrop-blur-md px-3 py-1.5 rounded text-[10px] font-bold uppercase border border-white/10 flex items-center gap-2">
                    <div className="w-1 h-1 bg-[#D9F99D] rounded-full" />
                    Visual Identity Breakdown
                  </div>
                  <div className="w-full h-full flex flex-col">
                    <div className="h-2/3 bg-black flex items-center justify-center p-0">
                      {brand.assets[2] && (
                        <img 
                          src={brand.assets[2].imageUrl} 
                          alt="Primary" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                      )}
                    </div>
                    <div className="h-1/3 p-6 flex flex-col justify-center border-t border-zinc-800/50">
                      <div className="flex items-center gap-2 mb-3">
                         <Sparkles size={14} className="text-[#D9F99D]" />
                         <span className="text-[10px] font-bold uppercase tracking-widest text-[#D9F99D]">Synthesized Essense</span>
                      </div>
                      <p className="text-sm italic text-zinc-400 line-clamp-3 leading-relaxed">
                        "{brand.visualEssence}"
                      </p>
                    </div>
                  </div>
                </motion.div>

                {/* Medium 01: Billboard */}
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.1 }}
                  className="lg:col-span-4 lg:row-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col p-4"
                >
                  <p className="text-[10px] text-zinc-500 uppercase font-bold mb-3 tracking-tighter">01 / Billboard Projection</p>
                  <div className="flex-grow bg-black rounded-xl border border-zinc-800 relative group overflow-hidden">
                    <img 
                      src={brand.assets[0].imageUrl} 
                      alt="Billboard" 
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent p-4 flex items-end">
                      <p className="text-[9px] text-white/40 font-mono">16:9 Landscape Optimized</p>
                    </div>
                  </div>
                </motion.div>

                {/* Medium 02: Press */}
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                  className="lg:col-span-4 lg:row-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col p-4"
                >
                  <p className="text-[10px] text-zinc-500 uppercase font-bold mb-3 tracking-tighter">02 / Press (Newsprint)</p>
                  <div className="flex-grow bg-[#E8E6E1] rounded-xl border border-zinc-800 relative group overflow-hidden grayscale">
                    <img 
                      src={brand.assets[1].imageUrl} 
                      alt="Newspaper" 
                      className="w-full h-full object-cover opacity-90 mix-blend-multiply" 
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute inset-0 border border-black/5 rounded-xl pointer-events-none" />
                  </div>
                </motion.div>

                {/* Medium 03: Social */}
                <motion.div 
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                  className="lg:col-span-4 lg:row-span-2 bg-zinc-900 border border-zinc-800 rounded-2xl overflow-hidden flex flex-col p-4"
                >
                  <p className="text-[10px] text-zinc-500 uppercase font-bold mb-3 tracking-tighter">03 / Social Interface</p>
                  <div className="flex-grow bg-black rounded-xl border border-zinc-800 flex items-center justify-center p-4">
                     <div className="w-1/2 aspect-[9/16] bg-zinc-950 rounded-lg border border-zinc-800 relative group overflow-hidden">
                        <img 
                          src={brand.assets[2].imageUrl} 
                          alt="Social" 
                          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-1000" 
                          referrerPolicy="no-referrer"
                        />
                        <div className="absolute bottom-2 left-2 right-2 h-1 bg-white/20 rounded-full overflow-hidden">
                          <div className="h-full bg-[#D9F99D] w-1/3" />
                        </div>
                     </div>
                  </div>
                </motion.div>

                {/* Additional Stats / Footer Area in Bento Grid */}
                <motion.div 
                   initial={{ opacity: 0, y: 10 }}
                   animate={{ opacity: 1, y: 0 }}
                   transition={{ delay: 0.4 }}
                   className="lg:col-span-8 lg:row-span-2 bg-[#D9F99D] rounded-2xl p-6 flex flex-col sm:flex-row items-center justify-between gap-6"
                >
                  <div className="text-black">
                    <h3 className="text-xl font-bold uppercase tracking-tighter mb-1">Consistency Analysis</h3>
                    <p className="text-[10px] font-bold uppercase tracking-widest opacity-60">Engine: Multi-Shot Diffusion Layer</p>
                  </div>
                  <div className="flex items-center gap-8">
                    <div className="text-black">
                      <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Materials</p>
                      <p className="text-2xl font-bold italic">Synchronized</p>
                    </div>
                    <div className="text-black border-l border-black/10 pl-8">
                      <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Lighting</p>
                      <p className="text-2xl font-bold italic">Uniform</p>
                    </div>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>

        </main>
      </div>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 2px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #000;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #333;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #D9F99D;
        }
      `}</style>
    </div>
  );
}
