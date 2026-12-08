// api/salvar.js
export default async function handler(req, res) {

  res.setHeader('Access-Control-Allow-Origin', 'https://alanlucenalima.github.io');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // TRATE A REQUISIÇÃO OPTIONS (preflight do navegador)
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }
  // Permite apenas requisições POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  // O token vem das Variáveis de Ambiente da Vercel (seguro!)
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  if (!GITHUB_TOKEN) {
    return res.status(500).json({ error: 'Token do GitHub não configurado' });
  }

  // Configurações do seu repositório (SUBSTITUA AQUI)
  const OWNER = 'alanlucenalima';
  const REPO = 'ficha-holtz';
  const PATH = 'dados.json'; // Nome do arquivo que será salvo

  try {
    const { dados } = req.body; // Dados enviados pela ficha
    const contentBase64 = Buffer.from(JSON.stringify(dados, null, 2)).toString('base64');

    // 1. Tenta obter o SHA do arquivo atual (necessário para atualizar)
    let sha = null;
    const getRes = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`, {
      headers: {
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'Accept': 'application/vnd.github.v3+json'
      }
    });

    if (getRes.ok) {
      const fileData = await getRes.json();
      sha = fileData.sha;
    } else if (getRes.status !== 404) {
      // Se não for 404 (arquivo não existe), é um erro real
      throw new Error(`Erro ao buscar arquivo: ${getRes.status}`);
    }

    // 2. Cria ou atualiza o arquivo
    const body = {
      message: 'Atualizando ficha via Vercel',
      content: contentBase64,
      ...(sha && { sha }) // Inclui o SHA apenas se o arquivo já existir
    };

    const putRes = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json',
        'Accept': 'application/vnd.github.v3+json'
      },
      body: JSON.stringify(body)
    });

    if (!putRes.ok) {
      const errData = await putRes.json().catch(() => ({}));
      throw new Error(errData.message || `Erro ${putRes.status} ao salvar`);
    }

    return res.status(200).json({ success: true, message: 'Ficha salva no GitHub!' });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
