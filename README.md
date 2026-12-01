# PetConnect • MVP acadêmico full stack

Plataforma inteligente de adoção responsável — UniCEUB, Projeto Integrador III.
Interface responsiva lilás e branca, com dados fictícios de demonstração. Não é uma plataforma de adoção publicada nem uma parceria real com organizações.

## Demonstração para a banca (2–3 minutos)

**Versão simplificada:** abra `docs/index.html` diretamente no Chrome ou Edge, sem instalar dependências, servidor ou banco. O arquivo é autocontido e funciona offline. Caso o GitHub Pages esteja ativado para a branch main e a pasta /docs, o endereço será https://jglimabento.github.io/petconnect/.

1. Clique em **Reiniciar cenário** para começar com os dados iniciais.
2. Clique em **Demonstrar como adotante** → Encontrar pet → Conhecer Luna → Quero adotar.
3. Clique em **Preencher com dados fictícios** e envie a candidatura.
4. Clique em **Demonstrar como ONG** → Candidaturas → Avaliar → Aprovada → Salvar decisão.
5. Volte por **Demonstrar como adotante** → Minhas solicitações para mostrar a aprovação.

Os dois perfis de demonstração são fictícios. Esta versão usa HTML, CSS, JavaScript e armazenamento local no navegador; não usa o backend nem o MySQL. O código full stack permanece nos diretórios frontend, backend e database, com Docker Compose para execução integrada. Não informe dados pessoais reais.

## Arquitetura

- **Frontend:** Angular 19, TypeScript (linguagem padrão do Angular, compilada para JavaScript), HTML e CSS. Componentes standalone, formulários Angular e integração REST.
- **Backend:** Node.js 22, JavaScript ES Modules, API REST HTTP e driver mysql2 com consultas parametrizadas.
- **Banco:** MySQL 8.4, tabelas relacionais, chaves estrangeiras, restrição de candidatura duplicada, transações para triagem.
- **Infraestrutura local:** Docker Compose + Nginx (frontend e proxy da API). A porta web é limitada ao computador local.

A solução usa Node.js em vez do Laravel indicado em uma versão anterior do material acadêmico, para seguir a solicitação de backend JavaScript. O frontend não usa localStorage como banco: as contas, pets, favoritos, candidaturas e sessões são gravados no MySQL. O token de sessão fica no sessionStorage do navegador; o servidor armazena apenas seu hash. Senhas são protegidas com scrypt e salt.

## Executar no Windows — opção recomendada

