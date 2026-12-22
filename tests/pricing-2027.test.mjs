import test from 'node:test';
import assert from 'node:assert/strict';
import {defaults,migrateSettings} from '../defaults.js';
import {calculateQuote,quoteText,mileageAmount} from '../engine.js';
import {validateFeeSettings,serviceModes,OTHER_FEE_BASES} from '../fee-policy.js';
import {CATALOG,PRICING_RATES,ADDON_RATES} from '../pricing-schedule.js';
import {ENGLISH_NOTICE,SPANISH_NOTICE} from '../quote-language.js';

const settings=()=>structuredClone(defaults);
const ack=(extra={})=>({id:'example-act',type:'acknowledgment',signers:1,status:'planned',...extra});
const base=(extra={})=>({service:'ron',mode:'online',documents:[ack()],minutes:60,witnesses:0,distance:0,travelZone:'white-settlement',travelDirection:'one-way',mileageAmount:null,travelReviewed:false,witnessReviewed:false,estateType:'prepared',estatePricing:'single',catalogItem:'',catalogAmount:null,catalogQuantity:1,catalogReviewed:false,packageServiceAmount:null,packageServiceDescription:'',packageServiceDescriptionEs:'',packageAllocationReviewed:false,addons:{rush:false,holiday:false,scanbacks:'none',oversized:false},proBonoNotarial:false,printingPages:0,scanningAssignments:0,serviceQuantity:1,i9Authorized:false,serviceAmount:null,governmentCosts:null,postageCosts:null,expenseItems:[],apostilleCostsReviewed:false,depositPaid:0,afterHours:false,quoteLanguage:'en',discountKind:'none',discountMethod:'percent',discountPercent:0,discountAmount:0,discountCode:'',discountReviewed:false,...extra});
const q=(extra={},s=settings())=>calculateQuote(base(extra),s);
const ok=(r,total)=>{assert.deepEqual(r.errors,[]);assert.deepEqual(r.pending,[]);assert.equal(r.total,total);assert.equal(r.canCopy,true);assert.equal(r.taxAmount,0);assert.equal(r.taxPending,false);assert.ok(r.lines.every(line=>line.category!=='tax'));};
const packageInput=(kind,item,mode,amount,extra={})=>base({service:kind,mode,estateType:item==='estate_will'?'will':'prepared',catalogItem:item,catalogReviewed:true,packageServiceAmount:amount-(mode==='online'?35:10),packageServiceDescription:'Client-approved coordination and signing facilitation',packageServiceDescriptionEs:'Coordinación y facilitación de firma autorizadas por el cliente',packageAllocationReviewed:true,...extra});
const catalogInput=(item,amount,extra={})=>base({service:item.startsWith('apostille_')?'apostille':'catalog',mode:'office',documents:[],catalogItem:item,catalogReviewed:true,governmentCosts:0,postageCosts:0,apostilleCostsReviewed:true,...extra});
const sum=(r,key)=>r.lines.filter(l=>!['discount','waiver','tax'].includes(l.category)).reduce((n,l)=>n+(l[key]??0),0);

// Expected values are independently transcribed from the supplied schedule, not derived from implementation constants.
const loanExpected={loan_purchase:[175,150],loan_refinance:[150,125],loan_heloc:[125,95],loan_seller:[100,85],loan_reverse:[225,175],loan_modification:[85,65],loan_commercial:[250,200]};
const estateExpected={estate_will:[125,null],estate_trust:[150,125],estate_amendment:[125,95],estate_certification:[85,65],estate_durable_poa:[85,65],estate_medical_poa:[85,65],estate_directive:[85,65],estate_individual:[200,175],estate_couple:[275,225],estate_complex:[300,250]};
const otherExpected={apostille_texas:175,apostille_priority:250,apostille_express:325,apostille_federal:275,apostille_out_of_state:225,apostille_business:225,apostille_embassy:350,pickup:35,courier_domestic:25,courier_international:85,translation_english:45};

