// Test fixtures must never write to an inherited hosted database or contact Meta.
for(const key of Object.keys(process.env)){
  if(key.startsWith('TURSO_')||key.startsWith('WHATSAPP_')||key==='DB_PATH'||key==='VERCEL')delete process.env[key];
}
