import time,os,re,sys
B=str(int(time.time()))
def build(d,parts):
  js='{\n'+'\n'.join(open(p).read() for p in parts)+'\n}\n'
  open(d+'game.js','w').write(js)
  open(d+'index.html','w').write(open(d+'index.src.html').read().replace('%BUILD%',B))
  print('built',d,B,len(js))
d='/home/claude/arthur-games/splash-rush/'
parts=['a_core','b_boats','c_fx','d_world','e_game','f_play','g_ui']
js='{\n'+'\n'.join(open(d+'src/'+p+'.js').read() for p in parts)+'\n}\n'
open(d+'game.js','w').write(js)
open(d+'index.html','w').write(open(d+'index.src.html').read().replace('%BUILD%',B))
print('built',B,len(js))

P='/home/claude/arthur-games/plongeon/'
build(P,[P+'src/a_core.js','/home/claude/arthur-games/splash-rush/src/b_boats.js',P+'src/b_plat.js',P+'src/c_world.js',P+'src/d_diver.js',P+'src/e_play.js',P+'src/f_ui.js'])