test('P01 Published defaults activate version6, $1 travel, 40-mile limit and reporting-only tax',()=>{
 assert.equal(defaults.version,6);assert.deepEqual(validateFeeSettings(defaults),[]);
 assert.deepEqual([defaults.fees.act,defaults.fees.additional,defaults.fees.ron],[10,1,25]);
 assert.deepEqual([defaults.fees.travel,defaults.fees.mileage,defaults.fees.includedRadius,defaults.fees.maxRadius,defaults.fees.deposit],[0,1,0,40,0]);
 assert.deepEqual(defaults.tax,{mode:'reporting',ratePercent:0});assert.equal(CATALOG.length,29);
 assert.deepEqual(ADDON_RATES,{rush:40,holiday:60,scanbacks_standard:25,scanbacks_extensive:40,oversized:25});
 assert.deepEqual(serviceModes('loan'),['mobile','online']);assert.deepEqual(serviceModes('catalog'),['office','mobile']);
});
for(const[kind,expected]of[['loan',loanExpected],['estate',estateExpected]])for(const[id,rates]of Object.entries(expected))for(const[at,mode]of ['mobile','online'].entries()){
 const amount=rates[at];
 test(`P catalog ${id} ${mode}: ${amount===null?'unavailable':`$${amount} inclusive`}`,()=>{
  assert.equal(PRICING_RATES[id][mode],amount);assert.equal(defaults.pricing.rates[id][mode],amount);
  const i=packageInput(kind,id,mode,amount??125),r=calculateQuote(i,defaults);
  if(amount===null){assert.ok(r.errors.length||r.pending.length);assert.equal(r.canCopy,false);assert.equal(quoteText(r,i,defaults),'');return;}
  ok(r,amount*100);assert.equal(r.packageTarget,amount*100);assert.equal(r.packageAllocated,amount*100);assert.equal(r.packageRemaining,0);
  assert.equal(r.reporting.officialNotarial,mode==='online'?3500:1000);assert.equal(r.reporting.ancillary,amount*100-r.reporting.officialNotarial);assert.equal(r.reporting.total,r.total);assert.equal(r.reporting.reimbursements,0);
 });
}
for(const[id,amount]of Object.entries(otherExpected))test(`P catalog ${id}: $${amount} starting service`,()=>{
 assert.equal(defaults.pricing.rates[id].office,amount);const i=catalogInput(id,amount),r=calculateQuote(i,defaults);ok(r,amount*100);assert.equal(r.reporting.officialNotarial,0);assert.equal(r.reporting.ancillary,amount*100);assert.equal(r.reporting.total,r.total);
});

test('P02 General fee examples remain35/36/70 and separate acknowledgment additional signatures',()=>{
 for(const[documents,total]of[[[ack()],3500],[[ack({signers:2})],3600],[[ack({id:'a'}),ack({id:'b'})],7000]])ok(q({documents}),total);
 ok(q({service:'mobile',mode:'mobile',documents:[ack({signers:3})]}),1200);
 ok(q({documents:[ack({type:'jurat'})]}),3500);
 assert.equal(q({documents:[ack({type:'jurat',signers:2})]}).canCopy,false);
});
test('P03 Statutory ceilings cannot be bypassed by packages, discounts or pro bono',()=>{
 for(const[key,value]of[['act',10.01],['additional',1.01],['ron',25.01]])for(const extra of [{},{proBonoNotarial:true},{discountKind:'hardship',discountMethod:'amount',discountAmount:1000,discountReviewed:true}]){const s=settings();s.fees[key]=value;const r=q(extra,s);assert.ok(r.errors.length);assert.equal(r.canCopy,false);assert.equal(r.lines.length,0);}
});
test('P04 Capped Other fees require actual reviewed authority and preserve zero/lower charges',()=>{
 for(const[basis,definition]of Object.entries(OTHER_FEE_BASES)){
  const row={id:'other',type:'other',signers:1,status:'planned',documentLabel:'Fictional supplied document',otherBasis:basis,manualRate:definition.cap,otherUnits:1,otherReviewed:true,otherAuthority:'Reviewed specific permitted act and unit.'};
  ok(q({service:'mobile',mode:'mobile',documents:[row]}),definition.cap*100);
  assert.equal(q({service:'mobile',mode:'mobile',documents:[{...row,manualRate:definition.cap+.01}],proBonoNotarial:true}).canCopy,false);
  assert.equal(q({service:'mobile',mode:'mobile',documents:[{...row,otherReviewed:false}]}).canCopy,false);
 }
});
test('P05 After-hours adds no fee and the 2027 unavailable selection is rejected',()=>{
 for(const mode of ['mobile','online']){const r=q({service:mode==='online'?'ron':'mobile',mode,afterHours:true});assert.equal(r.canCopy,false);assert.ok(r.errors.length||r.pending.length);assert.ok(r.lines.every(l=>!/after.hours/i.test(l.label)));}
});

