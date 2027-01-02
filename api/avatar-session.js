const DEFAULT_ANAM_API_BASE = 'https://api.anam.ai';

function requiredEnvironment(environment, name) {
  const value = environment[name];
  if (!value) throw new Error(`${name} must be set`);
  return value;
}

/** Mints a token for one video call. Both keys stay on the server, and nothing here is cached. */
async function createAvatarSession(environment) {
  const anamApiKey = requiredEnvironment(environment, 'ANAM_API_KEY');
  const anamApiBase = environment.ANAM_API_BASE || DEFAULT_ANAM_API_BASE;
  const avatarId = requiredEnvironment(environment, 'ANAM_AVATAR_ID');
  const elevenLabsApiKey = requiredEnvironment(environment, 'ELEVENLABS_API_KEY');
  const agentId = requiredEnvironment(environment, 'ELEVENLABS_AGENT_ID');

  const signedUrlResponse = await fetch(
    `https://api.elevenlabs.io/v1/convai/conversation/get-signed-url?agent_id=${encodeURIComponent(agentId)}`,
    {
      headers: { 'xi-api-key': elevenLabsApiKey },
      signal: AbortSignal.timeout(12_000),
    },
  );

  if (!signedUrlResponse.ok) {
    throw new Error(`ElevenLabs rejected the session request (${signedUrlResponse.status})`);
  }

  const { signed_url: signedUrl } = await signedUrlResponse.json();
  if (!signedUrl) throw new Error('ElevenLabs did not return a signed URL');

  const tokenResponse = await fetch(`${anamApiBase}/v1/auth/session-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${anamApiKey}`,
    },
    body: JSON.stringify({
      personaConfig: {
        name: 'Narendra',
        avatarId,
        avatarModel: 'cara-4',
        directorNotes: {
          presetStyle: 'warm',
          expressivity: 0.5,
        },
      },
      environment: {
        elevenLabsAgentSettings: {
          signedUrl,
          agentId,
        },
      },
    }),
    signal: AbortSignal.timeout(12_000),
  });

  if (!tokenResponse.ok) {
    throw new Error(`Anam rejected the session request (${tokenResponse.status})`);
  }

  const { sessionToken } = await tokenResponse.json();
  if (!sessionToken) throw new Error('Anam did not return a session token');

  return { sessionToken };
}

/** Answers the browser. It is never told more than that video is not set up or did not start. */
export const createHandler = (environment) => async (request, response) => {
  const reply = (status, body) => {
    response.statusCode = status;
    response.setHeader('Content-Type', 'application/json; charset=utf-8');
    response.setHeader('Cache-Control', 'no-store, max-age=0');
    response.end(JSON.stringify(body));
  };

  if (request.method !== 'POST') {
    response.setHeader('Allow', 'POST');
    return reply(405, { error: 'Method not allowed' });
  }

  try {
    return reply(200, await createAvatarSession(environment));
  } catch (error) {
    console.error('Avatar session creation failed:', error);
    return error.message?.endsWith('must be set')
      ? reply(503, { error: 'Video chat is not configured yet.' })
      : reply(502, { error: 'Video chat could not be started. Please try again.' });
  }
};

export default createHandler(process.env);
