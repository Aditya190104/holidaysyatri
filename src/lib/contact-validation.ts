export function validateContactDetails(input:Record<string,unknown>){
 const subject=input.subject===undefined||input.subject===null?'':input.subject;
 if(typeof subject!=='string'||subject.trim().length>120||/[\r\n\u0000]/.test(subject))throw Error('Enter a subject of up to 120 characters.');
 const message=input.message;
 if(typeof message!=='string'||message.trim().length<10||message.trim().length>2000||/\u0000/.test(message))throw Error('Enter a message of 10 to 2000 characters.');
 return {subject:subject.trim(),message:message.trim()};
}
