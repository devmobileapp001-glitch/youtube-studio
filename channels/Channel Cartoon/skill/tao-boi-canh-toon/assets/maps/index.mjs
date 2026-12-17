// Barrel export & MAP_REGISTRY for all 13 Toon World Megasets & Interior Film Sets.
export * from '../world/terrain.mjs'
export * from '../world/scatter.mjs'
export * from '../world/water.mjs'
export * from '../world/stage.mjs'
export * from '../world/city-kit.mjs'
export * from '../components/interior-props.mjs'
export * from '../components/biome-props.mjs'
export * from '../components/urban-landmarks.mjs'

export { createMapNewYork } from './map-newyork.mjs'
export { createMapLondon } from './map-london.mjs'
export { createMapForestMountain } from './map-forest-mountain.mjs'
export { createMapCoastalBeach } from './map-coastal-beach.mjs'
export { createMapRockyCanyon } from './map-rocky-canyon.mjs'
export { createMapDesertOasis } from './map-desert-oasis.mjs'
export { createMapGrandBridge } from './map-grand-bridge.mjs'
export { createMapGreatRiver } from './map-great-river.mjs'
export { createSetBedroom } from './set-bedroom.mjs'
export { createSetKitchen } from './set-kitchen.mjs'
export { createSetLivingRoom } from './set-livingroom.mjs'
export { createSetBathroom } from './set-bathroom.mjs'
export { createMapFamilyHome } from './map-family-home.mjs'

import { createMapNewYork } from './map-newyork.mjs'
import { createMapLondon } from './map-london.mjs'
import { createMapForestMountain } from './map-forest-mountain.mjs'
import { createMapCoastalBeach } from './map-coastal-beach.mjs'
import { createMapRockyCanyon } from './map-rocky-canyon.mjs'
import { createMapDesertOasis } from './map-desert-oasis.mjs'
import { createMapGrandBridge } from './map-grand-bridge.mjs'
import { createMapGreatRiver } from './map-great-river.mjs'
import { createSetBedroom } from './set-bedroom.mjs'
import { createSetKitchen } from './set-kitchen.mjs'
import { createSetLivingRoom } from './set-livingroom.mjs'
import { createSetBathroom } from './set-bathroom.mjs'
import { createMapFamilyHome } from './map-family-home.mjs'

export const MAP_CATEGORIES = [
 { id: 'urban', name: 'Đô thị Biểu tượng (NY & London)' },
 { id: 'nature', name: 'Thiên nhiên & Địa hình Rộng' },
 { id: 'landmark', name: 'Cầu Lớn & Sông Lớn' },
 { id: 'interior', name: 'Phim trường Nội thất (4 Phòng + Nhà)' },
]

export const MAP_REGISTRY = [
 { id: 'map-newyork', name: 'Thành phố New York', category: 'urban', create: createMapNewYork },
 { id: 'map-london', name: 'Thành phố London', category: 'urban', create: createMapLondon },
 { id: 'map-forest-mountain', name: 'Khu Rừng Núi Rậm', category: 'nature', create: createMapForestMountain },
 { id: 'map-coastal-beach', name: 'Vùng Biển & Hải Đăng', category: 'nature', create: createMapCoastalBeach },
 { id: 'map-rocky-canyon', name: 'Núi Đá & Hẻm Núi', category: 'nature', create: createMapRockyCanyon },
 { id: 'map-desert-oasis', name: 'Sa Mạc & Ốc Đảo', category: 'nature', create: createMapDesertOasis },
 { id: 'map-grand-bridge', name: 'Cây Cầu Treo Lớn', category: 'landmark', create: createMapGrandBridge },
 { id: 'map-great-river', name: 'Con Sông Lớn', category: 'landmark', create: createMapGreatRiver },
 { id: 'set-bedroom', name: 'Phòng Ngủ', category: 'interior', create: createSetBedroom },
 { id: 'set-kitchen', name: 'Nhà Bếp & Phòng Ăn', category: 'interior', create: createSetKitchen },
 { id: 'set-livingroom', name: 'Phòng Khách', category: 'interior', create: createSetLivingRoom },
 { id: 'set-bathroom', name: 'Phòng Tắm', category: 'interior', create: createSetBathroom },
 { id: 'map-family-home', name: 'Nhà Nguyên Căn 4 Phòng', category: 'interior', create: createMapFamilyHome },
]
