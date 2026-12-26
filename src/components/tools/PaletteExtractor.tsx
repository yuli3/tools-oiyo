import React, { type CSSProperties, useState } from 'react';
import type { Locale } from '../../lib/i18n';
import { ToolPanel as GameContainer } from './ToolPanel';

const PaletteExtractor: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
    const T = {
        ko: { title: "색상 팔레트 추출기", subtitle: "사진 속 색을 뽑아 배색 만들기", upload: "이미지 업로드", desc: "사진에서 뽑은 자연스러운 색 조합은 디자인할 때 좋은 참고가 돼요.", hex: "HEX 복사", copied: " 복사했어요.", uploaded: "올린 이미지" },
        en: { title: "Color palette extractor", subtitle: "Pull a color scheme out of a photo", upload: "Upload image", desc: "Find natural color combinations in your photos.", hex: "Copy HEX", copied: " copied.", uploaded: "Uploaded image" },
        ja: { title: "カラーパレット抽出ツール", subtitle: "写真の色から配色を作る", upload: "画像をアップロード", desc: "写真から取り出した自然な色の組み合わせは、デザインのよい参考になります。", hex: "HEXをコピー", copied: " をコピーしました。", uploaded: "アップロードした画像" },
        zh: { title: "配色提取器", subtitle: "从照片里提取一套配色", upload: "上传图片", desc: "从照片中找出自然的颜色搭配，作为设计参考。", hex: "复制 HEX", copied: " 已复制。", uploaded: "已上传的图片" },
        fr: { title: "Extracteur de palette de couleurs", subtitle: "Tirez une palette d'une photo", upload: "Importer une image", desc: "Trouvez des associations de couleurs naturelles dans vos photos.", hex: "Copier le HEX", copied: " copié.", uploaded: "Image importée" },
        es: { title: "Extractor de paletas de colores", subtitle: "Saca una paleta de colores de una foto", upload: "Subir imagen", desc: "Descubre combinaciones de colores naturales en tus fotos.", hex: "Copiar HEX", copied: " copiado.", uploaded: "Imagen subida" },
    };
    const t = T[locale] ?? T.en;

    const [image, setImage] = useState<string | null>(null);
    const [palette, setPalette] = useState<string[]>([]);
    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    setImage(event.target?.result as string);
                    extractColors(img);
                };
                img.src = event.target?.result as string;
            };
            reader.readAsDataURL(file);
        }
    };

    const extractColors = (img: HTMLImageElement) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        canvas.width = 50; // Downscale for faster processing
        canvas.height = 50;
        ctx.drawImage(img, 0, 0, 50, 50);

        const imageData = ctx.getImageData(0, 0, 50, 50).data;
        const colorCounts: Record<string, number> = {};

        for (let i = 0; i < imageData.length; i += 4) {
            const r = imageData[i], g = imageData[i+1], b = imageData[i+2];
            // Quantize colors slightly
            const qr = Math.round(r / 16) * 16;
            const qg = Math.round(g / 16) * 16;
            const qb = Math.round(b / 16) * 16;
            const hex = `#${((1 << 24) + (qr << 16) + (qg << 8) + qb).toString(16).slice(1)}`;
            colorCounts[hex] = (colorCounts[hex] || 0) + 1;
        }

        const sortedColors = Object.entries(colorCounts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 6)
            .map(entry => entry[0]);

        setPalette(sortedColors);
    };

    const copyToClipboard = (hex: string) => {
        navigator.clipboard.writeText(hex);
        alert(`${hex}${t.copied}`);
    };

    return (
        <GameContainer title={t.title} subtitle={t.subtitle} onReset={() => { setImage(null); setPalette([]); }}>
            <div className="flex flex-col items-center gap-6 sm:gap-10">
                <p className="text-sm font-medium text-muted-foreground text-center max-w-md">{t.desc}</p>
                
                <div className="flex flex-col lg:flex-row gap-6 sm:gap-10 w-full items-center lg:items-start text-center">
                    <div className="w-full lg:w-1/2 aspect-square bg-muted/30 rounded-3xl border-4 border-dashed border-muted flex flex-col items-center justify-center overflow-hidden relative">
                        {image ? (
                            <img src={image} alt={t.uploaded} className="w-full h-full object-cover" />
                        ) : (
                            <label className="cursor-pointer flex flex-col items-center gap-4">
                                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center text-primary text-3xl">🎨</div>
                                <span className="text-xs font-black text-primary uppercase tracking-widest">{t.upload}</span>
                                <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                            </label>
                        )}
                    </div>

                    <div className="flex-1 w-full grid grid-cols-2 sm:grid-cols-3 gap-6">
                        {palette.length > 0 ? palette.map((hex, i) => (
                            <div key={i} className="flex flex-col items-center gap-3">
                                <div 
                                    style={{ '--swatch': hex } as CSSProperties}
                                    className="bg-(--swatch) w-full aspect-square rounded-2xl shadow-lg border border-border/50"
                                />
                                <button 
                                    onClick={() => copyToClipboard(hex)}
                                    className="px-2 py-1 bg-muted rounded-md text-xs font-black text-muted-foreground uppercase hover:bg-primary hover:text-white transition-colors"
                                >
                                    {hex}
                                </button>
                            </div>
                        )) : (
                            Array(6).fill(0).map((_, i) => (
                                <div key={i} className="aspect-square bg-muted/40 rounded-2xl border border-dashed border-border" />
                            ))
                        )}
                    </div>
                </div>

                {image && (
                    <label className="px-5 sm:px-10 py-3 bg-primary text-primary-foreground rounded-full font-black cursor-pointer shadow-lg">
                        {t.upload}
                        <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                    </label>
                )}
            </div>
        </GameContainer>
    );
};

export default PaletteExtractor;
