// Run from project root using the same DB_PATH as the Next server. Schedule every minute on the host.
import {getDb} from '../src/lib/server/db.ts';
import {config,sendPart} from '../src/lib/server/whatsapp.ts';
if(!config()){console.error('WhatsApp is disabled or not configured. No alerts sent.');process.exit(1);}
const db=getDb();
// A crashed in-flight send may have reached Meta. Never blindly resend it.
await db.prepare("UPDATE whatsapp_outbox SET state='unknown',error_code='INTERRUPTED',updated_at=? WHERE state='sending' AND updated_at<?").run(Date.now(),Date.now()-120000);
const jobs=await db.prepare("SELECT reference,part FROM whatsapp_outbox WHERE state IN ('queued','not_configured') ORDER BY updated_at,reference,part LIMIT 20").all();
for(const job of jobs){await sendPart(db,String(job.reference),Number(job.part));}
console.log(`Examined ${jobs.length} queued WhatsApp part(s). Check admin status for actual delivery.`);
db.close();
