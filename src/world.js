import {axisPaving,axisGardens} from './axis.js'
import {skylight} from './skylight.js'
import {approaches} from './approaches.js'
import {kerbs} from './kerbs.js'
import {waterfront} from './waterfront.js'
import {eastGates} from './east-gates.js'
import {streets} from './streets.js'
import {district} from './district.js'
import {City} from './geometry.js'
import {bridge} from './bridge.js'
import {siya,dongqing,history,blocks} from './buildings.js'
import {terrain,pond,roads} from './land.js'
import {gardens} from './garden.js'
import {stadium} from './stadium.js'
import {campusData} from './survey.js'
export function campus(shaded=true){
 const b=new City()
 b.records=campusData
 terrain(b);kerbs(b);roads(b);streets(b);eastGates(b);pond(b);waterfront(b);stadium(b)
 bridge(b);siya(b);dongqing(b);history(b);blocks(b)
 gardens(b);district(b);approaches(b);axisPaving(b);axisGardens(b)
 b.end()
 return shaded?skylight(b):b
}
