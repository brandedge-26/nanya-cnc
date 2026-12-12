// Resolve one selected rotary diameter into every quotation surface.
export function rotaryVariants(data){return data.accessories.find(a=>a.id==='rotary-table')?.variants||[];}
export function rotaryVariant(data,size){return rotaryVariants(data).find(v=>String(v.sizeMm)===String(size))||null;}

function validPrice(value){return typeof value==='number'&&Number.isFinite(value)&&value>=0?value:null;}

export function getAccessoryPrice(data,machineId,accessory,rotarySize=170){
  const overrides=data.prices[machineId]||{};
  if(accessory.id==='rotary-table'){
    const variant=rotaryVariant(data,rotarySize);if(!variant)return null;
    const override=overrides[accessory.id];
    if(override&&typeof override==='object'&&Object.hasOwn(override,String(variant.sizeMm)))return validPrice(override[String(variant.sizeMm)]);
    // A legacy flat rotary price belongs to the original 170 mm option only.
    if(variant.sizeMm===170&&typeof override==='number')return validPrice(override);
    return validPrice(variant.price);
  }
  return validPrice(Object.hasOwn(overrides,accessory.id)?overrides[accessory.id]:accessory.price);
}

export function getSelectedAccessories(data,state){
  return data.accessories.filter(a=>state.accessories.includes(a.id)).map(a=>{
    const size=state.rotarySize??a.defaultSizeMm??170;
    const price=getAccessoryPrice(data,state.machine,a,size);
    if(a.id!=='rotary-table')return{...a,price};
    const variant=rotaryVariant(data,size);
    return{...a,price,rotarySize:variant?.sizeMm??size,name:`4th Axis Rotary Table (${variant?.sizeMm??size} mm)`,short:`4th axis rotary table · ${variant?.sizeMm??size} mm`};
  });
}

export function calculateTotals(data,state){
  const machine=data.models.find(m=>m.id===state.machine);if(!machine)throw new Error('Unknown machine');
  const items=getSelectedAccessories(data,state),pending=items.filter(a=>a.price===null),accessories=items.reduce((sum,a)=>sum+(a.price??0),0);
  return{accessories,total:machine.price+accessories,onRequest:pending.length>0,pending:pending.map(a=>a.name)};
}

export function pendingPriceMessage(names){
  if(!names.length)return '';
  return `${names.join('; ')} ${names.length===1?'is':'are'} priced on request and excluded from the calculated total. Final pricing is subject to confirmation.`;
}
