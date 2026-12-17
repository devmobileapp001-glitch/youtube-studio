# Danh mục 57 Component Toon Three.js (`tao-boi-canh-toon`)

Mọi hàm đều có dạng `create<Ten>(THREE, opts = {})` → `{ root, update?(t), meta }`.
Tham số chung trong `opts`: `scale`, `meterScale` (true = 1 đơn vị là 1 mét), `position: [x,y,z]`, `rotationY`, `inkOn` (mặc định `true`), `ink` (mặc định `'231e35'`), `seed`, `color`.

## 1. Thiên nhiên (`components/nature.mjs` — 14 model)
| ID | Hàm tạo | Mô tả | Tham số nổi bật | Động `update(t)` |
|---|---|---|---|---|
| `oak-tree` | `createOakTree` | Cây sồi cổ thụ phân nhánh + rễ + tán 3 tông | `seed`, `wind` | Gió đung đưa tán |
| `pine-tree` | `createPineTree` | Cây thông 11 tầng lá kim | `seed`, `wind` | Gió đung đưa |
| `sakura-tree` | `createSakuraTree` | Cây anh đào tán hồng + 18 cánh hoa rơi | `seed`, `wind` | Hoa rơi + gió |
| `palm-tree` | `createPalmTree` | Cây dừa cong phân đốt + 12 tàu lá + dừa | `seed`, `wind` | Đung đưa tán |
| `maple-tree` | `createMapleTree` | Cây phong thu lá đỏ–cam–vàng | `seed`, `wind` | Gió đung đưa |
| `willow-tree` | `createWillowTree` | Cây liễu rủ 40 dải cành mềm | `seed`, `wind` | Cành liễu bay gió |
| `bush` | `createBush` | Bụi cây nhiều cụm có hoa | `seed`, `wind` | Rung nhẹ |
| `grass-patch` | `createGrassPatch` | Khóm cỏ 164 ngọn cong 3 tông xanh | `seed`, `wind` | Gió theo vùng |
| `flower-bed` | `createFlowerBed` | Khóm 11 bông hoa nhiều màu | `seed`, `wind` | Gió lùa |
| `rock-small` | `createRockSmall` | Cụm 4 đá nhỏ vát cạnh đa diện | `scale` | — |
| `rock-large` | `createRockLarge` | Tảng đá lớn vát sắc nét có rêu xanh | `scale` | — |
| `cliff-boulder` | `createCliffBoulder` | Mỏm đá vách xếp tầng phủ cỏ | `scale` | — |
| `mountain-peak` | `createMountainPeak` | Ngọn núi vát đa diện đỉnh tuyết | `scale` | — |
| `mountain-range` | `createMountainRange` | Dãy núi 7 đỉnh nhiều lớp chiều sâu | `scale` | — |

## 2. Mây, Khói, Nước & Hiệu ứng (`components/fx.mjs` — 6 model)
| ID | Hàm tạo | Mô tả | Tham số nổi bật | Động `update(t)` |
|---|---|---|---|---|
| `cloud` | `createCloud` | Mây toon đáy phẳng bồng bềnh | `variant: 'fluffy'\|'long'\|'storm'` | Trôi bồng bềnh |
| `smoke-plume` | `createSmokePlume` | Luồng khói bốc lên phồng dần | — | Khói bay xoay lên |
| `water-drop` | `createWaterDrop` | Giọt nước 3D bóng sáng + vòng sóng bắn | `color` | Rơi, chạm, bắn nước và lan sóng |
| `water-pond` | `createWaterPond` | Hồ nước bờ đá, lá sen & gợn sóng | `seed` | Vòng sóng lan tỏa |
| `campfire` | `createCampfire` | Bếp lửa trại vòng đá + củi + lửa 3 lớp | — | Lửa bập bùng |
| `rain-shower` | `createRainShower` | Cụm 76 hạt mưa rơi chéo liên tục | `seed` | Mưa rơi liên tục |

