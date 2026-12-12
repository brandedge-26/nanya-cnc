// Vertical disc magazine and double-ended transfer arm, following the supplied
// arm-type ATC reference. Pocket mouths face forward; no umbrella-style plate.
export function buildArmTypeATC({THREE,p,toolchanger,mesh,box,cyl,bolt,beam}){
  const cx=-p.opening/2-.02,cy=Math.min(2.13,p.h-.50),cz=-.26,r=.46,pocketRadius=.389,face=cz+.145;
  toolchanger.userData.atcType='arm-type';
  toolchanger.userData.magazineOrientation='vertical';
  toolchanger.userData.toolPositions=24;

  // Silver cylindrical shroud with an open annular front and domed center cover.
  const casing=new THREE.LatheGeometry([
    new THREE.Vector2(r-.025,-.13),new THREE.Vector2(r,-.13),
    new THREE.Vector2(r,.13),new THREE.Vector2(r-.025,.13),
    new THREE.Vector2(r-.025,-.13)
  ],48);
  const shroud=mesh(casing,'steel',toolchanger,cx,cy,cz,'atc-vertical-shroud');shroud.rotation.x=Math.PI/2;
  const rear=mesh(new THREE.RingGeometry(.29,r,48),'darkSteel',toolchanger,cx,cy,cz-.135,'atc-rear-annular-plate');rear.rotation.y=Math.PI;
  mesh(new THREE.RingGeometry(.297,r-.009,48),'edge',toolchanger,cx,cy,face,'atc-vertical-pocket-face');
  cyl(toolchanger,.299,.042,cx,cy,face+.008,'steel','z',.292,48,'atc-domed-center-cover');
  const centerLip=mesh(new THREE.TorusGeometry(.300,.009,6,48),'silver',toolchanger,cx,cy,face+.031,'atc-center-cover-lip');
  const outerLip=mesh(new THREE.TorusGeometry(r-.009,.008,6,48),'darkSteel',toolchanger,cx,cy,face+.008,'atc-outer-front-rim');
  // Genuine open bores, retaining collars, numbered positions and tool shanks.
  const potGeometry=new THREE.LatheGeometry([
    new THREE.Vector2(.027,-.063),new THREE.Vector2(.039,-.063),
    new THREE.Vector2(.040,.063),new THREE.Vector2(.028,.063),
    new THREE.Vector2(.027,-.063)
  ],16);
  for(let i=0;i<24;i++){
    const angle=Math.PI/2-i*Math.PI/12,x=cx+Math.cos(angle)*pocketRadius,y=cy+Math.sin(angle)*pocketRadius;
    const pot=mesh(potGeometry,'darkSteel',toolchanger,x,y,face+.048,'atc-hollow-tool-pot-'+(i+1));pot.rotation.x=Math.PI/2;
    const mouth=mesh(new THREE.TorusGeometry(.034,.005,5,16),'silver',toolchanger,x,y,face+.113,'atc-pot-mouth-'+(i+1));
    mesh(new THREE.CircleGeometry(.027,16),'edge',toolchanger,x,y,face-.010,'atc-pocket-bore-'+(i+1));
    cyl(toolchanger,.025,.10,x,y,cz-.046,'silver','z',.010,12,'stored-tool-'+(i+1));
    cyl(toolchanger,.032,.014,x,y,cz+.006,'steel','z',.032,12,'atc-tool-retention-collar');
    const bx=cx+Math.cos(angle)*(r-.024),by=cy+Math.sin(angle)*(r-.024);
    bolt(toolchanger,bx,by,face+.016,.007);
    box(toolchanger,.026,.011,.005,cx+Math.cos(angle)*.326,cy+Math.sin(angle)*.326,face+.025,'silver','atc-pocket-index-mark');
  }
  // Drive casing, rear mounting frame and the magazine indexing motor.
  box(toolchanger,.56,.11,.31,cx,cy-r-.08,cz-.02,'darkSteel','atc-mounting-foot',true);
  for(const x of [cx-.22,cx+.22])for(const z of [cz-.13,cz+.10])cyl(toolchanger,.013,.018,x,cy-r-.015,z,'steel','y',.013,6,'atc-mounting-fastener');
  box(toolchanger,.24,.28,.24,cx,cy,cz-.30,'shell','atc-index-drive',true);
  cyl(toolchanger,.10,.20,cx,cy,cz-.49,'darkSteel','z',.10,24,'atc-index-motor');
  for(let i=0;i<6;i++)box(toolchanger,.20,.014,.15,cx,cy-.075+i*.03,cz-.47,'edge','atc-motor-fin');

  // The double arm connects the magazine pickup and spindle tool positions.
  const pickup=new THREE.Vector3(cx,1.37,.14),spindle=new THREE.Vector3(0,1.37,-.03),mid=pickup.clone().add(spindle).multiplyScalar(.5);
  box(toolchanger,.23,.31,.22,mid.x,1.69,mid.z-.09,'shell','atc-cam-drive-housing',true);
  cyl(toolchanger,.085,.22,mid.x,1.48,mid.z,'darkSteel','y',.085,24,'atc-arm-drive-shaft');
  const arm=new THREE.Group();arm.name='atc-double-arm';arm.userData={mechanism:'double-arm-transfer',grippers:2};arm.position.copy(mid);toolchanger.add(arm);
  const left=pickup.clone().sub(mid),right=spindle.clone().sub(mid);
  beam(arm,left.toArray(),right.toArray(),.075,.072,'steel');
  cyl(arm,.10,.083,0,.035,0,'darkSteel','y',.10,24,'atc-double-arm-pivot');
  cyl(arm,.058,.020,0,-.018,0,'silver','y',.058,18,'atc-cam-cover');
  for(const [i,end] of [left,right].entries()){
    const grip=mesh(new THREE.TorusGeometry(.055,.013,6,20,Math.PI*1.42),'steel',arm,end.x,end.y,end.z,'atc-arm-gripper-'+(i+1));grip.rotation.x=Math.PI/2;grip.rotation.z=Math.PI*.29;
    box(arm,.025,.053,.078,end.x-.042,end.y,end.z+.025,'darkSteel','atc-gripper-finger');
    box(arm,.025,.053,.078,end.x+.042,end.y,end.z+.025,'darkSteel','atc-gripper-finger');
    cyl(arm,.008,.013,end.x-.04,end.y+.032,end.z,'silver','y',.008,6,'atc-gripper-retainer');
    cyl(arm,.008,.013,end.x+.04,end.y+.032,end.z,'silver','y',.008,6,'atc-gripper-retainer');
  }
  // Separate tilted pickup position illustrates the handoff to the transfer arm.
  box(toolchanger,.11,.14,.12,cx,1.58,.14,'darkSteel','atc-pocket-tilt-unit',true);
  cyl(toolchanger,.065,.16,cx,1.50,.14,'steel','y',.045,18,'atc-pickup-tool-holder');
  cyl(toolchanger,.025,.18,cx,1.32,.14,'silver','y',.018,12,'atc-transfer-tool');
  toolchanger.userData.armPivot=mid.toArray();
  return {anchor:[cx+p.offset,cy,face+.16],type:'arm-type',orientation:'vertical',positions:24};
}
