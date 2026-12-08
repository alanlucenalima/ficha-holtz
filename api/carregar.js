export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', 'https://alanlucenalima.github.io');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  if (req.method === 'OPTIONS') return res.status(200).end();

  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const OWNER = 'alanlucenalima'; 
  const REPO = 'ficha-holtz'; 

  try {
    // AQUI: Lê o parâmetro ?arquivo= na URL
    const PATH = req.query.arquivo || 'dados.json';

    const getRes = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`, {
      headers: { 'Authorization': `Bearer ${GITHUB_TOKEN}` }
    });

    if (getRes.ok) {
      const fileData = await getRes.json();
      const conteudo = JSON.parse(Buffer.from(fileData.content, 'base64').toString('utf-8'));
      return res.status(200).json({ success: true, dados: conteudo });
    } else {
      return res.status(200).json({ success: false, message: 'Nenhum dado salvo ainda' });
    }
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