test('P06 White Settlement waiver ignores stale distance and travel amount',()=>{
 for(const stale of [{distance:40,mileageAmount:80},{distance:9999,mileageAmount:999},{distance:NaN,mileageAmount:NaN}]){const r=q({service:'mobile',mode:'mobile',travelZone:'white-settlement',travelReviewed:true,...stale});ok(r,1000);assert.equal(r.reporting.ancillary,0);assert.equal(r.deposit,null);}
});
for(const[distance,direction,travel]of[[8,'one-way',8],[8,'round-trip',16],[40,'one-way',40],[40,'round-trip',80],[.75,'round-trip',1.5]])test(`P travel ${distance} mile ${direction} calculates $${travel}`,()=>{
 const r=q({service:'mobile',mode:'mobile',travelZone:'outside',distance,travelDirection:direction,travelReviewed:true});ok(r,1000+travel*100);assert.equal(r.reporting.officialNotarial,1000);assert.equal(r.reporting.ancillary,travel*100);assert.equal(r.deposit,null);
});
test('P07 Missing zone, trip direction or travel agreement cannot create a shareable guess',()=>{
 for(const extra of [{travelZone:''},{travelDirection:''},{travelReviewed:false}]){const i=base({service:'mobile',mode:'mobile',travelZone:'outside',distance:8,travelDirection:'one-way',travelReviewed:true,...extra}),r=calculateQuote(i,defaults);assert.equal(r.canCopy,false);assert.ok(r.pending.length||r.errors.length);assert.equal(quoteText(r,i,defaults),'');}
});
test('P08 Beyond40 miles cannot be approved by manual override or review checkbox',()=>{
 for(const distance of [40.01,41,100]){const r=q({service:'mobile',mode:'mobile',travelZone:'outside',distance,mileageAmount:0,travelDirection:'round-trip',travelReviewed:true});assert.equal(r.canCopy,false);assert.ok(r.pending.length||r.errors.length);}
});
test('P09 Manual travel amount is charged once, explicitzero is a waiver and rates are editable',()=>{
 const extra={service:'mobile',mode:'mobile',travelZone:'outside',distance:20,travelDirection:'round-trip',travelReviewed:true};ok(q({...extra,mileageAmount:9.5}),1950);ok(q({...extra,mileageAmount:0}),1000);
 const s=settings();s.fees.mileage=1.25;ok(q(extra,s),6000);assert.equal(mileageAmount(12,1),12);
 for(const mileageAmount of [-1,NaN,Infinity,1.001,'5'])assert.equal(q({...extra,mileageAmount}).canCopy,false);
});
for(const[distance,direction,extra]of[[0,'one-way',0],[25,'one-way',0],[25,'round-trip',0],[30,'one-way',5],[30,'round-trip',10],[40,'round-trip',30]])test(`P loan included travel ${distance}mi ${direction} adds$${extra}`,()=>{
 const i=packageInput('loan','loan_purchase','mobile',175,{travelZone:'outside',distance,travelDirection:direction,travelReviewed:true});const r=calculateQuote(i,defaults);ok(r,17500+extra*100);assert.equal(r.packageTarget,17500);
});
test('P10 Loan mobile included printing cannot be charged again through ordinary printing input',()=>{
 const i=packageInput('loan','loan_purchase','mobile',175,{printingPages:20});const r=calculateQuote(i,defaults);assert.ok(r.canCopy===false||r.total===17500);assert.ok(!r.lines.some(l=>l.id==='service:printing'&&l.amount>0));
});

