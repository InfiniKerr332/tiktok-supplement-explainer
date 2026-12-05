# tts.py <episode_dir> [voice] : scratch Tagalog voice from <dir>/script.txt via edge-tts -> <dir>/vo.mp3 + <dir>/words.json (word start/end, seconds)
import sys, json, asyncio, edge_tts
d = sys.argv[1]; v = sys.argv[2] if len(sys.argv) > 2 else 'fil-PH-AngeloNeural'
txt = ' '.join(l.strip() for l in open(f'{d}/script.txt', encoding='utf8') if l.strip())
async def go():
    c = edge_tts.Communicate(txt, v, rate='+8%', boundary='WordBoundary'); W = []
    with open(f'{d}/vo.mp3', 'wb') as f:
        async for ch in c.stream():
            if ch['type'] == 'audio': f.write(ch['data'])
            elif ch['type'] == 'WordBoundary': W.append([ch['text'], round(ch['offset'] / 1e7, 3), round((ch['offset'] + ch['duration']) / 1e7, 3)])
    json.dump(W, open(f'{d}/words.json', 'w', encoding='utf8'), ensure_ascii=False); print(len(W), 'words, ends', W[-1][2], 's')
asyncio.run(go())
