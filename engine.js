import {isMoney,isPercentage,validateFeeSettings,serviceModes,isNotarialService,OTHER_ACT_BASES,TX_TAX_RATE_MAX} from './fee-policy.js';
import {CATALOG_BY_ID,ADDON_LABELS} from './pricing-schedule.js';
import {getQuoteLanguage,localizedText,localizedServiceName,bilingualFeeNotice} from './quote-language.js';
export const money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n/100);
const cents=n=>Math.round(n*100);
const roundRatio=(numerator,denominator)=>Number((numerator+denominator/2n)/denominator);
const own=Object.prototype.hasOwnProperty;
const textField=(value,maximum)=>typeof value==='string'&&value.length<=maximum;
export const mileageAmount=(miles,rate)=>Number.isFinite(miles)&&miles>=0&&miles<=10000&&isMoney(rate)?Math.round(miles*cents(rate))/100:NaN;

// Allocate the rounded whole discount by largest remainders; ties use stable IDs.
function allocateDiscount(lines,percent){
 const eligible=lines.filter(line=>line.discountEligible);
 const rate=BigInt(Math.round(percent*1000)),denominator=100000n;
 const eligibleSubtotal=eligible.reduce((sum,line)=>sum+line.amount,0);
 const amount=roundRatio(BigInt(eligibleSubtotal)*rate,denominator);
 const shares=eligible.map((line,index)=>{const numerator=BigInt(line.amount)*rate;return {line,index,discount:Number(numerator/denominator),remainder:numerator%denominator};});
 let remaining=amount-shares.reduce((sum,share)=>sum+share.discount,0);
 const order=[...shares].sort((a,b)=>a.remainder===b.remainder?(a.line.id<b.line.id?-1:a.line.id>b.line.id?1:a.index-b.index):(a.remainder>b.remainder?-1:1));
 for(const share of order){if(!remaining)break;share.discount++;remaining--;}
 for(const share of shares){share.line.discountAmount=share.discount;share.line.netAmount=share.line.amount-share.discount;}
 return {amount,eligibleSubtotal};
}

