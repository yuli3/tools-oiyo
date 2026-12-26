import React, { type CSSProperties, useState, useRef } from 'react';
import type { Locale } from '../../lib/i18n';
import { ToolPanel as GameContainer } from './ToolPanel';

const ImageCropper: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
    const T = {
        ko: { title: "이미지 비율 자르기", subtitle: "원하는 비율로 깔끔하게", upload: "이미지 업로드", download: "잘라서 내려받기", desc: "3:2, 16:9, 1:1 같은 표준 화면비에 맞춰 이미지를 잘라요.", ratio: "비율 선택", focus: "중심 위치", original: "원본 이미지" },
        en: { title: "Image cropper", subtitle: "Crop to the exact ratio you need", upload: "Upload image", download: "Crop and download", desc: "Crop images to standard aspect ratios like 3:2, 16:9 and 1:1.", ratio: "Choose a ratio", focus: "Focus point", original: "Original image" },
        ja: { title: "画像トリミング（比率指定）", subtitle: "好きな比率できれいに切り抜き", upload: "画像をアップロード", download: "切り抜いてダウンロード", desc: "3:2、16:9、1:1などの標準的な比率に合わせて画像を切り抜きます。", ratio: "比率を選ぶ", focus: "中心の位置", original: "元の画像" },
        zh: { title: "按比例裁剪图片", subtitle: "按需要的比例干净裁剪", upload: "上传图片", download: "裁剪并下载", desc: "按 3:2、16:9、1:1 等常用比例裁剪图片。", ratio: "选择比例", focus: "中心位置", original: "原图" },
        fr: { title: "Recadrer une image", subtitle: "Recadrez au format exact dont vous avez besoin", upload: "Importer une image", download: "Recadrer et télécharger", desc: "Recadrez vos images aux formats courants : 3:2, 16:9, 1:1.", ratio: "Choisir un format", focus: "Point central", original: "Image d'origine" },
        es: { title: "Recortar imagen", subtitle: "Recorta con la proporción exacta que necesitas", upload: "Subir imagen", download: "Recortar y descargar", desc: "Recorta imágenes a proporciones estándar como 3:2, 16:9 y 1:1.", ratio: "Elige una proporción", focus: "Punto central", original: "Imagen original" },
    };
    const t = T[locale] ?? T.en;

    const [image, setImage] = useState<string | null>(null);
    const [ratio, setRatio] = useState<number>(1.5); // 3:2
    const [cropPos, setCropPos] = useState({ x: 50, y: 50 }); // Percentage
    const imgRef = useRef<HTMLImageElement>(null);

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) setImage(URL.createObjectURL(file));
    };

    const downloadCrop = () => {
        const img = imgRef.current;
        if (!img) return;

        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        let targetWidth, targetHeight;
        if (img.naturalWidth / img.naturalHeight > ratio) {
            targetHeight = img.naturalHeight;
            targetWidth = targetHeight * ratio;
        } else {
            targetWidth = img.naturalWidth;
            targetHeight = targetWidth / ratio;
        }

        canvas.width = targetWidth;
        canvas.height = targetHeight;

        const startX = (img.naturalWidth - targetWidth) * (cropPos.x / 100);
        const startY = (img.naturalHeight - targetHeight) * (cropPos.y / 100);

        ctx.drawImage(img, startX, startY, targetWidth, targetHeight, 0, 0, targetWidth, targetHeight);
        
        const link = document.createElement('a');
        link.download = `cropped-${ratio.toFixed(2)}.png`;
        link.href = canvas.toDataURL();
        link.click();
    };

    return (
        <GameContainer title={t.title} subtitle={t.subtitle} onReset={() => setImage(null)}>
            <div className="flex flex-col items-center gap-5 sm:gap-8">
                <p className="text-sm font-medium text-muted-foreground text-center max-w-md">{t.desc}</p>
                
                <div className="w-full flex flex-col md:flex-row gap-5 sm:gap-8">
                    {/* Preview Area */}
                    <div className="flex-1 aspect-square bg-muted/30 rounded-3xl border-4 border-dashed border-muted flex flex-col items-center justify-center overflow-hidden relative shadow-inner group">
                        {image ? (
                            <div className="relative w-full h-full flex items-center justify-center bg-muted">
                                <img ref={imgRef} src={image} alt={t.original} className="max-w-full max-h-full transition-opacity opacity-40" />
                                {/* Dynamic Crop Box Overlay */}
                                <div 
                                    style={{ '--crop-ratio': ratio } as CSSProperties}
                                    className="pointer-events-none absolute z-10 aspect-(--crop-ratio) max-h-4/5 w-4/5 border-4 border-white crop-dim"
                                >
                                    <div className="absolute inset-0 grid grid-cols-3 grid-rows-3">
                                        {Array(9).fill(0).map((_, i) => <div key={i} className="border border-white/30" />)}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <label className="cursor-pointer flex flex-col items-center gap-4">
                                <div className="p-4 sm:p-6 bg-primary/10 rounded-full text-primary text-4xl">📐</div>
                                <span className="text-xs font-black text-primary uppercase tracking-widest">{t.upload}</span>
                                <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                            </label>
                        )}
                    </div>

                    {/* Controls Card */}
                    {image && (
                        <div className="w-full md:w-64 space-y-6">
                            <div className="space-y-3">
                                <p className="text-xs font-black text-muted-foreground uppercase">{t.ratio}</p>
                                <div className="grid grid-cols-2 gap-2">
                                    {[
                                        { label: '3:2', val: 1.5 },
                                        { label: '16:9', val: 1.777 },
                                        { label: '1:1', val: 1 },
                                        { label: '4:3', val: 1.333 }
                                    ].map(r => (
                                        <button 
                                            key={r.label}
                                            onClick={() => setRatio(r.val)}
                                            className={`p-3 rounded-xl border-2 font-black text-xs transition-all ${ratio === r.val ? 'bg-primary text-primary-foreground border-primary shadow-lg' : 'bg-muted border-transparent text-muted-foreground'}`}
                                        >
                                            {r.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <div className="space-y-4">
                                <p className="text-xs font-black text-muted-foreground uppercase">{t.focus}</p>
                                <div className="space-y-2">
                                    <input type="range" min="0" max="100" value={cropPos.x} onChange={(e) => setCropPos({...cropPos, x: Number(e.target.value)})} className="w-full" />
                                    <input type="range" min="0" max="100" value={cropPos.y} onChange={(e) => setCropPos({...cropPos, y: Number(e.target.value)})} className="w-full" />
                                </div>
                            </div>

                            <button onClick={downloadCrop} className="w-full py-4 bg-primary text-primary-foreground rounded-2xl font-black shadow-lg transition-transform">
                                {t.download}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        </GameContainer>
    );
};

export default ImageCropper;
