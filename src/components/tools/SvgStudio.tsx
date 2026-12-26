import React, { useState, useMemo } from 'react';
import type { Locale } from '../../lib/i18n';
import DOMPurify from 'dompurify';
import { ToolPanel as GameContainer } from './ToolPanel';

const DEFAULT_SVG = `<svg width="100" height="100" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
  <circle cx="50" cy="50" r="40" stroke="#84cc16" stroke-width="4" fill="#a3e635" />
</svg>`;

const SvgStudio: React.FC<{ locale?: Locale }> = ({ locale = 'ko' }) => {
    const T = {
        ko: { title: "SVG 스튜디오", subtitle: "코드를 고치면 그림이 바로 바뀌어요", desc: "SVG 코드를 편집하고 바로 확인해요. 확대해도 깨지지 않는 벡터 그림을 만들 수 있어요.", copy: "코드 복사", copied: "SVG 코드를 복사했어요.", download: "파일 저장", editor: "SVG 코드 편집기", preview: "실시간 미리보기" },
        en: { title: "SVG studio", subtitle: "Edit the code and see the picture change", desc: "Edit SVG code and preview it instantly. Vector graphics stay sharp at any size.", copy: "Copy code", copied: "SVG code copied.", download: "Save as file", editor: "SVG code editor", preview: "Live preview" },
        ja: { title: "SVGスタジオ", subtitle: "コードを書き換えると絵がすぐ変わります", desc: "SVGコードを編集してすぐに確認できます。拡大しても粗くならないベクター画像を作れます。", copy: "コードをコピー", copied: "SVGコードをコピーしました。", download: "ファイルに保存", editor: "SVGコードエディター", preview: "リアルタイムプレビュー" },
        zh: { title: "SVG 编辑器", subtitle: "改代码，图形立刻跟着变", desc: "编辑 SVG 代码并即时预览。矢量图形放大也不会模糊。", copy: "复制代码", copied: "SVG 代码已复制。", download: "保存为文件", editor: "SVG 代码编辑器", preview: "实时预览" },
        fr: { title: "Atelier SVG", subtitle: "Modifiez le code, l'image change aussitôt", desc: "Modifiez du code SVG et voyez le résultat immédiatement. Les images vectorielles restent nettes à toutes les tailles.", copy: "Copier le code", copied: "Code SVG copié.", download: "Enregistrer le fichier", editor: "Éditeur de code SVG", preview: "Aperçu en direct" },
        es: { title: "Estudio SVG", subtitle: "Cambia el código y la imagen se actualiza al momento", desc: "Edita código SVG y ve el resultado al instante. Los gráficos vectoriales se ven nítidos a cualquier tamaño.", copy: "Copiar código", copied: "Código SVG copiado.", download: "Guardar archivo", editor: "Editor de código SVG", preview: "Vista previa en directo" },
    };
    const t = T[locale] ?? T.en;

    const [code, setCode] = useState(DEFAULT_SVG);
    const safeHtml = useMemo(() =>
      typeof window !== 'undefined'
        ? DOMPurify.sanitize(code, { USE_PROFILES: { svg: true, svgFilters: true } })
        : '',
    [code]);

    const copyToClipboard = () => {
        navigator.clipboard.writeText(code);
        alert(t.copied);
    };

    const downloadFile = () => {
        const blob = new Blob([code], { type: 'image/svg+xml' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.download = 'oiyo-vector.svg';
        link.href = url;
        link.click();
    };

    return (
        <GameContainer title={t.title} subtitle={t.subtitle} onReset={() => setCode(DEFAULT_SVG)}>
            <div className="flex flex-col items-center gap-5 sm:gap-8">
                <p className="text-sm font-medium text-muted-foreground text-center max-w-md">{t.desc}</p>
                
                <div className="w-full flex flex-col lg:flex-row gap-5 sm:gap-8 items-stretch">
                    {/* Editor Area */}
                    <div className="flex-1 space-y-3">
                        <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">{t.editor}</p>
                        <textarea 
                            value={code} 
                            onChange={(e) => setCode(e.target.value)}
                            spellCheck={false}
                            className="w-full h-80 bg-foreground text-success font-mono text-xs p-4 sm:p-6 rounded-3xl border-4 border-background/15 focus:ring-4 focus:ring-success/30 outline-none shadow-inner"
                        />
                    </div>

                    {/* Preview Area */}
                    <div className="flex-1 space-y-3">
                        <p className="text-xs font-black text-muted-foreground uppercase tracking-widest">{t.preview}</p>
                        <div className="w-full h-80 bg-card rounded-3xl border border-border shadow-sm flex items-center justify-center p-4 sm:p-8 overflow-hidden relative group">
                            <div 
                                className="max-w-full max-h-full flex items-center justify-center"
                                dangerouslySetInnerHTML={{ __html: safeHtml }}
                            />
                            {/* Grid Overlay for feel */}
                            <div className="absolute inset-0 pointer-events-none opacity-5" />
                        </div>
                    </div>
                </div>

                <div className="flex gap-4 w-full justify-center">
                    <button onClick={copyToClipboard} className="px-5 sm:px-10 py-3 bg-muted text-foreground rounded-full font-black border border-border hover:bg-muted/80 transition-colors">{t.copy}</button>
                    <button onClick={downloadFile} className="px-5 sm:px-10 py-3 bg-primary text-primary-foreground rounded-full font-black shadow-lg hover:opacity-90 transition-opacity">{t.download}</button>
                </div>
            </div>
        </GameContainer>
    );
};

export default SvgStudio;
