# PetConnect — Guia de avaliação do MVP

**Projeto Integrador III | Análise e Desenvolvimento de Sistemas | UniCEUB, 2026**  
João Guilherme Lima Bento

## Objetivo

Centralizar a descoberta de animais disponíveis, as candidaturas de adoção e a análise das solicitações pelas organizações responsáveis, sem substituir a avaliação da instituição de proteção animal.

## Acesso ao MVP

- [Abrir o aplicativo pelo GitHub Pages](https://jglimabento.github.io/petconnect/) (se a hospedagem estiver ativa).
- Alternativamente, baixe [docs/index.html](docs/index.html) e abra no Chrome ou Edge. Não é necessário instalar dependências.

O MVP interativo possui seis perfis iniciais de animais, autenticação simulada, interface responsiva e armazenamento local no navegador. Utilize exclusivamente dados fictícios.

| Perfil | E-mail | Senha de exemplo |
| --- | --- | --- |
| Adotante | adotante@petconnect.demo | Demo123! |
| Organização | ong@petconnect.demo | Demo123! |

O menu **Perfis** permite alternar entre as contas sem digitar credenciais.

## Cenário principal de aceite

1. Acesse o perfil de adotante pelo menu **Perfis**.
2. Abra **Encontrar pet**, filtre os animais e selecione Luna.
3. Adicione Luna aos favoritos e escolha **Quero adotar**.
4. Preencha o formulário com dados fictícios ou utilize o preenchimento de exemplo; envie a candidatura.
5. Confira o status **Pendente** em **Minhas solicitações**.
6. Alterne para o perfil da ONG e abra **Candidaturas**. Avalie a solicitação, registre uma observação e salve a decisão como **Aprovada**.
7. Confira o status **Em adoção** em **Animais** e verifique que Luna não está mais disponível para novas candidaturas.
8. Retorne ao perfil do adotante e confira o histórico e o retorno da organização.

O botão **Restaurar dados de exemplo**, no rodapé, reinicia o cenário mediante confirmação e apaga apenas as alterações locais da PetConnect.

## Requisitos funcionais e critérios de aceite

| ID | Requisito | Critério de aceite no MVP |
| --- | --- | --- |
| RF01 | Cadastro e acesso | Criar conta, entrar, sair e alternar perfis de avaliação |
| RF02 | Catálogo | Pesquisar e filtrar animais por espécie, porte, região e sexo |
| RF03 | Perfil do animal | Consultar características, informações de saúde e organização |
| RF04 | Favoritos | Salvar e remover animais da lista pessoal |
| RF05 | Candidatura | Enviar formulário válido, impedir duplicidades e mostrar status inicial |
| RF06 | Gestão de animais | Cadastrar, editar e gerenciar disponibilidade dos próprios animais |
| RF07 | Triagem | Permitir que a organização avalie apenas suas candidaturas |
| RF08 | Consistência | Impedir reabertura de decisões finais, retirar animal aprovado do catálogo e encerrar solicitações concorrentes |
| RF09 | Acompanhamento | Exibir situação, retorno e histórico de status ao adotante |

## Arquitetura e execução da implementação integrada

A implementação full stack separada encontra-se em `frontend/`, `backend/` e `database/`, com Angular 19, TypeScript, Node.js 22, JavaScript e MySQL 8.4. O Docker Compose configura os serviços e o Nginx.

```bash
git clone https://github.com/jglimabento/petconnect.git
cd petconnect
docker compose up --build -d
docker compose ps
```

Acesse http://localhost:8080 quando os serviços estiverem disponíveis. A primeira execução exige conexão à internet. No Windows, utilize também `INICIAR-WINDOWS.bat`. Consulte o [README técnico](README.md) para detalhes.

O MVP independente usa HTML, CSS, JavaScript e armazenamento local; não executa Angular, Node.js nem MySQL.

## Qualidade e evidências

| Validação | Resultado registrado |
| --- | --- |
| Fluxos de interface e regras de negócio do MVP | 13 grupos de verificações aprovados |
| Testes HTTP da API | 3 aprovados; 0 falhas |
| Persistência do MVP | Verificada com armazenamento simulado |
| Build Angular e integração com MySQL real | Pendente de execução integrada |

Consulte [QA](qa/README.md), [resultados da interface](qa/resultados.txt) e [resultados da API](TESTES.txt). Os testes HTTP utilizam repositório em memória. Os testes de interface foram realizados com Chromium e Playwright, utilizando o HTML real e armazenamento simulado.

A implantação pública da arquitetura integrada, o uso de dados reais, a verificação de organizações e a homologação do ambiente integrado são etapas posteriores. Não há parceria institucional ou operação de adoção real associada aos dados de exemplo.
