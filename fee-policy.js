// Texas fee limits reviewed 2026-11-28. Recheck official sources before changing.
// https://tcss.legis.texas.gov/Docs/GV/htm/GV.406.htm#406.024
// https://www.sos.state.tx.us/statdoc/online-np-educational.shtml
export const TX_FEE_CAPS=Object.freeze({act:10,additional:1,ron:25});
export const RETIRED_FEE_KEYS=Object.freeze(['ronHour','mobileHour','ronTech','minimumMinutes']);
const currencyKeys=['act','additional','ron','travel','witness','mileage','deposit','cancellation','late','noShow'];
export const isMoney=value=>typeof value==='number'&&Number.isFinite(value)&&value>=0&&value<=100000&&Math.abs(value*100-Math.round(value*100))<1e-7;
export function validateFeeSettings(settings){
 const errors=[];
 if(settings?.version!==3||!settings.fees)return ['Fee settings require the version 3 review.'];
 if(!['texas','tx'].includes(String(settings.brand?.state||'').trim().toLowerCase()))errors.push('This calculator supports Texas fee rules only.');
 const fees=settings.fees;
 for(const key of currencyKeys)if(!isMoney(fees[key]))errors.push(`${key} must be a nonnegative dollar amount with at most two decimal places.`);
 for(const [key,cap] of Object.entries(TX_FEE_CAPS))if(fees[key]>cap)errors.push(`${key} cannot exceed the Texas maximum of $${cap.toFixed(2)}.`);
 for(const key of RETIRED_FEE_KEYS)if(Object.hasOwn(fees,key))errors.push(`Remove retired fee setting ${key}; notarization time and platform costs are not extra fee lines.`);
 for(const key of ['includedRadius','maxRadius'])if(!Number.isFinite(fees[key])||fees[key]<0||fees[key]>5000)errors.push(`${key} must be between 0 and 5,000 miles.`);
 if(fees.maxRadius<fees.includedRadius)errors.push('Maximum radius cannot be smaller than included radius.');
 if(fees.deposit>fees.travel)errors.push('Travel deposit cannot exceed the base travel charge.');
 for(const key of ['lateMinutes','cancellationWindow'])if(!Number.isInteger(fees[key])||fees[key]<1||fees[key]>1440)errors.push(`${key} must be a whole number between 1 and 1,440 minutes.`);
 if(['cancellation','late','noShow'].some(key=>fees[key]!==0))errors.push('Cancellation, late-arrival and no-show charges require a separately reviewed policy; the current policy keeps them at $0.');
 return [...new Set(errors)];
}
