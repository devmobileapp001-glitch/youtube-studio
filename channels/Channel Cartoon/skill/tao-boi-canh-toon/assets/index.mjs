// Barrel export & complete REGISTRY for tao-boi-canh-toon (57 modular Three.js Toon components).
export { createKit, DEFAULT_INK, LIGHT_DIR } from './core/toon.mjs'
export * from './components/nature.mjs'
export * from './components/fx.mjs'
export * from './components/furniture.mjs'
export * from './components/vehicles.mjs'
export * from './components/buildings.mjs'
export * from './components/props.mjs'

import * as nature from './components/nature.mjs'
import * as fx from './components/fx.mjs'
import * as furniture from './components/furniture.mjs'
import * as vehicles from './components/vehicles.mjs'
import * as buildings from './components/buildings.mjs'
import * as props from './components/props.mjs'

export const CATEGORIES = [
 { id: 'nature', name: 'Cây cối, Cỏ, Đá & Núi' },
 { id: 'fx', name: 'Mây, Khói, Nước & Hiệu ứng' },
 { id: 'furniture', name: 'Bàn, Ghế & Nội thất' },
 { id: 'vehicles', name: 'Xe cộ (Đạp, Mô tô, Ô tô, Bus)' },
 { id: 'buildings', name: 'Nhà, Tòa nhà & Thành phố' },
 { id: 'props', name: 'Đạo cụ đường phố & Đời sống' },
]