for(const[key,addon,total]of[['rush',{rush:true},21500],['holiday',{holiday:true},23500],['standard',{scanbacks:'standard'},20000],['extensive',{scanbacks:'extensive'},21500],['oversized',{oversized:true},20000]])test(`P mobile add-on ${key} uses schedule once`,()=>{
 const i=packageInput('loan','loan_purchase','mobile',175,{addons:{rush:false,holiday:false,scanbacks:'none',oversized:false,...addon}});ok(calculateQuote(i,defaults),total);
});
test('P11 All mobile add-ons sum once and scanback tiers are exclusive',()=>{
 const i=packageInput('loan','loan_purchase','mobile',175,{addons:{rush:true,holiday:true,scanbacks:'extensive',oversized:true}}),r=calculateQuote(i,defaults);ok(r,34000);assert.equal(r.lines.filter(l=>/scanback/i.test(l.label)).length,1);
 assert.equal(calculateQuote({...i,addons:{...i.addons,scanbacks:'both'}},defaults).canCopy,false);
});
test('P12 Mobile add-ons cannot leak into online quotes',()=>{
 const i=packageInput('loan','loan_purchase','online',150,{addons:{rush:true,holiday:false,scanbacks:'none',oversized:false}});assert.equal(calculateQuote(i,defaults).canCopy,false);
});
test('P13 Package allocation is explicit and never invents a balancing service fee',()=>{
 for(const extra of [{packageServiceAmount:null},{packageServiceAmount:164.99},{packageServiceAmount:165.01},{packageServiceDescription:''},{packageAllocationReviewed:false},{catalogReviewed:false}]){
  const i=packageInput('loan','loan_purchase','mobile',175,extra),r=calculateQuote(i,defaults);assert.equal(r.canCopy,false);assert.equal(quoteText(r,i,defaults),'');assert.ok(r.lines.every(l=>!(l.category==='service'&&l.amount===16500)));
 }
});
test('P14 Manual package amount is editable without changing capped official fees',()=>{
 const i=packageInput('loan','loan_purchase','mobile',175,{catalogAmount:190,packageServiceAmount:180}),r=calculateQuote(i,defaults);ok(r,19000);assert.equal(r.reporting.officialNotarial,1000);assert.equal(r.reporting.ancillary,18000);
 const s=settings();s.pricing.rates.loan_purchase.mobile=195;const updated={...i,catalogAmount:null,packageServiceAmount:185};ok(calculateQuote(updated,s),19500);
});
test('P15 Failed package acts do not become a replacement service charge',()=>{
 const i=packageInput('loan','loan_purchase','mobile',175,{documents:[ack({status:'not_completed'})],packageServiceAmount:175}),r=calculateQuote(i,defaults);assert.equal(r.canCopy,false);assert.equal(r.reporting.officialNotarial,0);assert.ok(r.lines.every(l=>!(l.category==='service'&&l.amount===17500)));
});
test('P16 Online wills remain unavailable even with a manual amount or changed stored nullrate',()=>{
 const i=packageInput('estate','estate_will','online',125,{catalogAmount:125});assert.equal(calculateQuote(i,defaults).canCopy,false);
 const s=settings();s.pricing.rates.estate_will.online=125;assert.ok(validateFeeSettings(s).length);assert.equal(calculateQuote(i,s).canCopy,false);
});
test('P17 Catalog selection must match service and allowed mode',()=>{
 for(const extra of [{service:'loan',catalogItem:'estate_trust'},{service:'estate',catalogItem:'loan_purchase'},{service:'catalog',catalogItem:'apostille_texas'},{service:'loan',catalogItem:'constructor'},{service:'loan',catalogItem:'loan_purchase',mode:'office'}]){const r=q({...extra,catalogReviewed:true});assert.equal(r.canCopy,false);assert.ok(r.errors.length||r.pending.length);}
});

