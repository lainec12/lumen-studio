# Lúmen Studio — edição profissional, versão 5
Editor independente, gratuito e sem marca-d'água. Não usa APIs pagas ou a assinatura do ChatGPT. Abra index.html ou lumen-offline.html no navegador moderno. O segundo arquivo contém todos os módulos e funciona sem conexão; os detectores externos de visão só são tentados na versão web conectada. Fotos e projetos são processados e guardados localmente no navegador.

## Ferramentas novas
- Óptica manual: distorção radial, perspectiva, aberração cromática e compensação de bordas.
- Curvas RGB por faixa tonal, gradação de sombras/meios-tons/luzes, LUT .cube 1D e 3D, mapeamento tonal HDR e fusão de exposições alinhadas (saída SDR).
- Máscaras: pessoa/fundo/céu/pele/cabelo/roupa/olhos/lábios conforme identificação disponível; seleção por cor conectada, pincel adicionar/subtrair, radial/retangular/linear, inversão, borda suavizada.
- Efeitos locais: Dodge & Burn, nitidez, suavização, separação simplificada de frequências, cor, reflexos, desfoque, transparência, troca por fundo sólido e preenchimento de manchas/objetos por vizinhança.
- Restauração: contraste de fotos desbotadas, redução de ruído, nitidez, ampliação interpolada 2×/4×, colorização artística estimada.
- Fluxo: comparação antes/depois, sincronização de ajustes globais, presets próprios JSON e leitura de alguns ajustes básicos XMP; histórico por foto no projeto aberto.
- TIFF RGBA 8 bits sem compressão, PNG/JPG/WebP; conversão e ajustes de fotos em lote via ZIP.
- RAW: leitura experimental de DNG Bayer não comprimido 8/16 bits (revelação básica para RGB 8 bits); demais RAW compatíveis podem fornecer apenas JPEG embutido, explicitamente identificado. Não é um revelador RAW universal.

## Limites
Máscaras por modelo de visão dependem do carregamento de modelos gratuitos externos; fallback local aproximado e edição manual disponíveis. Revise a área destacada. Retoques de pixels salvam uma versão rasterizada e preservam a origem para comparação e o histórico de desfazer. Preenchimento por vizinhos não é remoção generativa; colorização é aproximada. Não recupera informação totalmente perdida por estouro, desfoque ou compressão. Resolução de trabalho limitada a 6000 px e limites de memória dependem do dispositivo. Projetos antigos permanecem compatíveis. 