function calculateLegacyQuote(input,s){
 const errors=validateFeeSettings(s),pending=[],warnings=[],warningMessages=[],lines=[];
 let deposit=null,taxPending=false,taxAmount=0,taxableBase=0,taxableBaseHundredths=0,taxRatePercent=null;
 let quoteType='estimate',apostilleDepositTarget=null,depositRequest=null,depositPaid=0,apostilleKnown=false;
 let discountAmount=0,discountEligibleSubtotal=0,packageTarget=null,packageAllocated=null,packageRemaining=null;
 const warn=(en,es)=>{warnings.push(en);warningMessages.push({en,es});};
 const add=(id,label,labelEs,quantity,rate,detail='',detailEs='',category='notarial',defaultTaxClass='nontaxable',subtype='')=>{
  const amount=Math.round(quantity*cents(rate));
  const line={id,label,labelEs,quantity,rate:cents(rate),amount,grossAmount:amount,discountAmount:0,netAmount:amount,detail,detailEs,category,subtype,defaultTaxClass,taxClass:defaultTaxClass,discountEligible:['notarial','online','service'].includes(category)};
  lines.push(line);return line;
 };
 const finish=()=>{
  const grossSubtotal=lines.filter(line=>!['tax','discount'].includes(line.category)).reduce((sum,line)=>sum+line.amount,0);
  const subtotal=lines.filter(line=>line.category!=='tax').reduce((sum,line)=>sum+line.amount,0);
  const total=quoteType==='deposit-request'?null:lines.reduce((sum,line)=>sum+line.amount,0);
  const balanceDue=apostilleKnown&&total!==null&&!taxPending&&!errors.length&&!pending.length?total-depositPaid:null;
  return {errors:[...new Set(errors)],pending:[...new Set(pending)],warnings:[...new Set(warnings)],warningMessages:warningMessages.filter((item,index)=>warningMessages.findIndex(other=>other.en===item.en)===index),lines,grossSubtotal,subtotal,total,deposit,taxPending,taxAmount,taxableBase,taxableBaseHundredths,taxRatePercent,discountEligibleSubtotal,discountAmount,packageTarget,packageAllocated,packageRemaining,quoteType,apostilleDepositTarget,apostilleDeposit:apostilleDepositTarget,depositRequest,depositPaid,balanceDue,canCopy:!errors.length&&!pending.length};
 };
 if(!input||!Array.isArray(s?.services)){errors.push('Quote inputs or services are invalid.');return finish();}
 const service=s.services.find(item=>item&&item.id===input.service);
 if(!service){errors.push('Choose an available service.');return finish();}
 const allowedModes=serviceModes(service.kind),notarial=isNotarialService(service.kind),travels=['mobile','ipen'].includes(input.mode);
 if(!allowedModes.length)errors.push('This service has an unsupported pricing rule.');
 else if(!allowedModes.includes(input.mode))errors.push('The appointment mode must match the selected service.');
 if(input.quoteLanguage!==undefined&&!['en','es'].includes(input.quoteLanguage))errors.push('Choose English or Spanish for the client quote.');
 if(input.afterHours!==undefined&&typeof input.afterHours!=='boolean')errors.push('After-hours selection must be true or false.');
 if(input.afterHours===true&&input.mode!=='online')errors.push('After-hours appointments are available through RON only. Choose online RON or a regular-hours appointment.');
 if(errors.length)return finish();
 if(service.kind==='manual'){
  pending.push(`${service.name}: confirm the actual scope and agreed service pricing. No notarial, online, travel or witness fee has been assumed; use a separately reviewed manual quote.`);
  return finish();
 }
 const printingPages=input.printingPages??0,scanningAssignments=input.scanningAssignments??0,serviceQuantity=input.serviceQuantity??1,expenseItems=input.expenseItems??[];
 if(!Number.isInteger(printingPages)||printingPages<0||printingPages>10000)errors.push('Printing pages must be a whole number between 0 and 10,000.');
 if(!Number.isInteger(scanningAssignments)||scanningAssignments<0||scanningAssignments>1000)errors.push('Scanning assignments must be a whole number between 0 and 1,000.');
 if(!Number.isFinite(input.minutes)||input.minutes<1||input.minutes>1440)errors.push('Session minutes must be between 1 and 1,440; time is for planning only.');
 if(notarial&&(!Number.isInteger(input.witnesses)||input.witnesses<0||input.witnesses>50))errors.push('Supplied witnesses must be a whole number between 0 and 50.');
 if(travels&&input.travelZone==='outside'){
  if(!Number.isFinite(input.distance)||input.distance<0||input.distance>5000)errors.push('Distance must be between 0 and 5,000 miles.');
  if(input.mileageAmount!=null&&!isMoney(input.mileageAmount))errors.push('Additional mileage must be a nonnegative dollar amount with no more than two decimals.');
  if(input.distance<=s.fees.includedRadius&&input.mileageAmount>0)errors.push('Additional mileage is only quoted beyond the included radius; review other travel separately.');
 }
 const taxTreatment=input.taxTreatment??'',taxNote=input.taxNote??'',taxClassifications=input.taxClassifications??{};
 if(!['','entered','exempt','percentage'].includes(taxTreatment))errors.push('Choose a reviewed percentage, entered tax amount, documented exemption, or leave tax review pending.');
 if(!textField(taxNote,2000))errors.push('Tax review notes must be text of no more than 2,000 characters.');
 if(taxTreatment==='entered'&&!isMoney(input.taxAmount))errors.push('Enter the reviewed sales-tax amount as a nonnegative dollar amount with no more than two decimals.');
 if(taxTreatment==='exempt'&&(!textField(taxNote,2000)||!taxNote.trim()))errors.push('Explain the reviewed sales-tax exemption before completing the estimate.');
 if(taxTreatment==='percentage'){
  taxRatePercent=input.taxRatePercent===undefined?s.tax.ratePercent:input.taxRatePercent;
  if(!isPercentage(taxRatePercent,TX_TAX_RATE_MAX))errors.push('Texas sales-tax percentage must be between 0% and 8.25%, with at most three decimal places.');
 }
 if(!taxClassifications||typeof taxClassifications!=='object'||Array.isArray(taxClassifications))errors.push('Tax classifications must map charge IDs to reviewed classifications.');
 else if(Object.values(taxClassifications).some(value=>!['review','taxable','data_processing','nontaxable'].includes(value)))errors.push('Choose taxable, data processing, nontaxable, or leave a classification pending review.');
 if(input.taxReviewed!==undefined&&typeof input.taxReviewed!=='boolean')errors.push('Tax review must be true or false.');
 const discountKind=input.discountKind??'none',discountPercent=discountKind==='none'?0:(input.discountPercent??0),discountCode=input.discountCode??'';
 if(!['none','aa_employee','aa_retiree','code'].includes(discountKind))errors.push('Choose one supported discount kind.');
 if(discountKind!=='none'&&!isPercentage(discountPercent))errors.push('Discount percentage must be between 0% and 100%, with at most three decimal places.');
 if(!textField(discountCode,100))errors.push('Discount code must be text of no more than 100 characters.');
 if(input.discountReviewed!==undefined&&typeof input.discountReviewed!=='boolean')errors.push('Discount review must be true or false.');
 if(service.kind==='i9'&&(!Number.isInteger(serviceQuantity)||serviceQuantity<1||serviceQuantity>1000))errors.push('I-9 assignments must be a whole number between 1 and 1,000.');
 if(service.kind==='estate'){
  if(!['single','individual_package','attorney_package'].includes(input.estatePricing??'single'))errors.push('Choose a single-document estate quote or an available estate package.');
  if(input.estateServiceAmount!=null&&!isMoney(input.estateServiceAmount))errors.push('The separately agreed estate service amount must be blank or a nonnegative dollar amount with no more than two decimals.');
  if(!textField(input.estateServiceDescription??'',2000)||!textField(input.estateServiceDescriptionEs??'',2000))errors.push('Estate service descriptions must be text of no more than 2,000 characters.');
  if(input.packageAllocationReviewed!==undefined&&typeof input.packageAllocationReviewed!=='boolean')errors.push('Estate package allocation review must be true or false.');
 }
 if(service.kind==='apostille'){
  for(const[key,label]of[['serviceAmount','Agreed facilitation price'],['governmentCosts','Actual government fees'],['postageCosts','Actual postage']])if(input[key]!=null&&!isMoney(input[key]))errors.push(`${label} must be blank while unknown, or a nonnegative dollar amount with no more than two decimals.`);
  if(!isMoney(input.depositPaid??0))errors.push('Actual apostille deposit received must be a nonnegative dollar amount with no more than two decimals.');
  if(!Array.isArray(expenseItems)||expenseItems.length>100)errors.push('Use at most 100 actual apostille transaction-expense rows.');
  else{
   const ids=new Set();
   for(const[index,item]of expenseItems.entries()){
    if(!item||!['shipping','copying','translation','other'].includes(item.category))errors.push('Choose a supported transaction-expense category.');
    if(!item||!textField(item.label,300)||!textField(item.labelEs??'',300))errors.push('Expense descriptions must be text of no more than 300 characters.');
    if(item&&item.amount!=null&&!isMoney(item.amount))errors.push('Transaction expenses must be blank while unknown or a valid nonnegative dollar amount with no more than two decimals.');
    const id=item?.id??String(index+1);if(!textField(id,100)||!id.trim()||ids.has(id))errors.push('Expense rows need unique text IDs when IDs are supplied.');ids.add(id);
   }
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
  else{
   const ids=new Set();
   for(const[index,row]of input.documents.entries()){
    if(!row||!Number.isInteger(row.signers)||row.signers<1||row.signers>100)errors.push('Each row needs 1-100 signatures or principals.');
    if(!row||!['planned','completed','not_completed'].includes(row.status))errors.push('Each row needs an explicit planned, completed or not-completed status.');
    if(!row)continue;
    const id=row.id??String(index+1);if(!textField(id,100)||!id.trim()||ids.has(id))errors.push('Notarial rows need unique text IDs when IDs are supplied.');ids.add(id);
    if(!textField(row.documentLabel??'',300)||!textField(row.documentLabelEs??'',300))errors.push('Document labels must be text of no more than 300 characters.');
    if(row.status==='not_completed'||row.type!=='other')continue;
    if(row.manualRate!=null&&!isMoney(row.manualRate))errors.push('Manual notarial rate must be a nonnegative dollar amount with at most two decimals.');
    const basis=own.call(OTHER_ACT_BASES,row.otherBasis)?OTHER_ACT_BASES[row.otherBasis]:null;
    if(basis&&row.manualRate>basis.cap)errors.push(`The selected ${basis.unit} rate cannot exceed its Texas maximum of $${basis.cap.toFixed(2)} before any discount.`);
    if(row.otherReviewed!==undefined&&typeof row.otherReviewed!=='boolean')errors.push('Other-act review must be true or false.');
    if(!textField(row.otherAuthority??'',2000))errors.push('The authority note must be text of no more than 2,000 characters.');
   }
  }
 }
 if(errors.length)return finish();
 if(travels&&!['white-settlement','outside'].includes(input.travelZone))pending.push('Select whether the appointment is inside White Settlement city limits or outside. No travel charge is assumed while the location zone is unknown.');
 let billableActs=0,primaryService=false;
 if(priceNotarialRows)for(const[index,row]of input.documents.entries()){
  if(row.status==='not_completed')continue;
  const id=`act:${row.id??index+1}`,tag=`Certificate / act ${index+1}`,tagEs=`Certificado / acto ${index+1}`;
  const documentLabel=(row.documentLabel??'').trim(),documentLabelEs=(row.documentLabelEs??'').trim()||documentLabel;
  const labelSuffix=documentLabel?` - ${documentLabel}`:'',labelSuffixEs=documentLabelEs?` - ${documentLabelEs}`:'';
  let type=row.type,rate=s.fees.act,units=1,otherBasis=null;
  if(type==='other'){
   otherBasis=own.call(OTHER_ACT_BASES,row.otherBasis)?OTHER_ACT_BASES[row.otherBasis]:null;
   if(!otherBasis){pending.push(`${tag}: select the actual authorized act and statutory unit for Other; a document name alone does not establish authority.`);continue;}
   if(!documentLabel||row.manualRate==null||row.otherReviewed!==true){pending.push(`${tag}: Other requires a document label, explicit manual rate, and confirmation of the actual authorized act, unit and any online eligibility.`);continue;}
   if(row.otherBasis==='other_authorized'&&!(row.otherAuthority??'').trim()){pending.push(`${tag}: record the legal authority for this other authorized act; its label does not create authority.`);continue;}
   units=row.otherUnits??1;
   if(!Number.isInteger(units)||units<1||units>100000){pending.push(`${tag}: enter reviewed positive whole billing units. Deposition rounding is not inferred; unresolved or fractional units require manual review.`);continue;}
   if(!['record_copy','deposition','protest_notice'].includes(row.otherBasis)&&units!==1){pending.push(`${tag}: represent each actual certificate or act in its own row; this basis uses one act per row.`);continue;}
   if(input.mode==='online'&&!otherBasis.ron){pending.push(`${tag}: online-act units for this category require manual review under this product policy. Page, word and protest units do not automatically create RON supplements; no fee was added for this row.`);continue;}
   type=row.otherBasis;rate=row.manualRate;
  }else if(!['acknowledgment','jurat'].includes(type)){
   pending.push(`${tag}: identify the act from the actual certificate wording. Use the reviewed Other workflow for other authorized acts; no fee was added for this row.`);continue;
  }
  if(['jurat','deposition_oath'].includes(type)&&row.signers!==1){pending.push(`${tag}: a multi-person oath or jurat requires review. Do not apply the acknowledgment additional-signature rule or infer separate oaths from signer count.`);continue;}
  const label=type==='acknowledgment'?'acknowledgment, first signature':type==='jurat'?'oath / jurat, one principal':otherBasis.label;
  const labelEs=type==='acknowledgment'?'reconocimiento, primera firma':type==='jurat'?'juramento / acta de juramento, una persona':otherBasis.labelEs;
  const detail=otherBasis?`Reviewed statutory basis: ${otherBasis.unit}. ${type==='deposition'?'Reviewed 100-word billing units; no partial-hundred rounding inferred. ':''}${type==='other_authorized'?'Authority: '+row.otherAuthority.trim()+'. ':''}Any included certificate and seal are not separate surcharges.`:'One expressly identified certificate or act; certificate and seal included.';
  const detailEs=otherBasis?`${type==='deposition'?'Unidades revisadas de 100 palabras; no se presume redondeo de fracciones. ':''}${type==='record_copy'?'Unidades revisadas: páginas de registros de la oficina. ':''}${type==='other_authorized'?'Autoridad indicada: '+row.otherAuthority.trim()+'. ':''}Base y unidad del acto autorizado revisadas. El certificado y el sello incluidos no generan cargos adicionales.`:'Un certificado o acto expresamente identificado; incluye el certificado y el sello.';
  add(`${id}:base`,`${tag} - ${label}${labelSuffix}`,`${tagEs} - ${labelEs}${labelSuffixEs}`,units,rate,detail,detailEs,'notarial','nontaxable',type);
  if(type==='acknowledgment'&&row.signers>1)add(`${id}:additional`,`${tag} - additional signatures in this same acknowledgment${labelSuffix}`,`${tagEs} - firmas adicionales en este mismo reconocimiento${labelSuffixEs}`,row.signers-1,s.fees.additional,'Use a separate row for a separate certificate, even on the same document.','Use otra fila para un certificado diferente, aunque esté en el mismo documento.','notarial','nontaxable','additional');
  if(input.mode==='online')add(`${id}:online`,`${tag} - online notarization${labelSuffix}`,`${tagEs} - notarización en línea${labelSuffixEs}`,1,s.fees.ron,'Additional online fee for this notarization; no hourly, platform, technology or connection charge.','Cargo adicional en línea por esta notarización; no hay cargos por hora, plataforma, tecnología o conexión.','online','nontaxable','online');
  billableActs++;
 }
 if(notarial)primaryService=billableActs>0;
 if(service.kind==='estate'&&(input.estatePricing??'single')!=='single'){
  packageTarget=cents(input.estatePricing==='individual_package'?s.fees.estateIndividual:s.fees.estateAttorney);
  const actTotal=lines.filter(line=>['notarial','online'].includes(line.category)).reduce((sum,line)=>sum+line.amount,0);
  packageAllocated=actTotal+(input.estateServiceAmount==null?0:cents(input.estateServiceAmount));
  packageRemaining=packageTarget-packageAllocated;
  const description=(input.estateServiceDescription??'').trim();
  if(!billableActs)pending.push('An estate package requires identified supported notarial acts. Review any genuine separate service actually supplied manually; failed acts do not earn notarial fees.');
  else if(input.estateServiceAmount==null||!description||input.packageAllocationReviewed!==true)pending.push('Estate package allocation requires an explicit separately agreed service amount, genuine service description and allocation review. No unallocated remainder is charged automatically.');
  else if(packageRemaining!==0)pending.push(`Estate package allocation must equal ${money(packageTarget)} before extras: actual notarial fees plus the explicitly agreed separate service. The unallocated difference is ${money(packageRemaining)}; it is not an automatic fee.`);
  else if(!pending.length)add('estate:service','Separately agreed estate service','Servicio patrimonial acordado por separado',1,input.estateServiceAmount,`Agreed scope: ${description}. This service is distinct from required notarial steps; no drafting or legal advice is included.`,`Alcance acordado: ${(input.estateServiceDescriptionEs??'').trim()||description}. Este servicio es distinto de los pasos obligatorios de la notarización; no incluye redacción ni asesoría legal.`,'service','review','estate');
 }
 if(service.kind==='i9'){
  if(input.i9Authorized!==true)pending.push('Confirm that the employer authorized Papeleo to act as its Form I-9 representative before pricing the assignment. This service is not a notarization.');
  else{add('service:i9','I-9 authorized representative assignment','Servicio de representante autorizado para el Formulario I-9',serviceQuantity,s.fees.i9,'Employer authorization confirmed. No notarial act, seal or RON fee is included.','Autorización del empleador confirmada. No incluye acto de notarización, sello ni cargo RON.','service','review','i9');primaryService=true;}
 }
 if(service.kind==='documents'){
  if(printingPages===0&&scanningAssignments===0)pending.push('Enter at least one printing page or scanning assignment for Document Services. No notarial act is assumed.');
  else primaryService=true;
 }
 if(service.kind==='apostille'){
  primaryService=true;apostilleDepositTarget=cents(s.fees.apostilleDeposit);depositPaid=cents(input.depositPaid??0);depositRequest=Math.max(0,apostilleDepositTarget-depositPaid);
  apostilleKnown=input.apostilleCostsReviewed===true&&['serviceAmount','governmentCosts','postageCosts'].every(key=>input[key]!=null)&&expenseItems.every(item=>item.amount!=null&&(item.category!=='other'||item.label.trim()));
  if(!apostilleKnown){quoteType='deposit-request';warn('The full agreed facilitation amount and actual transaction events (government fees, postage, shipping, copying, translation and other expenses) are not all complete and reviewed. This is an initial apostille deposit request; no final total or remaining service balance has been calculated.','El importe total acordado de facilitación y todos los costos de la gestión (tasas gubernamentales, franqueo, envíos, copias, traducción y otros gastos) aún no están completos y revisados. Esta es una solicitud de depósito inicial para apostilla; no se ha calculado un total final ni el saldo del servicio.');}
  if(input.serviceAmount!=null)add('apostille:facilitation','Agreed apostille facilitation price','Precio acordado de facilitación de apostilla',1,input.serviceAmount,'Total agreed facilitation service price, not a per-document government charge.','Precio total acordado del servicio de facilitación; no es una tasa gubernamental por documento.','service','review','apostille');
  if(input.governmentCosts!=null)add('apostille:government','Actual government fees','Tasas gubernamentales reales',1,input.governmentCosts,'Explicit reimbursement amount; no government fee has been invented.','Importe explícito de reembolso; no se ha supuesto ninguna tasa gubernamental.','reimbursement','review','government');
  if(input.postageCosts!=null)add('apostille:postage','Actual postage','Franqueo real',1,input.postageCosts,'Explicit postage reimbursement; enter $0 only when there is no charge.','Reembolso explícito de franqueo; $0 indica que no hay cargo.','reimbursement','review','postage');
  for(const[index,item]of expenseItems.entries())if(item.amount!=null){
   const category={shipping:['Shipping','Envío'],copying:['Copying','Copias'],translation:['Language translation','Traducción de idiomas'],other:['Other transaction expense','Otro gasto de la gestión']}[item.category];
   const label=item.label.trim(),labelEs=(item.labelEs??'').trim()||label;
   add(`expense:${item.id??index+1}`,`${category[0]}${label?' - '+label:''}`,`${category[1]}${labelEs?' - '+labelEs:''}`,1,item.amount,'Actual entered transaction expense, included once with no markup. Do not duplicate a printing, scanning or postage amount already itemized.','Gasto real de la gestión, incluido una sola vez y sin recargo. No duplique importes de impresión, escaneo o franqueo ya detallados.','reimbursement','review',item.category);
  }
  if(depositPaid>apostilleDepositTarget&&!apostilleKnown)warn('The actual deposit received exceeds the standard initial request. Reconcile it against the full agreed total before stating a remaining balance.','El depósito recibido supera la solicitud inicial estándar. Concílielo con el total acordado completo antes de indicar un saldo pendiente.');
 }
 if(printingPages)add('service:printing','Single-sided black-and-white printing','Impresión en blanco y negro por una sola cara',printingPages,s.fees.printing,'Charged per printed page. Any reviewed sales tax is shown separately.','Se cobra por página impresa. El impuesto sobre ventas revisado se muestra por separado.','service','taxable','printing');
 if(scanningAssignments)add('service:scanning','Scanning assignment with supplied USB','Servicio de escaneo con memoria USB incluida',scanningAssignments,s.fees.scanning,'Per assignment; includes a USB supplied by Papeleo Solutions LLC. Any reviewed sales tax is shown separately.','Por encargo; incluye una memoria USB suministrada por Papeleo Solutions LLC. El impuesto sobre ventas revisado se muestra por separado.','service','data_processing','scanning');
 const hasWork=primaryService||printingPages>0||scanningAssignments>0;
 if(notarial&&input.witnesses){
  if(!billableActs)pending.push('No priced notarization is present. Review any distinct supplied-witness service separately; no witness charge has been added.');
  else if(input.witnessReviewed===true||s.fees.witness===0)add('service:witnesses','Separately supplied document witnesses','Testigos de documentos proporcionados por separado',input.witnesses,s.fees.witness,input.witnessReviewed===true?'Distinct service and fee basis reviewed; client agreed in advance. Client-provided witnesses are not billed here.':'No witness service fee charged; client-provided witnesses are not billed here.',input.witnessReviewed===true?'Servicio independiente y base del cargo revisados; el cliente aceptó de antemano. No se cobra aquí por testigos aportados por el cliente.':'No se cobra por el servicio de testigos; no se factura aquí por testigos aportados por el cliente.','service','review','witnesses');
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
    if(s.fees.travel>0)add('service:travel','Separately agreed round-trip travel service','Servicio de viaje de ida y vuelta acordado por separado',1,s.fees.travel,'Business service charge, separate from statutory notarial fees. Travel deposit is credited to this charge.','Cargo por servicio comercial, separado de los honorarios legales de notarización. El depósito de viaje se acredita a este cargo.','service','review','travel');
    if(input.mileageAmount!=null&&(input.mileageAmount>0||input.distance>s.fees.includedRadius))add('service:mileage','Agreed additional mileage','Millaje adicional acordado',1,input.mileageAmount,'Explicit extra-mileage amount; no one-way or round-trip inference.','Importe explícito por millaje adicional; no se presume una distancia de ida o de ida y vuelta.','service','review','mileage');
   }
  }
 }
 discountEligibleSubtotal=lines.filter(line=>line.discountEligible).reduce((sum,line)=>sum+line.amount,0);
 if(discountKind!=='none'){
  if(input.discountReviewed!==true||(discountKind==='code'&&!discountCode.trim()))pending.push('Confirm the discount eligibility or published code and the single agreed percentage before applying it. A preset does not verify a discount code.');
  else{
   const allocated=allocateDiscount(lines,discountPercent);discountAmount=allocated.amount;
   if(discountAmount>0){
    const kindName={aa_employee:['AA employee discount','Descuento para empleado de AA'],aa_retiree:['AA retiree discount','Descuento para jubilado de AA'],code:['Reviewed code discount','Descuento con código verificado']}[discountKind];
    const detail=`${discountPercent}% of eligible Papeleo fees, including notarial fees. Government fees, postage, expense reimbursements, deposits and tax are excluded.${discountKind==='code'?' Reviewed code: '+discountCode.trim()+'.':''}`;
    const detailEs=`${discountPercent}% de los cargos elegibles de Papeleo, incluidos los de notarización. Se excluyen tasas gubernamentales, franqueo, reembolsos de gastos, depósitos e impuestos.${discountKind==='code'?' Código verificado: '+discountCode.trim()+'.':''}`;
    add('discount',kindName[0],kindName[1],1,-discountAmount/100,detail,detailEs,'discount','nontaxable','discount');
   }
  }
 }
 const travelLine=lines.find(line=>line.id==='service:travel');
 if(travelLine?.netAmount>0&&s.fees.deposit>0)deposit=Math.min(cents(s.fees.deposit),travelLine.netAmount);
 const nonNotarial=lines.filter(line=>['service','reimbursement'].includes(line.category));
 const nonNotarialSubtotal=nonNotarial.reduce((sum,line)=>sum+line.netAmount,0);
 for(const line of lines){
  const selected=own.call(taxClassifications,line.id)?taxClassifications[line.id]:line.defaultTaxClass;
  if(['notarial','online'].includes(line.category)&&selected!=='nontaxable')errors.push('Actual notarial and online-notarial charges are not taxable and cannot be classified into the sales-tax base.');
  line.taxClass=['notarial','online','discount'].includes(line.category)?'nontaxable':selected;
 }
 if(taxTreatment==='entered'){
  taxAmount=cents(input.taxAmount);
  const ceiling=roundRatio(BigInt(nonNotarialSubtotal)*8250n,100000n);
  if(taxAmount>0&&nonNotarialSubtotal===0){errors.push('Actual notarial and online-notarial charges are not taxable. Enter sales tax only for separately reviewed non-notarial charges.');taxAmount=0;}
  else if(taxAmount>ceiling){errors.push('The entered tax exceeds the Texas maximum of 8.25% of all net non-notarial charges. Review the actual taxable base and amount.');taxAmount=0;}
  else add('tax','Reviewed sales tax on non-notarial services','Impuesto sobre ventas revisado para servicios distintos de la notarización',1,input.taxAmount,`Manually entered tax amount; actual notarial fees are excluded.${taxNote.trim()?' Review note: '+taxNote.trim():''}`,`Importe de impuesto ingresado y revisado; se excluyen los honorarios por actos de notarización.${taxNote.trim()?' Nota de revisión: '+taxNote.trim():''}`,'tax','nontaxable','tax');
  taxableBase=null;taxableBaseHundredths=null;
 }else if(taxTreatment==='exempt'){
  warn(`Sales-tax exemption reviewed: ${taxNote.trim()}. Actual notarial fees remain untaxed.`,`Exención del impuesto sobre ventas revisada: ${taxNote.trim()}. Los honorarios por actos de notarización siguen sin impuesto.`);
 }else if(taxTreatment==='percentage'){
  const unresolved=nonNotarial.some(line=>line.netAmount>0&&line.taxClass==='review');
  if(nonNotarialSubtotal>0&&(input.taxReviewed!==true||unresolved))taxPending=true;
  else if(quoteType==='deposit-request')taxPending=true;
  else{
   const baseExact=nonNotarial.reduce((sum,line)=>sum+BigInt(line.netAmount)*(line.taxClass==='taxable'?100n:line.taxClass==='data_processing'?80n:0n),0n);
   taxableBaseHundredths=Number(baseExact);taxableBase=roundRatio(baseExact,100n);
   taxAmount=roundRatio(baseExact*BigInt(Math.round(taxRatePercent*1000)),10000000n);
   if(nonNotarialSubtotal>0)add('tax',`Reviewed sales tax (${taxRatePercent}%)`,`Impuesto sobre ventas revisado (${taxRatePercent}%)`,1,taxAmount/100,'Applied to the exact reviewed net taxable base after discounts. Fully taxable lines use 100%; data-processing lines use 80%. Actual notarial fees are excluded.','Aplicado a la base gravable neta exacta y revisada después de descuentos. Los cargos totalmente gravables usan el 100%; los de procesamiento de datos, el 80%. Se excluyen los actos de notarización.','tax','nontaxable','tax');
  }
 }else if(nonNotarialSubtotal>0||service.kind==='apostille')taxPending=true;
 if(taxPending){
  taxableBase=null;taxableBaseHundredths=null;
  warn('PRE-TAX ESTIMATE: non-notarial tax classifications and the applicable rate remain subject to review. No final tax-inclusive total or amount due is stated. Actual notarial fees are excluded from sales tax.','ESTIMACIÓN ANTES DE IMPUESTOS: las clasificaciones de los cargos distintos de la notarización y la tasa aplicable siguen pendientes de revisión. No se indica un total final con impuestos ni un importe final a pagar. Los honorarios por actos de notarización se excluyen del impuesto sobre ventas.');
 }
 if(apostilleKnown){
  const currentTotal=lines.reduce((sum,line)=>sum+line.amount,0);
  if(depositPaid>currentTotal&&!taxPending)errors.push('Actual apostille deposit received exceeds the calculated total. Reconcile the price, taxes and any refund before stating a balance.');
  else{
   depositRequest=Math.max(0,Math.min(apostilleDepositTarget,currentTotal)-depositPaid);
   if(currentTotal<apostilleDepositTarget)warn('The calculated amount is below the standard initial deposit. Any further deposit request is limited to the current unpaid amount.','El importe calculado es menor que el depósito inicial estándar. Cualquier solicitud adicional de depósito se limita al importe pendiente actual.');
   if(taxPending)warn('Apostille deposit received is recorded, but the final invoice balance remains unset until sales-tax review is complete.','Se registra el depósito de apostilla recibido, pero el saldo de la factura final queda pendiente hasta completar la revisión del impuesto sobre ventas.');
  }
 }
 return finish();
}

