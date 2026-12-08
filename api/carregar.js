export default async function handler(req, res) {
  // Libera o acesso do seu GitHub Pages
  res.setHeader('Access-Control-Allow-Origin', 'https://alanlucenalima.github.io');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') return res.status(200).end();

  const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
  const OWNER = 'alanlucenalima'; 
  const REPO = 'ficha-holtz'; 
  const PATH = 'dados.json';

  try {
    const getRes = await fetch(`https://api.github.com/repos/${OWNER}/${REPO}/contents/${PATH}`, {
      headers: { 'Authorization': `Bearer ${GITHUB_TOKEN}` }
    });

    if (getRes.ok) {
      const fileData = await getRes.json();
      // Decodifica o arquivo do GitHub de Base64 para JSON
      const conteudo = JSON.parse(Buffer.from(fileData.content, 'base64').toString('utf-8'));
      return res.status(200).json({ success: true, dados: conteudo });
    } else {
      // Se o arquivo dados.json ainda não existir, não é erro, só não tem dados salvos.
      return res.status(200).json({ success: false, message: 'Nenhum dado salvo ainda' });
    }
  } catch (error) {
    return res.status(500).json({ error: error.message });
  }
}
