#!/usr/bin/env python3
"""Audit built internal hrefs and reciprocal hreflang without network access.

Usage: python3 scripts/link-audit.py [dist-dir] [--site https://tools.oiyo.net]
Exit 1 on broken hrefs or invalid hreflang, 2 on missing build output.
Orphans and links served by existing redirects are reported separately.
"""
import argparse
import re
from collections import Counter, defaultdict
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit


class Page(HTMLParser):
    def __init__(self, text):
        super().__init__(convert_charrefs=True)
        self.hrefs = set()
        self.alternates = []
        self.noindex = False
        self.canonical = None
        self.language = ''
        self.feed(text)

    def handle_starttag(self, tag, attrs):
        attrs = dict(attrs)
        href = attrs.get('href')
        if tag in ('a', 'area') and href is not None:
            self.hrefs.add(href)
        if tag == 'html':
            self.language = (attrs.get('lang') or '').lower()
        if tag == 'meta' and (attrs.get('name') or '').lower() == 'robots':
            self.noindex |= bool(re.search(r'\bnoindex\b', attrs.get('content') or '', re.I))
        if tag == 'link':
            rel = (attrs.get('rel') or '').lower().split()
            if 'canonical' in rel:
                self.canonical = href
            if 'alternate' in rel and 'hreflang' in attrs:
                self.alternates.append(((attrs['hreflang'] or '').lower(), href or ''))


def route_of(file, dist):
    route = '/' + file.relative_to(dist).as_posix()
    return route[:-10] if route.endswith('/index.html') else route


def internal_path(href, source, site):
    url = urlsplit(urljoin(site + source, href))
    if url.scheme not in ('http', 'https') or url.netloc.lower() != urlsplit(site).netloc.lower():
        return None
    return unquote(url.path)


def load_redirect_sources(dist):
    file = dist / '_redirects'
    if not file.exists():
        return []
    return [line.split()[0] for line in file.read_text().splitlines()
            if line.strip() and not line.lstrip().startswith('#')]


def redirect_covers(sources, path):
    for source in sources:
        pattern = re.escape(source)
        pattern = pattern.replace(r'\*', '.*')
        pattern = re.sub(r':[A-Za-z][A-Za-z0-9_]*', '[^/]+', pattern)
        if re.fullmatch(pattern, path):
            return True
    return False


def language_matches(hreflang, language):
    # Generic German alternates also describe lang="de-DE" pages; regional/script
    # alternates must still match that region/script (2026-12-30, queue #23).
    return bool(hreflang and language) and (language == hreflang or language.startswith(hreflang + '-'))


def audit(dist, site='https://tools.oiyo.net'):
    files = sorted(dist.rglob('*.html'))
    if not files:
        raise ValueError(f'빌드 HTML이 없어요: {dist}')
    pages = {route_of(file, dist): Page(file.read_text(encoding='utf-8')) for file in files}
    assets = {'/' + file.relative_to(dist).as_posix() for file in dist.rglob('*') if file.is_file()}
    redirects = load_redirect_sources(dist)
    inbound = defaultdict(int)
    issues = set()
    redirected = set()
    links = pairs = 0

    def page_at(path):
        if path in pages:
            return path
        if path and not Path(path).suffix and path + '/' in pages:
            return path + '/'
        if path and path.endswith('/index.html') and path[:-10] in pages:
            return path[:-10]
        return None

    for route, page in pages.items():
        for href in sorted(page.hrefs):
            target = internal_path(href, route, site)
            if target is None:
                continue
            links += 1
            key = page_at(target)
            if key:
                if key != route:
                    inbound[key] += 1
            elif target in assets:
                continue
            elif redirect_covers(redirects, target):
                redirected.add((route, href))
            else:
                issues.add(('broken-link', route, href))
        cluster = dict(page.alternates)
        for lang, count in Counter(lang for lang, _ in page.alternates).items():
            if count > 1:
                issues.add(('duplicate-language', route, lang))
        for lang, href in page.alternates:
            pairs += 1
            target = internal_path(href, route, site)
            other = pages.get(target)
            if not other:
                issues.add(('hreflang-missing-target', route, href))
                continue
            if page.noindex or other.noindex:
                issues.add(('hreflang-noindex', route, href))
            if internal_path(other.canonical or '', target, site) != target or not other.canonical:
                issues.add(('hreflang-noncanonical', route, href))
            if lang != 'x-default':
                if not language_matches(lang, other.language):
                    issues.add(('hreflang-language', route, href))
                if not any(language_matches(back_lang, page.language) and internal_path(back, target, site) == route
                           for back_lang, back in other.alternates):
                    issues.add(('hreflang-return', route, href))
            if dict(other.alternates) != cluster:
                issues.add(('hreflang-cluster', route, href))
        if page.alternates and not any(language_matches(lang, page.language) and internal_path(href, route, site) == route
                                       for lang, href in page.alternates):
            issues.add(('hreflang-self', route, page.language))
    orphans = sorted(route for route in pages if not inbound[route]
                     and re.match(r'^/(ko|en|ja|zh|fr|es|de)/.+', route) and not route.endswith('/404/'))
    return dict(pages=len(pages), links=links, pairs=pairs, issues=sorted(issues),
                redirected=sorted(redirected), orphans=orphans)


def table(title, rows):
    print(f'\n### {title}\n\n| 종류 | 출발 주소 | 대상 |\n|---|---|---|')
    for row in rows:
        print('| ' + ' | '.join(str(cell).replace('|', '&#124;').replace('\n', ' ') for cell in row) + ' |')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('dist', nargs='?', type=Path, default=Path('dist'))
    parser.add_argument('--site', default='https://tools.oiyo.net')
    args = parser.parse_args()
    try:
        result = audit(args.dist, args.site.rstrip('/'))
    except ValueError as error:
        parser.exit(2, f'{error}\n')
    print('## 내부 링크·hreflang 검사\n\n| 항목 | 수 |\n|---|---|')
    for label, value in [('HTML', result['pages']), ('내부 링크 (쪽별 중복 제외)', result['links']),
                         ('hreflang', result['pairs']), ('오류', len(result['issues'])),
                         ('기존 리다이렉트로 연결', len(result['redirected'])), ('들어오는 링크 없는 쪽', len(result['orphans']))]:
        print(f'| {label} | {value} |')
    if result['issues']:
        table('오류', result['issues'])
    if result['redirected']:
        table('기존 리다이렉트 (외부 대상은 네트워크 확인 안 함)', [('redirect', *row) for row in result['redirected']])
    if result['orphans']:
        table('들어오는 링크 없는 쪽 (경고)', [('orphan', route, '') for route in result['orphans']])
    return bool(result['issues'])


if __name__ == '__main__':
    raise SystemExit(main())
