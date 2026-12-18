"""Check technical blog videos and their sibling WebP posters."""

import json
import math
from pathlib import Path
import struct
import subprocess
import sys


def streams(path):
    result = subprocess.run(
        ['ffprobe', '-v', 'error', '-show_streams', '-of', 'json', str(path)],
        capture_output=True, text=True, check=True,
    )
    return json.loads(result.stdout)['streams']


def faststart(path):
    # Walk top-level MP4 boxes without reading the video payload.
    end = path.stat().st_size
    seen_moov = False
    with path.open('rb') as source:
        while source.tell() < end:
            start = source.tell()
            size, name = struct.unpack('>I4s', source.read(8))
            if size == 1:
                size, = struct.unpack('>Q', source.read(8))
            if size < source.tell() - start or start + size > end:
                return False
            if name == b'mdat':
                return seen_moov
            if name == b'moov':
                seen_moov = True
            source.seek(start + size)
    return False


def check(path):
    tracks = streams(path)
    if len(tracks) != 1 or tracks[0]['codec_name'] != 'h264':
        raise ValueError('只保留一条 H.264 视频轨')
    video = tracks[0]
    w, h = video['width'], video['height']
    if video['pix_fmt'] != 'yuv420p' or w % 2 or h % 2:
        raise ValueError('请用 yuv420p 和偶数宽高')
    if not faststart(path):
        raise ValueError('请检查 MP4 文件结构和 +faststart')
    poster = path.with_suffix('.webp')
    if not poster.is_file():
        raise ValueError(f'缺少封面 {poster}')
    image, = streams(poster)
    # The terminal series scales down to even dimensions when encoding.
    if image['codec_name'] != 'webp' or not math.isclose(
        image['width'] / image['height'], w / h, rel_tol=0.003
    ):
        raise ValueError('请检查 WebP 封面格式和宽高比')
    print(f"{path}  {w}x{h}  {video['avg_frame_rate']} fps  {video['duration']} s")


if __name__ == '__main__':
    if len(sys.argv) < 2:
        sys.exit('python3 specs/check-video.py VIDEO.mp4 [VIDEO.mp4 ...]')
    failed = False
    for arg in sys.argv[1:]:
        try:
            check(Path(arg))
        except (OSError, subprocess.CalledProcessError, ValueError, KeyError, struct.error) as error:
            print(f'{arg}  {error}', file=sys.stderr)
            failed = True
    sys.exit(int(failed))
