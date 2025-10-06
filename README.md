## Testes
  
## Endpoints GET: Podem ser testados diretamente no navegador

Hora Atual (Ex. 4): http://localhost:3000/hora
Página Inicial (Ex. 12): http://localhost:3000/
Página Sobre (Ex. 2 e 14): http://localhost:3000/sobre
Saudação com Query (Ex. 3): http://localhost:3000/saudacao?nome=Victor
Usuário Fixo (Ex. 5): http://localhost:3000/usuario
Contador de Visitas (Ex. 6): http://localhost:3000/visitas
Redirecionamento (Ex. 7): http://localhost:3000/ifc
Soma com Query (Ex. 8): http://localhost:3000/soma?a=10&b=5
Lista de Frutas (Ex. 9): http://localhost:3000/frutas
Página HTML Simples (Ex. 11): http://localhost:3000/node
Média com Query (Ex. 13): http://localhost:3000/media?a=8&b=6

## Endpoints POST/PUT/DELETE: comandos `curl` abaixo:

```bash

# Login
curl -X POST http://localhost:3000/login -H "Content-Type: application/json" -d '{"usuario":"admin","senha":"1234"}'

# Adicionar um novo usuário
curl -X POST http://localhost:3000/usuarios -H "Content-Type: application/json" -d '{"nome":"Ana","idade":30}'

# Listar todos os usuários para verificar
curl http://localhost:3000/usuarios

# Adicionar um novo produto
curl -X POST http://localhost:3000/produtos -H "Content-Type: application/json" -d '{"nome":"Monitor","preco":800}'

# Atualizar o produto de ID 1
curl -X PUT http://localhost:3000/produtos/1 -H "Content-Type: application/json" -d '{"preco":220}'

# Deletar o produto de ID 2
curl -X DELETE http://localhost:3000/produtos/2

# Listar todos os produtos para verificar as alterações
curl http://localhost:3000/produtos

```
