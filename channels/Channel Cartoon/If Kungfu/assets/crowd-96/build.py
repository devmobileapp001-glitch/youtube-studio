from pathlib import Path
import base64,os
lib=Path(os.environ.get('THREE_DIR','../../../../ThreeJS/node_modules/three'))/'build/three.module.min.js'
Path('viewer.html').write_text(Path('page.html').read_text().replace('/*LIB*/',"import * as T from 'data:text/javascript;base64,"+base64.b64encode(lib.read_bytes()).decode()+"'").replace('/*ACTORS*/',Path('crowd.mjs').read_text()))
