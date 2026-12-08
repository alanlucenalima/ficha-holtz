export default async function handler(req, res) {
  // 1. CONFIGURAÇÃO DE CORS (Permite o GitHub Pages acessar)
  res.setHeader('Access-Control-Allow-Origin', 'https://alanlucenalima.github.io');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // 2. RESPOSTA AO PREFLIGHT (O navegador manda um OPTIONS antes do POST)
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // 3. BLOQUEIA OUTROS MÉTODOS
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Método não permitido' });
  }

  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  if (!GITHUB_TOKEN) {
    return res.status(500).json({ error: 'Token do GitHub não configurado na Vercel' });
  }

  // 4. CONFIGURAÇÕES DO REPOSITÓRIO
  const OWNER = 'alanlucenalima'; 
  const REPO = 'ficha-holtz'; 
  const PATH = 'dados.json';

  try {
    const { dados } = req.body;
    const contentBase64 = Buffer.from(JSON.stringify(dados, null, 2)).toString('base64');

    // Pega o SHA do arquivo atual (necessário para atualizar)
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
    }

    // Cria ou atualiza o arquivo no GitHub
    const body = {
      message: 'Atualizando ficha via Vercel',
      content: contentBase64,
      ...(sha && { sha })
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
      throw new Error(errData.message || `Erro ${putRes.status}`);
    }

    return res.status(200).json({ success: true, message: 'Ficha salva!' });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
