import * as THREE from './assets/three.module.min.js';

// Feature edges follow the modeled creases and apertures. Triangulation
// diagonals are intentionally excluded from the technical and wire views.
export function createInspectionModes(root){
  const meshes=[];root.traverse(o=>{if(o.isMesh)meshes.push(o);});
  const originals=new Map(),edgeGeometry=new Map(),edges=[];
  for(const mesh of meshes){
    const m=mesh.material;
    if(!originals.has(m))originals.set(m,{color:m.color.clone(),map:m.map,opacity:m.opacity,transparent:m.transparent,depthWrite:m.depthWrite,metalness:m.metalness,roughness:m.roughness});
    let assembly=mesh;while(assembly.parent!==root&&assembly.parent)assembly=assembly.parent;
    let geometry=edgeGeometry.get(mesh.geometry.uuid);
    if(!geometry){geometry=new THREE.EdgesGeometry(mesh.geometry,28);edgeGeometry.set(mesh.geometry.uuid,geometry);}
    const line=new THREE.LineSegments(geometry,new THREE.LineBasicMaterial({color:0xb8ced5,transparent:true,opacity:.4,depthWrite:false}));
    line.name='inspection-feature-edges';line.visible=false;line.renderOrder=3;mesh.add(line);
    edges.push({line,assembly:assembly.name});
    m.userData.assembly=assembly.name;
  }
  let mode='solid',selection='overview';
  function syncEdges(){
    for(const {line,assembly} of edges){
      const selected=selection===assembly,outer=['enclosure','door-left','door-right','base'].includes(assembly);
      line.visible=mode!=='solid';line.material.color.set(selected?0xff8a45:mode==='wireframe'?0xbcd6df:0xb5c5cd);
      line.material.opacity=selected?.95:mode==='wireframe'?.72:mode==='xray'?(outer?.16:.55):.26;
    }
  }
  function setMode(next){
    if(!['solid','technical','wireframe','xray'].includes(next))return mode;
    mode=next;
    for(const [m,original]of originals){
      m.color.copy(original.color);m.map=original.map;m.opacity=original.opacity;m.transparent=original.transparent;m.depthWrite=original.depthWrite;m.metalness=original.metalness;m.roughness=original.roughness;m.wireframe=false;
      if(mode==='wireframe'){m.color.set(0x111b23);m.map=null;m.metalness=.05;m.roughness=1;}
      if(mode==='xray'&&['enclosure','door-left','door-right','base'].includes(m.userData.assembly)){
        m.color.set(0x52707d);m.map=null;m.opacity=m.userData.assembly==='base'?.19:.075;m.transparent=true;m.depthWrite=false;m.roughness=.8;
      }
      m.needsUpdate=true;
    }
    syncEdges();return mode;
  }
  return{setMode,setSelection(id){selection=id;syncEdges();},getMode:()=>mode,edgeCount:edges.reduce((sum,e)=>sum+e.line.geometry.attributes.position.count/2,0)};
}