function legacyQuoteText(result,input,s){
 if(result.errors.length||result.pending.length||result.canCopy===false)return '';
 const language=getQuoteLanguage(input.quoteLanguage),t=(en,es)=>localizedText(language,en,es);
 const service=s.services.find(item=>item&&item.id===input.service),notarial=isNotarialService(service?.kind);
 const location=input.travelZone==='white-settlement'?t('White Settlement city limits - travel fees waived','dentro de los límites municipales de White Settlement, sin cargos de viaje'):t('outside White Settlement','fuera de White Settlement');
 const mode=input.mode==='online'?t(`Online - RON${input.afterHours?' (after hours)':''}`,`En línea - RON${input.afterHours?' (fuera de horario)':''}`):input.mode==='ipen'?t(`In-person electronic notarization (IPEN), ${location}`,`Notarización electrónica presencial (IPEN), ${location}`):input.mode==='office'?t('Office appointment','Cita en la oficina'):t(`Mobile - in person (${location})`,`Servicio móvil presencial (${location})`);
 const title=result.quoteType==='deposit-request'?t('APOSTILLE DEPOSIT REQUEST - FINAL TOTAL NOT SET','SOLICITUD DE DEPÓSITO PARA APOSTILLA - TOTAL FINAL PENDIENTE'):result.taxPending?t('PRE-TAX ESTIMATE - TAX REVIEW PENDING','ESTIMACIÓN ANTES DE IMPUESTOS - REVISIÓN FISCAL PENDIENTE'):t('ESTIMATE - NOT A RECEIPT OR RECORD OF PAYMENT','ESTIMACIÓN - NO ES RECIBO NI CONSTANCIA DE PAGO');
 const output=[s.brand.name,title,`${localizedServiceName(service,language)} | ${mode}`];
 if(s.brand.phone||s.brand.email)output.push([s.brand.phone,s.brand.email].filter(Boolean).join(' | '));
 output.push('');
 if(result.quoteType==='deposit-request'){
  output.push(`${t('Standard initial apostille deposit','Depósito inicial estándar para apostilla')}: ${money(result.apostilleDepositTarget)}`,`${t('Actual apostille deposit received','Depósito de apostilla recibido')}: ${money(result.depositPaid)}`,`${t('Apostille deposit still requested','Depósito de apostilla aún solicitado')}: ${money(result.depositRequest)}`,t('The full agreed facilitation amount and actual government, postage, shipping, copying, translation and other transaction events must be complete and reviewed. No final service total or remaining balance is being quoted.','Deben completarse y revisarse el importe de facilitación acordado y las tasas gubernamentales, franqueo, envíos, copias, traducción y demás costos reales. No se cotiza aquí un total final del servicio ni un saldo pendiente.'),'');
  if(result.lines.length)output.push(t('Known itemized amounts for review (not a final total):','Importes conocidos detallados para revisión (no constituyen un total final):'));
 }
 for(const line of result.lines){
  const label=t(line.label,line.labelEs||line.label),detail=t(line.detail,line.detailEs||'');
  output.push(`${label}: ${line.quantity} x ${money(line.rate)} = ${money(line.amount)}${detail?'\n  '+detail:''}`);
  if(line.discountAmount>0)output.push(`  ${t('Discount allocated to this charge','Descuento asignado a este cargo')}: -${money(line.discountAmount)}; ${t('net charge','cargo neto')}: ${money(line.netAmount)}.`);
 }
 if(result.packageTarget!==null)output.push('',`${t('Reviewed inclusive estate package before separate extras, discounts and tax','Paquete patrimonial inclusivo revisado antes de extras separados, descuentos e impuestos')}: ${money(result.packageTarget)}.`,t('The itemized notarial acts and explicitly agreed distinct estate service above make up this package. No package amount is added again. Customer printing is not charged unless separately requested.','Los actos de notarización y el servicio patrimonial independiente acordado y detallado arriba integran este paquete. No se suma de nuevo el importe del paquete. No se cobra impresión al cliente salvo que la solicite por separado.'));
 if(result.quoteType!=='deposit-request'){
  if(result.discountAmount>0)output.push('',`${t('Gross subtotal before discount and tax','Subtotal bruto antes del descuento e impuestos')}: ${money(result.grossSubtotal)}`,`${t('Discount applied once before tax','Descuento aplicado una sola vez antes del impuesto')}: -${money(result.discountAmount)}`);
  output.push('',`${result.taxPending?t('Pre-tax estimated subtotal (tax not yet determined)','Subtotal estimado antes de impuestos (impuesto aún sin determinar)'):t('Estimated total','Total estimado')}: ${money(result.total)}`);
  if(result.apostilleDepositTarget!==null){
   output.push(`${t('Standard initial apostille deposit','Depósito inicial estándar para apostilla')}: ${money(result.apostilleDepositTarget)}`,`${t('Actual apostille deposit received, credited once','Depósito de apostilla recibido, acreditado una sola vez')}: ${money(result.depositPaid)}`);
   if(!result.taxPending&&result.balanceDue!==null)output.push(t(`Balance for final invoice: ${money(result.balanceDue)}. Payable on completion before delivery.`,`Saldo para la factura final: ${money(result.balanceDue)}. Pagadero al completar el trabajo y antes de la entrega.`));
   else output.push(t('The final tax-inclusive balance will be provided after tax review; no final amount due is stated here.','El saldo final con impuestos se proporcionará después de la revisión fiscal; aquí no se indica un importe final a pagar.'));
  }
 }
 if(result.deposit!==null){
  output.push(t(`Separate travel deposit: ${money(result.deposit)}. Included in the net travel charge, not added to the estimate and distinct from any apostille deposit.`,`Depósito de viaje separado: ${money(result.deposit)}. Incluido en el cargo neto de viaje; no se suma a la estimación y es distinto de cualquier depósito de apostilla.`));
  if(!result.taxPending&&result.apostilleDepositTarget===null&&result.total!==null)output.push(t(`Estimated balance after that deposit: ${money(result.total-result.deposit)}.`,`Saldo estimado después de ese depósito: ${money(result.total-result.deposit)}.`));
  if(result.apostilleDepositTarget!==null)output.push(t('The travel deposit is a separate request. Any travel payment actually received must be reconciled separately; do not count a payment twice.','El depósito de viaje es una solicitud separada. Cualquier pago de viaje recibido debe conciliarse por separado; no cuente un pago dos veces.'));
 }
 if(result.warningMessages?.length)output.push('',...result.warningMessages.map(item=>t(item.en,item.es)));
 if(notarial)output.push('',t('This estimate uses expressly identified acts and certificates. Planned acts must actually be completed before notarial or online fees are earned. No hourly or platform fee is added.','Esta estimación utiliza actos y certificados expresamente identificados. Los actos previstos deben completarse para que se devenguen los honorarios por notarización o por servicio en línea. No se añaden cargos por hora ni por plataforma.'));
 output.push('',t('Travel, additional mileage and travel deposits are waived inside White Settlement city limits. Separately supplied document witnesses are billed only after the distinct service is reviewed and agreed. Printing and scanning are separate services. Policy event charges are not automatically added or stacked.','Se eximen los cargos de viaje, millaje adicional y depósitos de viaje dentro de los límites municipales de White Settlement. Los testigos de documentos proporcionados por separado solo se cobran después de revisar y acordar el servicio independiente. La impresión y el escaneo son servicios separados. Los cargos por eventos de políticas no se añaden ni se acumulan automáticamente.'),t('Actual notarial fees are excluded from sales tax. Only reviewed non-notarial tax is included; unresolved classifications or sourcing leave the estimate before tax.','Los honorarios por actos de notarización se excluyen del impuesto sobre ventas. Solo se incluye el impuesto revisado de otros cargos; las clasificaciones o la ubicación fiscal sin resolver dejan la estimación antes de impuestos.'),t('Request a signed, itemized bill before payment. This estimate or deposit request is not a payment receipt or notary journal.','Solicite una factura firmada y detallada antes del pago. Esta estimación o solicitud de depósito no es un recibo de pago ni un registro de actos de notarización.'),language==='es'?(s.policies.quoteEs||'La cotización completa se entregará antes de confirmar la cita.'):(s.policies.quote||''),'',language==='es'?(s.brand.signoffEs||'Gracias por su consideración.'):(s.brand.signoff||''),'',bilingualFeeNotice());
 return output.join('\n');
}


