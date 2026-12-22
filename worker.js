
const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Content-Type": "application/json"
};

export default {
  async fetch(request, env) {
    if (request.method === "OPTIONS") {
      return new Response(null, { headers: cors });
    }

    if (request.method !== "POST") {
      return Response.json(
        { error: "Método não permitido." },
        { status: 405, headers: cors }
      );
    }

    const url = new URL(request.url);

    if (url.pathname !== "/generate") {
      return Response.json(
        { error: "Rota não encontrada." },
        { status: 404, headers: cors }
      );
    }

    try {
      const body = await request.json();
      const prompt = String(body.prompt || "").trim();

      if (!prompt) {
        return Response.json(
          { error: "Escreve uma descrição para a imagem." },
          { status: 400, headers: cors }
        );
      }

      if (prompt.length > 2048) {
        return Response.json(
          { error: "A descrição deve ter no máximo 2048 caracteres." },
          { status: 400, headers: cors }
        );
      }

      const quality = Number(body.quality || 4);
      const steps = [4, 6, 8].includes(quality) ? quality : 4;

      const result = await env.AI.run(
        "@cf/black-forest-labs/flux-1-schnell",
        {
          prompt,
          steps,
          seed: Math.floor(Math.random() * 2147483647)
        }
      );

      if (!result || !result.image) {
        throw new Error("O modelo não devolveu uma imagem.");
      }

      return Response.json(
        {
          success: true,
          image: "data:image/jpeg;base64," + result.image,
          message: "Imagem criada com sucesso."
        },
        { headers: cors }
      );

    } catch (error) {
      return Response.json(
        {
          success: false,
          error: error.message || "Erro ao gerar imagem."
        },
        { status: 500, headers: cors }
      );
    }
  }
};
