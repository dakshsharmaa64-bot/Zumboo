# Example Python helper to remove image background with rembg
# Requires: pip install rembg pillow
from rembg import remove
from PIL import Image
import sys

def remove_bg(in_path, out_path):
    input = Image.open(in_path)
    output = remove(input)
    output.save(out_path)

if __name__ == '__main__':
    if len(sys.argv) < 3:
        print('Usage: python worker_example.py input.png output.png')
    else:
        remove_bg(sys.argv[1], sys.argv[2])
