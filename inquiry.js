(()=>{'use strict';
const recipient='hello@hiddensupply.co';
document.querySelectorAll('#collab-form,[data-inquiry-form]').forEach(form=>{
 const draft=form.querySelector('#contact-draft'),link=form.querySelector('#draft-link'),text=form.querySelector('#draft-text'),copy=form.querySelector('#copy-message'),status=form.querySelector('[data-inquiry-status]'),send=form.querySelector('#send-message');
 if(!draft||!link||!text||!copy)return;
 const web=form.dataset.contactMode==='netlify'&&send;
 form.querySelector('[data-js-review]')?.removeAttribute('disabled');
 let prepared=null,busy=false;
 const note=message=>{if(status)status.textContent=message;};
 function invalidate(){const reviewed=!draft.hidden;prepared=null;draft.hidden=true;text.textContent='';link.removeAttribute('href');copy.textContent='Copy message';if(reviewed)note('Message updated. Review it again before sending.');}
 function edit(event){event.target.setCustomValidity?.('');invalidate();}
 form.addEventListener('input',edit);form.addEventListener('change',edit);form.addEventListener('reset',()=>{invalidate();note('');});
 form.addEventListener('submit',event=>{
  event.preventDefault();
  if(busy)return;
  const values=new FormData(form),value=key=>String(values.get(key)||'').trim();
  const name=value('name'),email=value('email'),role=value('role'),company=value('company'),message=value('message'),discovery=value('discovery'),context=(form.dataset.context||'').trim();
  form.elements.namedItem('name')?.setCustomValidity(name?'':'Please enter your name.');
  form.elements.namedItem('message')?.setCustomValidity(message?'':'Please add your message.');
  if(!form.reportValidity())return;
  const body='Hi Hidden Supply,\n\n'+message+'\n\n'+name+'\n'+email+(role?'\n'+role:'')+(company?'\n'+company:'')+(context?'\n\nRegarding: '+context:'')+(discovery?'\n\nHow I found you: '+discovery:'');
  link.href='mailto:'+recipient+'?subject='+encodeURIComponent((role||'Hidden Supply')+' inquiry from '+name)+'&body='+encodeURIComponent(body);
  if(web&&form.dataset.emailFormat==='message'){
   const details=[context&&'Regarding: '+context,role&&'I’m here as: '+role,company&&'Company / link: '+company,discovery&&'How I found you: '+discovery].filter(Boolean);
   prepared={name,email,message:message+(details.length?'\n\n'+details.join('\n'):''),'form-name':form.dataset.submissionForm,'bot-field':value('bot-field')};
  }else{
   prepared={name,email,role,company,message,discovery,context,'form-name':form.getAttribute('name')||'hidden-supply-inquiry','site-version':form.dataset.siteVersion||'','page':location.pathname,'bot-field':value('bot-field'),subject:'Hidden Supply website inquiry'};
  }
  text.textContent=body;draft.hidden=false;copy.textContent='Copy message';note('Review your message below. Nothing has been sent.');(web?send:link).focus({preventScroll:true});draft.scrollIntoView({behavior:'auto',block:'nearest'});
 });
 link.addEventListener('click',event=>{if(busy||draft.hidden||!link.getAttribute('href'))event.preventDefault();});
 if(web)send.addEventListener('click',async()=>{
  if(busy||!prepared||draft.hidden)return;
  busy=true;form.setAttribute('aria-busy','true');
  const payload=new URLSearchParams(prepared),controls=Array.from(form.querySelectorAll('input,select,textarea,button')).map(el=>[el,el.disabled]);
  controls.forEach(([el])=>el.disabled=true);send.textContent='Sending…';note('Sending your message…');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),20000);
  try{
   const response=await fetch('/',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:payload.toString(),credentials:'same-origin',signal:controller.signal});
   if(!response.ok)throw new Error('Submission not accepted');
   form.reset();note('Thanks. Your message has been submitted to Hidden Supply.');status?.focus({preventScroll:true});
  }catch{
   note('We couldn’t confirm delivery. Your message is still here. Try again, or send it with your email app below.');
   status?.focus({preventScroll:true});
  }finally{
   clearTimeout(timer);busy=false;form.removeAttribute('aria-busy');controls.forEach(([el,disabled])=>el.disabled=disabled);send.textContent='Send to Hidden Supply ↗';
  }
 });
 copy.addEventListener('click',async()=>{
  if(draft.hidden||!text.textContent)return;
  try{await navigator.clipboard.writeText(text.textContent);copy.textContent='Copied';}
  catch{copy.textContent='Select and copy the message below';}
 });
 function begin(context,role){
  if(busy)return;
  invalidate();form.dataset.context=context||'';if(role&&Array.from(form.elements.namedItem('role')?.options||[]).some(o=>o.value===role))form.elements.namedItem('role').value=role;
  if(context==='Catalog request'&&!form.elements.namedItem('message').value.trim())form.elements.namedItem('message').value='Please send me the current Hidden Supply catalog.';
  note(context?'Your inquiry is about '+context+'.':'');
  form.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'start'});
  form.elements.namedItem('name')?.focus({preventScroll:true});
 }
 document.querySelectorAll('.contact-options a').forEach(option=>option.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();begin(option.id==='stock'?'Wholesale':'Collaboration',option.id==='stock'?'Store / retail partner':'Artist');
 }));
 document.querySelectorAll('[data-inquiry-context]').forEach(option=>option.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey)return;
  event.preventDefault();begin(option.dataset.inquiryContext,'Store / retail partner');
 }));
 document.addEventListener('hs:inquiry',event=>begin(event.detail?.context,event.detail?.role));
 if(new URLSearchParams(location.search).get('topic')==='catalog')begin('Catalog request','Store / retail partner');
});
})();
