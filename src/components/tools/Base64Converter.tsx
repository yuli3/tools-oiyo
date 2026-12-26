import React, { useState } from 'react';
import { ToolPanel as GameContainer } from './ToolPanel';
import type { Locale } from '../../lib/i18n';

const T: Record<Locale, { title: string; subtitle: string; upload: string; desc: string; copy: string; copied: string; data: string; raw: string; preview: string }> = {
    ko: { title: "이미지 Base64 변환기", subtitle: "이미지를 글자로 바꿔 코드에 넣기", upload: "이미지 선택", desc: "이미지를 텍스트 데이터(Base64)로 바꿔 코드에 바로 넣을 수 있게 해요.", copy: "코드 복사", copied: "복사했어요.", data: "Data URI 형식", raw: "순수 Base64", preview: "미리보기" },
    en: { title: "Image to Base64", subtitle: "Turn an image into text you can paste into code", upload: "Select image", desc: "Convert an image to a Base64 string to embed it directly in your code.", copy: "Copy code", copied: "Copied to clipboard.", data: "Data URI", raw: "Raw Base64", preview: "Preview" },
    ja: { title: "画像をBase64に変換", subtitle: "画像をコードに貼れる文字列に", upload: "画像を選択", desc: "画像をBase64文字列に変換して、コードに直接埋め込めるようにします。", copy: "コピー", copied: "コピーしました。", data: "Data URI形式", raw: "Base64のみ", preview: "プレビュー" },
    zh: { title: "图片转 Base64", subtitle: "把图片变成可以粘贴进代码的文本", upload: "选择图片", desc: "把图片转换成 Base64 字符串，可以直接嵌入代码。", copy: "复制代码", copied: "已复制。", data: "Data URI 格式", raw: "纯 Base64", preview: "预览" },
    fr: { title: "Image en Base64", subtitle: "Transformez une image en texte à coller dans votre code", upload: "Choisir une image", desc: "Convertissez une image en chaîne Base64 pour l'intégrer directement dans votre code.", copy: "Copier le code", copied: "Copié dans le presse-papiers.", data: "URI de données (Data URI)", raw: "Base64 brut", preview: "Aperçu" },
    es: { title: "Imagen a Base64", subtitle: "Convierte una imagen en texto para pegarlo en tu código", upload: "Elegir imagen", desc: "Convierte una imagen en una cadena Base64 para insertarla directamente en tu código.", copy: "Copiar código", copied: "Copiado al portapapeles.", data: "Data URI", raw: "Base64 sin prefijo", preview: "Vista previa" },
};

const Base64Converter: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
    const t = T[locale] ?? T.en;

    const [base64, setBase64] = useState('');
    const [rawBase64, setRawBase64] = useState('');
    const [preview, setPreview] = useState<string | null>(null);

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setPreview(URL.createObjectURL(file));
            const reader = new FileReader();
            reader.onload = (event) => {
                const result = event.target?.result as string;
                setBase64(result);
                setRawBase64(result.split(',')[1]);
            };
            reader.readAsDataURL(file);
        }
    };

    const copyToClipboard = (text: string) => {
        navigator.clipboard.writeText(text);
        alert(t.copied);
    };

    return (
        <GameContainer title={t.title} subtitle={t.subtitle} onReset={() => { setBase64(''); setPreview(null); }}>
            <div className="flex flex-col items-center gap-5 sm:gap-8">
                <p className="text-sm font-medium text-muted-foreground text-center max-w-md">{t.desc}</p>
                
                <div className="w-full flex flex-col lg:flex-row gap-5 sm:gap-8 items-start">
                    <div className="w-full lg:w-48 aspect-square bg-muted/30 rounded-3xl border-4 border-dashed border-muted flex flex-col items-center justify-center overflow-hidden relative shadow-inner">
                        {preview ? (
                            <img src={preview} alt={t.preview} className="w-full h-full object-cover" />
                        ) : (
                            <label className="cursor-pointer flex flex-col items-center gap-4">
                                <div className="p-4 bg-primary/10 rounded-full text-primary text-2xl">🧬</div>
                                <span className="text-xs font-black text-primary uppercase tracking-widest">{t.upload}</span>
                                <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                            </label>
                        )}
                    </div>

                    <div className="flex-1 w-full space-y-4">
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-black text-muted-foreground uppercase">{t.data}</span>
                                <button onClick={() => copyToClipboard(base64)} className="text-xs font-black text-primary hover:underline">{t.copy}</button>
                            </div>
                            <textarea 
                                readOnly 
                                value={base64} 
                                className="w-full h-24 bg-muted/20 p-3 rounded-xl border border-border text-xs font-mono break-all outline-none focus:ring-1 focus:ring-primary"
                            />
                        </div>
                        <div className="space-y-2">
                            <div className="flex justify-between items-center">
                                <span className="text-xs font-black text-muted-foreground uppercase">{t.raw}</span>
                                <button onClick={() => copyToClipboard(rawBase64)} className="text-xs font-black text-primary hover:underline">{t.copy}</button>
                            </div>
                            <textarea 
                                readOnly 
                                value={rawBase64} 
                                className="w-full h-24 bg-muted/20 p-3 rounded-xl border border-border text-xs font-mono break-all outline-none focus:ring-1 focus:ring-primary"
                            />
                        </div>
                    </div>
                </div>

                {preview && (
                    <label className="px-5 sm:px-10 py-3 bg-primary text-primary-foreground rounded-full font-black cursor-pointer shadow-lg outline-none active:scale-95 transition-all">
                        {t.upload}
                        <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                    </label>
                )}
            </div>
        </GameContainer>
    );
};

export default Base64Converter;