## 3. Bàn, Ghế & Nội thất (`components/furniture.mjs` — 10 model)
| ID | Hàm tạo | Mô tả | Ghi chú tỷ lệ Bo/Cleo |
|---|---|---|---|
| `dining-table` | `createDiningTable` | Bàn ăn gỗ 4 chân vát | Mặt bàn `y = 1.22`, tùy chọn `runner: true` |
| `school-desk` | `createSchoolDesk` | Bàn học sinh khung thép + ngăn + móc cặp | `y = 1.20` |
| `office-desk` | `createOfficeDesk` | Bàn làm việc hộc 3 ngăn + màn hình PC + cốc | `y = 1.22` |
| `cafe-table` | `createCafeTable` | Bàn tròn café chân gang + tách cà phê | `y = 1.22` |
| `wooden-chair` | `createWoodenChair` | Ghế gỗ tựa nan dọc | Mặt ngồi `seatY = 0.72` |
| `school-chair` | `createSchoolChair` | Ghế học sinh khung thép | `seatY = 0.70` |
| `sofa` | `createSofa` | Sofa 3 chỗ đệm múi + 2 gối ôm | `color`, `cushion` |
| `park-bench` | `createParkBench` | Ghế băng công viên nan gỗ + khung gang | `color` |
| `bookshelf` | `createBookshelf` | Tủ sách 4 tầng đầy sách màu + chậu cây | `seed` |
| `bed` | `createBed` | Giường gỗ + đệm + chăn gập + 2 gối | `color` |

## 4. Xe cộ (`components/vehicles.mjs` — 7 model động bánh xoay thật)
| ID | Hàm tạo | Mô tả | Tham số nổi bật |
|---|---|---|---|
| `bicycle` | `createBicycle` | Xe đạp nan hoa + bàn đạp xoay + giỏ xe | `speed` |
| `motorcycle` | `createMotorcycle` | Mô tô thể thao bình xăng vát + ống xả | `speed` |
| `scooter` | `createScooter` | Xe tay ga cổ điển kiểu Vespa + gương | `speed` |
| `sedan-car` | `createSedanCar` | Ô tô Sedan 4 chỗ kính xanh, đèn pha/hậu | `speed` |
| `suv-car` | `createSUVCar` | SUV thân vuông + baga nóc + lốp dự phòng | `speed` |
| `pickup-truck` | `createPickupTruck` | Xe bán tải thùng mở chở thùng gỗ | `speed` |
| `city-bus` | `createCityBus` | Xe buýt trường học / thành phố 6 cửa sổ | `speed` |

## 5. Nhà, Tòa nhà & Thành phố (`components/buildings.mjs` — 8 model)
| ID | Hàm tạo | Mô tả | Tham số nổi bật |
|---|---|---|---|
| `wood-cabin` | `createWoodCabin` | Nhà gỗ xếp thanh tròn + ống khói bay khói | Động khói `update(t)` |
| `suburban-house` | `createSuburbanHouse` | Nhà đơn 2 tầng mái ngói + bậu hoa | `wall`, `lower`, `roof` |
| `shop-building` | `createShopBuilding` | Quán Café 2 tầng mái hiên sọc + ban công | `wall`, `accent` |
| `apartment-building` | `createApartmentBuilding` | Chung cư nhiều tầng có ban công & bồn nước | `floors`, `wall`, `accent` |
| `skyscraper` | `createSkyscraper` | Cao ốc văn phòng khung thép kính + ăng-ten | `floors`, `color`, `glass` |
| `school-building` | `createSchoolBuilding` | Trường học 3 tầng tháp đồng hồ PantheonIF | — |
| `pavilion` | `createPavilion` | Đình gỗ công viên mái 2 tầng cong | — |
| `city-block` | `createCityBlock` | **Thành phố mô-đun hoàn chỉnh** (đường, công viên, nhà, xe chạy, đèn giao thông, núi, mây) | Động toàn cảnh `update(t)` |

## 6. Đạo cụ đường phố & Đời sống (`components/props.mjs` — 12 model)
`street-lamp` (`createStreetLamp`), `traffic-light` (`createTrafficLight`, đổi màu đèn theo `update(t)`), `vending-machine` (`createVendingMachine`), `mailbox` (`createMailbox`), `trash-bin` (`createTrashBin`), `fence-section` (`createFenceSection`), `wood-crate` (`createWoodCrate`), `potted-plant` (`createPottedPlant`), `backpack` (`createBackpack`), `coffee-cup` (`createCoffeeCup`), `smartphone` (`createSmartphone`), `signpost` (`createSignpost`).
