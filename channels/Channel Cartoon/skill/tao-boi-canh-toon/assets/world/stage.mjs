// Unified Stage Wrapper for all Toon World Maps & Interior Sets:
// Manages TimeOfDay, Camera Presets, Bo/Cleo Anchors, Cutaway Walls & Performance Stats.
import { applyTimePresetToUniforms } from './terrain.mjs'

export function createStageApi(T, config) {
 const {
  root,
  worldUniforms,
  skyDome = null,
  updaters = [],
  nightNodes = [], // meshes/groups that glow or appear at night (lamps, lit windows, neon)
  dayOnlyNodes = [], // e.g. sunbeam shafts that fade at night
  cutaway = null, // { north, south, east, west, ceiling }
  customFog = null,
  meta = {},
 } = config

 let curTimeMode = 'day'
 const cutawayState = { north: true, south: true, east: true, west: true, ceiling: false, auto: true }

 function setTimeOfDay(mode = 'day') {
  curTimeMode = mode
  if (worldUniforms) applyTimePresetToUniforms(T, worldUniforms, mode, customFog)
  if (skyDome) skyDome.setMode(mode)
  const isNight = mode === 'night'
  const isWarm = mode === 'sunset' || isNight
  for (const n of nightNodes) {
   if (n.isObject3D) n.visible = isWarm
   else if (typeof n === 'function') n(mode)
  }
  for (const n of dayOnlyNodes) {
   if (n.isObject3D) n.visible = !isNight
  }
 }

 function applyCutaway(camPos) {
  if (!cutaway) return
  if (cutawayState.auto && camPos) {
   // Automatically hide the 2 walls closest to camera so filming from any angle stays unobstructed
   const cx = camPos.x - (cutaway.center?.[0] || 0)
   const cz = camPos.z - (cutaway.center?.[2] || 0)
   if (cutaway.east) cutaway.east.visible = cx < 1.2
   if (cutaway.west) cutaway.west.visible = cx > -1.2
   if (cutaway.south) cutaway.south.visible = cz < 1.2
   if (cutaway.north) cutaway.north.visible = cz > -1.2
   if (cutaway.ceiling) cutaway.ceiling.visible = cutawayState.ceiling && (camPos.y < (cutaway.ceilY || 4.4))
  } else {
   for (const k of ['north', 'south', 'east', 'west', 'ceiling']) {
    if (cutaway[k]) cutaway[k].visible = !!cutawayState[k]
   }
  }
 }

 function setCutaway(patch = {}) {
  Object.assign(cutawayState, patch)
  applyCutaway(null)
 }

 function update(t, camPos) {
  if (worldUniforms) worldUniforms.uTime.value = t
  for (const fn of updaters) fn(t)
  if (cutaway && cutawayState.auto && camPos) applyCutaway(camPos)
 }

 function getStats() {
  let meshes = 0, instanced = 0, instances = 0
  root.traverse(o => {
   if (o.isInstancedMesh) { instanced++; instances += o.count }
   else if (o.isMesh && !o.userData.edge) meshes++
  })
  return { meshes, instanced, instances }
 }

 setTimeOfDay('day')
 if (cutaway) applyCutaway(new T.Vector3(10, 6, 12))

 return {
  root,
  update,
  setTimeOfDay,
  setCutaway,
  applyCutaway,
  getTimeOfDay: () => curTimeMode,
  getCutaway: () => ({ ...cutawayState }),
  getStats,
  meta: {
   ...meta,
   hasCutaway: !!cutaway,
  },
 }
}
