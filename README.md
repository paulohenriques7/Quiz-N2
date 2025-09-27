📚 QuizFutur

Um aplicativo de quiz educacional desenvolvido em React Native com Expo.
Permite criar temas personalizados, cadastrar perguntas com alternativas, acompanhar estatísticas de progresso e realizar quizzes rápidos.

⸻

🚀 Funcionalidades
	•	Gerenciamento de Temas
	•	Criar, editar e excluir temas
	•	Definir nome, descrição, cor e dificuldade
	•	Exibir estatísticas (quantidade de perguntas e progresso)
	•	Cadastro de Perguntas
	•	Associar perguntas a um tema
	•	Criar até 4 alternativas, marcando a correta
	•	Explicação opcional da resposta
	•	Quiz Rápido
	•	Seleção de tema para jogar
	•	Exibição de perguntas em sequência
	•	Registro automático de respostas
	•	Cálculo de progresso e acertos
	•	Dashboard Inicial
	•	Resumo de estatísticas (temas, perguntas)
	•	Lista de temas recentes
	•	Progresso de estudos por tema

⸻

🛠️ Tecnologias Utilizadas
	•	React Native com Expo
	•	SQLite para persistência local
	•	React Navigation para navegação
	•	Ionicons e FontAwesome5 para ícones
	•	Hooks do React (useState, useEffect, useFocusEffect)

⸻

📂 Estrutura do Projeto

/telas
 ├── Home/         → Dashboard principal
 ├── Tema/         → Cadastro e listagem de temas
 ├── Pergunta/     → Cadastro de perguntas
 └── Quiz/         → Execução do quiz rápido

/services
 └── dbServices.js → Funções para manipulação do banco SQLite


⸻

⚙️ Como Rodar o Projeto
	1.	Clone o repositório:

	2.	Instale as dependências:

npm install

	3.	Execute o projeto com Expo:

npx expo start

	4.	Abra no emulador ou no app Expo Go no seu celular.

⸻

📸 Telas (exemplo)
	•	Home: visão geral, estatísticas e ações rápidas
	•	Cadastro de Tema: formulário para criar temas
	•	Cadastro de Pergunta: adicionar perguntas e alternativas
	•	Quiz Rápido: jogar um quiz baseado em tema selecionado

⸻

📌 Próximos Passos
	•	Implementar tela de execução do Quiz
	•	Sistema de ranking e pontuação
	•	Exportar/importar temas e perguntas
	•	Tema escuro/claro configurável
