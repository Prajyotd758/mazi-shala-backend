import crypto from "node:crypto";

const { BUNNY_LIBRARY_ID, BUNNY_API_KEY, BUNNY_TOKEN_KEY } = process.env;
const sha256 = (s: string) =>
  crypto.createHash("sha256").update(s).digest("hex");

export async function createUpload(title: string) {
  const res = await fetch(
    `https://video.bunnycdn.com/library/${BUNNY_LIBRARY_ID}/videos`,
    {
      method: "POST",
      headers: {
        AccessKey: BUNNY_API_KEY!,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ title }),
    }
  );
  if (!res.ok) throw new Error("Failed to create video in Bunny");
  const { guid } = (await res.json()) as { guid: string };

  const expire = Math.floor(Date.now() / 1000) + 60 * 60 * 6; // 6h
  return {
    videoId: guid,
    libraryId: BUNNY_LIBRARY_ID!,
    expire,
    signature: sha256(`${BUNNY_LIBRARY_ID}${BUNNY_API_KEY}${expire}${guid}`),
  };
}

// Used later by the playback endpoint
export function signedEmbedUrl(videoId: string) {
  const expires = Math.floor(Date.now() / 1000) + 60 * 60 * 4;
  const token = sha256(`${BUNNY_TOKEN_KEY}${videoId}${expires}`);
  return `https://iframe.mediadelivery.net/embed/${BUNNY_LIBRARY_ID}/${videoId}?token=${token}&expires=${expires}`;
}

export async function deleteBunnyVideo(videoId: string) {
  await fetch(
    `https://video.bunnycdn.com/library/${BUNNY_LIBRARY_ID}/videos/${videoId}`,
    { method: "DELETE", headers: { AccessKey: BUNNY_API_KEY! } }
  ).catch(() => {}); // best effort
}
