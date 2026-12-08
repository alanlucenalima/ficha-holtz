export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', 'https://alanlucenalima.github.io');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  if (req.method === 'OPTIONS') return res.status(200).end();
  if (req.method !== 'POST') return res.status(405).json({ error: 'Método não permitido' });

  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const OWNER = 'alanlucenalima'; 
  const REPO = 'ficha-holtz'; 

  try {
    // AQUI: Pega o nome do arquivo enviado pelo HTML, se não mandar nada usa dados.json
    const { dados, arquivo } = req.body;
    const PATH = arquivo || 'dados.json'; 
    
    const contentBase64 = Buffer.from(JSON.stringify(dados, null, 2)).toString('base64');

    let sha = null;
    const getRes = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`, {
      headers: { 'Authorization': `Bearer ${GITHUB_TOKEN}`, 'Accept': 'application/vnd.github.v3+json' }
    });

    if (getRes.ok) sha = (await getRes.json()).sha;

    const putRes = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`, {
      method: 'PUT',
      headers: { 'Authorization': `Bearer ${GITHUB_TOKEN}`, 'Content-Type': 'application/json', 'Accept': 'application/vnd.github.v3+json' },
      body: JSON.stringify({ message: 'Atualizando ' + PATH, content: contentBase64, ...(sha && { sha }) })
    });

    if (!putRes.ok) throw new Error('Erro ' + putRes.status);
    return res.status(200).json({ success: true });
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
