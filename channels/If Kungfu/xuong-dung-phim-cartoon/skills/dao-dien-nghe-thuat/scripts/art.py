def compare(scene,look,visual,film):
 expected={**look,**scene.get('art',{})}
 actual={**visual,**film.get('grade',{})}
 return [f"{scene['id']} {k}: {actual.get(k)} vs {v}" for k,v in expected.items() if actual.get(k)!=v]
