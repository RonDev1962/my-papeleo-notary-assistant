import {isMoney,validateFeeSettings,serviceModes,isNotarialService} from './fee-policy.js';
export const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
const cents=n=>Math.round(n*100);
export const mileageAmount=(miles,rate)=>Number.isFinite(miles)&&miles>=0&&miles<=10000&&isMoney(rate)?Math.round(miles*cents(rate))/100:NaN;
export function calculateQuote(input,s){
 const errors=validateFeeSettings(s),pending=[],warnings=[],lines=[];
 let deposit=null,taxPending=false,taxAmount=0,quoteType='estimate',apostilleDepositTarget=null,depositRequest=null,depositPaid=0,apostilleKnown=false;
 const add=(label,quantity,rate,detail='',category='notarial')=>lines.push({label,quantity,rate:cents(rate),amount:Math.round(quantity*cents(rate)),detail,category});
 const finish=()=>{
  const subtotal=lines.filter(line=>line.category!=='tax').reduce((sum,line)=>sum+line.amount,0);
  const total=quoteType==='deposit-request'?null:lines.reduce((sum,line)=>sum+line.amount,0);
  const balanceDue=apostilleKnown&&total!==null&&!taxPending&&!errors.length&&!pending.length?total-depositPaid:null;
  return {errors:[...new Set(errors)],pending:[...new Set(pending)],warnings:[...new Set(warnings)],lines,subtotal,total,deposit,taxPending,taxAmount,quoteType,apostilleDepositTarget,apostilleDeposit:apostilleDepositTarget,depositRequest,depositPaid,balanceDue,canCopy:!errors.length&&!pending.length};
 };
 if(!input||!Array.isArray(s?.services)){errors.push('Quote inputs or services are invalid.');return finish();}
 const service=s.services.find(item=>item&&item.id===input.service);
 if(!service){errors.push('Choose an available service.');return finish();}
 const allowedModes=serviceModes(service.kind),notarial=isNotarialService(service.kind),travels=['mobile','ipen'].includes(input.mode);
 if(!allowedModes.length)errors.push('This service has an unsupported pricing rule.');
 else if(!allowedModes.includes(input.mode))errors.push('The appointment mode must match the selected service.');
 if(input.afterHours!==undefined&&typeof input.afterHours!=='boolean')errors.push('After-hours selection must be true or false.');
 if(input.afterHours===true&&input.mode!=='online')errors.push('After-hours appointments are available through RON only. Choose online RON or a regular-hours appointment.');
 if(errors.length)return finish();
 if(service.kind==='manual'){
  pending.push(`${service.name}: confirm the actual scope and agreed service pricing. No notarial, online, travel or witness fee has been assumed; use a separately reviewed manual quote.`);
  return finish();
 }
 const printingPages=input.printingPages??0,scanningAssignments=input.scanningAssignments??0,serviceQuantity=input.serviceQuantity??1;
 const expenseItems=input.expenseItems??[];
 if(!Number.isInteger(printingPages)||printingPages<0||printingPages>10000)errors.push('Printing pages must be a whole number between 0 and 10,000.');
 if(!Number.isInteger(scanningAssignments)||scanningAssignments<0||scanningAssignments>1000)errors.push('Scanning assignments must be a whole number between 0 and 1,000.');
 if(!Number.isFinite(input.minutes)||input.minutes<1||input.minutes>1440)errors.push('Session minutes must be between 1 and 1,440; time is for planning only.');
 if(notarial&&(!Number.isInteger(input.witnesses)||input.witnesses<0||input.witnesses>50))errors.push('Supplied witnesses must be a whole number between 0 and 50.');
 if(travels&&input.travelZone==='outside'){
  if(!Number.isFinite(input.distance)||input.distance<0||input.distance>5000)errors.push('Distance must be between 0 and 5,000 miles.');
  if(input.mileageAmount!=null&&!isMoney(input.mileageAmount))errors.push('Additional mileage must be a nonnegative dollar amount with no more than two decimals.');
  if(input.distance<=s.fees.includedRadius&&input.mileageAmount>0)errors.push('Additional mileage is only quoted beyond the included radius; review other travel separately.');
 }
 const taxTreatment=input.taxTreatment??'',taxNote=input.taxNote??'';
 if(!['','entered','exempt'].includes(taxTreatment))errors.push('Choose an entered tax amount, documented exemption, or leave tax review pending.');
 if(typeof taxNote!=='string'||taxNote.length>2000)errors.push('Tax review notes must be text of no more than 2,000 characters.');
 if(taxTreatment==='entered'&&!isMoney(input.taxAmount))errors.push('Enter the reviewed sales-tax amount as a nonnegative dollar amount with no more than two decimals.');
 if(taxTreatment==='exempt'&&(typeof taxNote!=='string'||!taxNote.trim()))errors.push('Explain the reviewed sales-tax exemption before completing the estimate.');
 if(service.kind==='i9'&&(!Number.isInteger(serviceQuantity)||serviceQuantity<1||serviceQuantity>1000))errors.push('I-9 assignments must be a whole number between 1 and 1,000.');
 if(service.kind==='apostille'){
  for(const [key,label] of [['serviceAmount','Agreed facilitation price'],['governmentCosts','Actual government fees'],['postageCosts','Actual postage']])if(input[key]!=null&&!isMoney(input[key]))errors.push(`${label} must be blank while unknown, or a nonnegative dollar amount with no more than two decimals.`);
  if(!isMoney(input.depositPaid??0))errors.push('Actual apostille deposit received must be a nonnegative dollar amount with no more than two decimals.');
  if(!Array.isArray(expenseItems)||expenseItems.length>100)errors.push('Use at most 100 actual apostille transaction-expense rows.');
  else for(const item of expenseItems){
   if(!item||!['shipping','copying','translation','other'].includes(item.category))errors.push('Choose a supported transaction-expense category.');
   if(!item||typeof item.label!=='string'||item.label.length>300)errors.push('Expense descriptions must be text of no more than 300 characters.');
   if(item&&item.amount!=null&&!isMoney(item.amount))errors.push('Transaction expenses must be blank while unknown or a valid nonnegative dollar amount with no more than two decimals.');
  }
  if(input.apostilleCostsReviewed!==undefined&&typeof input.apostilleCostsReviewed!=='boolean')errors.push('Apostille transaction-cost review must be true or false.');
 }
 if(errors.length)return finish();
 let priceNotarialRows=notarial;
 if(service.kind==='estate'){
  if(!['','prepared','will','self-proving','review'].includes(input.estateType??''))errors.push('Choose an available estate-document category.');
  else if(input.estateType==='will'&&input.mode!=='mobile')errors.push('Wills, codicils and testamentary trusts are restricted to mobile appointments in this service.');
  else if(input.estateType==='self-proving'){
   pending.push('Self-proving affidavit: review the actual certificate, participants and oath structure before quoting. Do not infer multiple oaths or apply an acknowledgment additional-signature rule.');priceNotarialRows=false;
  }else if(input.estateType==='review'){
   pending.push('Estate document scope requires review. Identify the documents and actual certificate wording without selecting or drafting legal documents for the client.');priceNotarialRows=false;
  }else if(!input.estateType){pending.push('Choose the estate-document category before pricing its actual notarial acts.');priceNotarialRows=false;}
 }
 if(priceNotarialRows){
  if(!Array.isArray(input.documents)||input.documents.length<1||input.documents.length>100)errors.push('Add 1-100 actual notarial certificate or act rows.');
  else for(const row of input.documents){
   if(!row||!Number.isInteger(row.signers)||row.signers<1||row.signers>100)errors.push('Each row needs 1-100 signatures or principals.');
   if(!row||!['planned','completed','not_completed'].includes(row.status))errors.push('Each row needs an explicit planned, completed or not-completed status.');
  }
 }
 if(errors.length)return finish();
 if(travels&&!['white-settlement','outside'].includes(input.travelZone))pending.push('Select whether the appointment is inside White Settlement city limits or outside. No travel charge is assumed while the location zone is unknown.');
 let billableActs=0,primaryService=false;
 if(priceNotarialRows)for(const [index,row] of input.documents.entries()){
  if(row.status==='not_completed')continue;
  const tag=`Certificate / act ${index+1}`;
  if(!['acknowledgment','jurat'].includes(row.type)){
   pending.push(`${tag}: identify the act from the actual certificate wording. Other acts, copy certifications, depositions and protests require manual pricing; no fee was added for this row.`);continue;
  }
  if(row.type==='jurat'&&row.signers!==1){pending.push(`${tag}: a multi-person oath or jurat requires review. Do not apply the acknowledgment additional-signature rule or infer separate oaths from signer count.`);continue;}
  add(`${tag} - ${row.type==='acknowledgment'?'acknowledgment, first signature':'oath / jurat, one principal'}`,1,s.fees.act,'One expressly identified certificate or act; certificate and seal included.');
  if(row.type==='acknowledgment'&&row.signers>1)add(`${tag} - additional signatures in this same acknowledgment`,row.signers-1,s.fees.additional,'Use a separate row for a separate certificate, even on the same document.');
  if(input.mode==='online')add(`${tag} - online notarization`,1,s.fees.ron,'Additional online fee for this notarization; no hourly, platform, technology or connection charge.','online');
  billableActs++;
 }
 if(notarial)primaryService=billableActs>0;
 if(service.kind==='i9'){
  if(input.i9Authorized!==true)pending.push('Confirm that the employer authorized Papeleo to act as its Form I-9 representative before pricing the assignment. This service is not a notarization.');
  else{add('I-9 authorized representative assignment',serviceQuantity,s.fees.i9,'Employer authorization confirmed. No notarial act, seal or RON fee is included.','service');primaryService=true;}
 }
 if(service.kind==='documents'){
  if(printingPages===0&&scanningAssignments===0)pending.push('Enter at least one printing page or scanning assignment for Document Services. No notarial act is assumed.');
  else primaryService=true;
 }
 if(service.kind==='apostille'){
  primaryService=true;apostilleDepositTarget=cents(s.fees.apostilleDeposit);depositPaid=cents(input.depositPaid??0);depositRequest=Math.max(0,apostilleDepositTarget-depositPaid);
  apostilleKnown=input.apostilleCostsReviewed===true&&['serviceAmount','governmentCosts','postageCosts'].every(key=>input[key]!=null)&&expenseItems.every(item=>item.amount!=null&&(item.category!=='other'||item.label.trim()));
  if(!apostilleKnown){quoteType='deposit-request';warnings.push('The full agreed facilitation amount and actual transaction events (government fees, postage, shipping, copying, translation and other expenses) are not all complete and reviewed. This is an initial apostille deposit request; no final total or remaining service balance has been calculated.');}
  if(input.serviceAmount!=null)add('Agreed apostille facilitation price',1,input.serviceAmount,'Total agreed facilitation service price, not a per-document government charge.','service');
  if(input.governmentCosts!=null)add('Actual government fees',1,input.governmentCosts,'Explicit reimbursement amount; no government fee has been invented.','reimbursement');
  if(input.postageCosts!=null)add('Actual postage',1,input.postageCosts,'Explicit postage reimbursement; enter $0 only when there is no charge.','reimbursement');
  for(const item of expenseItems)if(item.amount!=null){
   const category={shipping:'Shipping',copying:'Copying',translation:'Language translation',other:'Other transaction expense'}[item.category];
   add(`${category}${item.label.trim()?' - '+item.label.trim():''}`,1,item.amount,'Actual entered transaction expense, included once with no markup. Do not duplicate a printing, scanning or postage amount already itemized.','reimbursement');
  }
  if(depositPaid>apostilleDepositTarget&&!apostilleKnown)warnings.push('The actual deposit received exceeds the standard initial request. Reconcile it against the full agreed total before stating a remaining balance.');
 }
 if(printingPages)add('Single-sided black-and-white printing',printingPages,s.fees.printing,'Charged per printed page. Any reviewed sales tax is shown separately.','service');
 if(scanningAssignments)add('Scanning assignment with supplied USB',scanningAssignments,s.fees.scanning,'Per assignment; includes a USB supplied by Papeleo Solutions LLC. Any reviewed sales tax is shown separately.','service');
 const hasWork=primaryService||printingPages>0||scanningAssignments>0;
 if(notarial&&input.witnesses){
  if(!billableActs)pending.push('No priced notarization is present. Review any distinct supplied-witness service separately; no witness charge has been added.');
  else if(input.witnessReviewed===true||s.fees.witness===0)add('Separately supplied document witnesses',input.witnesses,s.fees.witness,input.witnessReviewed===true?'Distinct service and fee basis reviewed; client agreed in advance. Client-provided witnesses are not billed here.':'No witness service fee charged; client-provided witnesses are not billed here.','service');
  else pending.push('Witness service not included: confirm that witnesses are separately supplied, review the fee basis (especially online), and obtain agreement before including this charge.');
 }
 if(travels&&input.travelZone==='outside'){
  if(!hasWork){if(input.travelReviewed||input.mileageAmount>0)pending.push('No priced work is present. Review any distinct travel service actually supplied separately; no travel charge or deposit has been added.');}
  else if(input.distance>s.fees.maxRadius)pending.push(`Outside the ${s.fees.maxRadius}-mile service radius: availability and travel pricing require manual review. No travel charge or deposit has been included.`);
  else{
   const mileageMissing=input.distance>s.fees.includedRadius&&input.mileageAmount==null;
   if(mileageMissing)pending.push(`Beyond ${s.fees.includedRadius} miles: enter an agreed extra-mileage amount; enter $0 only to waive it. No extra amount was inferred.`);
   const travelTotal=s.fees.travel+(input.mileageAmount||0);
   if(travelTotal>0&&input.travelReviewed!==true)pending.push('Travel service not included: review the separate-service fee basis, scope and refund terms, and confirm the client agreed to the itemized travel amount.');
   else if(!mileageMissing){
    if(s.fees.travel>0)add('Separately agreed round-trip travel service',1,s.fees.travel,'Business service charge, separate from statutory notarial fees. Travel deposit is credited to this charge.','service');
    if(input.mileageAmount!=null&&(input.mileageAmount>0||input.distance>s.fees.includedRadius))add('Agreed additional mileage',1,input.mileageAmount,'Explicit extra-mileage amount; no one-way or round-trip inference.','service');
    if(s.fees.travel>0&&s.fees.deposit>0)deposit=cents(s.fees.deposit);
   }
  }
 }
 if(taxTreatment==='entered'){
  taxAmount=cents(input.taxAmount);
  const nonNotarialSubtotal=lines.filter(line=>!['notarial','online','tax'].includes(line.category)).reduce((sum,line)=>sum+line.amount,0);
  if(taxAmount>0&&nonNotarialSubtotal===0){errors.push('Actual notarial and online-notarial charges are not taxable. Enter sales tax only for separately reviewed non-notarial charges.');taxAmount=0;}
  else add('Reviewed sales tax on non-notarial services',1,input.taxAmount,`Manually entered tax amount; no local rate was inferred and actual notarial fees are excluded.${taxNote.trim()?' Review note: '+taxNote.trim():''}`,'tax');
 }else if(taxTreatment==='exempt')warnings.push(`Sales-tax exemption reviewed: ${taxNote.trim()}. Actual notarial fees remain untaxed.`);
 else if(printingPages>0||scanningAssignments>0||service.kind==='apostille'){taxPending=true;warnings.push('PRE-TAX ESTIMATE: tax treatment for the printing, scanning or apostille transaction charges is still under review. No tax rate or amount was inferred; this is not a final tax-inclusive total or amount due. Actual notarial fees are excluded from sales tax.');}
 if(apostilleKnown){
  const currentTotal=lines.reduce((sum,line)=>sum+line.amount,0);
  if(depositPaid>currentTotal)errors.push('Actual apostille deposit received exceeds the calculated total. Reconcile the price, taxes and any refund before stating a balance.');
  else {
   depositRequest=Math.max(0,Math.min(apostilleDepositTarget,currentTotal)-depositPaid);
   if(currentTotal<apostilleDepositTarget)warnings.push('The calculated amount is below the standard initial deposit. Any further deposit request is limited to the current unpaid amount.');
   if(taxPending)warnings.push('Apostille deposit received is recorded, but the final invoice balance remains unset until sales-tax review is complete.');
  }
 }
 return finish();
}
export function quoteText(result,input,s){
 if(result.errors.length||result.pending.length||result.canCopy===false)return '';
 const service=s.services.find(item=>item&&item.id===input.service),notarial=isNotarialService(service?.kind);
 const location=input.travelZone==='white-settlement'?'White Settlement city limits - travel fees waived':'outside White Settlement';
 const mode=input.mode==='online'?`Online - RON${input.afterHours?' (after hours)':''}`:input.mode==='ipen'?`In-person electronic notarization (IPEN), ${location}`:input.mode==='office'?'Office appointment':`Mobile - in person (${location})`;
 const title=result.quoteType==='deposit-request'?'APOSTILLE DEPOSIT REQUEST - FINAL TOTAL NOT SET':result.taxPending?'PRE-TAX ESTIMATE - TAX REVIEW PENDING':'ESTIMATE - NOT A RECEIPT OR RECORD OF PAYMENT';
 const output=[s.brand.name,title,`${service?.name} | ${mode}`,''];
 if(result.quoteType==='deposit-request'){
  output.push(`Standard initial apostille deposit: ${money(result.apostilleDepositTarget)}`,`Actual apostille deposit received: ${money(result.depositPaid)}`,`Apostille deposit still requested: ${money(result.depositRequest)}`,'The full agreed facilitation amount and actual government, postage, shipping, copying, translation and other transaction events must be complete and reviewed. No final service total or remaining balance is being quoted.','');
  if(result.lines.length)output.push('Known itemized amounts for review (not a final total):');
 }
 output.push(...result.lines.map(line=>`${line.label}: ${line.quantity} x ${money(line.rate)} = ${money(line.amount)}${line.detail?`\n  ${line.detail}`:''}`));
 if(result.quoteType!=='deposit-request'){
  output.push('',`${result.taxPending?'Pre-tax estimated subtotal (tax not yet determined)':'Estimated total'}: ${money(result.total)}`);
  if(result.apostilleDepositTarget!==null){
   output.push(`Standard initial apostille deposit: ${money(result.apostilleDepositTarget)}`,`Actual apostille deposit received, credited once: ${money(result.depositPaid)}`);
   if(!result.taxPending&&result.balanceDue!==null)output.push(`Balance for final invoice: ${money(result.balanceDue)}. Payable on completion before delivery.`);
   else output.push('The final tax-inclusive balance will be provided after tax review; no final amount due is stated here.');
  }
 }
 if(result.deposit!==null){
  output.push(`Separate travel deposit: ${money(result.deposit)}. Included in the travel charge, not added to the estimate and distinct from any apostille deposit.`);
  if(!result.taxPending&&result.apostilleDepositTarget===null&&result.total!==null)output.push(`Estimated balance after that deposit: ${money(result.total-result.deposit)}.`);
  if(result.apostilleDepositTarget!==null)output.push('The travel deposit is a separate request. Any travel payment actually received must be reconciled separately; do not count a payment twice.');
 }
 if(result.warnings.length)output.push('',...result.warnings);
 if(notarial)output.push('','This estimate uses expressly identified acts and certificates. Planned acts must actually be completed before notarial or online fees are earned. No flat estate-document, hourly or platform fee is added.');
 output.push('','Travel, additional mileage and travel deposits are waived inside White Settlement city limits. Separately supplied document witnesses are billed only after the distinct service is reviewed and agreed. Printing and scanning are separate services. Policy event charges are not automatically added or stacked.','Actual notarial fees are excluded from sales tax. Only an expressly entered reviewed tax amount is included.','Be prepared to provide a signed, itemized bill before collecting fees, and record fees charged. This estimate or deposit request is not a payment receipt or notary journal.',s.policies.quote,'',s.brand.signoff);
 return output.join('\n');
}
