export const serviceCities=[
  {slug:'sidi-bennour',name:'Sidi Bennour'},
  {slug:'el-jadida',name:'El Jadida'},
  {slug:'zemamra',name:'Zemamra'},
  {slug:'benguerir',name:'Benguerir'},
  {slug:'azemmour',name:'Azemmour'},
  {slug:'safi',name:'Safi'},
  {slug:'marrakech',name:'Marrakech'},
  {slug:'youssoufia',name:'Youssoufia'},
] as const;
export type ServiceCity=typeof serviceCities[number];
export const serviceCity=(slug:string)=>serviceCities.find(city=>city.slug===slug);
