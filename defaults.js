import {TX_FEE_CAPS,RETIRED_FEE_KEYS,isMoney} from './fee-policy.js';
export const assets=[
 ['papeleo-logo.png','Papeleo signature logo'],['PPLO_LogoStatic_round_1024.png','Papeleo round logo'],['logo-wordmark.svg','Papeleo wordmark'],['PPLO_ProfilePhoto_AboutMe_medium.jpg','Ron at his notary desk'],['PPLO_ProfilePhoto2_ContactMe.jpg','Ron at the Fort Worth Stockyards'],['nth-trained.png','Notary Training Hub'],['estate-planning.png','Estate planning badge'],['loan-signing.png','Loan signing specialist'],['property-inspector.png','Property and mortgage field inspector'],['apostille.png','Apostille services facilitator'],['nna.png','National Notary Association graphic'],['aan.jpg','American Association of Notaries graphic']
];
export const defaults={version:3,
 brand:{name:'Papeleo Notary & Services',app:'My Papeleo Notary Assistant',tagline:'Your documents are my priority!',home:"Need a notary! I’m your guy!",city:'White Settlement, TX',state:'Texas',website:'http://www.papeleotx.com',booking:'https://calendly.com/ronaldscott-papeleotx',email:'quotes@papeleotx.com',phone:'682-334-3664',primary:'#6A0DAD',secondary:'#4B0082',accent:'#AA7C11',logo:'papeleo-logo.png',greeting:'Hello!',signoff:'Thank you for your consideration.',voice:'Welcoming, friendly, professional. Short and to the point. No emojis, overly familiar phrases, or legal jargon.',hours:'By appointment'},
 services:[{id:'mobile',name:'Mobile Notary',kind:'mobile'},{id:'ron',name:'Remote Online Notary',kind:'online'},{id:'estate',name:'Estate Planning',kind:'manual'}],
 fees:{act:10,additional:1,witness:45,travel:30,ron:25,mileage:0.76,includedRadius:15,maxRadius:35,deposit:30,cancellation:0,cancellationWindow:60,late:0,lateMinutes:30,noShow:0},
 policies:{quote:'Quotes will be estimates until all final details are established and agreed. Full quote will be furnished before appointment confirmation.',travel:'Travel fees, additional mileage and travel deposits are waived for appointments inside White Settlement city limits. Outside White Settlement: separately agreed base round-trip travel service from White Settlement, TX. Confirm scope, fee basis and cancellation terms before booking. Beyond the included radius, add an agreed additional-mileage amount up to the maximum service radius. Billable extra miles are entered manually; no one-way or round-trip assumption is made.',id:'Valid US government-issued photo ID with current address.',documents:'Please do not sign any documents before your scheduled session.',space:'If meeting in a private home or apartment, please provide a clean space to complete the signing.',legal:"I’m not authorized to provide legal advice. Please contact an attorney for help choosing or completing documents.",area:'Tarrant County: White Settlement, Lake Worth, Benbrook, Saginaw, Watauga, Euless, Hurst, Bedford',payments:'Credit Card, Cash, Zelle, PayPal, Venmo',onlinePayments:'Credit cards, Zelle, PayPal, Venmo',deposit:'No travel deposit applies inside White Settlement city limits. Outside White Settlement, a separately agreed travel deposit is credited to the travel service charge, not added to the estimate. Confirm refund and cancellation terms before booking.',cancellation:'No automatic cancellation fee is included. Any separately agreed policy requires review before use.',late:'No automatic late-arrival or no-show fee is included. Failed or incomplete notarizations do not earn notarial or RON fees; review any distinct service actually supplied separately.'},
 replies:[
 {id:'remote',title:'Can’t meet in person',question:"I can’t meet in person. What option do I have?",body:'{{greeting}}\n\nRemote Online Notarizations are available as a preferred option. You can connect from a computer, tablet, or smartphone. Appointments are available through {{booking}}.\n\n{{signoff}}\n{{business}}'},
 {id:'requirements',title:'Getting ready for RON',question:'What do I need for a Remote Online Notarization?',body:'{{greeting}}\n\nYou’ll need a valid, unexpired US government-issued photo ID, a reliable internet connection, and a computer, tablet, or smartphone with a working camera and microphone. Confirm accepted identification with us before your appointment. Please do not send ID images through this assistant.\n\n{{signoff}}\n{{business}}'},
 {id:'payments',title:'Payment options',question:'What payment options do you accept?',body:'{{greeting}}\n\nFor Remote Online Notarizations, we accept {{onlinePayments}}. For mobile appointments, we accept {{payments}}. We’ll furnish your full quote before confirming your appointment.\n\n{{signoff}}\n{{business}}'},
 {id:'legal',title:'Help choosing documents',question:'Can you help me choose and fill out documents?',body:'{{greeting}}\n\n{{legal}} I’ll be happy to assist with the notarization once your documents are ready.\n\n{{signoff}}\n{{business}}'},
 {id:'spanish',title:'Servicio en español',question:'¿Hablas español?',body:'¡Hola!\n\nSí, con mucho gusto, podemos servirle en español si lo desea. Puede solicitar una cita en {{booking}} o escribirnos a {{email}}.\n\nGracias por su consideración.\n{{business}}'}],
 prep:[
 {id:'confirmation',title:'Appointment confirmation',body:'{{greeting}}\n\nYour {{mode}} appointment is scheduled for [DATE] at [TIME + TIME ZONE], subject to acceptance of your final quote. Please confirm these details through our booking channel.\n\n{{modeDetails}}\n{{documents}}\n\n{{signoff}}\n{{business}}'},
 {id:'checklist',title:'Before your appointment',body:'{{greeting}}\n\nA few reminders for your {{mode}} appointment:\n\n1. {{id}} Confirm accepted identification with us before the appointment; do not send ID images through this assistant.\n2. {{documents}}\n3. {{modeDetails}}\n4. Review and agree to the full quote before appointment confirmation.\n\n{{signoff}}\n{{business}}'},
 {id:'reschedule',title:'Cancellation & rescheduling',body:'{{greeting}}\n\nPlease contact us at {{email}} if you need to change your appointment.\n\n{{cancellation}}\n{{late}}\n\n{{signoff}}\n{{business}}'}]
};

