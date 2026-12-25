# Bebê Brinca

App de brincadeiras para bebês de ~1 ano, feito para o Galaxy Tab S6 Lite (funciona em qualquer tablet/celular).
Funciona **sem internet** depois de instalado, em tela cheia e deitado (paisagem).

## Brincadeiras

| | Jogo | O que estimula |
|---|---|---|
| 🐠 | **Bolhas** — aquário vivo: cada bolha solta um peixinho, os peixes seguem o dedo e dão cambalhota. A cada 12 bolhas passa uma baleia | coordenação olho-mão |
| 🎨 | **Pintar** — 8 desenhos para colorir e uma folha livre. A tinta não sai da linha e a parte se completa sozinha | cores, coordenação motora |
| 🎹 | **Música** — piano com um coral de bichinhos; piano, sino ou violão. Na ⭐, qualquer toque toca a próxima nota de uma musiquinha | causa e efeito, música |
| 💥 | **Derruba** — 6 construções que quebram de verdade, com canhão, bomba e um dinossauro que pisa em tudo | causa e efeito, persistência |

Não existe "errar": todo toque dá som, cor e animação.

## Para o adulto

- **Voltar ao menu:** segure a 🏠 (canto de cima) por ~2 segundos. Um toque rápido do bebê não sai do jogo.
- **Prender o bebê no app:** use o app Android (abaixo). Ao abrir, toque em confirmar no aviso de fixar o app; a barra de cima, o Início e os Recentes ficam bloqueados.
- **Sair do app Android:** no menu, segure o 🔒 por 3 segundos e responda a continha.
- Volume: os sons usam o volume de mídia do tablet.

## App Android (recomendado no tablet)

Fica em [android/](android/). É o mesmo jogo dentro de um app de verdade: sem internet, sem navegador e com a tela travada.

```bash
cd android
./gradlew assembleRelease   # gera app/build/outputs/apk/release/app-release.apk
```

Precisa do Android SDK (plataforma 35) e do JDK 17 ou mais novo. Para assinar com a chave definitiva, defina `BEBE_KEYSTORE` (caminho do arquivo) e `BEBE_KEYSTORE_SENHA`. O tablet só aceita atualizar por cima se a chave for a mesma. A cada versão nova, aumente o `versionCode` em `android/app/build.gradle`.

## Versão site

Funciona, mas não trava a tela.

1. No tablet, abra **https://otvoiski.github.io/bebe-brinca/** no **Chrome**.
2. Menu ⋮ → **Instalar app** (ou "Adicionar à tela inicial").

## Testar no computador

```bash
python3 -m http.server 8765
```

Depois abra http://localhost:8765.

## Bibliotecas

- [Matter.js](https://brm.io/matter-js/) 0.20.0 (física do jogo Derruba) — licença MIT, em [lib/](lib/).

## Atualizações

No site, ao abrir com internet, o app baixa a versão nova em segundo plano; a mudança aparece na próxima vez que for aberto. O app Android só muda instalando um APK novo.
