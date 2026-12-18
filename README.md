# Lúmen Studio

Estúdio independente de edição de fotografias, desenvolvido em HTML, CSS e JavaScript.

## Como usar
- Online: abra o endereço do GitHub Pages após a publicação.
- Offline: abra `lumen-offline.html` diretamente no navegador. Não precisa instalar nada nem entrar em uma conta do ChatGPT.
- Hospedagem estática: publique o conteúdo desta pasta na raiz do servidor.

As imagens e os projetos são processados no navegador. Não há API paga ou servidor de edição. Projetos salvos no navegador pertencem ao endereço em que foram criados; exporte-os no formato .lumen e importe na nova versão para transferi-los.

## Publicar no GitHub Pages
Crie um repositório público, envie os arquivos desta pasta e, em Settings > Pages, selecione Deploy from a branch, main, / (root), e Save.

## Edição inteligente
Ao importar uma fotografia, o editor detecta regiões automaticamente. A detecção online utiliza os modelos MediaPipe Face Landmarker e Image Segmenter (código e pesos públicos, sem cobrança por uso). As inferências são realizadas no navegador; somente código e pesos são obtidos dos servidores jsDelivr e Google, não as fotos. Sem conexão, a detecção local de cor e contraste é aproximada; confira as áreas destacadas antes de aplicar. A detecção pode falhar com rostos de perfil, pouca luz ou máscaras. O modo manual permanece disponível.

## Revelação profissional
O painel Revelar oferece histograma RGB e avisos de clipping, exposição, sombras, realces, brancos, pretos, temperatura, matiz, vivacidade, saturação, misturador HSL por oito cores, curva tonal, claridade, textura, nitidez, redução de ruído, vinheta e granulação. Os ajustes são não destrutivos e guardados nos projetos. A recuperação de luz estourada reduz a intensidade luminosa; não inventa informação que a câmera deixou de registrar.
