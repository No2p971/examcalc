exports.handler = async (event) => {
  // Refuse tout ce qui n'est pas POST
  if (event.httpMethod !== "POST") {
    return { statusCode: 405, body: "Method Not Allowed" };
  }

  // Limite basique anti-abus : body max 5 Ko
  if (event.body && event.body.length > 5000) {
    return { statusCode: 413, body: "Payload too large" };
  }

  let payload;
  try {
    payload = JSON.parse(event.body);
  } catch {
    return { statusCode: 400, body: "Invalid JSON" };
  }

  const { messages } = payload;
  if (!messages || !Array.isArray(messages)) {
    return { statusCode: 400, body: "Missing messages" };
  }

  // La clé API est lue depuis les variables d'environnement Netlify — jamais dans le code
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    return { statusCode: 500, body: "API key not configured" };
  }

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1000,
        messages,
      }),
    });

    const data = await response.json();

    return {
      statusCode: 200,
      headers: {
        "Content-Type": "application/json",
        // Autorise uniquement ton propre domaine à appeler cette fonction
        // Remplace par ton URL Netlify définitive
        "Access-Control-Allow-Origin": process.env.ALLOWED_ORIGIN || "*",
      },
      body: JSON.stringify(data),
    };
  } catch (err) {
    return { statusCode: 502, body: "Upstream error" };
  }
};
