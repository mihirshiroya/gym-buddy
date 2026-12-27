"""Exercise Plus in the disposable connected test database only."""
from datetime import date, timedelta
from os import environ
from secrets import token_hex
from shutil import which
from subprocess import check_output
from uuid import uuid4
from playwright.sync_api import sync_playwright

database = environ["TEST_DATABASE"]
assert database.startswith("buddy_test_")
url = "http://127.0.0.1:" + environ["PORT"]
handle, password = "plus_" + token_hex(6), token_hex(16)
with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=which("google-chrome") or which("chromium"))
    page = browser.new_page(viewport={"width": 390, "height": 844}, timezone_id="UTC")
    page.set_default_timeout(12000)
    account = page.request.post(url + "/v1/auth/register", data={
        "handle": handle, "password": password, "dob": "1990-01-01",
        "consent": dict(version=1, training=True, nutrition=False, analytics=False, health=False)})
    assert account.status == 201
    check_output(["docker","compose","exec","-T","db","psql","-U","postgres","-d",database,
                  "-v","ON_ERROR_STOP=1","-c",f"""
        INSERT INTO "Entry" ("memberId",kind,"requestId",data)
        SELECT member_id,'billing','fixture',jsonb_build_object('expires',extract(epoch from now())*1000+3600000,'grace',0)
        FROM credentials WHERE handle='{handle}'"""])
    for days in (6, 3):
        day = date.fromisoformat(page.evaluate("new Date().toISOString().slice(0,10)")) - timedelta(days=days)
        result = page.request.post(url + "/v1/sync",headers={
            "Authorization": "Bearer " + account.json()["token"], "Idempotency-Key":str(uuid4())},
            data={"kind":"workout","data":{"date":day.strftime("%-d %b %Y"),"minutes":6,
            "outcome":"complete","effort":"Easy","sets":[dict(move="Palm press",reps=12,kg=0,rir=2)]}})
        assert result.status == 201
    def tap(text):
        if text in ("Progress","Today"):
            page.get_by_role("tab",name=text,exact=True).click()
            return
        page.get_by_text(text, exact=True).first.click()
    page.goto(url)
    tap("Already a member? Sign in")
    page.get_by_label("Username").fill(handle)
    page.get_by_label("Password").fill(password)
    tap("Sign in")
    tap("Progress")
    page.get_by_text("Four-week review").wait_for()
    page.get_by_text("2 active days · 2 sets · 24 reps",exact=False).wait_for()
    tap("Today")
    tap("Your week")
    tap("strength")
    tap("Done")
    tap("Recovery check-in")
    tap("Save check-in")
    page.get_by_text("Check-in saved").wait_for()
    tap("Done")
    tap("Start session")
    tap("18+ and safe to exercise")
    page.get_by_text("Plus · top of range twice").wait_for()
    tap("Fill target")
    assert page.get_by_label("Reps",exact=True).input_value() == "13"
    assert not page.get_by_text("Set 1 ·",exact=False).count()
    for width in (390, 320):
        page.set_viewport_size({"width": width, "height": 844})
        for field in [page.get_by_label("Reps", exact=True), page.get_by_label("Kilograms"),
                      page.get_by_role("button", name="Log set", exact=True)]:
            box = field.bounding_box()
            assert box and box["width"] >= 44 and 0 <= box["x"] <= width - box["width"]
    browser.close()
    print("Plus review and target confirmation passed")
