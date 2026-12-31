"""Run only against the disposable database provisioned by connected.sh."""
from secrets import token_hex
from shutil import which
from subprocess import check_output
from os import environ
from playwright.sync_api import sync_playwright

url = 'http://127.0.0.1:' + environ['PORT']
handle = "editor_" + token_hex(6)
password = token_hex(16)
with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=which('google-chrome') or which('chromium'))
    page = browser.new_page()
    page.set_default_timeout(10000)
    response = page.request.post(url+'/v1/auth/register', data={
        'handle': handle, 'password': password, 'dob': '1990-01-01',
        'consent': dict(version=1, training=False, nutrition=False, analytics=False, health=False)})
    assert response.status == 201
    database = environ['TEST_DATABASE']
    assert database.startswith("buddy_test_")
    check_output(['docker','compose','exec','-T','db','psql','-U','postgres','-d',database,'-v','ON_ERROR_STOP=1','-c',
                  f"""UPDATE "Member" SET subject='local:editor-fixture' WHERE id=(SELECT member_id FROM credentials WHERE handle='{handle}')"""])
    page.goto(url+'/editor/')
    page.get_by_label("Username").fill(handle)
    page.get_by_label("Password").fill(password)
    page.get_by_text("Sign in", exact=True).click()
    page.get_by_text("Signed in").wait_for()
    for field in ['id','title','region','cue','caption','regression','licence']:
        page.locator(f'input[name="{field}"]').fill("test-"+field)
    page.get_by_text("Save draft").click()
    page.get_by_text("Saved version 1").wait_for()
    page.locator("#moves").select_option("test-id")
    page.get_by_text("Publish reviewed version").click()
    page.get_by_text("Saved version 2").wait_for()
    assert page.request.get(url+'/v1/exercises').json()[0]['id']=='test-id'
    page.locator("#moves").select_option("plus-cable-shrug")
    assert page.locator('select[name="equipment"]').input_value() == "machine"
    page.get_by_text("Save draft").click()
    page.locator('#moves option[value="plus-cable-shrug"]').filter(has_text="Draft").wait_for(state="attached")
    assert len(page.request.get(url+'/v1/exercises').json())==1
    page.get_by_text('Sign out').click()
    page.get_by_text("Sign in",exact=True).wait_for()
    browser.close()
    print('Editor workflow passed')
