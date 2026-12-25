# Bebê Brinca

App de brincadeiras para bebês de ~1 ano, feito para o Galaxy Tab S6 Lite (funciona em qualquer tablet/celular).
Funciona **sem internet** depois de instalado, em tela cheia e deitado (paisagem).

## Brincadeiras

| | Jogo | O que estimula |
|---|---|---|
| 🫧 | **Bolhas** — bolhas sobem devagar; tocar estoura (toque perto também vale) | coordenação olho-mão |
| 🎨 | **Pintar** — pintar com o dedo; as bolinhas de cor falam o nome da cor | cores, coordenação motora |
| 🎹 | **Música** — xilofone colorido; arrastar o dedo toca várias notas | causa e efeito, música |
| 💥 | **Derruba** — uma torre de cubinhos coloridos e um canhão: cada toque atira (a mira ajuda a acertar sempre) e os cubos voam. Derrubou tudo? Festa e uma torre nova aparece sozinha | causa e efeito, persistência, cores |

Não existe "errar": todo toque dá som, cor e animação.

## Para o adulto

- **Voltar ao menu:** segure a 🏠 (canto de cima) por ~2 segundos. Um toque rápido do bebê não sai do jogo.
- **Prender o bebê no app:** use o app Android (abaixo). Ao abrir, toque em confirmar no aviso de fixar o app; a barra de cima, o Início e os Recentes ficam bloqueados.
- **Sair do app Android:** no menu, segure o 🔒 por 3 segundos e responda a continha.
- **Voz em português:** o app usa a voz do próprio Android. Se não falar, vá em *Configurações → Gerenciamento geral → Saída de conversão de texto em voz*, escolha o mecanismo do Google e instale/baixe o idioma **Português (Brasil)**.
- Volume: a fala e os sons usam o volume de mídia do tablet.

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
