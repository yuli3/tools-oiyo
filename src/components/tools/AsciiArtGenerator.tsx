import type { CSSProperties } from 'react';
import React, { useState } from 'react';
import type { Locale } from '../../lib/i18n';
import { ToolPanel as GameContainer } from './ToolPanel';

const AsciiArtGenerator: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
    const T = {
        ko: { title: "ASCII 아트 생성기", subtitle: "사진을 글자 그림으로", upload: "이미지 선택", desc: "이미지를 문자로 바꿔 옛날 컴퓨터 화면 같은 그림을 만들어요.", copy: "텍스트 복사", copied: "ASCII 아트를 복사했어요.", size: "크기" },
        en: { title: "ASCII art generator", subtitle: "Turn a photo into a picture made of characters", upload: "Select image", desc: "Convert an image into text characters for a retro computer look.", copy: "Copy text", copied: "ASCII art copied.", size: "Size" },
        ja: { title: "アスキーアート生成ツール", subtitle: "写真を文字の絵に", upload: "画像を選択", desc: "画像を文字に置き換えて、昔のパソコン画面のような絵を作ります。", copy: "テキストをコピー", copied: "アスキーアートをコピーしました。", size: "サイズ" },
        zh: { title: "字符画生成器", subtitle: "把照片变成字符画", upload: "选择图片", desc: "把图片转换成文字字符，做出复古电脑风格的画面。", copy: "复制文本", copied: "字符画已复制。", size: "尺寸" },
        fr: { title: "Générateur d'art ASCII", subtitle: "Transformez une photo en dessin de caractères", upload: "Choisir une image", desc: "Convertissez une image en caractères pour un rendu façon vieil ordinateur.", copy: "Copier le texte", copied: "Art ASCII copié.", size: "Taille" },
        es: { title: "Generador de arte ASCII", subtitle: "Convierte una foto en un dibujo hecho de caracteres", upload: "Elegir imagen", desc: "Convierte una imagen en caracteres de texto con un aire de ordenador retro.", copy: "Copiar texto", copied: "Arte ASCII copiado.", size: "Tamaño" },
    };
    const t = T[locale] ?? T.en;

    const [ascii, setAscii] = useState('');
    const [fontSize, setFontSize] = useState(8);

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => processAscii(img);
                img.src = event.target?.result as string;
            };
            reader.readAsDataURL(file);
        }
    };

    const processAscii = (img: HTMLImageElement) => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        if (!ctx) return;

        const width = 80; // ASCII width
        const height = (img.height / img.width) * width * 0.5; // Adj for char aspect
        canvas.width = width;
        canvas.height = height;
        ctx.drawImage(img, 0, 0, width, height);

        const pixels = ctx.getImageData(0, 0, width, height).data;
        const chars = "@%#*+=-:. ";
        let result = "";

        for (let y = 0; y < height; y++) {
            for (let x = 0; x < width; x++) {
                const i = (y * width + x) * 4;
                const r = pixels[i], g = pixels[i+1], b = pixels[i+2];
                const avg = (r + g + b) / 3;
                const char = chars[Math.floor((avg / 255) * (chars.length - 1))];
                result += char;
            }
            result += "\n";
        }
        setAscii(result);
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(ascii);
        alert(t.copied);
    };

    return (
        <GameContainer title={t.title} subtitle={t.subtitle} onReset={() => setAscii('')}>
            <div className="flex flex-col items-center gap-5 sm:gap-8">
                <p className="text-sm font-medium text-muted-foreground text-center max-w-md">{t.desc}</p>
                
                <div className="w-full bg-foreground rounded-3xl p-4 sm:p-6 shadow-2xl overflow-hidden relative group border-4 border-background/15">
                    {ascii ? (
                        <pre 
                            style={{ '--ascii-size': `${fontSize}px` } as CSSProperties}
                            className="text-background font-mono whitespace-pre overflow-x-auto text-(length:--ascii-size) leading-(--ascii-size) tracking-tighter"
                        >
                            {ascii}
                        </pre>
                    ) : (
                        <label className="cursor-pointer flex flex-col items-center justify-center h-64 gap-4">
                            <div className="text-background/60 text-6xl">#</div>
                            <span className="text-xs font-black text-background/60 uppercase tracking-widest">{t.upload}</span>
                            <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                        </label>
                    )}
                </div>

                {ascii && (
                    <div className="flex gap-4 w-full">
                        <div className="flex-1 flex items-center gap-2 p-2 bg-muted rounded-xl">
                            <span className="text-xs font-black text-muted-foreground ml-2">{t.size}</span>
                            <input type="range" min="4" max="16" value={fontSize} onChange={(e) => setFontSize(Number(e.target.value))} className="flex-1" />
                        </div>
                        <button onClick={copyToClipboard} className="px-4 sm:px-8 py-3 bg-primary text-primary-foreground rounded-full font-black shadow-lg">{t.copy}</button>
                    </div>
                )}
            </div>
        </GameContainer>
    );
};

export default AsciiArtGenerator;
