// chars/cast3d.js — Dàn nhân vật 3D chuẩn PantheonIF (Bo, Cleo + 5 bản mũ len trắng, Quần chúng)

const BO_3D = {
  name: 'Bo',
  skin: '#fff3ec',
  faceInk: '#25212a',
  hair: 'anime',
  hairCol: '#2e5ca8',
  hairHiCol: '#5690e2',
  torso: '#2a2933',
  sleeve: '#f5efe6',
  cuff: '#e8702a',
  pants: '#2b2d3b',
  shoe: '#f5f0e8',
  varsityB: true,
  sizeScale: 1.0,
  headR: 0.31,
};

const CLEO_3D = {
  name: 'Cleo',
  skin: '#fff5f4',
  faceInk: '#443747',
  lash: true,
  hair: 'wavy',
  hairCol: '#693c2c',
  hairHiCol: '#915842',
  clipCol: '#ff9ec0',
  torso: '#e8a2b8',
  sleeve: '#e8a2b8',
  cuff: '#f6ead8',
  beltCol: '#b86a82',
  btnCol: '#fff4e6',
  skirtCol: '#2e3c68',
  pants: '#f7f1f2',
  shoe: '#8e2a3c',
  sizeScale: 0.95,
  torsoW: 0.21,
  headR: 0.30,
};

const CLEO_BEANIE_3D = { ...CLEO_3D, name: 'CleoBeanie', hat: 'beanie', hatCol: '#f6f4f2' };

const CLEO_MATCHA_3D = {
  ...CLEO_BEANIE_3D,
  name: 'CleoMatcha',
  torso: '#8db49c',
  sleeve: '#8db49c',
  cuff: '#f6efe4',
  beltCol: '#5a7e68',
  btnCol: '#fff7eb',
  skirtCol: '#7b4d37',
  shoe: '#583424',
};

const CLEO_SKY_3D = {
  ...CLEO_BEANIE_3D,
  name: 'CleoSky',
  torso: '#8ab4d8',
  sleeve: '#8ab4d8',
  cuff: '#f2f6fa',
  beltCol: '#527ba1',
  btnCol: '#ffffff',
  skirtCol: '#3f4859',
  shoe: '#2e394e',
};

const CLEO_BERRY_3D = {
  ...CLEO_BEANIE_3D,
  name: 'CleoBerry',
  torso: '#efe2d0',
  sleeve: '#efe2d0',
  cuff: '#fbf6ef',
  beltCol: '#bfa78b',
  btnCol: '#8a5a42',
  skirtCol: '#7d273c',
  shoe: '#6f2134',
};

const CLEO_LAVENDER_3D = {
  ...CLEO_BEANIE_3D,
  name: 'CleoLavender',
  torso: '#b69cd6',
  sleeve: '#b69cd6',
  cuff: '#f5effa',
  beltCol: '#7c639c',
  btnCol: '#fff9fd',
  skirtCol: '#354e73',
  shoe: '#4c365e',
};

const MAX_3D = {
  name: 'Max',
  skin: '#201f2d',
  faceInk: '#ffffff',
  hair: 'afro',
  hairCol: '#5a3a26',
  torso: '#5fa35a',
  sleeve: '#5fa35a',
  cuff: '#4d8c4c',
  pants: '#3d4a6b',
  shoe: '#f3ecdf',
  sizeScale: 1.0,
};

const TANNER_3D = {
  name: 'Tanner',
  skin: '#201f2d',
  faceInk: '#ffffff',
  hair: 'short',
  hairCol: '#3b2b24',
  hat: 'cap',
  hatCol: '#d9483b',
  torso: '#34495e',
  sleeve: '#ece6da',
  cuff: '#dcd5c7',
  pants: '#22303c',
  shoe: '#ece6da',
  sizeScale: 1.02,
};

const DIVERSE_CAST_3D = [
  MAX_3D,
  TANNER_3D,
  { name: 'StudentA', skin: '#f2d9c6', faceInk: '#2d2124', hair: 'short', hairCol: '#3a2b22', torso: '#d97b4a', sleeve: '#d97b4a', cuff: '#c46535', pants: '#343b4a', shoe: '#ece8e0', sizeScale: 0.96 },
  { name: 'StudentB', skin: '#e8c4a8', faceInk: '#2d2124', hair: 'bun', hairCol: '#2b2430', lash: true, torso: '#3a8c84', sleeve: '#3a8c84', cuff: '#2d7069', skirtCol: '#2e3852', pants: '#f4eef2', shoe: '#453447', sizeScale: 0.93 },
  { name: 'StudentC', skin: '#f5e1d2', faceInk: '#2d2124', hair: 'short', hairCol: '#4a3525', torso: '#5c3c8a', sleeve: '#5c3c8a', cuff: '#412866', pants: '#222430', shoe: '#eef2f6', sizeScale: 0.98 },
];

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
};
