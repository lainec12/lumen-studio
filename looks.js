/* Biblioteca original de tratamentos locais. Valores são ajustes relativos ao original. */
"use strict";
const FILTER_LIBRARY = [
["Essenciais",[
["Original",100,100,100,0,0,0],["Cinema",94,125,82,0,12,0],["Retrô",105,90,68,0,43,0],["P&B",100,112,100,0,0,100],["Frio",105,105,83,12,0,0],["Quente",105,100,137,0,24,0],["Sonho",116,78,112,0,15,0],["Vibrante",100,113,155,0,0,0],["Matte",109,78,82,0,0,0],["Noturno",70,135,77,12,0,0],["Lavanda",110,95,90,22,0,0],["Solar",123,100,121,0,8,0]]],
["Retrato e beleza",[
["Pele natural",106,94,94,0,4,0],["Luz de estúdio",114,102,93,0,3,0],["Pêssego delicado",112,88,95,-7,12,0],["Editorial suave",105,88,75,1,9,0],["Golden portrait",109,108,107,-4,18,0],["Luz de janela",118,83,90,0,4,0],["Glow sutil",115,90,106,-3,7,0],["Retrato fosco",106,76,85,0,10,0],["Frio elegante",104,110,76,8,0,0],["Pele luminosa",121,94,84,-2,6,0]]],
["Cinema",[
["Drama",89,145,72,0,5,0],["Teal & âmbar",99,130,136,9,9,0],["Noir moderno",87,150,100,0,0,100],["Cinema dourado",104,117,93,-5,20,0],["Thriller azul",83,137,78,20,0,0],["Filme indie",103,87,71,-6,18,0],["Épico",86,142,119,-4,10,0],["Azul da madrugada",79,114,93,28,0,0],["Cena dramática",95,149,65,-8,11,0],["Cinema pastel",112,83,103,4,9,0]]],
["Filme e vintage",[
["Filme 35mm",109,106,87,-3,14,0],["Instantâneo",118,84,75,-5,22,0],["Anos 70",105,79,115,-12,36,0],["Anos 80",108,107,143,10,8,0],["Anos 90",101,116,85,-5,13,0],["Nostalgia",112,74,66,0,42,0],["Filme dourado",105,116,124,-2,16,0],["Filme desbotado",119,69,76,0,27,0],["Álbum antigo",100,88,47,0,70,0],["Postal vintage",117,91,100,-7,32,0]]],
["Preto e branco",[
["P&B clássico",100,105,100,0,0,100],["P&B alto contraste",101,156,100,0,0,100],["P&B suave",117,70,100,0,0,100],["Monocromático editorial",96,128,100,0,0,100],["Prata",122,106,100,0,0,100],["Carvão",78,135,100,0,0,100],["Grafite",94,88,100,0,0,100],["Sépia antigo",103,98,55,0,100,80],["P&B analógico",110,90,100,0,0,100],["Sombra profunda",83,170,100,0,0,100]]],
["Natureza e viagem",[
["Verde floresta",95,112,136,8,3,0],["Oceano",107,119,135,10,0,0],["Praia ensolarada",118,105,136,-4,12,0],["Montanha",102,127,103,0,0,0],["Deserto",105,122,86,-12,33,0],["Outono",104,112,145,-18,23,0],["Primavera",115,91,147,1,3,0],["Chuva",91,118,61,7,0,0],["Névoa",120,74,68,6,2,0],["Jardim tropical",104,105,175,3,3,0]]],
["Luz e tons pastel",[
["Algodão doce",121,75,109,-12,7,0],["Creme",118,83,73,-4,21,0],["Champanhe",116,88,83,0,25,0],["Rosa antigo",112,84,64,-15,13,0],["Menta",114,80,85,15,0,0],["Pôr do sol",108,106,149,-14,25,0],["Aurora",119,94,141,10,9,0],["Luz branca",132,79,68,0,0,0],["Céu lilás",113,87,101,28,2,0],["Sorvete",124,72,121,7,6,0]]],
["Urbano e noite",[
["Asfalto",88,128,60,0,0,0],["Cidade neon",86,148,185,20,0,0],["Luzes da cidade",98,139,154,-9,7,0],["Noite azul",72,143,115,26,0,0],["Rua molhada",93,136,79,6,0,0],["Concreto",106,124,45,0,0,0],["Cyber",93,155,184,-24,0,0],["Metrópole",99,132,99,4,4,0],["After hours",77,116,131,-21,0,0],["Bar noturno",84,121,119,-8,27,0]]],
["Comida e produtos",[
["Menu fresco",112,111,134,-2,3,0],["Café quente",101,115,98,-4,26,0],["Doce confeitaria",118,90,126,-3,7,0],["Luxo dourado",91,141,86,0,26,0],["Catálogo clean",121,106,90,0,0,0],["Produto clássico",106,121,102,0,0,0],["Brunch",114,96,116,-6,11,0],["Mesa rústica",99,111,75,0,39,0],["Gastronomia viva",110,120,165,-7,6,0],["Loja minimalista",114,91,66,0,5,0]]],
["Arte e fantasia",[
["Pop art",110,145,200,-25,0,0],["Fúcsia",107,122,158,-65,5,0],["Turquesa",110,114,151,65,0,0],["Psicodélico",104,135,230,90,0,0],["Arco-íris",112,106,178,130,0,0],["Azul profundo",84,125,129,45,0,0],["Vermelho dramático",92,142,151,-42,14,0],["Verde fantasia",111,123,178,38,0,0],["Dourado mágico",119,104,140,-16,45,0],["Mundo lilás",111,109,143,58,0,0]]],
["Foto profissional",[
["Contraste preciso",105,119,98,0,0,0],["Clareza",107,132,108,0,0,0],["Luz controlada",96,112,90,0,0,0],["Cores reais",103,104,107,0,0,0],["Recuperar contraste",98,143,89,0,0,0],["Sombras abertas",119,82,93,0,0,0],["Alta exposição",129,94,92,0,0,0],["Subexposição criativa",76,112,108,0,0,0],["Suavidade neutra",107,85,87,0,0,0],["Cores suaves",103,107,115,0,0,0]]]
].flatMap(([category,items])=>items.map(([name,brightness,contrast,saturate,hue,sepia,grayscale])=>({id:name,category,name,adj:{brightness,contrast,saturate,hue,sepia,grayscale,blur:0}})));

