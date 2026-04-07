# 📚 Guia de Setup no GitHub e Vercel com AnubisPay

Passo a passo para publicar seu projeto no GitHub e fazer deploy no Vercel.

---

## 📋 Pré-requisitos

- Conta no [GitHub](https://github.com)
- Conta no [Vercel](https://vercel.com)
- Git instalado no seu computador
- Chaves de API da [AnubisPay](https://app.anubispay.com.br)

---

## 🔧 Passo 1: Preparar o Repositório Local

### 1.1 Inicializar Git

```bash
cd starlink-checkout
git init
```

### 1.2 Criar arquivo `.gitignore`

Crie um arquivo `.gitignore` na raiz do projeto:

```
# Dependências
node_modules/
package-lock.json

# Variáveis de ambiente
.env
.env.local
.env.*.local

# Logs
webhooks/*.json
webhooks/*.log
*.log

# Arquivos do sistema
.DS_Store
Thumbs.db

# IDEs
.vscode/
.idea/
*.swp
*.swo
```

### 1.3 Adicionar arquivos ao Git

```bash
git add .
git commit -m "Starlink Checkout com AnubisPay - Commit inicial"
```

---

## 📤 Passo 2: Enviar para GitHub

### 2.1 Criar repositório no GitHub

1. Acesse [github.com/new](https://github.com/new)
2. Preencha os campos:
   - **Repository name**: `starlink-checkout`
   - **Description**: `Sistema de checkout para Starlink com AnubisPay`
   - **Visibility**: `Public` ou `Private`
   - **Initialize this repository with**: Deixe em branco
3. Clique em **Create repository**

### 2.2 Conectar repositório local

Após criar, execute os comandos que aparecem:

```bash
git remote add origin https://github.com/SEU_USUARIO/starlink-checkout.git
git branch -M main
git push -u origin main
```

**Substitua `SEU_USUARIO` pelo seu nome de usuário do GitHub.**

---

## 🌐 Passo 3: Conectar Vercel ao GitHub

1. Acesse [vercel.com/new](https://vercel.com/new)
2. Clique em **"Import Git Repository"**
3. Selecione **GitHub** como provedor
4. Autorize o Vercel a acessar sua conta GitHub
5. Selecione o repositório `starlink-checkout`
6. Clique em **"Import"**

---

## 🔐 Passo 4: Configurar Variáveis de Ambiente

### 4.1 Obter chaves da AnubisPay

1. Acesse [AnubisPay Dashboard](https://app.anubispay.com.br)
2. Vá em **Integrações** → **Chaves de API**
3. Copie a **Chave Pública** e **Chave Secreta**

### 4.2 Adicionar no Vercel

No painel do Vercel:

1. Vá para **Settings → Environment Variables**
2. Adicione as seguintes variáveis:

| Variável | Valor |
|----------|-------|
| `ANUBISPAY_PUBLIC_KEY` | Sua chave pública da AnubisPay |
| `ANUBISPAY_SECRET_KEY` | Sua chave secreta da AnubisPay |
| `ANUBISPAY_POSTBACK_URL` | `https://seu-projeto.vercel.app/api/webhook` |

3. Clique em **"Save"**

---

## ✅ Passo 5: Deploy

1. Clique em **"Deploy"**
2. Aguarde 2-3 minutos
3. Seu site estará em `https://seu-projeto.vercel.app`

---

## 🔗 Passo 6: Configurar Webhook na AnubisPay

1. Acesse [AnubisPay Dashboard](https://app.anubispay.com.br)
2. Vá em **Integrações** → **Webhooks**
3. Clique em **Adicionar Webhook**
4. Preencha:
   - **URL**: `https://seu-projeto.vercel.app/api/webhook`
   - **Eventos**: Selecione `transaction.paid`, `transaction.refused`, `transaction.pending`
5. Clique em **Salvar**

---

## 🔄 Atualizar o Projeto

Sempre que você fizer mudanças:

```bash
# 1. Fazer as alterações nos arquivos

# 2. Adicionar ao Git
git add .

# 3. Fazer commit
git commit -m "Descrição das mudanças"

# 4. Fazer push
git push
```

O Vercel automaticamente detectará as mudanças e fará o deploy! ✨

---

## 📁 Estrutura do Projeto

```
starlink-checkout/
├── public/                 # Arquivos HTML/CSS/JS estáticos
│   ├── index.html         # Página inicial
│   ├── checkout-g2.html   # Checkout Starlink G2
│   ├── checkout-mini.html # Checkout Starlink Mini
│   └── checkout-g3case.html # Checkout Starlink G3 + Case
├── api/                    # Funções serverless (Vercel)
│   ├── create-pix.js      # Cria transação PIX
│   ├── transaction.js     # Consulta status de pagamento
│   └── webhook.js         # Recebe notificações de pagamento
├── server.js              # Servidor Express (local)
├── .gitignore             # Arquivos a ignorar no Git
├── package.json           # Dependências do projeto
├── .env                   # Variáveis de ambiente (não commitar)
├── README.md              # Documentação
├── VERCEL_SETUP.md        # Guia de deploy Vercel
└── GITHUB_SETUP.md        # Este arquivo
```

---

## 🐛 Troubleshooting

### Erro: "fatal: not a git repository"

**Solução:**
```bash
cd starlink-checkout
git init
git remote add origin https://github.com/SEU_USUARIO/starlink-checkout.git
```

### Erro: "Permission denied (publickey)"

**Solução:** Configure sua chave SSH:
```bash
ssh-keygen -t ed25519 -C "seu-email@example.com"
cat ~/.ssh/id_ed25519.pub
```

Copie a chave e adicione em GitHub → Settings → SSH and GPG keys

### Arquivo `.env` foi commitado por engano

**Solução:**
```bash
git rm --cached .env
git commit -m "Remove .env do repositório"
git push
```

### Erro 404 em `/api/create-pix`

**Solução:** Certifique-se de que:
- O arquivo `api/create-pix.js` existe
- Está usando `module.exports` (não `export default`)
- O arquivo tem exatamente esse nome

### Variáveis de ambiente não funcionam

**Solução:** 
- Vá para **Settings → Environment Variables** no Vercel
- Verifique se as chaves estão corretas
- Faça um novo deploy após adicionar

### Webhook não está recebendo notificações

**Solução:**
1. Confirme que a URL do webhook está correta em AnubisPay
2. Verifique os logs no Vercel Dashboard
3. Teste manualmente com `curl`

---

## 📊 Sincronizar com Múltiplos Computadores

Se você trabalha em vários computadores:

```bash
# Baixar as últimas mudanças
git pull origin main

# Fazer suas alterações

# Enviar para GitHub
git add .
git commit -m "Descrição das mudanças"
git push origin main
```

---

## 🔐 Boas Práticas

1. **Nunca commite `.env`** — use `.gitignore`
2. **Use variáveis de ambiente** no Vercel para chaves sensíveis
3. **Faça commits frequentes** com mensagens descritivas
4. **Teste localmente** antes de fazer push
5. **Use branches** para novas features (opcional)

---

## 📝 Usar Branches (Opcional)

Para projetos maiores:

```bash
# Criar branch de desenvolvimento
git checkout -b develop

# Fazer alterações

# Commit e push
git add .
git commit -m "Adicionar nova feature"
git push origin develop

# Fazer Pull Request no GitHub
# Após aprovação, merge para main
# Vercel automaticamente fará deploy da main
```

---

## 📞 Suporte

- Documentação GitHub: https://docs.github.com
- Documentação Vercel: https://vercel.com/docs
- Documentação AnubisPay: https://app.anubispay.com.br/docs

---

## 🎉 Pronto!

Seu projeto está no GitHub e rodando no Vercel! 🚀

- GitHub: `https://github.com/SEU_USUARIO/starlink-checkout`
- Vercel: `https://seu-projeto.vercel.app`
- AnubisPay: `https://app.anubispay.com.br`
