export class InventoryValidationError extends Error {}
export type Balance={quantity:number;value:bigint};
export function applyMovement(balance:Balance,kind:'opening'|'purchase'|'sale'|'loss',quantity:number,unitPrice:number){
 if(!Number.isSafeInteger(quantity)||quantity<0||quantity>1000000||kind!=='opening'&&quantity===0)throw new InventoryValidationError('Indiquez une quantité entière valide.');
 if(!Number.isSafeInteger(unitPrice)||unitPrice<0||unitPrice>1000000000)throw new InventoryValidationError('Indiquez un montant valide.');
 const amount=BigInt(quantity)*BigInt(unitPrice);
 let delta=quantity,inventory=amount,revenue=0n,profit=0n;
 if(kind==='sale'||kind==='loss'){
  if(quantity>balance.quantity)throw new InventoryValidationError('La quantité demandée dépasse le stock disponible.');
  const cost=(balance.value*BigInt(quantity)+BigInt(Math.floor(balance.quantity/2)))/BigInt(balance.quantity);
  delta=-quantity;inventory=-cost;revenue=kind==='sale'?amount:0n;profit=revenue-cost;
 }
 const next={quantity:balance.quantity+delta,value:balance.value+inventory};
 if(next.quantity>1000000||next.value>1000000000000000n)throw new InventoryValidationError('Ce mouvement dépasse les limites de stock autorisées.');
 return {...next,delta,inventory,revenue,profit};
}
