export const formats = [
 'Outdoor','Empena','Frontlight','Backlight','Painel LED','DOOH','Totem','Aeroporto','Rádio','Televisão','Jornal','Revista','Indoor','Elevador','Transporte','Mobiliário urbano','Cinema','Estádio','Evento','Retail media','Portal digital','Podcast'
] as const;
export type Format = (typeof formats)[number];
export type Space = {
 id:string; format:string; city:string; state:string; place:string; title:string;
 price:number|null; days:number; dimension:string; lat:number; lng:number;
 badge:string; artLabel:string; type:string; sourceUrl:string; sourceNote:string;
 validationStatus?:string; availabilityStatus?:string; mediaClass?:string;
};
export const brl=(value:number)=>value.toLocaleString('pt-BR',{style:'currency',currency:'BRL',maximumFractionDigits:0});