const revenueCategories=['notarial','online'];
const scheduleLine=(id,label,labelEs,amount,category='service',detail='',detailEs='')=>({id,label,labelEs,quantity:1,rate:amount,amount,grossAmount:amount,discountAmount:0,waiverAmount:0,netAmount:amount,detail,detailEs,category,subtype:id,defaultTaxClass:category==='service'?'not-calculated':'nontaxable',taxClass:category==='service'?'not-calculated':'nontaxable',discountEligible:category==='service'});
function allocateNetDiscount(lines,amount){
 const eligible=lines.filter(line=>line.discountEligible&&line.netAmount>0),total=eligible.reduce((sum,line)=>sum+line.netAmount,0);
 if(!amount||!total)return;
 const denominator=BigInt(total),shares=eligible.map((line,index)=>{const numerator=BigInt(line.netAmount)*BigInt(amount);return {line,index,value:Number(numerator/denominator),remainder:numerator%denominator};});
 let remainder=amount-shares.reduce((sum,item)=>sum+item.value,0);
 for(const item of [...shares].sort((a,b)=>a.remainder===b.remainder?(a.line.id<b.line.id?-1:a.line.id>b.line.id?1:a.index-b.index):(a.remainder>b.remainder?-1:1))){if(!remainder)break;item.value++;remainder--;}
 for(const item of shares){item.line.discountAmount=item.value;item.line.netAmount-=item.value;}
}

