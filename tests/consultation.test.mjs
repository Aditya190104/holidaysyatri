import test from 'node:test';
import assert from 'node:assert/strict';
import {validateEnquiry} from '../src/lib/server/validation.ts';
import {createEnquiry,openDb,track,listEnquiries} from '../src/lib/server/db.ts';
import {sendEnquiryNotifications,adminRecipient} from '../src/lib/server/whatsapp.ts';

const details={consultation:true,destination:'Manali',date:'2099-04-05',passengers:'3',
  requirements:'Twin room',packageId:'mountain-escape'};
const request={type:'contact',name:'Test Traveller',phone:'+91 98765 43210',email:'qa@example.com',details,consent:true};
test('consultations require contact details and a valid travel plan',()=>{
  for(const patch of [{phone:'1234567'},{email:''},{email:'a@b'},{consent:false}]){
    assert.throws(()=>validateEnquiry({...request,...patch}));
  }
  for(const patch of [{date:'2020-10-01'},{passengers:'0'},{passengers:'2.5'},{destination:'Shimla'},
    {packageId:'unknown'},{destination:'Other',packageId:''},{requirements:'z'.repeat(1201)}]){
    assert.throws(()=>validateEnquiry({...request,details:{...details,...patch}}));
  }
  const custom=validateEnquiry({...request,details:{...details,packageId:'',destination:'Other',other:'Custom route'}});
  assert.match(custom.details.message,/Custom route/);
});

test('consultations deduplicate, track and persist independently of WhatsApp',async()=>{
  const db=openDb(':memory:');
  const env={WHATSAPP_ENABLED:'true',WHATSAPP_ACCESS_TOKEN:'test-only',WHATSAPP_PHONE_NUMBER_ID:'12345',
    WHATSAPP_GRAPH_VERSION:'v25.0',WHATSAPP_APP_SECRET:'test-only',WHATSAPP_VERIFY_TOKEN:'test-only'};
  try{
    for(const accepted of [true,false]){
      const input=validateEnquiry({...request,details:{...details,passengers:accepted?'3':'4'}});
      const saved=await createEnquiry(db,input);
      const duplicate=await createEnquiry(db,input);
      assert.ok(duplicate.duplicate);
      assert.equal(duplicate.reference,saved.reference);
      let payload;
      const notification=await sendEnquiryNotifications(db,saved.reference,async(_,init)=>{
        payload=JSON.parse(init.body);
        return accepted?Response.json({messages:[{id:'wamid.test'}]}):Response.json({error:{code:100}},{status:400});
      },env);
      assert.equal(notification,accepted?'accepted':'failed');
      assert.equal(payload.to,adminRecipient);
      assert.equal(payload.template.name,'hy_contact_enquiry_v1');
      const body=payload.template.components[0].parameters.map(p=>p.text).join(' ');
      for(const field of [input.name,input.phone,input.email,'Mountain Escape','Manali',details.date,
        'Travellers: '+(accepted?'3':'4'),details.requirements,saved.reference]){
        assert.ok(body.includes(field),field);
      }
      assert.equal((await track(db,saved.reference,input.phone)).status,'New');
    }
    const rows=await listEnquiries(db,'contact','Test Traveller');
    assert.equal(rows.length,2);
    assert.match(rows[0].details,/Twin room/);
  }finally{db.close()}
});
