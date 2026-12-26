import React, { useState, useRef } from 'react';
import type { Locale } from '../../lib/i18n';
import { ToolPanel } from './ToolPanel';

const DogVisionSimulator: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
    const T = {
        ko: { title: "강아지가 보는 세상", subtitle: "강아지 눈으로 사진 보기", upload: "이미지 업로드", desc: "강아지가 보는 색(이색형 색각)으로 사진을 다시 그려요.", compare: "누르는 동안 원본 보기", original: "원본", dog: "강아지 시선" },
        en: { title: "Dog vision simulator", subtitle: "See a photo through your dog's eyes", upload: "Upload image", desc: "Redraw a photo in the colors a dog can see (dichromatic vision).", compare: "Hold to see the original", original: "Original", dog: "Dog's view" },
        ja: { title: "犬から見た世界", subtitle: "犬の目で写真を見る", upload: "画像をアップロード", desc: "犬が見ている色（2色型色覚）で写真を描き直します。", compare: "押している間は元の画像", original: "元の画像", dog: "犬の見え方" },
        zh: { title: "狗狗眼中的世界", subtitle: "用狗狗的眼睛看照片", upload: "上传图片", desc: "按狗狗能看到的颜色（二色视觉）重新呈现照片。", compare: "按住查看原图", original: "原图", dog: "狗狗视角" },
        fr: { title: "Le monde vu par un chien", subtitle: "Voyez une photo avec les yeux de votre chien", upload: "Importer une image", desc: "Redessine une photo avec les couleurs que voit un chien (vision dichromate).", compare: "Maintenir pour voir l'original", original: "Original", dog: "Vue du chien" },
        es: { title: "Así ve el mundo un perro", subtitle: "Mira una foto con los ojos de tu perro", upload: "Subir imagen", desc: "Vuelve a dibujar una foto con los colores que ve un perro (visión dicromática).", compare: "Mantén pulsado para ver el original", original: "Original", dog: "Vista del perro" },
    };
    const t = T[locale] ?? T.en;

    const [image, setImage] = useState<string | null>(null);
    const [isOriginal, setIsOriginal] = useState(false);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    setImage(event.target?.result as string);
                    applyDogVision(img);
                };
                img.src = event.target?.result as string;
            };
            reader.readAsDataURL(file);
        }
    };

    const applyDogVision = (img: HTMLImageElement) => {
        const canvas = canvasRef.current;
        if (!canvas) return;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = img.width;
        canvas.height = img.height;
        ctx.drawImage(img, 0, 0);

        const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
        const data = imageData.data;

        // Simplified Dichromacy Matrix for Dogs (similar to Protanopia)
        for (let i = 0; i < data.length; i += 4) {
            const r = data[i], g = data[i+1], b = data[i+2];
            
            // Dog vision transform (Approximate)
            data[i] = 0.625 * r + 0.375 * g; // R'
            data[i+1] = 0.7 * r + 0.3 * g;  // G'
            data[i+2] = 0.3 * g + 0.7 * b;  // B'
        }

        ctx.putImageData(imageData, 0, 0);
    };

    return (
        <ToolPanel title={t.title} subtitle={t.subtitle} onReset={() => setImage(null)}>
            <div className="flex flex-col items-center gap-5 sm:gap-8">
                <p className="text-sm font-medium text-muted-foreground text-center max-w-md">{t.desc}</p>
                
                <div className="w-full aspect-video bg-muted/40 rounded-3xl border-4 border-dashed border-muted flex flex-col items-center justify-center overflow-hidden relative group">
                    {image ? (
                        <>
                            {isOriginal ? (
                                <img src={image} className="max-w-full max-h-full object-contain" alt={t.original} />
                            ) : (
                                <canvas ref={canvasRef} className="max-w-full max-h-full object-contain" />
                            )}
                            <div className="absolute top-4 right-4 bg-background/80 backdrop-blur px-3 py-1 rounded-full text-xs font-black uppercase tracking-widest text-primary shadow-sm">
                                {isOriginal ? t.original : t.dog}
                            </div>
                        </>
                    ) : (
                        <label className="cursor-pointer flex flex-col items-center gap-4">
                            <div className="p-4 sm:p-6 bg-primary/10 rounded-full text-4xl">🐶</div>
                            <span className="text-xs font-black text-primary uppercase tracking-widest">{t.upload}</span>
                            <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                        </label>
                    )}
                </div>

                {image && (
                    <div className="flex gap-4">
                        <button 
                            onMouseDown={() => setIsOriginal(true)}
                            onMouseUp={() => setIsOriginal(false)}
                            onTouchStart={() => setIsOriginal(true)}
                            onTouchEnd={() => setIsOriginal(false)}
                            className="px-5 sm:px-10 py-3 bg-primary text-primary-foreground rounded-full font-black shadow-lg active:scale-95 transition-all select-none"
                        >
                            {t.compare}
                        </button>
                        <label className="px-5 sm:px-10 py-3 bg-muted text-foreground rounded-full font-black cursor-pointer shadow-sm border border-border">
                            {t.upload}
                            <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                        </label>
                    </div>
                )}
            </div>
        </ToolPanel>
    );
};

export default DogVisionSimulator;
