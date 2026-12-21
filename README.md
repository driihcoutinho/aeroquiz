# AeroQuiz - Aviation Quiz PWA

Progressive Web App (PWA) de quiz de aviação com 1.270 questões oficiais do CMS ANAC, especialmente desenvolvido para comissários de bordo.

| | |
|---|---|
| **Questões** | 1.270 extraídas de 4 documentos oficiais CMS ANAC |
| **Stack** | React 18 + TypeScript · Vite · TailwindCSS · Vitest |
| **Tipo** | Site estático, instalável no celular e funcional sem internet |
| **Rodar** | `npm install && npm run dev` |

## Por que existe

O AeroQuiz nasceu para uma pessoa muito especial para mim, que estava no processo seletivo de comissária de bordo da LATAM.

O material oficial do CMS ANAC são 1.281 questões espalhadas por quatro documentos DOCX, com os gabaritos em imagens separadas. Estudar assim significa alternar entre arquivos e conferir resposta por resposta, à mão. Em vez de imprimir tudo, escrevi um pipeline que lê os DOCX oficiais, separa enunciado e alternativas, cruza com os gabaritos e monta um quiz com correção instantânea e progresso salvo.

Ela não passou no processo. O aplicativo continuou de pé, e outros comissários passaram a usar para estudar, foi assim que o projeto virou um case que publiquei no LinkedIn.

## Como se usa

O uso real sempre foi estudar em intervalos curtos: na fila, no transporte, entre uma coisa e outra. O app é desenhado para isso.

1. **Escolha o módulo** e o tamanho da rodada: 10, 20 ou todas as questões.
2. **Responda.** O resultado e o botão de avançar ficam numa barra fixa embaixo, ao alcance do polegar.
3. **Saia quando quiser.** A rodada fica salva no aparelho por 7 dias e aparece como "Continuar rodada" na tela inicial.
4. **Revise os erros** no fim: cada questão errada aparece com a alternativa marcada e a certa.

O cronômetro (30 segundos por questão) é opcional e vem desligado.

### Instalar no celular

- **Android (Chrome):** menu, "Instalar app" ou "Adicionar à tela inicial".
- **iPhone (Safari):** botão de compartilhar, "Adicionar à Tela de Início".

Depois da primeira visita, o quiz inteiro funciona sem internet.

## Módulos

1. **GRUPO 1 - ESS** (391 questões): Emergência, Segurança e Sobrevivência
2. **GRUPO 2 - RPA** (329 questões): Regulamentação da Profissão de Aeronauta
3. **GRUPO 3 - PSS** (300 questões): Primeiros Socorros e Saúde
4. **GRUPO 4 - CGA** (250 questões): Conhecimentos Gerais de Aeronaves
5. **Quiz Misto**: questões de todos os grupos

## Por que é estático

A primeira versão tinha um servidor Express que guardava a sessão do quiz em memória. Isso funciona num servidor sempre ligado, mas não numa plataforma serverless: cada chamada pode cair numa instância diferente, e a sessão criada ao iniciar não existiria ao responder.

Como as questões já estão no código e a correção é uma comparação simples, toda a lógica foi para o navegador. O resultado é um site estático: sem servidor, sem custo de execução e funcionando offline.

A consequência aceita é que o gabarito vai junto no bundle. Para uma ferramenta de estudo isso não importa: quem abre o DevTools para ver a resposta só engana a si mesmo.

## Como rodar

Requer Node.js 18 ou superior.

```bash
npm install
npm run dev
```

| Comando | O que faz |
|---|---|
| `npm run dev` | Servidor de desenvolvimento do Vite |
| `npm test` | Testes da lógica do quiz e do progresso salvo (Vitest) |
| `npm run check` | Verificação de tipos |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve o build localmente, com service worker |

## Publicação

O repositório é publicado como projeto estático na Vercel. O `vercel.json` define o build (`npm run build`, saída em `dist/`) e serve o `sw.js` sem cache, para que uma versão nova do service worker seja vista na hora.

## Arquitetura

```
client/
  src/lib/quiz.ts        Montagem da rodada, correção e resumo (funções puras)
  src/lib/progresso.ts   Rodada e preferências no localStorage, com validação
  src/pages/             Home, Quiz, Results
  src/components/        BarraAcao, CircularTimer e componentes Shadcn/ui
  public/sw.js           Service worker: página da rede primeiro, assets do cache
shared/
  schema.ts              Módulos e tipo da questão
  data/                  1.270 questões e gabaritos já processados
scripts/                 Pipeline de extração dos DOCX oficiais da ANAC
```

O service worker busca a página na rede primeiro e guarda uma cópia para abrir offline. Os arquivos de `assets/` têm hash no nome e vêm do cache. Nada recarrega sozinho: uma versão nova vale na próxima abertura, nunca no meio de uma questão.

### O pipeline de extração

As questões não foram digitadas à mão. Os scripts em `scripts/` leem os DOCX oficiais da ANAC com `mammoth`, separam enunciado e alternativas por regex, cruzam com os gabaritos transcritos e rejeitam o que não bate. As 11 questões descartadas (de 1.281) tinham defeito de formatação no documento de origem: o parser prefere descartar a inserir questão com alternativa errada.

## Dados Oficiais

As questões foram extraídas de documentos oficiais ANAC:
- **Fonte**: Documentos DOCX oficiais CMS ANAC
- **Taxa de sucesso**: 99,1% (1.270/1.281 questões)
- **Pipeline**: Extração automatizada com mammoth + regex parser
- **Validação**: Gabaritos oficiais ANAC manualmente transcritos

**Breakdown por Módulo:**
- ESS: 391/399 (98,0%)
- RPA: 329/332 (99,1%)
- PSS: 300/300 (100%)
- CGA: 250/250 (100%)

## Design

Fundo azul-marinho (#192230), cartões em cinza-escuro e amarelo (#ffcd00) como destaque. Verde e vermelho só para certo e errado. Pensado primeiro para a tela do celular: conteúdo rolável entre um cabeçalho e uma barra de ação fixos, alvos de toque de pelo menos 48 px e respeito à área segura do iPhone.

## Licença

MIT

---

Feito para uma comissária estudar. Acabou servindo a outras.
