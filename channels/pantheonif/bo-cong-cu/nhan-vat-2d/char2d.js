// char2d.js — Barrel export giữ tương thích ngược cho toàn bộ component nhân vật & bối cảnh 2D
export { setCanvas, ease, mix, mixA, clamp01, LIGHT, P2, rr, ell, mulb, shadeHex, mixHex, crescent, castOn, doubleRim, tubeFn, traceTaper, taperFn } from './core/canvas.js';
export { person, personBody } from './core/person.js';
export { DARK_HEAD, CLEO_HEAD, headBall, face, sweat, afro, bobHair, bunHair, partedHair, puffsHair, beanieHat, knitBeanieHat, headPhones, neckPhones, drawBackViewHair, animeHairBack, animeHairFront, animeHairBackView } from './parts/head.js';
export { GL, FIST_SILH, FIST_LINES, FIST_INDEX, capsule, glove, fist, holdHand, relaxHand, openHand } from './parts/hands.js';
export { STAND, LEG_FACE, LEG_BACK, KNEE_FACE, KNEE_BACK, KNEE_BEND, KNEE_SHOE, mkKnee, legGeom, sitPose, drawLeg } from './parts/legs.js';
export { OUTFIT_DECO, drawSkirt } from './parts/outfits.js';
export { BO, MAX, TANNER, CLEO, CLEO_BEANIE, CLEO_MATCHA, CLEO_SKY, CLEO_BERRY, CLEO_LAVENDER, CLEO_EVENING, CLEO_OUTFITS, AGENT, PILOT, GROUND_CREW, DAD, GRANDMA, BUSKER, COMMUTER, TRAVELER, VENDOR, KID, TEE_ORANGE, TEE_TEAL, TEE_PURPLE_GYM, TEE_GREY_GYM, MOM_APRON, withShortSleeve, DIVERSE_CAST } from './presets/cast.js';
export { walkPose, walkArms, blendPose, breathe, turnValue, turnState, turnCycle, blinkWave, crowdAct, CROWD_CAM, worldToScreen, crowdLayout, BODY_POSES, DIR8, TURNAROUND_8, TURNAROUND_POSES, ACTIONS_8, ACTION_DIR_RULES, pickDir8, anim8, poseByAngle } from './motion/acting.js';
export { cameraDOF, windowGlass, castGroundShadow, crispRim, vignette, box3D, pillar3D, godRays, floorGrid, car3D, device3D, machine3D, spotlightBeams, bleachers, shelfPerspective, attemptBadge, wallBanded, doorwayLight, floorReflection, rugPerspective, plantPot, wallArt, buntingFlags, shakerCabinet, chainLinkFence, cableCord, crowdDots, teleportRings, dustPuffs, statusPill, backsplashTiles, wallShelfProps, curtainWindow, wallClock, wallSwitch, ambientOcclusion, chair3D, tableMetrics, table3D, sitFit, drawSeated } from './env/scene2d.js';
export { drawVehicle, wheel25D, sedan25D, suv25D, taxi25D, bus25D, truck25D, bike25D } from './env/vehicles.js';
export { palmTree, cityTree, trafficLight, beachUmbrella, building25D, archBridge, checkoutCounter } from './env/props.js';
export { drawKitchenRoom, drawLivingRoom, drawBedroom, drawBathroom, drawHouseCutaway } from './env/rooms.js';
export { drawSchoolHallway, drawClassroom, drawGymCourt, drawHospitalRoom, drawDoctorOffice, drawSupermarketAisle, drawConvenienceStore, drawAirportTerminal } from './env/publicSets.js';
export { drawSkyClouds, drawDesertHighway, drawSuburbanStreet, drawParkingStorefront, drawSoccerFieldNight, drawStadiumNight, drawOceanPierSunset, drawCarCabinPOV } from './env/exteriors.js';
export { drawDaycareRoom, drawBoardroom, drawDinerExterior, drawTalkShowStage, drawSchoolExterior, drawFootballFieldTopDown, drawLakeDock, drawMountainPeak } from './env/extraSets.js';
export { drawLibrary, drawCityDowntown, drawCrosswalkStreet, drawRiverBridge, drawTropicalBeach, drawSupermarketCheckout } from './env/worldSets.js';