/** Version 6 uses the supplied 2027 schedule, not a customer sales-tax calculator. */
export function calculateQuote(input,s){
 if(s?.version===5)return calculateLegacyQuote(input,s);
 const raw=input||{},kind=Array.isArray(s?.services)?s.services.find(item=>item&&item.id===raw.service)?.kind:undefined;
 // Keep the existing certificate validation and fee caps. Price catalog and travel
 // separately so an included act, standard loan printing, or travel is never added twice.
 const baseInput={...raw,travelZone:'white-settlement',distance:0,additionalMiles:null,mileageAmount:null,travelReviewed:false,
  discountKind:'none',discountPercent:0,discountCode:'',discountReviewed:false,
  taxTreatment:'exempt',taxNote:'Revenue reporting only; no customer tax calculated.',taxReviewed:true,taxClassifications:{},taxAmount:0,
  estatePricing:'single',estateServiceAmount:null,packageAllocationReviewed:false,afterHours:false};
 if(kind==='loan')baseInput.printingPages=0;
 const item=typeof raw.catalogItem==='string'&&Object.hasOwn(CATALOG_BY_ID,raw.catalogItem)?CATALOG_BY_ID[raw.catalogItem]:null;
 const configuredRate=item?s?.pricing?.rates?.[item.id]?.[raw.mode]:undefined;
 const selectedRate=raw.catalogAmount==null?configuredRate:raw.catalogAmount;
 if(kind==='apostille'&&item&&item.kind===kind&&isMoney(selectedRate))baseInput.serviceAmount=selectedRate;
 const result=calculateLegacyQuote(baseInput,s);
 result.warningMessages=(result.warningMessages||[]).filter(w=>!w.en.startsWith('Sales-tax exemption reviewed:'));
 result.warnings=result.warningMessages.map(w=>w.en);
 result.errors=result.errors.filter(message=>!message.startsWith('Actual apostille deposit received exceeds the calculated total.'));
 result.lines=result.lines.filter(line=>!['tax','discount'].includes(line.category));
 for(const line of result.lines){line.taxClass=revenueCategories.includes(line.category)?'nontaxable':'not-calculated';line.waiverAmount=0;line.discountAmount=0;line.netAmount=line.amount;
  if(line.id==='service:printing'){line.detail='Charged per separately requested printed page. No customer tax is calculated by this assistant.';line.detailEs='Se cobra por página impresa solicitada por separado. Este asistente no calcula impuesto al cliente.';}
  if(line.id==='service:scanning'){line.detail='Per separately requested assignment; includes a USB supplied by Papeleo Solutions LLC. No customer tax is calculated by this assistant.';line.detailEs='Por encargo solicitado por separado; incluye una memoria USB suministrada por Papeleo Solutions LLC. Este asistente no calcula impuesto al cliente.';}
 }
 result.taxPending=false;result.taxAmount=0;result.taxableBase=0;result.taxableBaseHundredths=0;result.taxRatePercent=null;
 result.deposit=null;result.discountAmount=0;result.discountEligibleSubtotal=0;result.packageTarget=null;result.packageAllocated=null;result.packageRemaining=null;result.waivedNotarial=0;
 const error=message=>result.errors.push(message),pending=message=>result.pending.push(message);
 const warn=(en,es)=>{result.warnings.push(en);result.warningMessages.push({en,es});};
 const add=(...args)=>{const line=scheduleLine(...args);result.lines.push(line);return line;};
 const finish=()=>{
  result.errors=[...new Set(result.errors)];result.pending=[...new Set(result.pending)];
  result.grossSubtotal=result.lines.filter(line=>!['discount','waiver','tax'].includes(line.category)).reduce((sum,line)=>sum+line.amount,0);
  result.subtotal=result.lines.reduce((sum,line)=>sum+line.amount,0);
  result.total=result.quoteType==='deposit-request'?null:result.subtotal;
  const sum=categories=>result.lines.filter(line=>categories.includes(line.category)).reduce((total,line)=>total+line.netAmount,0);
  result.reporting={officialNotarial:sum(revenueCategories),ancillary:sum(['service']),reimbursements:sum(['reimbursement']),total:0,waivedNotarial:result.waivedNotarial};
  result.reporting.total=result.reporting.officialNotarial+result.reporting.ancillary+result.reporting.reimbursements;
  result.reporting.isEstimate=true;
  result.balanceDue=result.apostilleDepositTarget!==null&&result.total!==null&&!result.errors.length&&!result.pending.length?Math.max(0,result.total-result.depositPaid):null;
  result.refundDue=result.balanceDue!==null?Math.max(0,result.depositPaid-result.total):0;
  result.canCopy=!result.errors.length&&!result.pending.length;
  return result;
 };
 if(!input||!s||result.errors.length)return finish();
 if(raw.afterHours!==undefined&&typeof raw.afterHours!=='boolean')error('After-hours selection must be true or false.');
 if(raw.afterHours===true)error('After-hours service is not offered in the 2027 price schedule.');
 if(raw.proBonoNotarial!==undefined&&typeof raw.proBonoNotarial!=='boolean')error('The pro-bono selection must be true or false.');
 const needsCatalog=['loan','apostille','catalog'].includes(kind)||(kind==='estate'&&Boolean(raw.catalogItem));
 if(needsCatalog){
  if(!item||item.kind!==kind)pending('Choose a service from the 2027 price schedule for this quote.');
  else{
   const available=Object.hasOwn(item.rates,raw.mode)&&(item.rates[raw.mode]!==null||item.custom);
   if(!available)error('The selected service is unavailable in this appointment mode. Traditional will-signing is not offered online.');
   if(item.id==='estate_will'&&raw.estateType!=='will')pending('Review the Will with Self-Proving Affidavit scope and select the paper/in-person will category. Identify each actual authorized act; the title does not establish its certificate or oath structure.');
   if(raw.catalogAmount!=null&&!isMoney(raw.catalogAmount))error('The manually agreed service price must be a nonnegative dollar amount with at most two decimals.');
   if(selectedRate==null&&item.custom)pending('Enter an agreed custom quote for this language combination. No translation price has been assumed.');
   else if(selectedRate!=null&&!isMoney(selectedRate))error('The selected catalog rate is invalid. Review Business Settings.');
   const quantity=raw.catalogQuantity??1;
   if(!Number.isInteger(quantity)||quantity<1||quantity>10000||(item.unit!=='page'&&quantity!==1))error(item.unit==='page'?'Enter a whole translation page count from 1 to 10,000.':'Quote one assignment at a time; the selected service is not priced per document.');
   if(raw.catalogReviewed!==true)pending('Review the starting price, actual scope, document eligibility, and final agreed amount before completing the quote.');
   if(available&&isMoney(selectedRate)&&Number.isInteger(quantity)&&quantity>0&&quantity<=10000){
    if(item.inclusive){
     result.packageTarget=cents(selectedRate);
     const actTotal=result.lines.filter(line=>revenueCategories.includes(line.category)).reduce((sum,line)=>sum+line.amount,0);
     const serviceAmount=raw.packageServiceAmount;
     const description=typeof raw.packageServiceDescription==='string'?raw.packageServiceDescription:'',descriptionEs=typeof raw.packageServiceDescriptionEs==='string'?raw.packageServiceDescriptionEs:'';
     if(!textField(raw.packageServiceDescription??'',2000)||!textField(raw.packageServiceDescriptionEs??'',2000))error('The separate-service description must be text of no more than 2,000 characters.');
     if(serviceAmount!=null&&!isMoney(serviceAmount))error('The explicitly allocated separate-service amount must be a nonnegative dollar amount with at most two decimals.');
     result.packageAllocated=actTotal+(isMoney(serviceAmount)?cents(serviceAmount):0);
     result.packageRemaining=result.packageTarget-result.packageAllocated;
     if(!result.lines.some(line=>revenueCategories.includes(line.category)))pending('Identify the actual notarial acts included in this service before allocating its price.');
     if(serviceAmount==null||!String(description).trim()||raw.packageAllocationReviewed!==true)pending('Enter and review the genuine separate-service amount and description. The included notarial acts plus this allocation must equal the agreed service price; no remainder is charged automatically.');
     else if(result.packageRemaining!==0)pending(`The inclusive price is ${money(result.packageTarget)}; its actual notarial fees and separately agreed services differ by ${money(result.packageRemaining)}. Reconcile the allocation before quoting.`);
     else if(isMoney(serviceAmount)&&raw.catalogReviewed===true&&result.lines.some(line=>revenueCategories.includes(line.category))&&!result.pending.length&&!result.errors.length)add('catalog:service',item.label+' — separate service',item.labelEs+' — servicio independiente',cents(serviceAmount),'service',`Agreed scope: ${description.trim()}. Actual notarial fees are itemized separately within the same inclusive price. No legal advice or drafting.`,`Alcance acordado: ${(descriptionEs||description).trim()}. Los actos de notarización se detallan dentro del mismo precio inclusivo. No incluye asesoría legal ni redacción.`);
    }else if(kind==='catalog'){
     const line=add('catalog:service',item.label,item.labelEs,cents(selectedRate)*quantity,'service',item.unit==='page'?'Certified translation through third-party professionals, priced per page.':'Starting service price reviewed for this assignment.',item.unit==='page'?'Traducción certificada por profesionales externos, por página.':'Precio inicial revisado para este encargo.');
     line.quantity=quantity;line.rate=cents(selectedRate);
    }else if(kind==='apostille'){
     const line=result.lines.find(line=>line.id==='apostille:facilitation');if(line){line.label=item.label;line.labelEs=item.labelEs;}
    }
   }
  }
 }
 if(kind==='loan'){
  if((raw.printingPages??0)>0)pending('Standard loan-package printing and the borrower copy are included. Remove separate printing pages; use the reviewed oversized-package add-on when applicable.');
  warn('Loan signing includes coordination, signing-instruction review, standard package and borrower-copy printing, eligible notarial acts, completion review, standard mobile drop-off, and mobile travel within 25 miles. Online service requires lender, title company and platform acceptance. No legal or financial interpretation is provided.','La firma de préstamo incluye coordinación, revisión de instrucciones, impresión estándar y copia del prestatario, actos elegibles, revisión de firmas, entrega móvil estándar y viaje móvil dentro de 25 millas. El servicio en línea requiere aceptación del prestamista, compañía de títulos y plataforma. No se ofrece interpretación legal ni financiera.');
 }
 if(kind==='estate')warn('Estate documents must be prepared by the client or attorney. Online packages cover eligible documents only and exclude traditional Texas will-signing. Document selection, drafting, legal advice and legal-sufficiency review are not included.','Los documentos patrimoniales deben ser preparados por el cliente o su abogado. Los paquetes en línea abarcan solo documentos elegibles y excluyen la firma tradicional de testamentos de Texas. No se incluye selección, redacción, asesoría legal ni revisión de suficiencia jurídica.');
 if(kind==='apostille')warn('Starting coordination price only. Authorized government fees, records, translation, courier and embassy expenses are itemized separately. Priority and express service concern coordination and transport, not guaranteed government processing. Agencies issue apostilles; acceptance is not guaranteed. Additional expenses need client consent. Any overpayment is refunded and the final balance is due before delivery.','Precio inicial de coordinación. Las tasas gubernamentales, registros, traducción, mensajería y gastos de embajada autorizados se detallan por separado. El servicio prioritario o exprés se refiere a coordinación y transporte, sin garantizar plazos gubernamentales. Las autoridades emiten apostillas; no se garantiza aceptación. Los gastos adicionales requieren consentimiento. Se reembolsa cualquier pago excedente y el saldo vence antes de la entrega.');
 const addons=raw.addons??{};
 if(!addons||typeof addons!=='object'||Array.isArray(addons))error('Choose valid mobile add-ons.');
 else{
  for(const key of ['rush','holiday','oversized'])if(addons[key]!==undefined&&typeof addons[key]!=='boolean')error('Mobile add-on selections must be true or false.');
  if(addons.scanbacks!==undefined&&!['none','standard','extensive'].includes(addons.scanbacks))error('Choose one scanback tier: none, up to 50 pages, or 51+ pages.');
  const selected=['rush','holiday','oversized'].filter(key=>addons[key]===true);
  if(['standard','extensive'].includes(addons.scanbacks))selected.push('scanbacks_'+addons.scanbacks);
  if(['standard','extensive'].includes(addons.scanbacks)&&(raw.scanningAssignments??0)>0)pending('Scanbacks and a separate scanning assignment may duplicate the same work. Remove the separate scanning quantity or the scanback add-on before quoting.');
  if(selected.length&&raw.mode!=='mobile')error('The listed add-ons apply to mobile appointments only.');
  else if(selected.length&&!result.lines.some(line=>['service','notarial','online'].includes(line.category)))pending('Identify and price the main service before adding optional mobile services.');
  else for(const key of selected){const rate=s.pricing?.addons?.[key],labels=ADDON_LABELS[key];if(!isMoney(rate))error('Review the mobile add-on rates in Business Settings.');else add('addon:'+key,labels[0],labels[1],cents(rate),'service','Separate optional service selected for this quote.','Servicio opcional independiente seleccionado para esta cotización.');}
 }
 const travels=['mobile','ipen'].includes(raw.mode),hasWork=result.lines.some(line=>['service','notarial','online'].includes(line.category));
 if(travels){
  if(!['white-settlement','outside'].includes(raw.travelZone))pending('Select whether the appointment is inside White Settlement city limits or outside.');
  else if(raw.travelZone==='outside'){
   const distance=raw.distance,included=kind==='loan'?25:s.fees.includedRadius;
   if(!Number.isFinite(distance)||distance<0||distance>5000)error('Enter a valid one-way dispatch distance in miles.');
   else if(distance>s.fees.maxRadius)pending(`The one-way distance exceeds the ${s.fees.maxRadius}-mile maximum. No travel fee has been added; review service availability separately.`);
   else if(hasWork&&distance>included){
    if(!['one-way','round-trip'].includes(raw.travelDirection))pending('Choose one-way or round-trip travel billing explicitly; round-trip pricing applies only when agreed.');
    if(raw.mileageAmount!=null&&!isMoney(raw.mileageAmount))error('The manually agreed travel amount must be nonnegative dollars with at most two decimals.');
    const billableMiles=Math.max(0,distance-included)*(raw.travelDirection==='round-trip'?2:1);
    const amount=raw.mileageAmount==null?mileageAmount(billableMiles,s.fees.mileage):raw.mileageAmount;
    if(!isMoney(amount))error('The calculated travel amount is outside the supported dollar range. Review the mileage rate and distance before quoting.');
    if(raw.travelReviewed!==true)pending('Review and agree the itemized travel amount and billing direction with the client.');
    else if(['one-way','round-trip'].includes(raw.travelDirection)&&isMoney(amount))add('service:travel',raw.mileageAmount==null?'Agreed travel mileage':'Manually agreed travel amount',raw.mileageAmount==null?'Millaje de viaje acordado':'Importe de viaje acordado manualmente',cents(amount),'service',`${distance} one-way miles; ${included} included miles each billed direction. ${raw.travelDirection}; ${billableMiles} billable miles at ${money(cents(s.fees.mileage))}/mile.${raw.mileageAmount!=null?' Manual amount replaces the calculated mileage charge.':''}`,`${distance} millas de ida; ${included} millas incluidas en cada dirección facturada. ${raw.travelDirection==='round-trip'?'Ida y vuelta':'Solo ida'}; ${billableMiles} millas facturables a ${money(cents(s.fees.mileage))}/milla.${raw.mileageAmount!=null?' El importe manual reemplaza el cálculo del millaje.':''}`);
   }else if(hasWork&&raw.mileageAmount>0)error('No additional travel is charged within the included distance. Remove the manual travel amount.');
  }
 }
 if(raw.proBonoNotarial===true){
  for(const line of result.lines.filter(line=>revenueCategories.includes(line.category))){line.waiverAmount=line.amount;line.netAmount=0;line.discountEligible=false;result.waivedNotarial+=line.amount;}
  if(result.waivedNotarial)add('waiver:notarial','Pro-bono waiver of official notarial fees','Exención pro bono de honorarios oficiales de notarización',-result.waivedNotarial,'waiver','Official act and online-notarization fees waived. Separately agreed services remain itemized. No charitable deduction is claimed.','Se eximen los actos oficiales y cargos por notarización en línea. Los servicios independientes siguen detallados. No se declara una deducción caritativa.');
 }
 const discountCode=typeof raw.discountCode==='string'?raw.discountCode:'';
 const discountKind=raw.discountKind??'none',discountMethod=raw.discountMethod??'percent',discountNames={aa_employee:['AA employee discount','Descuento para empleado de AA'],aa_retiree:['AA retiree discount','Descuento para jubilado de AA'],aarp:['AARP discount','Descuento AARP'],senior:['Senior 65+ discount','Descuento para personas de 65 años o más'],hardship:['Discretionary hardship discount','Descuento discrecional por dificultad económica'],code:['Reviewed code discount','Descuento con código verificado']};
 result.discountEligibleSubtotal=result.lines.filter(line=>line.discountEligible).reduce((sum,line)=>sum+line.netAmount,0);
 if(discountKind!=='none'){
  if(!Object.hasOwn(discountNames,discountKind))error('Choose an available discount category.');
  if(!['percent','amount'].includes(discountMethod))error('Choose a dollar amount or percentage for the discount.');
  if(discountMethod==='percent'&&!isPercentage(raw.discountPercent??0))error('The discretionary discount must be a percentage from 0 to 100.');
  if(discountMethod==='amount'&&!isMoney(raw.discountAmount))error('The discretionary discount must be a nonnegative dollar amount with at most two decimals.');
  if(!textField(raw.discountCode??'',100))error('Discount code must be text of no more than 100 characters.');
  if(raw.discountReviewed!==true||(discountKind==='code'&&!discountCode.trim()))pending('Confirm the owner-approved discount amount and eligibility or code before applying it.');
  else if(Object.hasOwn(discountNames,discountKind)&&['percent','amount'].includes(discountMethod)&&((discountMethod==='percent'&&isPercentage(raw.discountPercent??0))||(discountMethod==='amount'&&isMoney(raw.discountAmount)))){
   const amount=discountMethod==='amount'?cents(raw.discountAmount):roundRatio(BigInt(result.discountEligibleSubtotal)*BigInt(Math.round((raw.discountPercent??0)*1000)),100000n);
   if(amount>result.discountEligibleSubtotal)error('The discount cannot exceed eligible charges remaining after the pro-bono waiver. Reimbursements and deposits are excluded.');
   else if(amount>0){
    allocateNetDiscount(result.lines,amount);result.discountAmount=amount;
    const labels=discountNames[discountKind],description=discountMethod==='amount'?`${money(amount)} owner-approved discount`:`${raw.discountPercent}% owner-approved discount`;
    add('discount',labels[0],labels[1],-amount,'discount',`${description}, allocated proportionally across eligible remaining fees. Reimbursements, deposits and waived acts are excluded.${discountKind==='code'?' Reviewed code: '+discountCode.trim()+'.':''}`,`${discountMethod==='amount'?money(amount):raw.discountPercent+'%'} de descuento autorizado, distribuido proporcionalmente entre los cargos elegibles restantes. Se excluyen reembolsos, depósitos y actos exentos.${discountKind==='code'?' Código verificado: '+discountCode.trim()+'.':''}`);
   }
  }
 }
 // Recalculate apostille credits after waivers and discounts; an excess payment is
 // refundable, never negative revenue or a second charge to the client.
 result.errors=result.errors.filter(message=>!message.startsWith('Actual apostille deposit received exceeds the calculated total.'));
 if(result.apostilleDepositTarget!==null&&result.quoteType!=='deposit-request')result.depositRequest=Math.max(0,Math.min(result.apostilleDepositTarget,result.lines.reduce((sum,line)=>sum+line.amount,0))-result.depositPaid);
 warn('No customer tax is automatically added. For bookkeeping, official notarial fees and other revenue are separated after discounts. Official notarial fees are generally exempt from self-employment tax, not federal income tax. Travel, add-ons and other services may be subject to self-employment tax. Verify the actual tax treatment with your tax professional. This estimate is not a record of earned or received income.','No se añade automáticamente impuesto al cliente. Para la contabilidad, los honorarios oficiales y otros ingresos se separan después de descuentos. Los honorarios oficiales generalmente están exentos del impuesto sobre trabajo por cuenta propia, no del impuesto federal sobre la renta. Los viajes, extras y otros servicios pueden estar sujetos al impuesto sobre trabajo por cuenta propia. Verifique el tratamiento real con su profesional tributario. Esta estimación no registra ingresos devengados ni recibidos.');
 return finish();
}