export const REGISTRY = [
 // Nature (14)
 { id: 'oak-tree', name: 'Cây sồi tán tròn', category: 'nature', create: nature.createOakTree, cam: 12.2 },
 { id: 'pine-tree', name: 'Cây thông nhiều tầng', category: 'nature', create: nature.createPineTree, cam: 13.42 },
 { id: 'sakura-tree', name: 'Cây anh đào hoa rơi', category: 'nature', create: nature.createSakuraTree, cam: 12.2 },
 { id: 'palm-tree', name: 'Cây dừa nhiệt đới', category: 'nature', create: nature.createPalmTree, cam: 13.42 },
 { id: 'maple-tree', name: 'Cây phong thu đỏ', category: 'nature', create: nature.createMapleTree, cam: 12.2 },
 { id: 'willow-tree', name: 'Cây liễu rủ', category: 'nature', create: nature.createWillowTree, cam: 12.2 },
 { id: 'bush', name: 'Bụi cây có hoa', category: 'nature', create: nature.createBush, cam: 5.49 },
 { id: 'grass-patch', name: 'Khóm cỏ xanh', category: 'nature', create: nature.createGrassPatch, cam: 4.636 },
 { id: 'flower-bed', name: 'Khóm hoa 5 cánh', category: 'nature', create: nature.createFlowerBed, cam: 4.636 },
 { id: 'rock-small', name: 'Cụm đá nhỏ', category: 'nature', create: nature.createRockSmall, cam: 4.27 },
 { id: 'rock-large', name: 'Tảng đá lớn phủ rêu', category: 'nature', create: nature.createRockLarge, cam: 6.71 },
 { id: 'cliff-boulder', name: 'Mỏm đá vách tầng', category: 'nature', create: nature.createCliffBoulder, cam: 9.15 },
 { id: 'mountain-peak', name: 'Ngọn núi đỉnh tuyết', category: 'nature', create: nature.createMountainPeak, cam: 31 },
 { id: 'mountain-range', name: 'Dãy núi nhiều tầng', category: 'nature', create: nature.createMountainRange, cam: 42 },
 // FX (6)
 { id: 'cloud', name: 'Mây toon bồng bềnh', category: 'fx', create: fx.createCloud, cam: 8.5 },
 { id: 'smoke-plume', name: 'Luồng khói bốc lên', category: 'fx', create: fx.createSmokePlume, cam: 7.5 },
 { id: 'water-drop', name: 'Giọt nước & vòng sóng', category: 'fx', create: fx.createWaterDrop, cam: 6.1 },
 { id: 'water-pond', name: 'Hồ nước gợn sóng', category: 'fx', create: fx.createWaterPond, cam: 10.5 },
 { id: 'campfire', name: 'Bếp lửa trại', category: 'fx', create: fx.createCampfire, cam: 6.3 },
 { id: 'rain-shower', name: 'Cụm hạt mưa rơi', category: 'fx', create: fx.createRainShower, cam: 8.0 },
 // Furniture (10)
 { id: 'dining-table', name: 'Bàn ăn gỗ', category: 'furniture', create: furniture.createDiningTable, cam: 5.5 },
 { id: 'school-desk', name: 'Bàn học sinh', category: 'furniture', create: furniture.createSchoolDesk, cam: 4.2 },
 { id: 'office-desk', name: 'Bàn làm việc & PC', category: 'furniture', create: furniture.createOfficeDesk, cam: 5.8 },
 { id: 'cafe-table', name: 'Bàn tròn quán café', category: 'furniture', create: furniture.createCafeTable, cam: 4.2 },
 { id: 'wooden-chair', name: 'Ghế gỗ tựa nan', category: 'furniture', create: furniture.createWoodenChair, cam: 3.8 },
 { id: 'school-chair', name: 'Ghế học sinh', category: 'furniture', create: furniture.createSchoolChair, cam: 3.6 },
 { id: 'sofa', name: 'Ghế sofa 3 chỗ', category: 'furniture', create: furniture.createSofa, cam: 6.5 },
 { id: 'park-bench', name: 'Ghế băng công viên', category: 'furniture', create: furniture.createParkBench, cam: 5.5 },
 { id: 'bookshelf', name: 'Tủ sách 4 tầng', category: 'furniture', create: furniture.createBookshelf, cam: 6.5 },
 { id: 'bed', name: 'Giường ngủ gỗ', category: 'furniture', create: furniture.createBed, cam: 6.8 },
 // Vehicles (7)
 { id: 'bicycle', name: 'Xe đạp có giỏ', category: 'vehicles', create: vehicles.createBicycle, cam: 5.2 },
 { id: 'motorcycle', name: 'Xe mô tô thể thao', category: 'vehicles', create: vehicles.createMotorcycle, cam: 6.0 },
 { id: 'scooter', name: 'Xe tay ga cổ điển', category: 'vehicles', create: vehicles.createScooter, cam: 5.4 },
 { id: 'sedan-car', name: 'Ô tô Sedan 4 chỗ', category: 'vehicles', create: vehicles.createSedanCar, cam: 10.5 },
 { id: 'suv-car', name: 'Ô tô SUV địa hình', category: 'vehicles', create: vehicles.createSUVCar, cam: 10.8 },
 { id: 'pickup-truck', name: 'Xe bán tải chở hàng', category: 'vehicles', create: vehicles.createPickupTruck, cam: 11.2 },
 { id: 'city-bus', name: 'Xe buýt trường học', category: 'vehicles', create: vehicles.createCityBus, cam: 15.5 },
 // Buildings & City (8)
 { id: 'wood-cabin', name: 'Nhà gỗ ống khói', category: 'buildings', create: buildings.createWoodCabin, cam: 15 },
 { id: 'suburban-house', name: 'Nhà đơn 2 tầng', category: 'buildings', create: buildings.createSuburbanHouse, cam: 18 },
 { id: 'shop-building', name: 'Quán Café 2 tầng', category: 'buildings', create: buildings.createShopBuilding, cam: 16 },
 { id: 'apartment-building', name: 'Chung cư 5 tầng', category: 'buildings', create: buildings.createApartmentBuilding, cam: 28 },
 { id: 'skyscraper', name: 'Cao ốc văn phòng', category: 'buildings', create: buildings.createSkyscraper, cam: 44 },
 { id: 'school-building', name: 'Trường học tháp đồng hồ', category: 'buildings', create: buildings.createSchoolBuilding, cam: 26 },
 { id: 'pavilion', name: 'Đình gỗ công viên', category: 'buildings', create: buildings.createPavilion, cam: 14 },
 { id: 'city-block', name: 'Cả thành phố Toon', category: 'buildings', create: buildings.createCityBlock, cam: 64 },
 // Props (12)
 { id: 'street-lamp', name: 'Đèn đường cổ điển', category: 'props', create: props.createStreetLamp, cam: 9.5 },
 { id: 'traffic-light', name: 'Đèn giao thông', category: 'props', create: props.createTrafficLight, cam: 9.0 },
 { id: 'vending-machine', name: 'Máy bán nước tự động', category: 'props', create: props.createVendingMachine, cam: 6.2 },
 { id: 'mailbox', name: 'Hòm thư sân nhà', category: 'props', create: props.createMailbox, cam: 4.8 },
 { id: 'trash-bin', name: 'Thùng rác công cộng', category: 'props', create: props.createTrashBin, cam: 4.0 },
 { id: 'fence-section', name: 'Hàng rào gỗ trắng', category: 'props', create: props.createFenceSection, cam: 6.0 },
 { id: 'wood-crate', name: 'Thùng gỗ kiện hàng', category: 'props', create: props.createWoodCrate, cam: 3.8 },
 { id: 'potted-plant', name: 'Chậu cây cảnh', category: 'props', create: props.createPottedPlant, cam: 4.4 },
 { id: 'backpack', name: 'Ba lô học sinh', category: 'props', create: props.createBackpack, cam: 3.4 },
 { id: 'coffee-cup', name: 'Ly cà phê / trà sữa', category: 'props', create: props.createCoffeeCup, cam: 3.2 },
 { id: 'smartphone', name: 'Điện thoại thông minh', category: 'props', create: props.createSmartphone, cam: 3.0 },
 { id: 'signpost', name: 'Biển báo giao thông', category: 'props', create: props.createSignpost, cam: 6.5 },
]
