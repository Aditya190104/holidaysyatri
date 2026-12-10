import {templateNames,templateBody} from '../src/lib/server/whatsapp-templates.ts';
for(const kind of Object.keys(templateNames)){console.log(`\n${templateNames[kind]}\n${templateBody(kind)}\n`);}
