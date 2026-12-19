from pathlib import Path as P
import base64
root=P(__file__).resolve().parent
def include(path):
 return (root/path).read_text().split('\n',1)[1]
script=(root/'../../magic-toon-v6/DriftPlus/actor.mjs').read_text()+'\n'+include('../motion.mjs')+'\n'+include('ground.mjs').replace('export {groundApply}','')+'\n'+include('reactions.mjs')+'\n'+'\n'.join((root/'sequence.mjs').read_text().splitlines()[3:])
script+='\n'+(root/'../athletic/style.mjs').read_text()+'\n'+(root/'../outfits.mjs').read_text()+'\n'
three=(root/'../../../.toon-tools/node_modules/three/build/three.module.min.js').read_bytes()
(root/'Studio.html').write_text((root/'viewer.html').read_text().replace('THREEDATA','data:text/javascript;base64,'+base64.b64encode(three).decode()).replace('/*LIB*/',script))
