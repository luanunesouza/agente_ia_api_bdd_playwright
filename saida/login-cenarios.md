### Resumo dos Cenários Mapeados

- **Caminho Feliz (Positivo):**
  - Autenticação bem-sucedida com credenciais válidas e redirecionamento para o dashboard de pedidos.

- **Validação de Campos (Negativo):**
  - Tentativa de login informando e-mail com formato inválido.
  - Tentativa de login informando senha com menos de 8 caracteres.

- **Regra de Negócio / Credenciais Inválidas (Negativo):**
  - Tentativa de login com e-mail/senha não correspondentes exibindo "E-mail ou senha inválidos".

- **Regra de Segurança / Caso de Borda:**
  - Bloqueio temporário do botão de submissão ("Entrar") por 30 segundos após 3 falhas consecutivas.