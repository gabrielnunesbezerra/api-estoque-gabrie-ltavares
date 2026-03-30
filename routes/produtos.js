const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');

const dataPath = path.join(__dirname, '../data/produtos.json');

/**
 *
 * @returns {Array}
 */
function lerProdutos() {
  try {
    const data = fs.readFileSync(dataPath, 'utf-8');
    return JSON.parse(data);
  } catch (erro) {
    console.error('Erro ao ler produtos:', erro.message);
    return [];
  }
}

/**
 * 
 * @param {Array} produtos - Array de produtos para salvar
 */
function salvarProdutos(produtos) {
  try {
    fs.writeFileSync(dataPath, JSON.stringify(produtos, null, 2), 'utf-8');
  } catch (erro) {
    console.error('Erro ao salvar produtos:', erro.message);
    throw new Error('Erro ao salvar os dados');
  }
}

/**
 *
 * @param {Array} produtos - Array de produtos
 * @returns {Number} Novo ID
 */
function gerarNovoId(produtos) {
  if (produtos.length === 0) return 1;
  return Math.max(...produtos.map(p => p.id)) + 1;
}

/**
 * GET /produtos
 * Retorna todos os produtos
 */
router.get('/', (req, res) => {
  try {
    const produtos = lerProdutos();
    res.status(200).json({
      total: produtos.length,
      produtos
    });
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar produtos' });
  }
});

/**
 * GET /produtos/:id
 * Retorna um produto específico pelo ID
 */
router.get('/:id', (req, res) => {
  try {
    const produtos = lerProdutos();
    const produto = produtos.find(p => p.id === parseInt(req.params.id));

    if (!produto) {
      return res.status(404).json({
        erro: `Produto com ID ${req.params.id} não encontrado`
      });
    }

    res.status(200).json(produto);
  } catch (erro) {
    res.status(500).json({ erro: 'Erro ao buscar produto' });
  }
});

/**
 * POST /produtos
 * Cria um novo produto
 * Body obrigatório: { nome, preco }
 * Body opcional: { quantidade, categoria }
 */
router.post('/', (req, res) => {
  try {
    const { nome, preco, quantidade = 0, categoria = 'Geral' } = req.body;

    // Validações
    if (!nome || typeof nome !== 'string' || nome.trim() === '') {
      return res.status(400).json({
        erro: 'Nome é obrigatório e deve ser uma string'
      });
    }

    if (preco === undefined || typeof preco !== 'number' || preco < 0) {
      return res.status(400).json({
        erro: 'Preço é obrigatório e deve ser um número positivo'
      });
    }

    const produtos = lerProdutos();
    const novoId = gerarNovoId(produtos);

    const novoProduto = {
      id: novoId,
      nome: nome.trim(),
      preco,
      quantidade: parseInt(quantidade) || 0,
      categoria: categoria.trim() || 'Geral',
      dataCriacao: new Date().toISOString()
    };

    produtos.push(novoProduto);
    salvarProdutos(produtos);

    res.status(201).json({
      mensagem: 'Produto criado com sucesso',
      produto: novoProduto
    });
  } catch (erro) {
    console.error('Erro ao criar produto:', erro.message);
    res.status(500).json({ erro: 'Erro ao criar produto' });
  }
});

/**
 * PUT /produtos/:id
 * Atualiza um produto existente
 */
router.put('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const produtos = lerProdutos();
    const index = produtos.findIndex(p => p.id === id);

    if (index === -1) {
      return res.status(404).json({
        erro: `Produto com ID ${id} não encontrado`
      });
    }

    // Validações dos campos atualizáveis
    if (req.body.nome !== undefined && (typeof req.body.nome !== 'string' || req.body.nome.trim() === '')) {
      return res.status(400).json({
        erro: 'Nome deve ser uma string não vazia'
      });
    }

    if (req.body.preco !== undefined && (typeof req.body.preco !== 'number' || req.body.preco < 0)) {
      return res.status(400).json({
        erro: 'Preço deve ser um número positivo'
      });
    }

    // Atualizar apenas os campos fornecidos
    const produtoAtualizado = {
      ...produtos[index],
      nome: req.body.nome !== undefined ? req.body.nome.trim() : produtos[index].nome,
      preco: req.body.preco !== undefined ? req.body.preco : produtos[index].preco,
      quantidade: req.body.quantidade !== undefined ? parseInt(req.body.quantidade) : produtos[index].quantidade,
      categoria: req.body.categoria !== undefined ? req.body.categoria.trim() : produtos[index].categoria,
      dataAtualizacao: new Date().toISOString()
    };

    produtos[index] = produtoAtualizado;
    salvarProdutos(produtos);

    res.status(200).json({
      mensagem: 'Produto atualizado com sucesso',
      produto: produtoAtualizado
    });
  } catch (erro) {
    console.error('Erro ao atualizar produto:', erro.message);
    res.status(500).json({ erro: 'Erro ao atualizar produto' });
  }
});

/**
 * DELETE /produtos/:id
 * Remove um produto
 */
router.delete('/:id', (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const produtos = lerProdutos();
    const index = produtos.findIndex(p => p.id === id);

    if (index === -1) {
      return res.status(404).json({
        erro: `Produto com ID ${id} não encontrado`
      });
    }

    const produtoRemovido = produtos[index];
    produtos.splice(index, 1);
    salvarProdutos(produtos);

    res.status(200).json({
      mensagem: 'Produto removido com sucesso',
      produto: produtoRemovido
    });
  } catch (erro) {
    console.error('Erro ao remover produto:', erro.message);
    res.status(500).json({ erro: 'Erro ao remover produto' });
  }
});

module.exports = router;