// Migration is applied in memory only; saving remains an explicit user action.
// Preserve brand, templates and valid lower rates, but retire unsafe fee paths.
export function migrateSettings(saved){
 if(![1,2].includes(saved?.version)||!saved.fees)return saved;
 const legacyPolicies=saved.policies||{};
 const migrated={...saved,version:3,brand:{phone:defaults.brand.phone,...saved.brand},fees:{...defaults.fees,...saved.fees},policies:{...defaults.policies,...legacyPolicies}};
 const notes=['Legacy fee settings reviewed: notarial hourly/platform charges removed; cancellation, late-arrival and no-show fees disabled.'];
 for(const key of RETIRED_FEE_KEYS)delete migrated.fees[key];
 for(const key of ['cancellation','late','noShow'])migrated.fees[key]=0;
 for(const [key,cap] of Object.entries(TX_FEE_CAPS)){
  if(!isMoney(migrated.fees[key])||migrated.fees[key]>cap){
   migrated.fees[key]=0;
   notes.push(`${key} was invalid or above the Texas limit; set to $0 pending review.`);
  }
 }
 if(saved.version===1)migrated.fees.mileage=defaults.fees.mileage;
 // Retain custom policies for review; replace only known, obsolete default text.
 if(legacyPolicies.travel?.startsWith('Non-refundable '))migrated.policies.travel=defaults.policies.travel;
 if(legacyPolicies.deposit==='Mobile appointments require the round-trip travel fee shown below. This is part of the travel charge, not an extra fee.')migrated.policies.deposit=defaults.policies.deposit;
 if(legacyPolicies.cancellation==='Cancellation within the stated window before a mobile appointment is subject to the cancellation fee.')migrated.policies.cancellation=defaults.policies.cancellation;
 if(legacyPolicies.late==='Late arrivals: the stated fee applies per stated interval. No-shows: flat no-show fee. These are separate policy scenarios; they are not automatically added to a quote.')migrated.policies.late=defaults.policies.late;
 if(!migrated.policies.travel.startsWith('Travel fees, additional mileage and travel deposits are waived for appointments inside White Settlement city limits.'))migrated.policies.travel='Travel fees, additional mileage and travel deposits are waived for appointments inside White Settlement city limits. Outside that city-limit waiver, review this saved policy before use: '+migrated.policies.travel;
 migrated.feeReviewNotice=notes.join(' ')+' Travel fees and travel deposits are waived inside White Settlement city limits. RON now prices each supported notarization separately; an agreed lower session package remains possible through lower rates or manual discount review. Review saved custom policies and templates before reuse. Brand details and reusable text were otherwise preserved. Save to retain these reviewed settings.';
 return migrated;
}
