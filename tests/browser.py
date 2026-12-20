"""Optional Playwright smoke suite. Build first, then python tests/browser.py."""
from playwright.sync_api import sync_playwright
import os,sys,tempfile,json
from pathlib import Path
with sync_playwright() as x:
 b=x.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
 errors=[]
 for w,h in [(1400,940),(390,844)]:
  p=b.new_page(viewport={'width':w,'height':h},accept_downloads=True)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('dialog',lambda d:d.accept())
  p.set_default_timeout(3000)
  p.goto(os.getenv('TEST_URL',Path('dist/index.html').absolute().as_uri()))
  def btn(name):return p.get_by_role('button',name=name,exact=True).first
  def click(name):btn(name).click()
  def nav(name):
   if w<991: click('Menu')
   p.locator('.navitem:visible').filter(has_text=name).first.click()
   p.wait_for_timeout(150)
  assert p.evaluate('document.documentElement.scrollWidth')<=w
  p.locator('.search input').fill('Hamburg')
  p.locator('.prog:visible').first.click()
  assert 'H+' in p.locator('dialog').inner_text()
  assert p.locator('dialog a').count()>4
  if os.getenv('SCREENS'):p.screenshot(path='/tmp/row'+str(w)+'.png')
  p.locator('dialog').get_by_text('Compare',exact=True).click()
  click('Track application')
  p.locator('dialog textarea').fill('Follow-up with admissions')
  p.locator('dialog input[type=checkbox]').first.check()
  click('Close')
  p.reload()
  nav('Applications')
  click('Manage')
  assert p.locator('textarea').input_value()=='Follow-up with admissions'
  assert p.locator('dialog input[type=checkbox]').first.is_checked()
  click('Close')
  nav('Shortlist')
  assert 'University of Hamburg' in p.locator('main').inner_text()
  nav('Compare')
  assert 'University of Hamburg' in p.locator('main').inner_text()
  nav('Explorer')
  click('Free application')
  assert 'University of Hamburg' in p.locator('main').inner_text()
  assert 'Autonomous Systems' not in p.locator('main').inner_text()
  p.locator('.toolbar button').filter(has_text='Filters').first.click()
  p.get_by_label('Malaysia MOI confirmed').check()
  p.locator('dialog footer .primary').click()
  assert 'No results' in p.locator('main').inner_text()
  click('Clear all')
  click('Columns')
  p.locator('dialog').get_by_text('Second deadline',exact=True).click()
  p.locator('dialog footer .primary').click()
  p.locator('.search input').fill('Bonn')
  assert '15 Jul 2027' in p.locator('main').inner_text()
  with p.expect_download() as down:click('Export CSV')
  assert 'Second deadline' in down.value.path().read_text()
  nav('Deadlines')
  if not btn('Export upcoming').is_disabled():
   with p.expect_download() as down:click('Export upcoming')
   assert 'BEGIN:VEVENT' in down.value.path().read_text()
  nav('My profile')
  p.get_by_label('Maximum GPA').fill('4')
  p.get_by_label('Minimum passing GPA').fill('2')
  p.get_by_label('CGPA').fill('3')
  assert '2.50' in p.locator('main').inner_text()
  nav('Settings')
  with p.expect_download() as down:click('Export backup')
  assert json.loads(down.value.path().read_text())['profile']['gpa']=='3'
  click('Clear local data')
  p.locator('input[type=file]').set_input_files(down.value.path())
  p.wait_for_timeout(300)
  nav('My profile')
  assert p.get_by_label('CGPA').input_value()=='3'
  nav('Research queue')
  assert p.locator('main a').count()>1
  nav('Verification')
  assert 'Research coverage' in p.locator('main').inner_text()
  click('Theme')
  nav('University map')
  assert p.locator('.leaflet-interactive').count()>10
  print('PASS',w)
  p.close()
 assert not errors, errors
