from pathlib import Path as P
import base64
src=P('viewer.html').read_text()
three=P('../../.toon-tools/node_modules/three/build/three.module.min.js').read_bytes()
lib=P('../magic-toon-v6/DriftPlus/actor.mjs').read_text()+'\n'+P('motion.mjs').read_text().split('\n',1)[1]
lib+='\n'+P('athletic/style.mjs').read_text()+'\n'+P('outfits.mjs').read_text()+'\n'
P('Studio.html').write_text(src.replace('THREEDATA','data:text/javascript;base64,'+base64.b64encode(three).decode()).replace('/*LIB*/',lib))