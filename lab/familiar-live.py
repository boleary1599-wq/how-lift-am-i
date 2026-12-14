from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
 p=b.new_page()
 errors=[]
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.goto('https://boleary1599-wq.github.io/how-lift-am-i/lifted-lab.html')
 p.set_default_timeout(15000)
 for name in ['songs','guitar','songs']:
  p.select_option('#collection',name)
  p.wait_for_selector('#piece option:nth-child(20)',state='attached')
  ids=p.locator('#piece option').evaluate_all('a=>a.map(x=>x.value)')
  for id in ids:
   p.select_option('#piece',id)
   p.click('#compare')
   assert '19 other' in p.inner_text('#status')
   assert p.locator('.result').count()>0
  p.click('#playSource')
  p.locator('.result button').first.click()
  p.fill('#filter','xyzxyz')
  assert p.is_disabled('#compare') and not p.locator('.result').count()
  print(name,len(ids),errors,flush=True)
 assert not errors
