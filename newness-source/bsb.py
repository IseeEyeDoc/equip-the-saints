import re,sys,json,os
D=sys.argv[1] if len(sys.argv)>1 else ""
BOOK={'1JN':'1JN','ACT':'ACT','ROM':'ROM','JAS':'JAS','HEB':'HEB','LEV':'LEV','JHN':'JHN','PSA':'PSA'}
cache={}
def load(b):
    if b in cache:return cache[b]
    t=open(os.path.join(D,b+'.usfm'),encoding='utf-8').read()
    t=re.sub(r'\\f \+.*?\\f\*','',t,flags=re.S)
    t=re.sub(r'\\x \+.*?\\x\*','',t,flags=re.S)
    t=re.sub(r'\\r .*','',t)
    t=re.sub(r'\\s\d? .*','',t)
    t=re.sub(r'\\(add|wj|nd|qs|it|bk)\*?','',t)
    v={};c=0
    for tok in re.split(r'(\\c \d+|\\v \d+)',t):
        m=re.match(r'\\c (\d+)',tok)
        if m:c=int(m.group(1));cur=None;continue
        m=re.match(r'\\v (\d+)',tok)
        if m:cur=(c,int(m.group(1)));v[cur]='';continue
        if c and 'cur' in dir() and cur:
            s=re.sub(r'\\[a-z0-9]+\*?','',tok)
            v[cur]+=s
    for k in v:v[k]=re.sub(r'\s+',' ',v[k]).strip()
    cache[b]=v;return v
def get(b,c,v1,v2=None):
    vv=load(b);out=[]
    for n in range(v1,(v2 or v1)+1):out.append((n,vv[(c,n)]))
    return out
if __name__=='__main__':
    for spec in sys.argv[2:]:
        b,c,a=spec.split(':');a=a.split('-')
        for n,s in get(b,int(c),int(a[0]),int(a[-1])):print(f'{b} {c}:{n} {s}')