1. Instale e abra o Docker Desktop (https://www.docker.com/products/docker-desktop/). Confirme que o Docker está em execução e que há internet na primeira inicialização.
2. Extraia **todo** o ZIP em uma pasta, por exemplo `C:\\PetConnect`.
3. Clique duas vezes em `INICIAR-WINDOWS.bat`. A primeira inicialização baixa as imagens e dependências e compila o Angular. Aguarde o comando concluir. A duração depende da máquina e da rede.
4. Acesse **http://localhost:8080**. Não abra o arquivo HTML diretamente: esta versão precisa da API e do banco.

Alternativa no PowerShell, na pasta extraída:

```powershell
docker compose up --build -d
docker compose ps
```

Para diagnosticar: `docker compose logs -f db api web`. Se a porta 8080 estiver em uso, troque `127.0.0.1:8080:80` para `127.0.0.1:8081:80` em `compose.yaml` e abra `http://localhost:8081`.

Para parar sem perder dados: `docker compose down` ou `PARAR-WINDOWS.bat`.
Para **apagar todos os dados de demonstração** e reiniciar a base (destrutivo, use só neste projeto): `docker compose down -v`, seguido de `docker compose up -d`. O schema e os dados iniciais são recriados.

## Executar sem Docker (Node.js 22 e MySQL 8 instalados)

1. Crie o banco e o usuário de desenvolvimento no cliente MySQL, usando uma conta administrativa:

```sql
CREATE DATABASE petconnect CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'petconnect'@'localhost' IDENTIFIED BY 'petconnect_dev';
GRANT ALL PRIVILEGES ON petconnect.* TO 'petconnect'@'localhost';
```

2. Execute o script `database/schema.sql` no banco `petconnect` (MySQL Workbench ou cliente CLI).
3. Em um terminal: `cd backend`, `npm install`, `npm start`. O backend usa, por padrão, `127.0.0.1:3306`, banco `petconnect`, usuário `petconnect` e senha `petconnect_dev`. Altere por variáveis `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD` quando necessário.
4. Em outro terminal: `cd frontend`, `npm install`, `npm start`. Abra `http://localhost:4200`. O proxy de desenvolvimento redireciona `/api` ao servidor na porta 3000.

## Contas de demonstração

| Perfil | E-mail | Senha |
|---|---|---|
| Adotante | adotante@petconnect.demo | Demo123! |
| ONG | ong@petconnect.demo | Demo123! |

A tela de login também contém dois botões rápidos. Todos os animais e a ONG são fictícios. Não insira dados pessoais reais. As credenciais e configurações padrão destinam-se exclusivamente ao ambiente local.

## Roteiro de demonstração (2–3 minutos)

1. Entre como adotante; abra **Encontrar pet** e filtre por espécie e região.
2. Abra Luna, favorite o perfil e clique em **Quero adotar**. Preencha a moradia, experiência e motivação. Mostre a candidatura pendente.
3. Saia e entre como ONG. Mostre o dashboard, a lista de animais e as candidaturas. Abra a candidatura de Luna, selecione **Aprovada** e escreva um retorno.
4. Saia, entre novamente como adotante e mostre a aprovação. Luna deixa de estar disponível no catálogo. Isso demonstra o fluxo de atualização compartilhada no banco.
5. Se houver tempo, cadastre ou edite um animal pelo painel da ONG.

## Testes e status da validação

Execute `npm test` na pasta `backend`. Os testes são escritos com `node:test` e usam o servidor HTTP real com um repositório em memória, sem depender de bibliotecas instaladas. Exercitam autenticação, autorização, favoritos, validação, duplicidade, candidatura, aprovação, cadastro/edição, isolamento de organizações e logout. Consulte `TESTES.txt`.

A compilação Angular e a integração com MySQL/Docker **não foram executadas no ambiente de criação** por indisponibilidade de acesso ao registro npm e do servidor MySQL/Docker. Portanto, execute e valide os fluxos no seu computador antes da apresentação. O teste HTTP simulado não comprova o funcionamento da integração real com MySQL. Não há garantia de ausência absoluta de bugs.

Após iniciar o sistema, execute `node testar-integracao.mjs` na raiz do projeto (Node 22 instalado). Este teste usa a API real na porta 8080 e cria duas contas e um pet fictícios de teste, valida criação, candidatura, aprovação e isolamento. Os dados permanecem no banco; pode resetar a base de demonstração depois. Para uma instalação sem Docker, use `node testar-integracao.mjs http://localhost:3000/api`.

## Organização dos arquivos

```
frontend/              Projeto Angular: componente, template, CSS e proxy
backend/src/           API REST, validações, autenticação e repositório MySQL
backend/test/          Testes HTTP com repositório em memória
database/schema.sql    Estrutura relacional
compose.yaml           Orquestração do ambiente
INICIAR-WINDOWS.bat    Inicialização local
```

## Publicação e demonstração online

O repositório contém o código full stack e uma demonstração estática separada em `docs/index.html`. Para servir a demonstração com GitHub Pages, selecione Settings → Pages → Deploy from a branch → main → /docs → Save. O endereço previsto após a implantação bem-sucedida é `https://jglimabento.github.io/petconnect/`. A demonstração estática usa armazenamento do navegador e NÃO usa Angular, API ou MySQL. Não insira dados reais.

A aplicação full stack exige hospedagem com Node.js e MySQL. GitHub Pages não executa esses serviços. Use Docker Compose localmente até que a hospedagem integrada esteja configurada e validada. A primeira inicialização exige acesso à internet. As senhas padrão e o seed são exclusivos para demonstração; altere e desative o seed antes de produção.

## Limites do MVP

Sem upload de fotos reais, e-mail, chat, pagamentos, verificação documental de ONGs, algoritmo de recomendação ou implantação pública. O cadastro de ONG é livre para fins acadêmicos. Antes de produção, seriam necessárias validação de ONGs, revisão de segurança e LGPD, TLS, gestão de segredos, limitação de requisições e testes de integração e E2E reais.
