import time,os,re
B=str(int(time.time()))
d='/home/claude/arthur-games/splash-rush/'
parts=['a_core','b_boats','c_fx','d_world','e_game','f_play','g_ui']
js='{\n'+'\n'.join(open(d+'src/'+p+'.js').read() for p in parts)+'\n}\n'
open(d+'game.js','w').write(js)
open(d+'index.html','w').write(open(d+'index.src.html').read().replace('%BUILD%',B))
print('built',B,len(js))
