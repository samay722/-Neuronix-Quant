import urllib.request
import re

channels = {
    'Sky News': 'UCoMdC57oYy99kK6vS6gG8tQ',
    'ABC News': 'UCBi2mrWuNuyYy4gbM6fU18Q',
    'NBC News': 'UCeY0bbntWzzVIaj2z3QigXg',
    'Al Jazeera': 'UCNye-wNBqNL5ZzHSJj3l8Bg',
    'DW News': 'UCknLrEdhRCp1aegoMqRaCZg',
    'France 24': 'UCCZVectile9nmEOYJ1aewEA'
}

for name, cid in channels.items():
    try:
        url = f'https://www.youtube.com/channel/{cid}/live'
        req = urllib.request.Request(url, headers={'User-Agent': 'Mozilla/5.0'})
        html = urllib.request.urlopen(req).read().decode('utf-8')
        match = re.search(r'"videoId":"([a-zA-Z0-9_-]{11})"', html)
        if match:
            print(f"{name}: {match.group(1)}")
        else:
            print(f"{name}: Not found")
    except Exception as e:
        print(f"{name}: Error {e}")
