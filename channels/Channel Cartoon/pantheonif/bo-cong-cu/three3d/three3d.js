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

// Cầu nối CHÍNH THỨC: Nhân vật 2.5D Tách Lớp Nổi Khối HD + Động học khớp xương theo góc quay Camera 3D
export {
  createActor25D,
  updateActor25D,
  computeCameraAwareKinematics,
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

// Nhánh Bối cảnh 2.5D Diorama & Tiểu cảnh 3D nổi khối (tiểu cảnh lắp ghép cho mọi bối cảnh)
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

// Style 2 CHÍNH THỨC: 2.5D Vẽ Tay Bán Tả Thực + Khối Nổi 3D (Chuẩn Video Mẫu 1→6)
export {
  VIDEO_MAU_PALETTES,
  seededRng,
  makePlane2D,
  drawPaintedFoliage,
  drawBrickWall2D,
  drawRealWindow2D,
  drawGlassDoors2D,
  drawFlagstoneFloor2D,
  buildReliefPortico3D,
  buildAtmosphericHazePlane2D,
  updateCloseUpFocus,
  buildGodRaysPlane2D,
  buildForegroundBokehPlane2D,
} from './env/relief25d.js';
