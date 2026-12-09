# Banners de Site — KORAV

Pacote com **15 banners**: 5 variações da faixa de topo (1200 × 160) e 10 variações do carrossel (1200 × 400). Cada peça tem uma **chamada própria** e mostra uma estampa diferente, sempre vestida, com o modelo e o cenário no quadro — a arte aparece inteira, mas não é mais o único assunto.

## Arquivos finais

### Faixa de topo — 1200 × 160 px

| # | Arquivo | Estampa | Linha | Chamada |
| --- | --- | --- | --- | --- |
| 01 | `export/banner_faixa_baekho_1200x160.png` | BAEKHO | Celestial | O instinto veste. O resto é consequência. |
| 02 | `export/banner_faixa_mystique_1200x160.png` | MYSTIQUE | Virtual Muse | Ela não aparece. Ela se revela. |
| 03 | `export/banner_faixa_soulless_1200x160.png` | SOULLESS | Protocol | Sem alma, não. Sem freio. |
| 04 | `export/banner_faixa_rebellion_1200x160.png` | REBELLION | Brutalista | Não pede licença. Veste. |
| 05 | `export/banner_faixa_virtualmuse_1200x160.png` | VIRTUAL MUSE | Virtual Muse | A musa saiu da tela. Ficou a atitude. |

### Carrossel da home — 1200 × 400 px

| # | Arquivo | Estampa | Linha | Chamada |
| --- | --- | --- | --- | --- |
| 06 | `export/banner_400_tianlong_1200x400.png` | TIANLONG | Celestial | O dragão veste quem não abaixa a cabeça. |
| 07 | `export/banner_400_synthesis_1200x400.png` | SYNTHESIS | Protocol | Instinto em código. O resto é ruído. |
| 08 | `export/banner_400_vandal_1200x400.png` | VANDAL | Protocol | Identidade não se apaga. Se veste. |
| 09 | `export/banner_400_mystique_1200x400.png` | MYSTIQUE | Virtual Muse | O que você não mostra também diz muito. |
| 10 | `export/banner_400_soulless_1200x400.png` | SOULLESS | Protocol | Alma não se compra. Atitude, sim. |
| 11 | `export/banner_400_doom_1200x400.png` | DOOM | Verdant | Peso, cor e sentença. Vista o veredito. |
| 12 | `export/banner_400_rebellion_1200x400.png` | REBELLION | Brutalista | Não é sobre pertencer. É sobre não pedir permissão. |
| 13 | `export/banner_400_bellator_1200x400.png` | BELLATOR | Brutalista | A guerra é diária. A armadura também. |
| 14 | `export/banner_400_sthenos_1200x400.png` | STHENOS | Brutalista | Quem encara demais, congela. |
| 15 | `export/banner_400_virtualmuse_1200x400.png` | VIRTUAL MUSE | Virtual Muse | Vista a cultura que te formou. |

Fonte editável: `Banners_Site_KORAV.html` (abra no navegador; o botão “Tamanho real” mostra em 1200 px).

## Como usar a rotação

- Sorteie **1 das 5 faixas** e **1 dos 10 banners de 400** a cada carregamento.
- Evite repetir a mesma estampa na mesma página: os dois pools compartilham MYSTIQUE, SOULLESS, REBELLION e VIRTUAL MUSE.
- Se o site tiver um bloco fixo de 3 banners, trate os 10 arquivos de 400 como um pool e embaralhe a ordem.
- As peças foram pensadas para conviver: foto sempre à esquerda (ou à direita, na faixa), texto corrido no mesmo eixo, mesma altura de CTA.

## Copy

Todas as peças seguem a mesma estrutura:

- **Sobranome:** linha + ano (`Celestial · 2026`, `Protocol · Drop 2026`).
- **Chamada:** frase de 2 ou 3 linhas, em caixa alta, sobre identidade, peso e cultura de rua. Não é o nome da estampa.
- **Rodapé técnico:** estampa + produto (`TIANLONG · BOXY FIT · ALGODÃO 250 G/M²`). É o que identifica a peça na rotação.
- **CTA:** `Conheça a coleção →` nos banners de 400 e `Ver coleção →` nas faixas.

