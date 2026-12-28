// Affiche l'identifiant (non secret) du compte Instagram lié au jeton. N'affiche jamais le jeton.
const TOKEN = process.env.IG_ACCESS_TOKEN;
if (!TOKEN) { console.log("IG_ACCESS_TOKEN absent : ajoutez-le dans Settings → Secrets."); process.exit(1); }
const V = "v23.0";
async function tryGet(host, p, fields) {
  const u = new URL(`${host}/${V}/${p}`); if (fields) u.searchParams.set("fields", fields); u.searchParams.set("access_token", TOKEN);
  const r = await fetch(u); const j = await r.json().catch(() => ({}));
  return j.error ? { error: j.error.message } : j;
}
for (const host of ["https://graph.facebook.com", "https://graph.instagram.com"]) {
  console.log(`\n=== ${host}`);
  console.log("/me :", JSON.stringify(await tryGet(host, "me", "id,name,username")));
  console.log("/me/assigned_instagram_accounts :", JSON.stringify(await tryGet(host, "me/assigned_instagram_accounts", "id,username")));
  console.log("/me/accounts :", JSON.stringify(await tryGet(host, "me/accounts", "id,name,instagram_business_account")));
}
console.log("\nCherchez l'identifiant (long numéro) à côté de guidance_perso : c'est votre IG_USER_ID.");
