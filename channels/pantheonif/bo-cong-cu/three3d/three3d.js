// three3d.js — Barrel export chuẩn cho Bộ Công Cụ Dựng Phim 3D Three.js + Nhân vật 2.5D PantheonIF
export {
  MOOD_PRESETS,
  makeMat,
  makeCanvasTex,
  buildSkyDome,
  createStage3D,
  enableShadows,
} from './core/stage3d.js';

export {
  roundedBoxGeo,
  pitchedRoofGeo,
  makeBrickMat,
  makeShingleMat,
  makePlazaMat,
  makeGrassMat,
  makeWoodMat,
} from './core/geo3d.js';

export {
  CAMERA_MOVES_3D,
  easeCinema3D,
  easeSnap3D,
  cam3DOrbit,
  cam3DPushIn,
  cam3DPullBack,
  cam3DSnapZoom,
  cam3DTrackPath,
  cam3DCrane,
  cam3DVertigo,
  cam3DFollow,
  cam3DEstablishFlyover,
  cam3DEstablishTiltReveal,
} from './cam3d.js';

// Cầu nối CHÍNH THỨC: Nhân vật 2.5D (char2d.js) đặt trong bối cảnh 3D Three.js, tự xoay 360° theo Camera 3D
export {
  createActor25D,
  updateActor25D,
  resolveObstacles3D,
} from './chars/actor25d.js';

// Tùy chọn nhân vật 3D nguyên khối (chỉ dùng khi cần 3D full-mesh)
export {
  drawFace2D,
  createCharacter3D,
  poseChar3D,
} from './chars/rig3d.js';

export {
  BO_3D,
  CLEO_3D,
  CLEO_BEANIE_3D,
  CLEO_MATCHA_3D,
  CLEO_SKY_3D,
  CLEO_BERRY_3D,
  CLEO_LAVENDER_3D,
  MAX_3D,
  TANNER_3D,
  DIVERSE_CAST_3D,
} from './chars/cast3d.js';

export {
  buildTree3D,
  buildBush3D,
  buildBench3D,
  buildLampPost3D,
  buildCar3D,
  buildWindow3D,
  buildHouse3D,
  buildSuburbanStreet3D,
  buildSchoolCampus3D,
  buildCityDowntown3D,
  buildMountainValley3D,
} from './env/sets3d.js';

// Nhánh Bối cảnh 2.5D Diorama Siêu Chi Tiết (5 tầng chiều sâu Z + tiểu cảnh sống động)
export {
  buildFenceSection3D,
  buildBulletinBoard3D,
  buildVendingMachine3D,
  buildTrashBin3D,
  buildBikeRack3D,
  buildDetailedWindow25D,
  buildFloatingMotes3D,
  buildDioramaSchool25D,
} from './env/diorama25d.js';
