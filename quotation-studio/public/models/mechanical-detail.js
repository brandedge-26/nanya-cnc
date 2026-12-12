// Additional explanatory internals for close inspection. Exterior reference
// shapes and the supplied commercial specifications are kept in their modules.
export function addMechanicalDetail({THREE,p,parts,mesh,box,cyl,bolt,cable}){
  const {axes,spindle,toolchanger,enclosure,table}=parts;
  function thread(parent,axis,length,r,x,y,z,pitch=.06){
    const points=[],turns=length/pitch,segments=Math.ceil(turns*12);
    for(let i=0;i<=segments;i++){const t=i/segments,a=t*turns*Math.PI*2,along=(t-.5)*length;let v;
      if(axis==='x')v=[along,Math.cos(a)*r,Math.sin(a)*r];
      else if(axis==='z')v=[Math.cos(a)*r,Math.sin(a)*r,along];
      else v=[Math.cos(a)*r,along,Math.sin(a)*r];
      points.push(new THREE.Vector3(v[0]+x,v[1]+y,v[2]+z));
    }
    const curve=new THREE.CatmullRomCurve3(points);
    mesh(new THREE.TubeGeometry(curve,segments,.0035,4,false),'darkSteel',parent,0,0,0,axis+'-helical-ball-screw-thread');
  }
  thread(axes,'z',p.d*.61,.036,0,.98,-.1);
  thread(axes,'y',1.16,.032,0,1.7,-p.d*.35+.2);
  thread(table,'x',p.table*.84,.026,0,.96,.12,.052);
  // Bearing end blocks, rail mounting holes and ribbed column casting.
  for(const x of [-.36,.36])for(let z=-p.d*.32;z<p.d*.31;z+=.18){
    cyl(axes,.010,.010,x,1.016,z,'edge','y',.01,8,'guideway-recessed-mount');
    cyl(axes,.0045,.012,x,1.018,z,'silver','y',.0045,6,'guideway-socket-head');
  }
  for(const z of [-p.d*.32,p.d*.29]){
    box(axes,.18,.14,.09,0,.98,z,'darkSteel','y-screw-bearing-housing',true);
    cyl(axes,.047,.018,0,.98,z+.055,'steel','z',.047,20,'bearing-end-flange');
    for(const x of [-.065,.065])bolt(axes,x,1.01,z+.057,.008);
  }
  for(let y=1.12;y<2.34;y+=.14)box(axes,.28,.025,.16,0,y,-p.d*.35-.19,'darkSteel','column-casting-cross-rib');
  for(const x of [-.125,.125])for(let y=1.18;y<2.22;y+=.17)bolt(axes,x,y,-p.d*.35+.225,.007);
  // Individual telescopic guideway cover sections behind the worktable.
  for(let i=0;i<9;i++){
    const z=-.36-i*.052;
    box(axes,p.table*.67-i*.012,.024,.075,0,1.01+i*.005,z,'steel','telescopic-guideway-cover');
    box(axes,p.table*.67-i*.012,.036,.012,0,.992+i*.005,z+.03,'darkSteel','guideway-cover-fold');
  }
  // Spindle motor housing, cooling fins, cartridge bolts and drawbar cap.
  const motorY=p.window.startsWith('nano')?p.h+.28:p.h-.26;
  box(spindle,.33,.18,.37,0,motorY-.22,-.11,'darkSteel','spindle-motor-base',true);
  cyl(spindle,.15,.34,0,motorY,-.12,'shell','y',.15,24,'spindle-motor-body');
  for(let i=0;i<14;i++){const a=i*Math.PI/7;box(spindle,.013,.27,.025,Math.cos(a)*.151,motorY,Math.sin(a)*.151-.12,'darkSteel','motor-cooling-fin');}
  cyl(spindle,.16,.035,0,motorY+.18,-.12,'edge','y',.16,24,'motor-fan-guard');
  for(let i=0;i<12;i++){const a=i*Math.PI/6;cyl(spindle,.007,.012,Math.cos(a)*.105,motorY+.205,Math.sin(a)*.105-.12,'steel','y',.007,8,'fan-guard-perforation');}
  for(let i=0;i<8;i++){const a=i*Math.PI/4;
    cyl(spindle,.012,.025,Math.cos(a)*.138,1.576,Math.sin(a)*.138-.03,'darkSteel','y',.012,6,'spindle-flange-hex-bolt');
  }
  for(const y of [1.42,1.47,1.52])cyl(spindle,.121,.008,0,y,-.03,'darkSteel','y',.121,24,'spindle-cartridge-machined-ring');
  cyl(spindle,.071,.015,0,1.30,-.03,'darkSteel','y',.071,20,'tool-holder-retention-collar');
  for(let i=0;i<6;i++){const a=i*Math.PI/3;cyl(spindle,.007,.012,Math.cos(a)*.07,1.30,Math.sin(a)*.07-.03,'silver','y',.007,6,'holder-collar-bolt');}
  // A segmented coolant line with a small brass nozzle.
  const nozzle=new THREE.CatmullRomCurve3([new THREE.Vector3(.20,2.08,.15),new THREE.Vector3(.32,1.91,.28),new THREE.Vector3(.28,1.59,.29),new THREE.Vector3(.17,1.43,.14)]);
  for(let i=0;i<15;i++){const v=nozzle.getPoint(i/14);mesh(new THREE.SphereGeometry(.022,8,6),'darkSteel',spindle,v.x,v.y,v.z,'coolant-line-knuckle');}
  const tip=nozzle.getPoint(1);cyl(spindle,.019,.055,tip.x,tip.y-.02,tip.z,'accent','y',.011,12,'coolant-nozzle-tip');
  // Cable carrier segments and visible service fasteners follow each bed length.
  for(let i=0;i<16;i++){
    const z=-p.d*.30+i*.065;
    box(axes,.13,.055,.052,-.49,1.10,z,'edge','axis-cable-carrier-link');
    cyl(axes,.012,.014,-.566,1.10,z,'darkSteel','x',.012,8,'carrier-link-pivot');
  }
  const innerX=-p.w/2+.22;
  box(enclosure,.16,.30,.16,innerX,1.24,-.20,'darkSteel','lubrication-manifold',true);
  for(let i=0;i<4;i++){
    cyl(enclosure,.015,.04,innerX-.05+i*.035,1.42,-.20,'accent','y',.015,10,'lubrication-port');
    cable(enclosure,[[innerX-.05+i*.035,1.44,-.20],[innerX-.08+i*.035,1.61,-.32],[innerX+.12,1.8+i*.025,-.40]],.005);
  }
  for(const x of [-p.w/2+.05,p.w/2-.05])for(let y=.85;y<p.h-.12;y+=.32)bolt(enclosure,x,y,p.d/2+.018,.007);
}