test('P18 Translation is $45 per page with no invented rates for other languages',()=>{
 ok(calculateQuote(catalogInput('translation_english',45,{catalogQuantity:3}),defaults),13500);
 const unknown=catalogInput('translation_other',null);assert.equal(calculateQuote(unknown,defaults).canCopy,false);
 ok(calculateQuote({...unknown,catalogAmount:120},defaults),12000);
 for(const catalogQuantity of [0,-1,.5,NaN,'2'])assert.equal(calculateQuote(catalogInput('translation_english',45,{catalogQuantity}),defaults).canCopy,false);
});
test('P19 Catalog approval and manual prices fail closed for malformed input',()=>{
 assert.equal(calculateQuote(catalogInput('courier_domestic',25,{catalogReviewed:false}),defaults).canCopy,false);
 for(const catalogAmount of [-1,NaN,Infinity,'25',1.001])assert.equal(calculateQuote(catalogInput('courier_domestic',25,{catalogAmount}),defaults).canCopy,false);
});
test('P20 Apostille estimates itemize pass-throughs and credit deposit once',()=>{
 const i=catalogInput('apostille_texas',175,{governmentCosts:15,postageCosts:20,expenseItems:[{id:'example',category:'translation',label:'Fictional supplier invoice',amount:40}],depositPaid:100}),r=calculateQuote(i,defaults);ok(r,25000);assert.equal(r.reporting.ancillary,17500);assert.equal(r.reporting.reimbursements,7500);assert.equal(r.balanceDue,15000);assert.equal(r.depositPaid,10000);assert.ok(r.lines.every(l=>!/deposit/i.test(l.label)));
});
test('P21 Unknown apostille expenses remain unknown rather than zero-price final invoice',()=>{
 const i=catalogInput('apostille_texas',175,{governmentCosts:null,apostilleCostsReviewed:false}),r=calculateQuote(i,defaults);assert.equal(r.total,null);assert.equal(r.balanceDue,null);assert.equal(r.quoteType,'deposit-request');assert.ok(!quoteText(r,i,defaults).includes('Estimated total:'));
});

