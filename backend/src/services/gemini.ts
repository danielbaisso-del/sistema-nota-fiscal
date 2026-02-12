import { GoogleGenAI } from "@google/genai";

let client: any = null;
if (process.env.CHAVE_GEMINI) {
  try {
    client = new GoogleGenAI({ apiKey: process.env.CHAVE_GEMINI });
  } catch (err) {
    console.error('Falha ao inicializar Gemini client:', err);
    client = null;
  }
} else {
  console.warn('CHAVE_GEMINI não configurada — endpoints de IA usarão fallback.');
}

export const gerarInsightsEstoque = async (produtos: any[]) => {
  if (!client) {
    // Fallback quando não há chave: gerar um resumo simples local
    const resumo = produtos
      .filter((p: any) => p.estoque <= (p.min_stock ?? 0))
      .slice(0, 3)
      .map((p: any, i: number) => `${i + 1}. Repor ${p.nome || p.name} (estoque: ${p.estoque})`)
      .join('\n');

    const margem = produtos
      .map((p: any) => ({ nome: p.nome || p.name, margem: (p.preco && p.custo) ? ((p.preco - p.custo) / p.preco) : null }))
      .filter((p: any) => p.margem !== null)
      .slice(0, 3)
      .map((p: any, i: number) => `${i + 1}. Margem ${Math.round(p.margem * 100)}% em ${p.nome}`)
      .join('\n');

    const fallback = [resumo || 'Nenhum item crítico para reposição encontrado.', margem || 'Sem dados de margem suficientes.']
      .filter(Boolean)
      .join('\n');

    return `Fallback (sem CHAVE_GEMINI configurada):\n${fallback}`;
  }

  const prompt = `Analise o estoque abaixo e gere 3 recomendações concisas em português:\n${JSON.stringify(produtos)}`;
  try {
    const res = await client.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: prompt,
      config: { thinkingConfig: { thinkingBudget: 0 } }
    });
    return res.text || 'Não foi possível gerar insights.';
  } catch (error) {
    console.error('Erro Gemini:', error);
    return 'Erro ao gerar insights com a IA.';
  }
}
