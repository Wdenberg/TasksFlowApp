Você é um engenheiro sênior especializado em React Native, Expo, TypeScript e Expo Router.

Analise este projeto inteiro de forma cuidadosa e sistemática. NÃO faça alterações imediatamente. Primeiro faça uma auditoria completa do código e identifique erros, bugs, problemas de arquitetura, incompatibilidades de dependências e possíveis problemas de build/runtime.

Contexto do projeto:

- Nome: taskflow-app
- Expo: ~57.0.12
- React Native: 0.86.2
- React: 19.2.3
- Expo Router: ~57.0.12
- TypeScript: ~6.0.3
- Zustand: ^5.0.15
- Axios: ^1.19.0
- expo-secure-store: ~57.0.1
- @react-native-community/datetimepicker: 9.1.0

Objetivos da auditoria:

1. Analise toda a estrutura do projeto.
2. Encontre erros de TypeScript.
3. Encontre imports incorretos, arquivos inexistentes e caminhos quebrados.
4. Verifique problemas de navegação e configuração do Expo Router.
5. Verifique incompatibilidades entre Expo, React Native, React e as bibliotecas instaladas.
6. Verifique APIs/dependências usadas de maneira incompatível com as versões instaladas.
7. Procure problemas que possam causar crash no Android, iOS ou Web.
8. Procure problemas de estado global, especialmente relacionados ao Zustand.
9. Analise chamadas HTTP com Axios, tratamento de erros, timeouts e configuração de API.
10. Verifique armazenamento com expo-secure-store e possíveis problemas de segurança.
11. Procure problemas de gerenciamento de estado, race conditions e efeitos colaterais.
12. Procure problemas de async/await, Promises e useEffect.
13. Verifique possíveis memory leaks.
14. Analise componentes React Native procurando renderizações desnecessárias.
15. Procure problemas de performance.
16. Verifique Safe Area, StatusBar, teclado, dimensões e comportamento em diferentes telas.
17. Verifique DateTimePicker e tratamento de datas/timezones.
18. Procure problemas específicos de Android.
19. Procure problemas específicos de iOS.
20. Verifique problemas de acessibilidade.
21. Verifique possíveis vulnerabilidades ou exposição de dados sensíveis.
22. Verifique configurações de app.json/app.config, tsconfig, package.json e demais arquivos de configuração.
23. Verifique se existem dependências desnecessárias, duplicadas ou incompatíveis.
24. Verifique se os scripts do package.json estão adequados.
25. Procure erros que só apareceriam em produção, mesmo que o projeto aparentemente funcione no desenvolvimento.

IMPORTANTE:

- Não invente problemas.
- Diferencie problemas confirmados de possíveis problemas.
- Sempre mostre o arquivo e, quando possível, a linha ou trecho responsável.
- Explique por que cada problema acontece.
- Informe a gravidade: CRÍTICO, ALTO, MÉDIO ou BAIXO.
- Explique o impacto do problema.
- Para cada problema, apresente uma correção concreta.
- Não faça upgrade de dependências apenas por fazer. Antes de sugerir atualização, verifique se ela é realmente necessária e compatível com Expo 57.
- Não substitua bibliotecas sem justificar.
- Preserve a arquitetura atual quando ela estiver adequada.
- Evite refatorações grandes que não sejam necessárias para corrigir problemas reais.

Depois da análise, apresente um relatório neste formato:

# AUDITORIA DO PROJETO

## 1. Resumo geral

Informe se o projeto parece saudável e quais são os principais problemas encontrados.

## 2. Erros críticos

Liste somente problemas que podem impedir o app de funcionar, causar crash ou comprometer seriamente a aplicação.

Para cada erro:

- Gravidade:
- Arquivo:
- Linha/trecho:
- Problema:
- Causa:
- Impacto:
- Correção recomendada:

## 3. Erros de TypeScript

Liste todos os erros encontrados e como corrigi-los.

## 4. Problemas de Expo / React Native

Verifique especificamente compatibilidade entre:
Expo 57
React Native 0.86.2
React 19.2.3
Expo Router 57
demais pacotes Expo.

## 5. Problemas de navegação

Analise completamente o Expo Router e a estrutura da pasta `app`.

## 6. Problemas de estado

Analise Zustand, hooks, Context/API de estado e persistência.

## 7. Problemas de API

Analise Axios, autenticação, tratamento de erros, URLs, interceptors, timeout e estados de loading.

## 8. Segurança

Procure tokens, senhas, chaves, dados sensíveis e armazenamento inadequado.

NUNCA exponha ou reproduza credenciais reais encontradas no projeto. Apenas informe que existe um segredo e indique o arquivo/localização.

## 9. Performance

Liste gargalos e renderizações desnecessárias.

## 10. Android / iOS / Web

Separe problemas específicos de cada plataforma.

## 11. Dependências

Informe quais dependências parecem incompatíveis, desnecessárias ou problemáticas.

## 12. Plano de correção

Crie uma ordem de prioridade:

1. Corrigir primeiro
2. Corrigir depois
3. Melhorias recomendadas
4. Melhorias opcionais

SOMENTE DEPOIS DE FINALIZAR A AUDITORIA:

Se existirem correções claras e seguras, aplique-as diretamente no projeto.

Antes de alterar cada arquivo, explique brevemente o que será alterado.

Depois das alterações:

1. Execute o typecheck.
2. Execute o lint, se existir.
3. Execute testes, se existirem.
4. Execute o comando apropriado para verificar o projeto Expo.
5. Verifique se existem novos erros após as alterações.
6. Revise o diff das alterações.
7. Não considere uma correção concluída apenas porque o código compila.

No final, apresente:

# CORREÇÕES REALIZADAS

Para cada alteração:

- Arquivo:
- Problema corrigido:
- Alteração realizada:
- Motivo:
- Resultado da validação:

# PROBLEMAS QUE PERMANECEM

Liste qualquer problema que não pôde ser corrigido automaticamente e explique exatamente o que precisa ser feito.

REGRA PRINCIPAL:

Não tente apenas "fazer o projeto funcionar". Quero uma auditoria técnica real. Procure problemas silenciosos, bugs futuros, incompatibilidades de versão, problemas de arquitetura, segurança e performance.

Analise o código existente antes de tomar decisões e mantenha as alterações mínimas, justificadas e compatíveis com a stack atual.