for(const kind of ['aa_employee','aa_retiree','aarp','senior','hardship'])for(const method of ['percent','amount'])test(`P ${kind} discretionary ${method} discount`,()=>{
 const i=base({printingPages:10,discountKind:kind,discountMethod:method,discountPercent:10,discountAmount:5,discountReviewed:true}),r=calculateQuote(i,defaults);ok(r,4500);assert.equal(r.discountAmount,500);assert.equal(r.reporting.officialNotarial,3150);assert.equal(r.reporting.ancillary,1350);assert.equal(r.reporting.total,4500);
});
test('P22 Discretionary discount default is zero; selection does not invent an entitlement',()=>{
 for(const discountKind of ['aa_employee','aa_retiree','aarp','senior','hardship']){const r=q({discountKind,discountReviewed:true});ok(r,3500);assert.equal(r.discountAmount,0);const unresolved=q({discountKind,discountPercent:10,discountReviewed:false});assert.equal(unresolved.canCopy,false);assert.equal(unresolved.discountAmount,0);}
});
test('P23 Discount overages and malformed amounts never produce negative charges',()=>{
 for(const discountAmount of [-1,35.01,100000,NaN,Infinity,'1',1.001]){const r=q({discountKind:'hardship',discountMethod:'amount',discountAmount,discountReviewed:true});assert.equal(r.canCopy,false);assert.ok(r.errors.length||r.pending.length);}
 for(const discountPercent of [-1,100.001,NaN,'10',1.0001])assert.equal(q({discountKind:'aarp',discountPercent,discountReviewed:true}).canCopy,false);
 ok(q({discountKind:'hardship',discountMethod:'amount',discountAmount:35,discountReviewed:true}),0);
});
test('P24 Fixed-cent discount is deterministic across row order and totals reconcile',()=>{
 const s=settings();s.fees.act=.01;s.fees.ron=0;s.fees.printing=.01;
 const i=base({documents:[ack({id:'b'}),ack({id:'a'})],printingPages:1,discountKind:'hardship',discountMethod:'amount',discountAmount:.02,discountReviewed:true});
 const a=calculateQuote(i,s),b=calculateQuote({...i,documents:[...i.documents].reverse()},s);ok(a,1);ok(b,1);
 const shares=r=>Object.fromEntries(r.lines.filter(l=>l.discountEligible).map(l=>[l.id,l.discountAmount]).sort(([a],[b])=>a.localeCompare(b)));
 assert.deepEqual(shares(a),shares(b));assert.equal(a.reporting.total,1);assert.equal(sum(a,'netAmount'),1);
});
test('P25 Pass-through expenses and deposits are excluded from discount base',()=>{
 const i=catalogInput('apostille_texas',175,{governmentCosts:15,postageCosts:20,discountKind:'hardship',discountMethod:'amount',discountAmount:75,discountReviewed:true,depositPaid:50}),r=calculateQuote(i,defaults);ok(r,13500);assert.equal(r.discountEligibleSubtotal,17500);assert.equal(r.reporting.ancillary,10000);assert.equal(r.reporting.reimbursements,3500);assert.equal(r.balanceDue,8500);
 for(const l of r.lines.filter(l=>l.category==='reimbursement'))assert.equal(l.discountAmount,0);
});
test('P26 Pro-bono official acts are explicitly waived; travel and add-ons remain billable',()=>{
 const i=base({service:'mobile',mode:'mobile',travelZone:'outside',distance:8,travelDirection:'round-trip',travelReviewed:true,printingPages:2,proBonoNotarial:true}),r=calculateQuote(i,defaults);ok(r,1900);assert.equal(r.reporting.officialNotarial,0);assert.equal(r.reporting.ancillary,1900);assert.equal(r.reporting.waivedNotarial,1000);
 const text=quoteText(r,i,defaults);assert.match(text,/pro.bono|waiv/i);assert.doesNotMatch(text,/tax.deductible donation/i);
});
test('P27 RON pro bono waives actual ordinary and online official fees',()=>{
 const r=q({proBonoNotarial:true,printingPages:2});ok(r,300);assert.equal(r.reporting.waivedNotarial,3500);assert.equal(r.reporting.officialNotarial,0);assert.equal(r.reporting.ancillary,300);
});
test('P28 Pro bono reduces inclusive package price without shifting official fees to ancillary',()=>{
 const i=packageInput('loan','loan_purchase','mobile',175,{proBonoNotarial:true}),r=calculateQuote(i,defaults);ok(r,16500);assert.equal(r.reporting.ancillary,16500);assert.equal(r.reporting.officialNotarial,0);assert.equal(r.reporting.waivedNotarial,1000);
});
test('P29 Pro bono precedes discretionary discount on remaining eligible charges',()=>{
 const r=q({proBonoNotarial:true,printingPages:10,discountKind:'hardship',discountMethod:'amount',discountAmount:5,discountReviewed:true});ok(r,1000);assert.equal(r.discountEligibleSubtotal,1500);assert.equal(r.reporting.officialNotarial,0);assert.equal(r.reporting.ancillary,1000);assert.equal(r.reporting.waivedNotarial,3500);
});
test('P30 Legacy tax inputs cannot add customer tax or label official income universally exempt',()=>{
 for(const taxTreatment of ['percentage','entered','exempt','']){
  const i=base({printingPages:10,taxTreatment,taxRatePercent:8.25,taxAmount:500,taxReviewed:true,taxNote:'Old saved review',taxClassifications:{'act:example-act:base':'taxable','service:printing':'taxable'}}),r=calculateQuote(i,defaults);ok(r,5000);assert.equal(r.reporting.officialNotarial,3500);assert.equal(r.reporting.ancillary,1500);const text=quoteText(r,i,defaults);assert.doesNotMatch(text,/PRE-TAX ESTIMATE|tax.free income|8\.25%/i);
 }
});
test('P31 English and Spanish outputs have identical currency amounts and both nonattorney notices',()=>{
 const i=base({printingPages:2,discountKind:'senior',discountMethod:'amount',discountAmount:3,discountReviewed:true}),r=calculateQuote(i,defaults),en=quoteText(r,i,defaults),es=quoteText(r,{...i,quoteLanguage:'es'},defaults);
 assert.deepEqual(en.match(/\$[\d,]+\.\d{2}/g),es.match(/\$[\d,]+\.\d{2}/g));for(const text of [en,es]){assert.ok(text.includes(ENGLISH_NOTICE));assert.ok(text.includes(SPANISH_NOTICE));}
 assert.match(es,/estimaci|cotizaci/i);
});

