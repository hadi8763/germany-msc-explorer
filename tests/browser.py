"""Optional Playwright smoke suite. Build first, then python tests/browser.py."""
from playwright.sync_api import sync_playwright
import os,json,csv,io
from pathlib import Path
with sync_playwright() as x:
 b=x.chromium.launch(executable_path=os.getenv('CHROMIUM') or None)
 errors=[]
 for w,h in [(1400,940),(390,844)]:
  p=b.new_page(viewport={'width':w,'height':h},accept_downloads=True)
  p.on('pageerror',lambda e:errors.append(str(e)))
  p.on('dialog',lambda d:d.accept())
  p.set_default_timeout(3000)
  p.clock.set_fixed_time("2026-12-21T12:00:00Z")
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
  columns=p.locator('dialog')
  assert 'Second deadline' not in columns.inner_text()
  for field in ('Target intake','Applicant category','Other applicant groups'):
   columns.get_by_text(field,exact=True).click()
  p.locator('dialog footer .primary').click()
  p.locator('.search input').fill('bonn-cs')
  assert 'EEA applicants only · 15 Jun 2027 – 15 Jul 2027' in p.locator('main').inner_text()
  p.locator('.prog:visible').first.click()
  details=p.locator('dialog').inner_text()
  assert 'Winter 2027/28 · Application dates' in details and 'Non-EEA applicants' in details
  assert '1 May 2027' in details and 'EEA applicants only' in details
  click('Close')
  with p.expect_download() as down:click('Export CSV')
  exported=down.value.path().read_text()
  assert 'Winter 2027/28' in exported and 'Non-EEA applicants' in exported
  assert 'Second deadline' not in exported and 'EEA applicants only · 15 Jun 2027 – 15 Jul 2027' in exported
  nav('Deadlines')
  with p.expect_download() as down:click('Export upcoming')
  calendar=down.value.path().read_text()
  events=[e for e in calendar.split('BEGIN:VEVENT') if 'UID:bonn-cs' in e]
  assert len(events)==2 and all('Winter 2027/28' in e for e in events)
  assert 'DTSTART;VALUE=DATE:20270401' in events[0]
  assert 'DTSTART;VALUE=DATE:20270501' in events[1]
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
  nav('Universities')
  assert '256 institutions' in p.locator('.index-count').inner_text()
  p.get_by_label('Directory coverage').select_option('daad')
  assert '231 institutions' in p.locator('.index-count').inner_text()
  assert p.locator('.directory > details').count() == 231
  with p.expect_download() as down:click('Export CSV')
  data=list(csv.reader(io.StringIO(down.value.path().read_text(encoding='utf-8-sig'))))
  assert all(len(r)==12 for r in data)
  assert len(set(r[0] for r in data[1:]))==231
  assert any(r[2]=='No programme recorded' for r in data)
  p.get_by_label('Search universities').fill('Siegen')
  assert p.locator('.directory > details').count()==1
  p.locator('.directory > details > summary').first.click()
  assert p.evaluate('document.documentElement.scrollWidth')<=w
  p.locator('.directory .event').filter(has_text='Computer Science').first.click()
  info=p.locator('dialog').inner_text()
  assert '30 Apr 2027' in info and 'Not accepted' in info
  assert '/4591/' in p.locator('dialog a').filter(has_text='DAAD listing').first.get_attribute('href')
  click('Close')
  nav('Explorer')
  click('CS background listed')
  click('English track')
  assert '125 programmes' in p.locator('.resultbar').inner_text()
  p.get_by_label('Search programmes').fill('daad-9704')
  assert 'Check DAAD dates' in p.locator('main').inner_text()
  click('Winter confirmed')
  assert 'No results' in p.locator('main').inner_text()
  click('Clear all')
  p.get_by_text('Confirmed winter options for CS graduates',exact=True).first.click()
  assert '14 programmes' in p.locator('.resultbar').inner_text()
  p.reload()
  assert '14 programmes' in p.locator('.resultbar').inner_text()
  assert p.evaluate('document.documentElement.scrollWidth')<=w
  nav('Verification')
  assert 'Research coverage' in p.locator('main').inner_text()
  click('Theme')
  nav('University map')
  assert p.locator('.leaflet-interactive').count()>10
  print('PASS',w)
  p.close()
 assert not errors, errors