const EDIT_LIBRARY = [
["Retrato",[
["Luz de revista","Pele luminosa e luz neutra", [114,95,91,0,4,0], {glow:18,vignette:8}],
["Editorial de moda","Contraste sofisticado e acabamento fosco", [99,125,67,-3,12,0], {grain:16,vignette:21}],
["Soft glam","Tons cremosos e brilho difuso", [119,82,89,-5,9,0], {glow:45,tint:"#ffd2c0",tintAmount:12}],
["Estúdio luxuoso","Sombras profundas e luz quente", [93,133,85,0,18,0], {vignette:38,tint:"#f4c790",tintAmount:14}],
["Luz da manhã","Realces delicados e tons de pêssego", [116,86,104,-5,10,0], {glow:26,leak:22,tint:"#ffd7b4",tintAmount:10}],
["Beauty clean","Luz clara e cores naturais", [116,99,94,0,0,0], {glow:12, vignette:5}]]],
["Cinema",[
["Cena de filme","Contraste, vinheta e granulação", [94,133,78,5,8,0], {grain:22,vignette:36,bars:8}],
["Golden hour","Luz dourada cinematográfica", [108,114,116,-5,22,0], {leak:38,tint:"#f7b057",tintAmount:14,glow:15}],
["Noir clássico","Preto e branco com sombras intensas", [88,151,100,0,0,100], {grain:30,vignette:50,bars:7}],
["Noite elétrica","Sombras azuladas e luz rosa", [80,145,151,16,0,0], {vignette:20,tint:"#6949a0",tintAmount:18,leak:25}],
["Filme independente","Estética desaturada e analógica", [108,86,72,-4,14,0], {grain:26,fade:13,vignette:19}],
["Thriller","Sombras fechadas e tom frio", [83,146,69,17,0,0], {vignette:48,tint:"#677f9f",tintAmount:20,bars:7}]]],
["Analógico",[
["Filme 35 mm","Grão fino, cores quentes e vinheta", [107,106,96,-3,15,0], {grain:35,vignette:25,leak:10}],
["Polaroid","Fotografia instantânea com borda branca", [111,84,77,-4,19,0], {grain:23,fade:12,border:9,leak:16}],
["Descartável","Flash, grão e vazamento de luz", [115,118,93,-3,11,0], {grain:42,leak:43,vignette:34}],
["Álbum de família","Tons envelhecidos e bordas suaves", [110,83,65,0,40,0], {grain:25,fade:18,vignette:20,border:4}],
["Câmera antiga","Sépia, vinheta e textura", [101,99,54,0,82,25], {grain:42,vignette:45,fade:8}],
["VHS retrô","Cor saturada, ruído e linhas de vídeo", [99,112,143,12,2,0], {grain:34,scanlines:36,tint:"#8571d7",tintAmount:10}]]],
["Estética",[
["Dreamcore","Glow difuso e tons lavanda", [121,77,111,19,3,0], {glow:48,tint:"#c6adf6",tintAmount:23,fade:11}],
["Vintage rosa","Rosa delicado, grão e acabamento matte", [112,82,80,-14,12,0], {grain:18,fade:16,tint:"#e9b4b9",tintAmount:18}],
["Coquette","Luz suave e beleza romântica", [121,83,103,-9,10,0], {glow:35,tint:"#f8b8ce",tintAmount:24,border:3}],
["Clean girl","Clareza natural com realce suave", [116,92,86,0,6,0], {glow:13,fade:5}],
["Old money","Elegância clássica em tons neutros", [101,119,71,0,16,0], {vignette:24,grain:9,tint:"#a98b60",tintAmount:10}],
["Dark academia","Sépia, sombras e atmosfera antiga", [87,129,72,-4,46,0], {grain:27,vignette:43,fade:7}]]],
["Paisagem",[
["Verão tropical","Cores vivas e luz solar", [116,110,160,-1,7,0], {glow:14,leak:20}],
["Montanha épica","Contraste e profundidade", [97,135,113,4,0,0], {vignette:28,tint:"#90a7c8",tintAmount:8}],
["Cartão postal","Enquadramento claro, quente e vibrante", [115,103,131,-5,17,0], {border:5,grain:12,glow:7}],
["Oceano azul","Tons azuis intensos e contraste suave", [109,107,139,19,0,0], {tint:"#4a9ac0",tintAmount:17,glow:7}],
["Floresta encantada","Verde rico, sombras e névoa", [95,119,143,9,6,0], {vignette:31,glow:19,tint:"#7d9b71",tintAmount:12}],
["Pôr do sol","Raios quentes e cor dourada", [108,114,146,-16,23,0], {leak:47,glow:22,tint:"#f38f48",tintAmount:16}]]],
["Criativo",[
["Holográfico","Tons lavanda e brilho colorido", [110,105,148,44,0,0], {tint:"#a087ea",tintAmount:24,glow:30,leak:20}],
["Cyberpunk","Neon, contraste e textura digital", [87,148,196,25,0,0], {scanlines:20,tint:"#b05ed1",tintAmount:18,leak:30}],
["Cartaz pop","Saturação extrema e contorno limpo", [112,153,220,-19,0,0], {border:4,fade:5}],
["Retrato de prata","P&B polido, textura e luz difusa", [117,118,100,0,0,100], {grain:14,glow:18,vignette:15}],
["Papel artesanal","Desbotamento suave e granulação", [110,74,68,0,35,0], {grain:38,fade:20,border:4}],
["Sol de verão","Vazamento de luz e toque vintage", [118,93,137,-8,16,0], {leak:50,grain:15,glow:16}]]]
].flatMap(([category,items])=>items.map(([name,description,[brightness,contrast,saturate,hue,sepia,grayscale],effects])=>({id:name,category,name,description,adj:{brightness,contrast,saturate,hue,sepia,grayscale,blur:0},effects})));
const COMPOSITION_LIBRARY = [
 {name:"Polaroid clássico",desc:"Foto instantânea, legenda e moldura creme",w:1080,h:1350,bg:"#f3eee5",accent:"#332b27",photo:[.085,.075,.83,.70],title:[.5,.855,.84,.056,"Memórias favoritas","Georgia"],subtitle:[.5,.92,.82,.023,"Um instante para guardar","Courier New"],frame:true},
 {name:"Capa editorial",desc:"Capa vertical com título elegante",w:1080,h:1350,bg:"#e9e3d8",accent:"#292827",photo:[.075,.17,.85,.64],title:[.5,.09,.86,.078,"A ESSÊNCIA","Georgia"],subtitle:[.5,.89,.86,.023,"ESTÚDIO • EDIÇÃO ESPECIAL","Arial"]},
 {name:"Story minimal",desc:"Composição vertical de redes sociais",w:1080,h:1920,bg:"#dbd6e8",accent:"#352d45",photo:[.075,.16,.85,.64],title:[.5,.08,.9,.061,"SEU MOMENTO","Arial"],subtitle:[.5,.88,.86,.027,"Uma história em fotografias","Georgia"]},
 {name:"Cinema widescreen",desc:"Pôster horizontal escuro e dramático",w:1920,h:1080,bg:"#17181d",accent:"#f4eddf",photo:[.035,.055,.93,.70],title:[.5,.835,.88,.07,"UMA HISTÓRIA","Impact"],subtitle:[.5,.925,.88,.023,"Uma imagem. Um capítulo.","Arial"]},
 {name:"Postal de viagem",desc:"Cartão postal com borda e faixa de texto",w:1600,h:1000,bg:"#f0d6b2",accent:"#573b2a",photo:[.045,.06,.91,.65],title:[.5,.795,.9,.07,"SAUDAÇÕES","Georgia"],subtitle:[.5,.91,.9,.028,"De algum lugar inesquecível","Courier New"]},
 {name:"Quadrado clean",desc:"Foto central e tipografia discreta",w:1080,h:1080,bg:"#f2f4f1",accent:"#29342f",photo:[.08,.08,.84,.72],title:[.5,.882,.84,.045,"SEU INSTANTE","Arial"],subtitle:[.5,.94,.84,.021,"Simples e especial","Arial"]},
 {name:"Álbum vintage",desc:"Papel quente e uma fotografia de memória",w:1200,h:1500,bg:"#ccb79b",accent:"#502e20",photo:[.11,.12,.78,.64],title:[.5,.84,.84,.057,"Nossas memórias","Georgia"],subtitle:[.5,.92,.84,.022,"COLEÇÃO DE MOMENTOS","Courier New"],frame:true},
 {name:"Foto romântica",desc:"Fundo rosa suave e legenda delicada",w:1080,h:1350,bg:"#f2dce4",accent:"#783a58",photo:[.09,.17,.82,.65],title:[.5,.092,.90,.052,"Com carinho","Georgia"],subtitle:[.5,.907,.90,.025,"Para sempre em meu coração","Georgia"],frame:true},
 {name:"Capa de música",desc:"Composição quadrada, gráfica e moderna",w:1400,h:1400,bg:"#242138",accent:"#d7c9fc",photo:[.08,.08,.84,.68],title:[.5,.84,.88,.067,"SEU ÁLBUM","Impact"],subtitle:[.5,.94,.88,.024,"ARTISTA • FAIXA 01","Arial"]},
 {name:"Fotografia premium",desc:"Moldura escura e apresentação refinada",w:1200,h:1500,bg:"#282824",accent:"#e4d2a4",photo:[.09,.15,.82,.67],title:[.5,.08,.88,.048,"PORTFÓLIO","Georgia"],subtitle:[.5,.905,.86,.023,"FOTOGRAFIA CONTEMPORÂNEA","Arial"],frame:true},
 {name:"Cartão de aniversário",desc:"Cartão alegre com título comemorativo",w:1080,h:1350,bg:"#f4d4a5",accent:"#6d3e42",photo:[.095,.20,.81,.58],title:[.5,.11,.9,.064,"FELIZ ANIVERSÁRIO","Arial"],subtitle:[.5,.88,.9,.025,"Que seu dia seja incrível!","Georgia"],frame:true},
 {name:"Revista anos 90",desc:"Design retrô, contraste e tipografia forte",w:1080,h:1350,bg:"#d3d79b",accent:"#352f32",photo:[.065,.19,.87,.65],title:[.5,.082,.9,.085,"RETRO CLUB","Impact"],subtitle:[.5,.91,.9,.024,"EDIÇÃO DE COLECIONADOR","Courier New"]}
];
