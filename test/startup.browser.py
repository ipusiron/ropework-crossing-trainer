# Ropework Crossing Trainer - MIT (c) 2026 ipusiron.
import argparse
import hashlib
import json
from pathlib import Path
from playwright.sync_api import sync_playwright


ROOT = Path(__file__).resolve().parents[1]


# The browser itself reports a dropped drawing context; that line is expected
# in the cases below and is not an error of the page.
LOST_NOTE = 'CONTEXT_LOST_WEBGL'

ROTATION = """() => {
  const stages=[document.querySelector('#panel-steps .knot-stage')];
  const reason=document.getElementById('steps-turn-reason'), retry=document.querySelector('#panel-steps [data-action=retry]');
  const status=document.querySelector('#panel-steps .view-status');
  return {available:stages[0].dataset.available,
    right:document.querySelector('#panel-steps [data-preset=right]').getAttribute('aria-disabled'),
    retry:retry.hidden?'hidden':'shown', reason:reason.textContent, status:status.textContent};
}"""


def watch(page):
    errors = []
    page.on('pageerror', lambda error: errors.append({'type': 'pageerror', 'text': str(error)}))
    page.on('console', lambda msg: errors.append({'type': msg.type, 'text': msg.text})
            if msg.type in ['error', 'warning'] and LOST_NOTE not in msg.text else None)
    return errors


def lose(page, restore_after):
    page.evaluate("""after => document.querySelectorAll('.knot-canvas').forEach(canvas => {
      const lose = canvas.getContext('webgl').getExtension('WEBGL_lose_context');
      lose.loseContext();
      if (after >= 0) setTimeout(() => lose.restoreContext(), after);
    })""", restore_after)


def rotation_cases(p, engine, report):
    """A context dropped while the browser starts, and given back, leaves the
    figure turnable; a context that never comes back offers to try again."""
    url = (ROOT/'index.html').as_uri()+'?lang=ja'
    turnable = {'available': 'true', 'right': 'false', 'retry': 'hidden'}
    # A browser started just now: the first page opened in it, several times.
    for trial in range(4):
        browser = getattr(p, engine).launch()
        page = browser.new_page(viewport={'width': 390, 'height': 844})
        errors = watch(page)
        page.goto(url)
        page.wait_for_timeout(2600)
        actual = page.evaluate(ROTATION)
        shown = {key: actual[key] for key in turnable}
        report['cases'].append({'engine': engine, 'width': 390, 'case': f'first page in a new browser/{trial+1}',
                                'actual': actual, 'expected': turnable, 'errors': errors, 'external': [],
                                'pass': shown == turnable and 'この端末では' not in actual['reason'] + actual['status'] and not errors})
        browser.close()
    browser = getattr(p, engine).launch()
    for restore_after, name in [(300, 'context given back'), (-1, 'context not given back')]:
        page = browser.new_page(viewport={'width': 390, 'height': 844})
        errors = watch(page)
        page.goto(url)
        page.wait_for_timeout(2600)
        lose(page, restore_after)
        page.wait_for_timeout(200)
        during = page.evaluate(ROTATION)
        page.wait_for_timeout(4600)
        after = page.evaluate(ROTATION)
        if restore_after >= 0:
            ok = {k: during[k] for k in turnable} == turnable and {k: after[k] for k in turnable} == turnable
            report['cases'].append({'engine': engine, 'width': 390, 'case': name, 'actual': [during, after],
                                    'expected': turnable, 'errors': errors, 'external': [], 'pass': ok and not errors})
        else:
            stopped = after['available'] == 'false' and after['right'] == 'true' and after['retry'] == 'shown' \
                and after['reason'].startswith('この端末では、図を回して表示できません。') \
                and '図を回して' not in after['status'] and {k: during[k] for k in turnable} == turnable
            page.locator('#panel-steps [data-action=retry]').click()
            page.wait_for_timeout(300)
            again = page.evaluate(ROTATION)
            report['cases'].append({'engine': engine, 'width': 390, 'case': name+'/stop, then try again',
                                    'actual': [during, after, again], 'expected': turnable, 'errors': errors,
                                    'external': [], 'pass': stopped and {k: again[k] for k in turnable} == turnable
                                    and '図を回して' not in again['reason'] and not errors})
        page.close()
    browser.close()


