#!/usr/bin/env python3
"""Turn the two <template> script lists of index.html (word lists, lessons) back into ordinary script tags. Used for the demo and for tests, which need everything at once.
Run: python3 tools/expand.py <index.html> [lessons|all]"""
import re,sys
def expand(h,what='all'):
    for t in (['lessons'] if what=='lessons' else ['dicts','lessons']):
        h,n=re.subn(r'<template id="%s">\n(.*?)</template>\n<script>.*?</script>\n'%t,lambda m:('<script>window.CHAPTERS=[];</script>\n' if t=='lessons' else '')+m.group(1),h,flags=re.S);assert n==1,t
    return h
if __name__=='__main__':
    p=sys.argv[1];h=expand(open(p).read(),*sys.argv[2:3]);open(p,'w').write(h)
