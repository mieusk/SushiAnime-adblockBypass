# SushiAnimes Anti-Anti-AdBlock

Userscript para **Tampermonkey** destinado a remover, no lado do cliente, o detector anti-adblock carregado pelo domínio `sushianimes.com.br`, especificamente o arquivo:

```text
/app/theme/assets/js/oksua-v3.js
```

## Visão geral

O script original implementa mecanismos periódicos de detecção de bloqueadores de anúncios e, quando identifica sinais suficientes de bloqueio, exibe um modal identificado por `#antiAdBlock`, além de bloquear a rolagem da página por meio da alteração da propriedade `overflow`.

Este userscript atua em tempo de execução para:

* impedir a execução do arquivo `oksua-v3.js`, quando interceptável pelo navegador;
* bloquear rotinas internas de verificação recorrente;
* impedir a ativação do teste lazy associado ao evento de rolagem;
* remover o modal anti-adblock caso já tenha sido inserido no DOM;
* restaurar a rolagem da página;
* remover o objeto global de relatório produzido pelo detector.

## Requisitos

* Navegador com suporte ao Tampermonkey;
* Extensão Tampermonkey instalada e habilitada;
* Permissão para execução de userscripts em `sushianimes.com.br`.

## Instalação

1. Instale a extensão **Tampermonkey** no navegador.
2. Abra o painel da extensão.
3. Selecione a opção para criar um novo script.
4. Remova o conteúdo padrão do editor.
5. Cole o código do userscript.
6. Salve o script.
7. Acesse ou recarregue uma página de `sushianimes.com.br`.

## Compatibilidade

### Firefox

O Firefox pode oferecer maior efetividade para a estratégia baseada em:

```javascript
beforescriptexecute
```

Nesse cenário, o arquivo detector pode ser interrompido antes de sua execução.

### Navegadores baseados em Chromium

Em navegadores como Chrome, Chromium, Edge, Brave e Opera, a interceptação prévia por `beforescriptexecute` pode não funcionar.

Nesses navegadores, permanecem ativas as camadas adicionais:

* ocultação do modal;
* desbloqueio de rolagem;
* interceptação de timers;
* bloqueio do listener de rolagem;
* monitoramento por `MutationObserver`.

## Limitações técnicas

Este userscript foi desenvolvido com base na estrutura atual do arquivo `oksua-v3.js`.

Alterações futuras no site podem exigir atualização caso ocorram mudanças em:

* nome ou caminho do arquivo detector;
* identificador do modal;
* nomes das funções internas;
* método de detecção;
* eventos utilizados;
* forma de carregamento dos scripts;
* estrutura do DOM.

Além disso, a inspeção textual de callbacks utilizados em timers depende da preservação dos nomes ou do conteúdo das funções pelo código original. Minificação, empacotamento adicional ou ofuscação podem reduzir a eficácia dessa técnica.

## Manutenção

Caso o detector seja renomeado, atualize a constante:

```javascript
const DETECTOR_SCRIPT = /\/oksua-v3\.js(?:[?#]|$)/i;
```

Caso o modal passe a utilizar outro seletor, atualize:

```javascript
const MODAL_SELECTOR = '#antiAdBlock';
```

Caso novas funções sejam utilizadas para realizar verificações, amplie a expressão utilizada na interceptação de callbacks:

```javascript
/runFullCheck|runDomCheck|runExternalCheck|runLazyExternalCheck/
```

## Estrutura resumida do fluxo

```text
Página inicia carregamento
        │
        ▼
Tampermonkey executa em document-start
        │
        ├── Injeta CSS para ocultar modal e restaurar scroll
        │
        ├── Intercepta tentativa de execução de oksua-v3.js
        │
        ├── Intercepta timers relacionados às checagens
        │
        ├── Impede listener lazy de scroll
        │
        ├── Escuta eventos de relatório anti-adblock
        │
        └── Observa alterações futuras no DOM
                    │
                    ▼
        Modal removido / rolagem restaurada
```

## Aviso de uso

Este projeto modifica localmente o comportamento de uma página no navegador do usuário. O código não altera arquivos no servidor, não acessa contas e não realiza requisições administrativas.

O uso deve respeitar os termos aplicáveis ao serviço acessado e a legislação pertinente.

## Licença

Uso pessoal e educacional. Adapte e distribua somente sob sua própria responsabilidade.
