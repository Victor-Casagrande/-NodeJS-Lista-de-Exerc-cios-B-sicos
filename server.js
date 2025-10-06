const http = require('http');
const url = require('url');
const fs = require('fs');

let contadorVisitas = 0;
const contadorDeRotas = {
    '/': 0,
    '/sobre': 0,
    '/contato': 0,
};
let usuarios = [];
let produtos = [
    { id: 1, nome: "Teclado Mecânico", preco: 250.00 },
    { id: 2, nome: "Mouse Gamer", preco: 120.50 }
];
let proximoIdProduto = 3;

function sendJson(res, data, statusCode = 200) {
    res.writeHead(statusCode, { 'Content-Type': 'application/json; charset=utf-8' });
    res.end(JSON.stringify(data));
}

function sendText(res, text, statusCode = 200) {
    res.writeHead(statusCode, { 'Content-Type': 'text/plain; charset=utf-8' });
    res.end(text);
}

function sendHtml(res, html, statusCode = 200) {
    res.writeHead(statusCode, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(html);
}

function parseJsonBody(req, callback) {
    let body = '';
    req.on('data', chunk => {
        body += chunk.toString();
    });
    req.on('end', () => {
        try {
            if (body === '') {
                return callback(null, {});
            }
            const parsed = JSON.parse(body);
            callback(null, parsed);
        } catch (err) {
            callback(err, null);
        }
    });
    req.on('error', (err) => {
        callback(err, null);
    });
}

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const path = parsedUrl.pathname;
    const query = parsedUrl.query;

    if (path === '/') {
        contadorDeRotas[path]++;
        fs.readFile('index.html', (err, data) => {
            if (err) {
                sendText(res, 'Erro interno do servidor ao ler o arquivo index.html', 500);
            } else {
                sendHtml(res, data);
            }
        });
    }

    else if (path === '/sobre') {
        contadorDeRotas[path]++;
        sendText(res, `Sobre nós (Acessos: ${contadorDeRotas[path]})`);
    }

    else if (path === '/contato') {
        contadorDeRotas[path]++;
        sendText(res, `Página de Contato (Acessos: ${contadorDeRotas[path]})`);
    }

    else if (path === '/saudacao') {
        const nome = query.nome || 'visitante';
        sendText(res, `Olá, ${nome}!`);
    }

    else if (path === '/hora') {
        const agora = new Date();
        const horaFormatada = [agora.getHours(), agora.getMinutes(), agora.getSeconds()].map(n => n.toString().padStart(2, '0')).join(':');
        sendText(res, horaFormatada);
    }

    else if (path === '/usuario') {
        const usuario = { nome: "Victor Casagrande", idade: 20 };
        sendJson(res, usuario);
    }

    else if (path === '/visitas') {
        contadorVisitas++;
        sendText(res, `Esta página foi visitada ${contadorVisitas} vezes.`);
    }

    else if (path === '/ifc') {
        res.writeHead(302, { 'Location': 'https://www.videira.ifc.edu.br' });
        res.end();
    }

    else if (path === '/soma') {
        const a = Number(query.a);
        const b = Number(query.b);
        if (isNaN(a) || isNaN(b)) {
            sendJson(res, { erro: "Parâmetros inválidos. 'a' e 'b' devem ser números." }, 400);
        } else {
            sendJson(res, { resultado: a + b });
        }
    }

    else if (path === '/frutas') {
        const frutas = ["Maçã", "Banana", "Laranja", "Uva"];
        sendJson(res, frutas);
    }

    else if (path === '/metodo') {
        sendJson(res, { metodo: req.method });
    }

    else if (path === '/node') {
        sendHtml(res, '<h1>Minha Página Node.js</h1><p>Esta é uma página de teste</p>');
    }

    else if (path === '/media') {
        const a = Number(query.a);
        const b = Number(query.b);
        if (isNaN(a) || isNaN(b)) {
            sendJson(res, { erro: "Parâmetros 'a' e 'b' são obrigatórios e devem ser números." }, 400);
        } else {
            sendJson(res, { media: (a + b) / 2 });
        }
    }

    else if (path === '/mensagem') {
        let msg;
        switch (req.method) {
            case 'GET': msg = 'GET feito'; break;
            case 'POST': msg = 'POST feito'; break;
            case 'PUT': msg = 'PUT feito'; break;
            case 'DELETE': msg = 'DELETE feito'; break;
            default: msg = 'Método não suportado';
        }
        sendText(res, msg);
    }

    else if (path === '/login' && req.method === 'POST') {
        parseJsonBody(req, (err, dados) => {
            if (err) {
                return sendJson(res, { sucesso: false, mensagem: 'Corpo da requisição inválido (não é um JSON válido).' }, 400);
            }
            const sucesso = dados.usuario === "admin" && dados.senha === "1234";
            const mensagem = sucesso ? 'Login bem-sucedido' : 'Usuário ou senha inválidos';
            const statusCode = sucesso ? 200 : 401;
            sendJson(res, { sucesso, mensagem }, statusCode);
        });
    }

    else if (path === '/usuarios') {
        if (req.method === 'GET') {
            sendJson(res, usuarios);
        } else if (req.method === 'POST') {
            parseJsonBody(req, (err, novoUsuario) => {
                if (err) {
                    return sendJson(res, { mensagem: 'Corpo da requisição inválido.' }, 400);
                }
                usuarios.push(novoUsuario);
                sendJson(res, { mensagem: 'Usuário adicionado!', usuario: novoUsuario }, 201);
            });
        }
    }

    else if (path.startsWith('/produtos')) {
        const id = parseInt(path.split('/')[2]);

        if (req.method === 'GET') {
            sendJson(res, produtos);
        }
        else if (req.method === 'POST') {
            parseJsonBody(req, (err, novoProduto) => {
                if (err) { return sendJson(res, { mensagem: 'Corpo da requisição inválido.' }, 400); }
                novoProduto.id = proximoIdProduto++;
                produtos.push(novoProduto);
                sendJson(res, novoProduto, 201);
            });
        }
        else if (req.method === 'PUT' && id) {
            parseJsonBody(req, (err, dadosAtualizados) => {
                if (err) { return sendJson(res, { mensagem: 'Corpo da requisição inválido.' }, 400); }
                const index = produtos.findIndex(p => p.id === id);
                if (index !== -1) {
                    produtos[index] = { ...produtos[index], ...dadosAtualizados };
                    sendJson(res, produtos[index]);
                } else {
                    sendJson(res, { mensagem: 'Produto não encontrado' }, 404);
                }
            });
        }
        else if (req.method === 'DELETE' && id) {
            const index = produtos.findIndex(p => p.id === id);
            if (index !== -1) {
                const [produtoRemovido] = produtos.splice(index, 1);
                sendJson(res, { mensagem: 'Produto removido', produto: produtoRemovido });
            } else {
                sendJson(res, { mensagem: 'Produto não encontrado' }, 404);
            }
        }
    }

    else {
        sendText(res, 'Página não encontrada', 404);
    }
});

server.listen(3000, () => {
    console.log('Servidor unificado rodando na porta 3000');
    console.log('Acesse http://localhost:3000 para testar.');
});