test('P32 v5 migration activates supplied schedule while preserving customization and zero statutory rates',()=>{
 const old=settings();old.version=5;delete old.pricing;Object.assign(old.fees,{travel:30,deposit:30,mileage:.76,includedRadius:10,maxRadius:35,act:0,additional:.5,ron:12.5});old.tax={ratePercent:8.25};old.brand.name='Fictional saved brand';old.brand.email='quotes@papeleotx.com';old.replies[0].body='Custom reusable message';old.discounts={aaPercent:7.5,codes:[{code:'VERIFIED',percent:10}]};old.services.push({id:'custom-example',kind:'manual',name:'Custom example service'});const before=JSON.stringify(old),m=migrateSettings(old);
 assert.equal(JSON.stringify(old),before);assert.equal(m.version,6);assert.deepEqual([m.fees.travel,m.fees.deposit,m.fees.mileage,m.fees.includedRadius,m.fees.maxRadius],[0,0,1,0,40]);assert.deepEqual([m.fees.act,m.fees.additional,m.fees.ron],[0,.5,12.5]);assert.deepEqual(m.tax,{mode:'reporting',ratePercent:0});assert.equal(m.pricing.rates.estate_individual.mobile,200);assert.equal(m.brand.name,'Fictional saved brand');assert.equal(m.replies[0].body,'Custom reusable message');assert.deepEqual(m.discounts,old.discounts);assert.notEqual(m.discounts.codes,old.discounts.codes);assert.ok(m.services.some(s=>s.id==='custom-example'));assert.deepEqual(validateFeeSettings(m),[]);assert.deepEqual(migrateSettings(m),m);
});
test('P33 Migration from all supported old schemas is pure, capped and idempotent',()=>{
 for(const version of [1,2,3,4,5]){const old=settings();old.version=version;old.fees.ronTech=15;old.fees.act=100;old.fees.ron=26;const before=JSON.stringify(old),m=migrateSettings(old);assert.equal(JSON.stringify(old),before);assert.equal(m.version,6);assert.equal(m.fees.act,0);assert.equal(m.fees.ron,0);assert.equal(Object.hasOwn(m.fees,'ronTech'),false);assert.deepEqual(validateFeeSettings(m),[]);assert.deepEqual(migrateSettings(m),m);}
});
test('P34 v6 catalog edits survive reload and remain separate from defaults',()=>{
 const s=settings();s.pricing.rates.loan_purchase.mobile=185;s.pricing.addons.rush=42;const m=migrateSettings(s);assert.equal(m.pricing.rates.loan_purchase.mobile,185);assert.equal(m.pricing.addons.rush,42);assert.equal(defaults.pricing.rates.loan_purchase.mobile,175);assert.equal(defaults.pricing.addons.rush,40);assert.deepEqual(validateFeeSettings(m),[]);
});
test('P35 Catalog settings reject negative, nonnumeric, fractional-cent and unavailable-rate overrides',()=>{
 for(const value of [-1,NaN,Infinity,'175',1.005]){const s=settings();s.pricing.rates.loan_purchase.mobile=value;assert.ok(validateFeeSettings(s).length);assert.equal(q({},s).canCopy,false);}
 const missing=settings();delete missing.pricing.rates.loan_purchase;assert.ok(validateFeeSettings(missing).length);
 for(const value of [0,125]){const s=settings();s.pricing.rates.estate_will.online=value;assert.ok(validateFeeSettings(s).length);}
});
test('P36 Quote calculations do not mutate inputs or business settings',()=>{
 const s=settings(),i=packageInput('estate','estate_individual','mobile',200,{discountKind:'aarp',discountPercent:10,discountReviewed:true,proBonoNotarial:true}),s0=JSON.stringify(s),i0=JSON.stringify(i);const r=calculateQuote(i,s);ok(r,17100);assert.equal(JSON.stringify(s),s0);assert.equal(JSON.stringify(i),i0);
});

