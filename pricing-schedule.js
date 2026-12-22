// Rates supplied by Papeleo in PPLO_2027PriceSchedule.docx; effective on publication.
// A null rate means unavailable, never a zero-dollar service.
export const CATALOG = [
 ['loan_purchase','loan','Real Estate Purchase','Compra de inmueble',175,150],
 ['loan_refinance','loan','Mortgage Refinance','Refinanciamiento hipotecario',150,125],
 ['loan_heloc','loan','Home Equity / HELOC','Préstamo sobre el valor de la vivienda / HELOC',125,95],
 ['loan_seller','loan','Seller Closing','Cierre del vendedor',100,85],
 ['loan_reverse','loan','Reverse Mortgage','Hipoteca inversa',225,175],
 ['loan_modification','loan','Loan Modification','Modificación de préstamo',85,65],
 ['loan_commercial','loan','Commercial Loan Signing','Firma de préstamo comercial',250,200],
 ['estate_will','estate','Will with Self-Proving Affidavit','Testamento con declaración jurada de autenticidad',125,null],
 ['estate_trust','estate','Living Trust','Fideicomiso en vida',150,125],
 ['estate_amendment','estate','Trust Amendment','Modificación de fideicomiso',125,95],
 ['estate_certification','estate','Trust Certification','Certificación de fideicomiso',85,65],
 ['estate_durable_poa','estate','Durable Power of Attorney','Poder duradero',85,65],
 ['estate_medical_poa','estate','Medical Power of Attorney','Poder médico',85,65],
 ['estate_directive','estate','Advance Healthcare Directive','Directiva anticipada de atención médica',85,65],
 ['estate_individual','estate','Individual Estate Package','Paquete patrimonial individual',200,175],
 ['estate_couple','estate','Couple’s Estate Package','Paquete patrimonial para pareja',275,225],
 ['estate_complex','estate','Complex Trust Package','Paquete de fideicomiso complejo',300,250],
 ['apostille_texas','apostille','Standard Texas Apostille','Apostilla estándar de Texas',175,175],
 ['apostille_priority','apostille','Priority Texas Apostille','Apostilla prioritaria de Texas',250,250],
 ['apostille_express','apostille','Express Texas Apostille','Apostilla exprés de Texas',325,325],
 ['apostille_federal','apostille','Federal Apostille / Authentication','Apostilla / autenticación federal',275,275],
 ['apostille_out_of_state','apostille','Out-of-State Apostille','Apostilla de otro estado',225,225],
 ['apostille_business','apostille','Business Document Apostille','Apostilla de documento empresarial',225,225],
 ['apostille_embassy','apostille','Embassy / Consulate Legalization','Legalización de embajada / consulado',350,350],
 ['pickup','catalog','Local Document Pickup','Recogida local de documentos',35,35],
 ['courier_domestic','catalog','Domestic Courier','Mensajería nacional',25,25],
 ['courier_international','catalog','International Courier','Mensajería internacional',85,85],
 ['translation_english','catalog','Certified Translation: English to requested language','Traducción certificada: inglés al idioma solicitado',45,45],
 ['translation_other','catalog','Other Language Translation — Custom Quote','Traducción de otros idiomas — cotización personalizada',null,null],
].map(([id,kind,label,labelEs,mobile,online])=>({id,kind,label,labelEs,unit:id==='translation_english'?'page':'assignment',custom:id==='translation_other',inclusive:['loan','estate'].includes(kind),rates:['loan','estate'].includes(kind)?{mobile,online}:{office:online,mobile}}));
export const SCHEDULE_ITEMS=CATALOG;
export const PRICING_RATES=Object.fromEntries(CATALOG.map(item=>[item.id,{...item.rates}]));
export const ADDON_RATES={rush:40,holiday:60,scanbacks_standard:25,scanbacks_extensive:40,oversized:25};
export const ADDON_LABELS={rush:['Same-day / rush','Mismo día / urgente'],holiday:['Holiday','Día festivo'],scanbacks_standard:['Scanbacks up to 50 pages','Devolución escaneada de hasta 50 páginas'],scanbacks_extensive:['Scanbacks 51+ pages','Devolución escaneada de 51 páginas o más'],oversized:['Oversized package over 150 pages','Paquete de más de 150 páginas']};
export const CATALOG_BY_ID=Object.fromEntries(CATALOG.map(item=>[item.id,item]));