def run(args):
    args.output.mkdir(parents=True,exist_ok=False)
    report = {'engines':[],'cases':[], 'hashes':{name:hashlib.sha256((ROOT/name).read_bytes()).hexdigest()
                                               for name in ['index.html','app.js','style.css']}}
    with sync_playwright() as p:
        for engine in args.browsers.split(','):
            browser = None
            try:
                browser = getattr(p,engine).launch(channel='chrome') if engine=='chromium' else getattr(p,engine).launch()
                probe = browser.new_page()
                probe.close()
            except Exception as error:
                report['engines'].append({'name':engine,'unavailable':str(error)})
                if browser: browser.close()
                continue
            report['engines'].append({'name':engine,'version':browser.version})
            cases = [
                {'name':'device Japanese','locale':'ja-JP','query':'','lang':'ja','theme':'light'},
                {'name':'device English','locale':'en-US','query':'','lang':'en','theme':'dark'},
                {'name':'query overrides device','locale':'en-US','query':'?lang=ja','lang':'ja','theme':'light'},
                {'name':'invalid query ignored','locale':'ja-JP','query':'?lang=invalid','lang':'ja','theme':'dark'},
                {'name':'storage unavailable','locale':'en-US','query':'?lang=ja','lang':'ja','theme':'light','blocked':True},
                {'name':'square knot from the address','locale':'ja-JP','query':'?knot=reef&step=1','lang':'ja','theme':'light',
                 'knot':'reef','step':'1'},
                {'name':'handcuff knot from the address','locale':'ja-JP','query':'?knot=handcuff','lang':'ja','theme':'light',
                 'knot':'handcuff','step':'5'},
                {'name':'handcuff knot at its first step','locale':'en-US','query':'?knot=handcuff&step=0','lang':'en',
                 'theme':'dark','knot':'handcuff','step':'0'},
            ]
            for width,height in [(320,568),(390,844),(1280,1000)]:
                for case in cases:
                    context = browser.new_context(viewport={'width':width,'height':height},locale=case['locale'],
                                                  color_scheme=case['theme'],reduced_motion='reduce')
                    if case.get('blocked'):
                        context.add_init_script("""Storage.prototype.getItem=function(){throw new Error('Unavailable');};
                          Storage.prototype.setItem=function(){throw new Error('Unavailable');};""")
                    page = context.new_page()
                    errors,external = [],[]
                    page.on('pageerror',lambda error:errors.append({'type':'pageerror','text':str(error)}))
                    page.on('console',lambda msg:errors.append({'type':msg.type,'text':msg.text})
                            if msg.type in ['error','warning'] else None)
                    page.route('**/*',lambda route:(external.append(route.request.url),route.abort())
                               if route.request.url.startswith(('http:','https:')) else route.continue_())
                    page.goto((ROOT/'index.html').as_uri()+case['query'])
                    page.wait_for_timeout(120)
                    actual = page.evaluate("""() => ({lang:document.documentElement.lang,
                      theme:document.documentElement.dataset.theme,scroll:scrollY,
                      overflow:document.documentElement.scrollWidth>innerWidth,
                      active:document.querySelector('[role=tab][aria-selected=true]').id,
                      introRemoved:!document.querySelector('#intro,.conventions'),
                      tabsFirst:document.querySelector('main').firstElementChild.id==='tabs',
                      genres:document.querySelectorAll('.genre[open]').length,
                      cards:document.querySelectorAll('.study-card[open]').length,
                      undo:document.querySelector('#freehand-undo').getAttribute('aria-disabled'),
                      step:document.querySelector('#panel-steps .knot-stage').dataset.step,
                      knot:document.querySelector('#panel-steps .knot-stage').dataset.knot,
                      pressed:document.querySelector('#knot-choice [aria-pressed=true]').dataset.knot,
                      caution:!document.getElementById('knot-caution').hidden,
                      post:document.querySelector('#panel-steps [data-switch=post]').getAttribute('aria-checked')})""")
                    expected={'lang':case['lang'],'theme':case['theme'],'scroll':0,'overflow':False,'active':'steps',
                              'introRemoved':True,'tabsFirst':True,'genres':1,'cards':0,'undo':'true','step':case.get('step','4'),
                              'knot':case.get('knot','bowline'),'pressed':case.get('knot','bowline'),
                              'caution':case.get('knot')=='handcuff','post':'true' if case.get('knot')=='handcuff' else 'false'}
                    report['cases'].append({'engine':engine,'width':width,'case':case['name'],'actual':actual,
                                            'expected':expected,'errors':list(errors),'external':list(external),
                                            'pass':actual==expected and not errors and not external})
                    if not case['query'] and not case.get('blocked'):
                        page.locator('#language').click()
                        page.locator('#theme').click()
                        page.reload()
                        page.wait_for_timeout(100)
                        saved=page.evaluate("[document.documentElement.lang,document.documentElement.dataset.theme]")
                        wanted=['en' if case['lang']=='ja' else 'ja','dark' if case['theme']=='light' else 'light']
                        report['cases'].append({'engine':engine,'width':width,'case':case['name']+'/save and reload',
                                                'actual':saved,'expected':wanted,'errors':list(errors),'external':list(external),
                                                'pass':saved==wanted and not errors and not external})
                    context.close()
            browser.close()
            if engine=='chromium':
                rotation_cases(p,engine,report)
    report['passed']=sum(case['pass'] for case in report['cases'])
    report['total']=len(report['cases'])
    (args.output/'results.json').write_text(json.dumps(report,ensure_ascii=False,indent=2),encoding='utf-8')
    print(json.dumps({'passed':report['passed'],'total':report['total'],
                      'unavailable':[item for item in report['engines'] if 'unavailable' in item],
                      'failures':[case for case in report['cases'] if not case['pass']]},ensure_ascii=False))
    return int(report['passed']!=report['total'])


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--output',type=Path,required=True)
    parser.add_argument('--browsers',default='chromium,webkit')
    raise SystemExit(run(parser.parse_args()))
