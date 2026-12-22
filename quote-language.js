// Spanish wording is authored for this application; statutory English notice is exact.
// Sources: Government Code §§406.017, 406.024, 406.111 and Texas SOS educational guidance.
export const ENGLISH_NOTICE='I AM NOT AN ATTORNEY LICENSED TO PRACTICE LAW IN TEXAS AND MAY NOT GIVE LEGAL ADVICE OR ACCEPT FEES FOR LEGAL ADVICE.';
export const SPANISH_NOTICE='NO SOY ABOGADO AUTORIZADO PARA EJERCER LA ABOGACÍA EN TEXAS Y NO PUEDO DAR ASESORÍA LEGAL NI ACEPTAR HONORARIOS POR ASESORÍA LEGAL.';
export const TEXAS_FEE_SCHEDULE=Object.freeze([
 {id:'protest',en:'Bill or note protest for nonacceptance or nonpayment, including register and seal',es:'Protesto de letra o pagaré por falta de aceptación o pago, incluido el registro y el sello',feeEn:'$4',feeEs:'$4'},
 {id:'protest_notice',en:'Each notice of protest',es:'Cada aviso de protesto',feeEn:'$1',feeEs:'$1'},
 {id:'protest_other',en:'Protest in other cases',es:'Protesto en otros casos',feeEn:'$4',feeEs:'$4'},
 {id:'protest_certificate',en:'Certificate and seal for a protest',es:'Certificado y sello de un protesto',feeEn:'$4',feeEs:'$4'},
 {id:'acknowledgment',en:'Acknowledgment or proof of a written instrument for registration, including certificate and seal',es:'Reconocimiento o prueba de un instrumento escrito para su registro, incluido el certificado y el sello',feeEn:'First signature: $10; each additional signature: $1',feeEs:'Primera firma: $10; cada firma adicional: $1'},
 {id:'jurat',en:'Oath or affirmation, with certificate and seal',es:'Juramento o afirmación, con certificado y sello',feeEn:'$10',feeEs:'$10'},
 {id:'certificate',en:'Certificate under seal not otherwise provided for',es:'Certificado bajo sello no contemplado en otra categoría',feeEn:'$10',feeEs:'$10'},
 {id:'record_copy',en:'Copy of a record or paper in the Notary Public’s office',es:'Copia de un registro o documento del archivo de la oficina del Notary Public',feeEn:'$1 per page',feeEs:'$1 por página'},
 {id:'deposition',en:'Taking the deposition of a witness',es:'Toma de deposición de un testigo',feeEn:'$1 per 100 words',feeEs:'$1 por cada 100 palabras'},
 {id:'deposition_oath',en:'Swearing a witness for a deposition, including certificate, seal and related deposition business',es:'Juramento de un testigo para una deposición, incluido el certificado, el sello y los trámites relacionados con la deposición',feeEn:'$10',feeEs:'$10'},
 {id:'other_authorized',en:'Other authorized notarial act not otherwise provided for',es:'Otro acto de notarización autorizado no contemplado en otra categoría',feeEn:'$10',feeEs:'$10'},
 {id:'online',en:'Online notarization supplement',es:'Cargo adicional por notarización en línea',feeEn:'Up to $25 for each completed online notarization, plus the authorized underlying fee',feeEs:'Hasta $25 por cada notarización en línea completada, además del honorario autorizado por el acto correspondiente'}
].map(item=>Object.freeze(item)));
export const getQuoteLanguage=value=>value==='es'?'es':'en';
export const localizedText=(language,en,es)=>language==='es'?es:en;
const builtinNames={mobile:'Notarización móvil',ron:'Notarización remota en línea',estate:'Notarización de documentos patrimoniales',loan:'Firma de documentos de préstamo',catalog:'Mensajería y traducción',ipen:'Notarización electrónica presencial (IPEN)',i9:'Representante autorizado para el Formulario I-9',apostille:'Facilitación de apostillas',documents:'Servicios de documentos'};
export function localizedServiceName(service,language){
 if(language!=='es')return service?.name||'';
 return service?.nameEs||builtinNames[service?.id]||service?.name||'';
}
export function bilingualFeeNotice(){
 return [ENGLISH_NOTICE,SPANISH_NOTICE,'','Texas maximum notarial fees / Honorarios máximos por actos de notarización en Texas',...TEXAS_FEE_SCHEDULE.map(item=>`${item.en}: ${item.feeEn}.\n${item.es}: ${item.feeEs}.`),'These are maximum fees. A lower fee or no fee may be charged. Other business services are itemized separately.','Estos son honorarios máximos. Se puede cobrar menos o no cobrar. Los demás servicios comerciales se detallan por separado.'].join('\n');
}

