import {isMoney,validateFeeSettings} from './fee-policy.js';
export const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
const cents=n=>Math.round(n*100);
export const mileageAmount=(miles,rate)=>Number.isFinite(miles)&&miles>=0&&miles<=10000&&isMoney(rate)?Math.round(miles*cents(rate))/100:NaN;
export function calculateQuote(input,s){
 const errors=validateFeeSettings(s),pending=[],lines=[];
 let deposit=null;
 const finish=()=>({errors:[...new Set(errors)],pending:[...new Set(pending)],lines,total:lines.reduce((sum,line)=>sum+line.amount,0),deposit});
 const add=(label,quantity,rate,detail='',category='notarial')=>lines.push({label,quantity,rate:cents(rate),amount:Math.round(quantity*cents(rate)),detail,category});
 if(!input||!Array.isArray(s?.services)){errors.push('Quote inputs or services are invalid.');return finish();}
 const service=s.services.find(x=>x&&x.id===input.service);
 if(!service){errors.push('Choose an available service.');return finish();}
 if(!['mobile','online'].includes(input.mode))errors.push('Choose mobile or online. IPEN and other modes require a separate reviewed quote.');
 if(!['mobile','online','manual'].includes(service.kind))errors.push('This service has an unsupported pricing rule.');
 if(service.kind!=='manual'&&service.kind!==input.mode)errors.push('The appointment mode must match the selected service.');
 if(errors.length)return finish();
 if(service.kind==='manual'){
  pending.push(`${service.name}: define the actual service and any required notarizations before pricing. No notarial, RON, travel or witness fee has been assumed. Use a separately reviewed manual quote.`);
  return finish();
 }
 if(!Array.isArray(input.documents)||input.documents.length<1||input.documents.length>100){errors.push('Add 1-100 notarial certificate or act rows.');return finish();}
 if(!Number.isFinite(input.minutes)||input.minutes<1||input.minutes>1440)errors.push('Session minutes must be between 1 and 1,440; time is for planning only.');
 if(!Number.isInteger(input.witnesses)||input.witnesses<0||input.witnesses>50)errors.push('Supplied witnesses must be a whole number between 0 and 50.');
 if(input.mode==='mobile'&&input.travelZone==='outside'){
  if(!Number.isFinite(input.distance)||input.distance<0||input.distance>5000)errors.push('Distance must be between 0 and 5,000 miles.');
  if(input.mileageAmount!=null&&!isMoney(input.mileageAmount))errors.push('Additional mileage must be a nonnegative dollar amount with no more than two decimals.');
  if(input.distance<=s.fees.includedRadius&&input.mileageAmount>0)errors.push('Additional mileage is only quoted beyond the included radius; review other travel separately.');
 }
 for(const row of input.documents){
  if(!row||!Number.isInteger(row.signers)||row.signers<1||row.signers>100)errors.push('Each row needs 1-100 signatures or principals.');
  if(!row||!['planned','completed','not_completed'].includes(row.status))errors.push('Each row needs an explicit planned, completed or not-completed status.');
 }
 if(errors.length)return finish();
 if(input.mode==='mobile'&&!['white-settlement','outside'].includes(input.travelZone))pending.push('Select whether the appointment is inside White Settlement city limits or outside. No travel charge is assumed while the location zone is unknown.');
 let billableActs=0;
 for(const [index,row] of input.documents.entries()){
  if(row.status==='not_completed')continue;
  const tag=`Certificate / act ${index+1}`;
  if(!['acknowledgment','jurat'].includes(row.type)){
   pending.push(`${tag}: select the act from the actual certificate wording. Other acts, copy certifications, depositions and protests require manual pricing; no fee was added for this row.`);
   continue;
  }
  if(row.type==='jurat'&&row.signers!==1){
   pending.push(`${tag}: a multi-person oath or jurat requires review. Do not apply the acknowledgment additional-signature rule or infer separate oaths from signer count.`);
   continue;
  }
  add(`${tag} - ${row.type==='acknowledgment'?'acknowledgment, first signature':'oath / jurat, one principal'}`,1,s.fees.act,'One expressly identified certificate or act; certificate and seal included.');
  if(row.type==='acknowledgment'&&row.signers>1)add(`${tag} - additional signatures in this same acknowledgment`,row.signers-1,s.fees.additional,'Use a separate row for a separate certificate, even on the same document.');
  if(input.mode==='online')add(`${tag} - online notarization`,1,s.fees.ron,'Additional online fee for this notarization; no hourly, platform, technology or connection charge.','online');
  billableActs++;
 }
 if(!billableActs){
  if(input.witnesses>0||(input.mode==='mobile'&&input.travelZone!=='white-settlement'&&(input.travelReviewed||input.mileageAmount>0)))pending.push('No priced notarization is present. Review any distinct travel or witness service actually supplied in a separate manual quote.');
  return finish();
 }
 if(input.witnesses){
  if(input.witnessReviewed===true||s.fees.witness===0)add('Separately supplied document witnesses',input.witnesses,s.fees.witness,input.witnessReviewed===true?'Distinct service and fee basis reviewed; client agreed in advance. Client-provided witnesses are not billed here.':'No witness service fee charged; client-provided witnesses are not billed here.','service');
  else pending.push('Witness service not included: confirm that witnesses are separately supplied, review the fee basis (especially online), and obtain agreement before including this charge.');
 }
 if(input.mode==='mobile'&&input.travelZone==='outside'){
  if(input.distance>s.fees.maxRadius)pending.push(`Outside the ${s.fees.maxRadius}-mile service radius: availability and travel pricing require manual review. No travel charge or deposit has been included.`);
  else{
   const mileageMissing=input.distance>s.fees.includedRadius&&input.mileageAmount==null;
   if(mileageMissing)pending.push(`Beyond ${s.fees.includedRadius} miles: enter an agreed extra-mileage amount; enter $0 only to waive it. No extra amount was inferred.`);
   const travelTotal=s.fees.travel+(input.mileageAmount||0);
   if(travelTotal>0&&input.travelReviewed!==true)pending.push('Travel service not included: review the separate-service fee basis, scope and refund terms, and confirm the client agreed to the itemized travel amount.');
   else if(!mileageMissing){
    if(s.fees.travel>0)add('Separately agreed round-trip travel service',1,s.fees.travel,'Business service charge, separate from statutory notarial fees. Deposit is credited to this charge.','service');
    if(input.mileageAmount!=null&&(input.mileageAmount>0||input.distance>s.fees.includedRadius))add('Agreed additional mileage',1,input.mileageAmount,'Explicit extra-mileage amount; no one-way or round-trip inference.','service');
    if(s.fees.travel>0&&s.fees.deposit>0)deposit=cents(s.fees.deposit);
   }
  }
 }
 return finish();
}
export function quoteText(result,input,s){
 if(result.errors.length||result.pending.length)return '';
 const mode=input.mode==='online'?'Online - RON':`Mobile - in person (${input.travelZone==='white-settlement'?'White Settlement city limits - travel fees waived':'outside White Settlement'})`;
 return `${s.brand.name}\nESTIMATE - NOT A RECEIPT OR RECORD OF PAYMENT\n${s.services.find(x=>x&&x.id===input.service)?.name} | ${mode}\n\n${result.lines.map(line=>`${line.label}: ${line.quantity} x ${money(line.rate)} = ${money(line.amount)}${line.detail?`\n  ${line.detail}`:''}`).join('\n')}\n\nEstimated total: ${money(result.total)}\n${result.deposit!==null?`Travel deposit, credited to the included travel charge: ${money(result.deposit)}. Estimated balance after that deposit: ${money(result.total-result.deposit)}.\n`:''}\nThis estimate uses explicitly identified acts and certificates. Planned acts must actually be completed before notarial or online fees are earned. Any separately agreed travel or supplied-witness service is itemized distinctly and is not a state-set fee. Session duration does not add a fee. Travel, additional mileage and travel deposits are waived for appointments inside White Settlement city limits.\nRecheck the applicable Texas limits before use. Be prepared to provide a signed, itemized bill before collecting fees, and record fees charged. Provide the itemized receipt for the actual services and payment; this estimate is not a payment receipt or notary journal.\n${s.policies.quote}\n\n${s.brand.signoff}`;
}
