# Evidências de qualidade — PetConnect

## Escopo e método

Em 6 de dezembro de 2026, os cenários do MVP independente foram executados com Chromium headless e Playwright. O HTML foi carregado diretamente no documento de teste (sem acesso à rede). O ambiente de execução bloqueou a navegação por URL e por file://; foi utilizado um armazenamento local em memória para permitir as verificações de estado, sem alegar validação do armazenamento nativo do navegador. Os testes interagem com a interface real, seus elementos e formulários. O arquivo resultados.txt registra essa execução. Os scripts geram capturas de tela ao serem executados.

## Resultado observado

| Verificação | Resultado |
| --- | --- |
| Renderização da página inicial | OK |
| Pesquisa sem acentos e ordenação | OK |
| Favoritos e envio de candidatura | OK |
| Triagem, aprovação e bloqueio de reabertura | OK |
| Disponibilidade após aprovação | OK |
| Histórico de status e retorno ao adotante | OK |
| Largura de 390 px sem rolagem horizontal na home | OK |
| Ausência de erros JavaScript não tratados nos fluxos | OK |
| Prevenção de candidatura duplicada | OK |
| Cadastro de novo adotante e candidatura concorrente | OK |
| Encerramento automático de candidatura concorrente | OK |
| Cadastro e edição de animal | OK |
| Restauração do estado em nova página com armazenamento simulado | OK |

As 13 verificações acima são agrupamentos de asserções, não 13 suites independentes. Também foram executados os três testes da API HTTP (npm test em backend/), com três aprovações e zero falhas, usando repositório em memória.

## Reprodução

Com Python 3 e Node.js 22 instalados:

```bash
python -m pip install playwright
python -m playwright install chromium
python qa/test_jornada.py
python qa/test_regras.py
cd backend
npm test
```

Para usar um Chromium instalado localmente, defina CHROMIUM_PATH com o caminho do executável antes de executar os scripts.

## Limitações

O teste do MVP não representa um teste de integração Angular/MySQL. O build Angular, os containers e o MySQL real ainda devem ser executados e validados. O MVP independente é destinado exclusivamente à avaliação acadêmica e não deve receber informações pessoais reais. A autenticação local é simulada; a implementação da API usa hash scrypt com salt e sessões de servidor.
