export default async function handler(req, res) {
  // 1. LIBERAÇÃO TOTAL DO CORS (Sem restrição de origem para teste)
  res.setHeader('Access-Control-Allow-Credentials', true);
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET,OPTIONS,PATCH,DELETE,POST,PUT');
  res.setHeader(
    'Access-Control-Allow-Headers',
    'X-CSRF-Token, X-Requested-With, Accept, Accept-Version, Content-Length, Content-MD5, Content-Type, Date, X-Api-Version, Authorization'
  );

  // 2. RESPONDE O PREFLIGHT COM 200 (SUCESSO)
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  // 3. ACEITA APENAS POST PARA SALVAR
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Use POST para salvar.' });
  }

  // 4. O RESTO DO CÓDIGO PARA SALVAR NO GITHUB
  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const OWNER = 'alanlucenalima'; 
  const REPO = 'ficha-holtz'; 
  const PATH = 'dados.json';

  try {
    const { dados } = req.body;
    const contentBase64 = Buffer.from(JSON.stringify(dados, null, 2)).toString('base64');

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

    const putRes = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`, {
      method: 'PUT',
      headers: {
        'Authorization': `Bearer ${GITHUB_TOKEN}`,
        'Content-Type': 'application/json',
        'Accept': 'application/vnd.github.v3+json'
      },
      body: JSON.stringify({
        message: 'Atualizando ficha via Vercel',
        content: contentBase64,
        ...(sha && { sha })
      })
    });

    if (!putRes.ok) {
      const errData = await putRes.json().catch(() => ({}));
      throw new Error(`GitHub respondeu: ${errData.message || 'Erro'} (Status ${putRes.status})`);
    }

    return res.status(200).json({ success: true, message: 'Ficha salva!' });

  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