As chamadas não citam marca, personagem ou franquia. A referência cultural fica na estampa e no tom, não no texto — o que também protege a peça de associação indevida.

## Sistema de cor

Fundo sempre em KORAV Black `#181818`, texto em Static White `#F5F5F5` e CTA branco com texto preto.

O acento segue a linha da estampa, dentro da paleta oficial:

| Linha | Acento | Uso |
| --- | --- | --- |
| Celestial | Ouro `#C9A227` | régua e sobranome |
| Verdant | Verde `#2ECC40` | régua e sobranome |
| Brutalista | Ouro `#C9A227` | régua e sobranome |
| Protocol | Roxo `#6A0DAD` (texto em `#9B4DE0`) | régua e sobranome |
| Virtual Muse | Roxo `#6A0DAD` (texto em `#9B4DE0`) | régua e sobranome |

## Fotos e enquadramento

Todas as peças foram fotografadas vestidas. O critério é **gente + estampa**: a arte aparece inteira, com margem, e o modelo entra no quadro com cabeça, ombro e cenário. O zoom é mais aberto que na primeira versão.

- **Faixas (160 × 160):** recorte quadrado com ombro, braço e parte do cenário. Estampa inteira, sem corte. Imagens em 320 × 320 px.
- **Banners (300 × 400):** recorte 3:4 do modelo de costas ou de perfil, da cabeça ao quadril. Estampa inteira, com margem. Imagens em 600 × 800 px (2×).
- **TIANLONG:** entram os dois modelos do casal e o fundo de concreto; o dragão fica inteiro.
- **DOOM:** modelo de perfil, da cabeça à coxa, com o cenário visível.
- **VANDAL e BELLATOR:** a cabeça do modelo aparece; nos originais ela já está próxima do topo, então o topo do cabelo encosta no quadro.
- **MYSTIQUE, SOULLESS e STHENOS (400):** o recorte pega o modelo da nuca ao quadril; a estampa continua completa.
- **BAEKHO (faixa):** o quadrado inclui o segundo modelo do casal, à esquerda, porque os dois aparecem na foto original.

Originais em `Estampas/Linha Celestial/AF`, `Estampas/Linha Verdant/AF` e `Site/Catálogo/{Protocol,Brutalista,Virtual Muse}`.

## Antes de publicar

1. Trocar os `href="#"` dos CTAs pela URL real da coleção (o mesmo link serve para as 15 peças).
2. Conferir o `alt` de cada imagem no CMS — cada banner já tem descrição própria no HTML.
3. Servir os PNGs com cache versionado; se trocar um arquivo, renomeie ou adicione `?v=`.
4. Se quiser 2×, o mesmo HTML exporta em 2400 px de largura mudando `--window-size` e `--force-device-scale-factor`.

## Observação de IP

A estampa **DOOM** (Verdant) traz referência ao personagem Doctor Doom / Latveria. Nos banners ela aparece somente vestida, com dobra e perspectiva. Não ampliar, recortar ou isolar a arte em peças futuras. A mesma regra vale para STHENOS (Medusa) e BELLATOR: sempre vestidas, nunca em close plano que permita recorte.

## Reexportar

O HTML usa `?export=N`, de 1 a 15, na ordem das tabelas acima.

```powershell
$chrome = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$html = "H:\Meu Drive\1 - Projetos\1. Korav\04_Marketing_e_Vendas\Banners_Site\Banners_Site_KORAV.html"
$url = "file:///" + ($html -replace '\\','/')

# faixa
& $chrome --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
  --window-size=1200,160 --virtual-time-budget=9000 `
  --screenshot="export\banner_faixa_baekho_1200x160.png" "$url`?export=1"

# banner de 400
& $chrome --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 `
  --window-size=1200,400 --virtual-time-budget=9000 `
  --screenshot="export\banner_400_tianlong_1200x400.png" "$url`?export=6"
```

Repita trocando o índice e o nome do arquivo. O `?export=` só funciona abrindo o HTML direto no Chrome (o preview dentro do app remove a query string).
