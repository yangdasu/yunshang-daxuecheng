import {campusData,dossier,localFrame} from './survey.js'

// The road between the two stone gateways is below the entrance level.
// Keep the walker on the open upper lane and frame the facade from above it.
function facade(frame,eye,aim,horizontal){
 return {eye:frame.v(...eye),aim:frame.v(...aim),horizontal}
}
function stoneGate(id,angle,offset){
 const def=campusData.build.find(b=>b.id===id)
 return facade(localFrame([...def.b[0].slice(0,3),def.y],angle),[offset,6.5,50],[0,3.68,0],.78)
}
export const gateViews={
 G23:stoneGate('G23',90,0),G22:stoneGate('G22',-90,2),
 P06:facade(localFrame(dossier.northGate),[0,-28,39],[0,-26,5],.805),
 P07:facade(localFrame(dossier.eastGate),[0,-33,32],[0,-31,0],.71)
}
