# Do computador para o celular: o app instalável

Existem três jeitos de ver o Daily Hero no celular, do mais rápido ao de verdade:

| Jeito | Precisa de | Para que serve |
|---|---|---|
| **Expo Go** | nada além do app Expo Go | Testar hoje, no seu celular, enquanto programa. Passo a passo no `README.md` ("Como rodar no seu celular"). |
| **APK (Android)** | conta gratuita na Expo | Um app instalável de verdade, para mandar para as famílias do beta que usam Android. |
| **TestFlight (iPhone)** | Apple Developer (US$ 99 por ano) | O mesmo para quem usa iPhone. É também o caminho para a App Store. |

## Identidade do app (já configurada no `app.json`)

- Nome: **Daily Hero**
- Identificador no iPhone e no Android: **`br.com.dailyhero.app`**. É como as lojas reconhecem o app. Depois da primeira publicação ele **não muda mais**.
- Só celular por enquanto (`supportsTablet: false`). Assim a App Store não pede fotos de iPad no lançamento.
- As telas de teste do Perfil ("Vitrine dos jogos", "Ver a tela de erro"…) só aparecem no modo de desenvolvimento. No app instalável elas somem.

## As chaves do Supabase no app instalável

O `.env` com as chaves **não vai para o GitHub** (está no `.gitignore`). Para o app instalável já sair ligado à nuvem, o arquivo `.easignore` deixa o `.env` subir **só para o build da Expo**. As duas chaves são públicas (a URL e a chave `publishable`), então não há risco.

Antes de gerar o app, confira se o `.env` existe na pasta do projeto, com as duas linhas preenchidas (modelo em `.env.example`).

## Gerar o APK para Android (uma vez por versão)

No terminal, dentro da pasta do projeto:

```bash
git pull                       # pega a versão mais nova do main
npm install
npx eas-cli login              # você digita o seu usuário e senha da Expo
npx eas-cli init               # só na primeira vez: liga o projeto à sua conta
npx eas-cli build -p android --profile preview
```

- O `init` escreve um `projectId` no `app.json`. Faça commit dessa mudança.
- O build roda na nuvem da Expo e leva de 15 a 20 minutos. No fim aparece um link e um QR code para baixar o `.apk`.
- No Android, abra o link, baixe e instale. Se o celular pedir, permita "instalar apps desta fonte".

## iPhone (quando tiver a conta Apple Developer)

```bash
npx eas-cli build -p ios --profile production
npx eas-cli submit -p ios      # manda para o TestFlight
```

No TestFlight você convida as famílias do beta pelo e-mail. Elas instalam o app TestFlight e recebem o Daily Hero por ali.

## O que testar no celular de verdade

- [ ] Abrir, fechar e abrir de novo: continua de onde parou?
- [ ] Criar o PIN dos adultos e entrar no modo criança
- [ ] Fazer uma lição inteira: casa, tarefa, jogos e fim
- [ ] Narração: a voz sai no idioma escolhido?
- [ ] Ligar o "reduzir movimento" do celular: as animações param?
- [ ] Num Android simples: a casa 3D fica fluida?
- [ ] Sem internet: a lição funciona e as atividades sobem depois?
- [ ] Relatório e PDF na área dos pais
- [ ] Excluir conta (Perfil › Excluir conta) com uma conta de teste