export function quoteText(result,input,s){
 if(s?.version===5)return legacyQuoteText(result,input,s);
 if(result.errors.length||result.pending.length||!result.canCopy)return '';
 const language=getQuoteLanguage(input.quoteLanguage),t=(en,es)=>localizedText(language,en,es);
 const service=s.services.find(item=>item.id===input.service),item=Object.hasOwn(CATALOG_BY_ID,input.catalogItem)?CATALOG_BY_ID[input.catalogItem]:null;
 const title=result.quoteType==='deposit-request'?t('APOSTILLE DEPOSIT REQUEST — FINAL TOTAL NOT SET','SOLICITUD DE DEPÓSITO PARA APOSTILLA — TOTAL FINAL PENDIENTE'):t('ESTIMATE — NOT A RECEIPT OR RECORD OF PAYMENT','ESTIMACIÓN — NO ES RECIBO NI CONSTANCIA DE PAGO');
 const output=[s.brand.name,title,`${localizedServiceName(service,language)}${item?' | '+t(item.label,item.labelEs):''}`,t(`Appointment mode: ${input.mode}`,`Modalidad: ${{mobile:'móvil',online:'en línea',office:'oficina',ipen:'electrónica presencial'}[input.mode]||input.mode}`),[s.brand.phone,s.brand.email].filter(Boolean).join(' | '),''];
 for(const line of result.lines){
  output.push(`${t(line.label,line.labelEs||line.label)}: ${line.quantity} x ${money(line.rate)} = ${money(line.amount)}`);
  const detail=t(line.detail,line.detailEs||line.detail);if(detail)output.push('  '+detail);
  if(line.waiverAmount>0)output.push(`  ${t('Pro-bono waiver','Exención pro bono')}: ${money(line.waiverAmount)}; ${t('net fee','cargo neto')}: ${money(line.netAmount)}.`);
  if(line.discountAmount>0)output.push(`  ${t('Allocated discount','Descuento asignado')}: ${money(line.discountAmount)}; ${t('net fee','cargo neto')}: ${money(line.netAmount)}.`);
 }
 if(result.packageTarget!==null)output.push('',`${t('Agreed inclusive service price before separate extras, waivers and discounts','Precio inclusivo acordado antes de extras, exenciones y descuentos')}: ${money(result.packageTarget)}.`,t('The actual notarial acts and explicitly agreed separate service are included once in this price.','Los actos oficiales y el servicio independiente acordado se incluyen una sola vez en este precio.'));
 if(result.quoteType==='deposit-request')output.push('',`${t('Initial apostille deposit requested','Depósito inicial de apostilla solicitado')}: ${money(result.depositRequest)}.`,t('Actual transaction expenses and the full final price remain subject to review. No final total or balance is stated.','Los gastos reales y el precio final completo siguen pendientes de revisión. No se indica un total final ni un saldo.'));
 else output.push('',`${t('Estimated total','Total estimado')}: ${money(result.total)}.`);
 if(result.apostilleDepositTarget!==null){
  output.push(`${t('Actual deposit received, credited once','Depósito recibido, acreditado una vez')}: ${money(result.depositPaid)}.`);
  if(result.balanceDue!==null)output.push(`${t('Remaining balance, due before delivery','Saldo restante, pagadero antes de la entrega')}: ${money(result.balanceDue)}.`);
  if(result.refundDue>0)output.push(`${t('Overpayment to refund','Pago excedente a reembolsar')}: ${money(result.refundDue)}.`);
 }
 output.push('',t('No customer tax has been added by this assistant.','Este asistente no ha añadido impuesto al cliente.'));
 // Revenue reporting stays in the owner-facing summary; the client quote remains concise.
 const bookkeeping='No customer tax is automatically added.';
 output.push(...result.warningMessages.filter(message=>!message.en.startsWith(bookkeeping)).map(message=>t(message.en,message.es)));
 output.push('',t('Travel is waived inside White Settlement city limits. Otherwise travel is quoted explicitly at the agreed one-way or round-trip basis, within the 40-mile one-way service limit. Official acts are charged only when performed. Quotes require verification of current Texas law and the actual documents.','Se exime el viaje dentro de los límites municipales de White Settlement. En otros casos se cotiza explícitamente la ida o ida y vuelta acordada, dentro del límite de servicio de 40 millas de ida. Los actos oficiales solo se cobran cuando se realizan. Las cotizaciones requieren verificar la ley vigente de Texas y los documentos reales.'),language==='es'?(s.policies.quoteEs||'La cotización completa se entregará antes de confirmar la cita.'):(s.policies.quote||''),'',language==='es'?(s.brand.signoffEs||'Gracias por su consideración.'):(s.brand.signoff||''),'',bilingualFeeNotice());
 return output.join('\n');
}
