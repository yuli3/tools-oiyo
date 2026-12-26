import React, { useState } from 'react';
import type { Locale } from '../../lib/i18n';
import { ToolPanel as GameContainer } from './ToolPanel';

const MetadataViewer: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
    const T = {
        ko: { title: "이미지 정보 보기", subtitle: "파일 속 기본 정보 확인", upload: "이미지 분석 시작", desc: "이미지 파일의 이름·크기·형식·해상도 같은 기본 정보를 보여 줘요.", name: "파일명", size: "파일 크기", type: "이미지 형식", date: "수정한 날짜", width: "가로", height: "세로", tip: "SNS에 올리기 전에 위치 같은 EXIF 정보를 지우는 습관을 들이면 개인정보를 지킬 수 있어요. 이 도구는 파일의 기본 속성만 보여 줘요.", preview: "미리보기" },
        en: { title: "Image info viewer", subtitle: "See the basic details inside a file", upload: "Analyze image", desc: "See an image file's name, size, format and resolution.", name: "File name", size: "File size", type: "Format", date: "Last modified", width: "Width", height: "Height", tip: "To protect your privacy, remove EXIF data such as location before posting photos online. This tool shows the file's basic properties only.", preview: "Preview" },
        ja: { title: "画像情報ビューアー", subtitle: "ファイルの基本情報を確認", upload: "画像を調べる", desc: "画像ファイルの名前・サイズ・形式・解像度などの基本情報を表示します。", name: "ファイル名", size: "ファイルサイズ", type: "形式", date: "更新日時", width: "幅", height: "高さ", tip: "SNSに投稿する前に位置情報などのEXIFを削除しておくと、プライバシーを守れます。このツールはファイルの基本的な属性だけを表示します。", preview: "プレビュー" },
        zh: { title: "图片信息查看器", subtitle: "查看文件的基本信息", upload: "分析图片", desc: "显示图片文件的名称、大小、格式和分辨率等基本信息。", name: "文件名", size: "文件大小", type: "格式", date: "修改时间", width: "宽度", height: "高度", tip: "发到社交平台前，最好先删掉位置等 EXIF 信息，保护个人隐私。本工具只显示文件的基本属性。", preview: "预览" },
        fr: { title: "Informations d'une image", subtitle: "Voir les informations de base d'un fichier", upload: "Analyser une image", desc: "Affichez le nom, la taille, le format et la résolution d'un fichier image.", name: "Nom du fichier", size: "Taille", type: "Format", date: "Dernière modification", width: "Largeur", height: "Hauteur", tip: "Pour protéger votre vie privée, supprimez les données EXIF (comme la localisation) avant de publier une photo. Cet outil n'affiche que les propriétés de base du fichier.", preview: "Aperçu" },
        es: { title: "Ver información de una imagen", subtitle: "Consulta los datos básicos de un archivo", upload: "Analizar imagen", desc: "Muestra el nombre, el tamaño, el formato y la resolución de un archivo de imagen.", name: "Nombre del archivo", size: "Tamaño", type: "Formato", date: "Última modificación", width: "Ancho", height: "Alto", tip: "Para proteger tu privacidad, borra los datos EXIF (como la ubicación) antes de publicar una foto. Esta herramienta solo muestra las propiedades básicas del archivo.", preview: "Vista previa" },
    };
    const t = T[locale] ?? T.en;

    const [metadata, setMetadata] = useState<any>(null);
    const [preview, setPreview] = useState<string | null>(null);

    const handleUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setPreview(URL.createObjectURL(file));
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    const info = {
                        name: file.name,
                        size: (file.size / 1024 / 1024).toFixed(2) + ' MB',
                        type: file.type,
                        date: new Date(file.lastModified).toLocaleString(),
                        width: img.width + 'px',
                        height: img.height + 'px',
                    };
                    setMetadata(info);
                };
                img.src = event.target?.result as string;
            };
            reader.readAsDataURL(file);
        }
    };

    return (
        <GameContainer title={t.title} subtitle={t.subtitle} onReset={() => { setMetadata(null); setPreview(null); }}>
            <div className="flex flex-col items-center gap-6 sm:gap-10">
                <p className="text-sm font-medium text-muted-foreground text-center max-w-md">{t.desc}</p>
                
                <div className="w-full flex flex-col md:flex-row gap-5 sm:gap-8 items-start">
                    {/* Preview Area */}
                    <div className="w-full md:w-1/2 aspect-square bg-muted/30 rounded-3xl border-4 border-dashed border-muted flex flex-col items-center justify-center overflow-hidden relative shadow-inner">
                        {preview ? (
                            <img src={preview} alt={t.preview} className="w-full h-full object-cover" />
                        ) : (
                            <label className="cursor-pointer flex flex-col items-center gap-4">
                                <div className="p-5 bg-primary/10 rounded-full text-primary text-4xl">🔍</div>
                                <span className="text-xs font-black text-primary uppercase tracking-widest">{t.upload}</span>
                                <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                            </label>
                        )}
                    </div>

                    {/* Meta Info Area */}
                    <div className="flex-1 w-full space-y-2">
                        {metadata ? (
                            Object.entries(metadata).map(([key, value]: [string, any], i) => (
                                <div key={key} className="flex justify-between p-4 bg-muted/20 rounded-2xl border border-border">
                                    <span className="text-xs font-black text-muted-foreground uppercase">{t[key as keyof typeof t] || key}</span>
                                    <span className="text-xs font-bold text-foreground text-right break-all ml-4">{value}</span>
                                </div>
                            ))
                        ) : (
                            Array(6).fill(0).map((_, i) => (
                                <div key={i} className="h-12 bg-muted/10 rounded-2xl border border-dashed border-border" />
                            ))
                        )}
                        {metadata && (
                             <div className="mt-5 sm:mt-8 p-4 bg-warning/10 border border-warning/30 rounded-2xl text-xs text-warning font-medium leading-relaxed">
                                <span className="font-black">💡</span> {t.tip}
                             </div>
                        )}
                    </div>
                </div>

                {preview && (
                    <label className="px-5 sm:px-10 py-3 bg-primary text-primary-foreground rounded-full font-black cursor-pointer shadow-lg">
                        {t.upload}
                        <input type="file" className="hidden" accept="image/*" onChange={handleUpload} />
                    </label>
                )}
            </div>
        </GameContainer>
    );
};

export default MetadataViewer;
