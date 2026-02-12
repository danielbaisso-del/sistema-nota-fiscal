export const apiGet = async (caminho: string) => {
  const res = await fetch(`/api/${caminho}`);
  if (!res.ok) throw new Error('Erro ao consultar API');
  return res.json();
}

export const apiPost = async (caminho: string, dados: any) => {
  const res = await fetch(`/api/${caminho}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados)
  });
  if (!res.ok) throw new Error('Erro ao postar para API');
  return res.json();
}