test('P37 Apostille overpayment produces a refund without negative balance or revenue',()=>{
 const i=catalogInput('apostille_texas',175,{governmentCosts:15,postageCosts:10,depositPaid:300}),r=calculateQuote(i,defaults);ok(r,20000);assert.equal(r.balanceDue,0);assert.equal(r.refundDue,10000);assert.equal(r.reporting.total,20000);assert.equal(r.depositRequest,0);assert.match(quoteText(r,i,defaults),/Overpayment to refund: \$100.00/);
 const discounted=calculateQuote({...i,discountKind:'aarp',discountPercent:10,discountReviewed:true},defaults);ok(discounted,18250);assert.equal(discounted.refundDue,11750);assert.equal(discounted.reporting.ancillary,15750);assert.equal(discounted.reporting.reimbursements,2500);
});
test('P38 Ordinary scanning cannot duplicate a selected scanback service',()=>{
 const i=packageInput('loan','loan_purchase','mobile',175,{scanningAssignments:1,addons:{rush:false,holiday:false,scanbacks:'standard',oversized:false}}),r=calculateQuote(i,defaults);assert.equal(r.canCopy,false);assert.ok(r.pending.length||r.errors.length);
});
test('P39 All cent amounts through $62 allocate exactly without negative line revenue',()=>{
 const s=settings();s.fees.printing=27;
 for(let discountCents=0;discountCents<=6200;discountCents++){
  const r=q({printingPages:1,discountKind:'hardship',discountMethod:'amount',discountAmount:discountCents/100,discountReviewed:true},s);ok(r,6200-discountCents);assert.equal(r.reporting.total,r.total);assert.equal(r.reporting.officialNotarial+r.reporting.ancillary+r.reporting.reimbursements,r.total);assert.ok(r.lines.filter(l=>l.discountEligible).every(l=>l.netAmount>=0));
 }
});
test('P40 Malformed catalog, description and discount text cannot crash the quote engine',()=>{
 for(const catalogItem of ['__proto__','constructor','toString',null,3,{}]){const r=q({service:'loan',mode:'mobile',catalogItem,catalogReviewed:true});assert.equal(r.canCopy,false);}
 for(const packageServiceDescription of [null,3,{},[]]){const i=packageInput('loan','loan_purchase','mobile',175,{packageServiceDescription}),r=calculateQuote(i,defaults);assert.equal(r.canCopy,false);}
 for(const discountCode of [null,3,{},[]]){const r=q({discountKind:'code',discountCode,discountPercent:10,discountReviewed:true});assert.equal(r.canCopy,false);}
});
test('P41 Malformed service collections fail closed instead of throwing',()=>{
 for(const services of [[null],{},null,undefined,[]]){const s=settings();s.services=services;const r=calculateQuote(base(),s);assert.equal(r.canCopy,false);assert.ok(r.errors.length);assert.equal(r.total,0);}
});
