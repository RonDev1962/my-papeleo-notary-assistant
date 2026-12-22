import {PRICING_RATES,ADDON_RATES} from './pricing-schedule.js';
// Texas notarial ceilings remain independent of owner-specified business rates.
// https://tcss.legis.texas.gov/Docs/GV/htm/GV.406.htm#406.024
// https://www.sos.state.tx.us/statdoc/online-np-educational.shtml
export const TX_FEE_CAPS=Object.freeze({act:10,additional:1,ron:25});
export const TX_TAX_RATE_MAX=8.25;
// Units refer to the reviewed act, never automatically to the document title.
export const OTHER_ACT_BASES=Object.freeze({
 acknowledgment:Object.freeze({label:'Acknowledgment / proof',labelEs:'Reconocimiento / prueba',cap:10,unit:'first signature',ron:true}),
 jurat:Object.freeze({label:'One-person oath / jurat',labelEs:'Juramento / acta de juramento de una persona',cap:10,unit:'one-principal oath / jurat',ron:true}),
 certificate:Object.freeze({label:'Certificate under seal',labelEs:'Certificado bajo sello',cap:10,unit:'certificate under seal',ron:true}),
 record_copy:Object.freeze({label:'Copy of records in the Notary Public office',labelEs:'Copia de registros de la oficina del Notary Public',cap:1,unit:'page of office records',ron:false}),
 deposition:Object.freeze({label:'Deposition testimony',labelEs:'Testimonio de deposición',cap:1,unit:'reviewed 100-word billing unit',ron:false}),
 deposition_oath:Object.freeze({label:'Deposition-witness oath',labelEs:'Juramento del testigo de una deposición',cap:10,unit:'deposition-witness oath',ron:true}),
 protest:Object.freeze({label:'Bill or note protest',labelEs:'Protesto de letra o pagaré',cap:4,unit:'bill or note protest',ron:false}),
 protest_notice:Object.freeze({label:'Notice of protest',labelEs:'Aviso de protesto',cap:1,unit:'notice of protest',ron:false}),
 protest_other:Object.freeze({label:'Protest in other cases',labelEs:'Protesto en otros casos',cap:4,unit:'other protest',ron:false}),
 protest_certificate:Object.freeze({label:'Protest certificate and seal',labelEs:'Certificado y sello de protesto',cap:4,unit:'protest certificate and seal',ron:false}),
 other_authorized:Object.freeze({label:'Other authorized notarial act',labelEs:'Otro acto de notarización autorizado',cap:10,unit:'other authorized notarial act',ron:true})
});
export const OTHER_FEE_BASES=OTHER_ACT_BASES;
export const RETIRED_FEE_KEYS=Object.freeze(['ronHour','mobileHour','ronTech','minimumMinutes']);
const modesByService=Object.freeze({mobile:['mobile'],online:['online'],estate:['mobile','online','ipen'],loan:['mobile','online'],catalog:['office','mobile'],ipen:['ipen'],i9:['office','mobile'],apostille:['office','mobile'],documents:['office','mobile'],manual:['office','mobile']});
export const serviceModes=kind=>Object.hasOwn(modesByService,kind)?[...modesByService[kind]]:[];
export const isNotarialService=kind=>['mobile','online','estate','loan','ipen'].includes(kind);
const currencyKeys=['act','additional','ron','travel','witness','mileage','deposit','cancellation','late','noShow','printing','scanning','i9','apostilleDeposit','estateIndividual','estateAttorney'];
export const isMoney=value=>typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100000&&Math.abs(value*100-Math.round(value*100))<1e-7;
export const isPercentage=(value,max=100)=>typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=max&&Math.abs(value*1000-Math.round(value*1000))<1e-7;
export function validateFeeSettings(settings){
 const errors=[];
 if(![5,6].includes(settings?.version)||!settings.fees)return ['Fee settings require the version 6 pricing review.'];
 if(!['texas','tx'].includes(String(settings.brand?.state||'').trim().toLowerCase()))errors.push('This calculator supports Texas fee rules only.');
 const fees=settings.fees;
 for(const key of currencyKeys)if(!isMoney(fees[key]))errors.push(`${key} must be a nonnegative dollar amount with at most two decimal places.`);
 for(const [key,cap] of Object.entries(TX_FEE_CAPS))if(fees[key]>cap)errors.push(`${key} cannot exceed the Texas maximum of $${cap.toFixed(2)}.`);
 for(const key of RETIRED_FEE_KEYS)if(Object.hasOwn(fees,key))errors.push(`Remove retired fee setting ${key}; notarization time and platform costs are not extra fee lines.`);
 for(const key of ['includedRadius','maxRadius'])if(!Number.isFinite(fees[key])||fees[key]<0||fees[key]>5000)errors.push(`${key} must be between 0 and 5,000 miles.`);
 if(fees.maxRadius<fees.includedRadius)errors.push('Maximum radius cannot be smaller than included radius.');
 if(settings.version===5&&fees.deposit>fees.travel)errors.push('Travel deposit cannot exceed the base travel charge.');
 for(const key of ['lateMinutes','cancellationWindow'])if(!Number.isInteger(fees[key])||fees[key]<1||fees[key]>1440)errors.push(`${key} must be a whole number between 1 and 1,440 minutes.`);
 if(settings.version===5&&!isPercentage(settings.tax?.ratePercent,TX_TAX_RATE_MAX))errors.push('The Texas tax-rate preset must be between 0% and 8.25%, with at most three decimal places.');
 if(settings.version===6){
  if(settings.tax?.mode!=='reporting'||settings.tax?.ratePercent!==0)errors.push('Version 6 separates revenue for reporting and does not calculate customer tax.');
  const rates=settings.pricing?.rates,addons=settings.pricing?.addons;
  if(!rates||typeof rates!=='object'||Array.isArray(rates))errors.push('The editable 2027 service price schedule is required.');
  else{
   for(const [id,expected] of Object.entries(PRICING_RATES)){
    const actual=rates[id];
    if(!actual||typeof actual!=='object'||Array.isArray(actual)){errors.push(`Missing pricing for ${id}.`);continue;}
    for(const [mode,rate] of Object.entries(expected)){
     if(rate===null&&actual[mode]!==null)errors.push(`${id} / ${mode} requires manual custom pricing or is unavailable; it cannot be enabled with a preset rate.`);
     else if(rate!==null&&!isMoney(actual[mode]))errors.push(`${id} / ${mode} must be a nonnegative dollar amount with at most two decimal places.`);
    }
    if(Object.keys(actual).some(mode=>!Object.hasOwn(expected,mode)))errors.push(`${id} contains an unsupported appointment mode.`);
   }
   if(Object.keys(rates).some(id=>!Object.hasOwn(PRICING_RATES,id)))errors.push('The service price schedule contains an unknown service ID.');
  }
  if(!addons||typeof addons!=='object'||Array.isArray(addons))errors.push('The editable 2027 add-on rates are required.');
  else{
   for(const id of Object.keys(ADDON_RATES))if(!isMoney(addons[id]))errors.push(`${id} must be a nonnegative dollar amount with at most two decimal places.`);
   if(Object.keys(addons).some(id=>!Object.hasOwn(ADDON_RATES,id)))errors.push('The add-on price schedule contains an unknown add-on ID.');
  }
 }
 if(!isPercentage(settings.discounts?.aaPercent))errors.push('The AA discount preset must be between 0% and 100%, with at most three decimal places.');
 if(!Array.isArray(settings.discounts?.codes)||settings.discounts.codes.length>100)errors.push('Discount code presets must be an array of at most 100 entries.');
 else{
  const seen=new Set();
  for(const preset of settings.discounts.codes){
   const code=typeof preset?.code==='string'?preset.code.trim():'';
   if(!code||code.length>100||seen.has(code.toUpperCase())||!isPercentage(preset?.percent))errors.push('Each discount preset needs a unique code and a percentage between 0% and 100%.');
   seen.add(code.toUpperCase());
  }
 }
 // Policy event amounts are stored separately; no policy charge is added to a quote.
 return [...new Set(errors)];
}

