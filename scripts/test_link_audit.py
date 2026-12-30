"""Built-output fixtures: no browser, network, or production files needed."""
import importlib.util
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

spec = importlib.util.spec_from_file_location('link_audit', Path(__file__).with_name('link-audit.py'))
module = importlib.util.module_from_spec(spec)
spec.loader.exec_module(module)


class LinkAuditTest(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.addCleanup(self.temp.cleanup)
        self.dist = Path(self.temp.name)

    def write(self, path, content):
        file = self.dist / path
        file.parent.mkdir(parents=True, exist_ok=True)
        file.write_text(content, encoding='utf-8')

    def issues(self):
        return {issue[0] for issue in module.audit(self.dist)['issues']}

    def cluster(self, lang, extra=''):
        return f'''<html lang='{lang}'><head>
        <link href='https://tools.oiyo.net/{lang}/' rel='canonical'>
        <link href='https://tools.oiyo.net/ko/' hreflang='ko' rel='alternate'>
        <link href='https://tools.oiyo.net/en/' hreflang='en' rel='alternate'>
        <link href='https://tools.oiyo.net/ko/' hreflang='x-default' rel='alternate'>
        {extra}</head></html>'''

    def test_valid_links_and_assets(self):
        self.write('ko/index.html', '''<a href='../en/?a=1&amp;b=2#section'>en</a>
        <a href='https://tools.oiyo.net/en/'>en</a><area href='//tools.oiyo.net/en/'>
        <a href='/한글/'>ko</a><a href='/%ED%95%9C%EA%B8%80/'>ko</a>
        <a href='/file.pdf'>pdf</a><a href='mailto:a@example.org'>mail</a>
        <a href='https://example.org/missing/'>external</a>''')
        self.write('en/index.html', '')
        self.write('한글/index.html', '')
        self.write('file.pdf', 'fixture')
        self.assertEqual(self.issues(), set())

    def test_missing_absolute_relative_area_and_asset(self):
        self.write('ko/index.html', '''<a href='../missing/'>bad</a>
        <area href='https://tools.oiyo.net/abs/'>
        <a href='/missing.pdf'>pdf</a><a href='//tools.oiyo.net/protocol/'>bad</a>''')
        result = module.audit(self.dist)
        self.assertEqual(len(result['issues']), 4)
        self.assertEqual(self.issues(), {'broken-link'})

    def test_redirect_matches_whole_path(self):
        self.write('index.html', '<a href="/old/en/">old</a><a href="/older/">bad</a>')
        self.write('_redirects', '/old/* /en/ 301\n/:lang/legacy/ /en/ 301\n')
        result = module.audit(self.dist)
        self.assertEqual(len(result['redirected']), 1)
        self.assertEqual(result['issues'], [('broken-link', '/', '/older/')])
        self.assertTrue(module.redirect_covers(['/old/:locale/'], '/old/en/'))
        self.assertFalse(module.redirect_covers(['/old/:locale/'], '/old/en/deep/'))

    def test_reciprocal_cluster_with_default(self):
        self.write('ko/index.html', self.cluster('ko'))
        self.write('en/index.html', self.cluster('en'))
        self.assertEqual(self.issues(), set())

    def test_generic_hreflang_for_regional_document_language(self):
        self.write('ko/index.html', self.cluster('ko'))
        self.write('en/index.html', self.cluster('en').replace("<html lang='en'", "<html lang='en-US'"))
        self.assertEqual(self.issues(), set())

    def test_regional_and_script_mismatches_are_errors(self):
        self.assertTrue(module.language_matches('de', 'de-de'))
        self.assertTrue(module.language_matches('zh-hant', 'zh-hant-tw'))
        self.assertFalse(module.language_matches('de', 'den'))
        self.assertFalse(module.language_matches('en-us', 'en-gb'))
        self.assertFalse(module.language_matches('zh-hans', 'zh-hant'))
        self.assertFalse(module.language_matches('de', ''))
        self.write('ko/index.html', self.cluster('ko').replace("hreflang='en'", "hreflang='en-GB'"))
        self.write('en/index.html', self.cluster('en').replace("<html lang='en'", "<html lang='en-US'").replace("hreflang='en'", "hreflang='en-GB'"))
        self.assertIn('hreflang-language', self.issues())
        self.assertIn('hreflang-self', self.issues())

    def test_missing_return_and_cluster(self):
        self.write('ko/index.html', self.cluster('ko'))
        self.write('en/index.html', '<html lang="en"><link rel="canonical" href="https://tools.oiyo.net/en/">')
        self.assertIn('hreflang-return', self.issues())
        self.assertIn('hreflang-cluster', self.issues())

    def test_missing_target_is_not_hidden_by_redirect(self):
        self.write('ko/index.html', self.cluster('ko'))
        self.write('_redirects', '/en/ /ko/ 301')
        self.assertIn('hreflang-missing-target', self.issues())

    def test_noindex_noncanonical_language_and_duplicate(self):
        self.write('ko/index.html', self.cluster('ko'))
        self.write('en/index.html', self.cluster('en', '<meta content="noindex,follow" name="robots">'
                   '<link rel="alternate" hreflang="en" href="https://tools.oiyo.net/en/">')
                   .replace('lang=\'en\'', 'lang="fr"', 1)
                   .replace("href='https://tools.oiyo.net/en/' rel='canonical'", "href='/ko/' rel='canonical'"))
        self.assertTrue({'hreflang-noindex', 'hreflang-noncanonical', 'hreflang-language',
                         'duplicate-language', 'hreflang-self'} <= self.issues())

    def test_empty_build_fails_cli(self):
        result = subprocess.run([sys.executable, str(Path(module.__file__)), str(self.dist)], capture_output=True)
        self.assertEqual(result.returncode, 2)

    def test_broken_links_fail_cli(self):
        self.write('404.html', '<a href="/missing/">bad</a>')
        result = subprocess.run([sys.executable, str(Path(module.__file__)), str(self.dist)], capture_output=True)
        self.assertEqual(result.returncode, 1)
        self.assertIn(b'broken-link', result.stdout)


if __name__ == '__main__':
    unittest.main()
