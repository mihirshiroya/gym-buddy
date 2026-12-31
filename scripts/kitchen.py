"""Connected, synthetic member in the disposable browser-test database."""
from playwright.sync_api import sync_playwright
from shutil import which
from secrets import token_hex
from os import environ

with sync_playwright() as runner:
    browser=runner.chromium.launch(executable_path=which("google-chrome") or which("chromium"))
    page=browser.new_page(viewport={"width":360,"height":814})
    page.set_default_timeout(15000)
    url="http://127.0.0.1:"+environ["PORT"]
    handle,password="kitchen_"+token_hex(5),token_hex(16)
    response=page.request.post(url+"/v1/auth/register",data={
        "handle":handle,"password":password,"dob":"1990-03-21",
        "consent":dict(version=1,training=True,nutrition=True,health=False,analytics=False)})
    assert response.status==201
    token={"Authorization":"Bearer "+response.json()["token"]}
    assert len(page.request.get(url+"/v1/recipes",headers=token).json())==54
    def tap(label):
        page.get_by_text(label,exact=True).first.click()
    def tab(label):
        page.get_by_role("tab",name=label,exact=True).click()
    page.goto(url)
    tap("Already a member? Sign in")
    page.get_by_label("Username").fill(handle)
    page.get_by_label("Password",exact=True).fill(password)
    tap("Sign in")
    tab("Discover")
    tap("Filters")
    page.get_by_label("Personal calorie goal").fill("2000")
    tap("Apply preferences")
    page.get_by_label("Save Harvest chicken bowl",exact=True).click()
    page.get_by_label("Open Harvest chicken bowl").click()
    tap("1.5")
    page.get_by_label("Chicken breast grams").fill("120")
    page.get_by_text("Log ",exact=False).filter(has_text="kcal").last.click()
    page.get_by_text("Daily habits").wait_for()
    page.get_by_text("Synced",exact=True).first.wait_for()
    snap=page.request.get(url+"/v1/sync",headers=token).json()
    assert snap["kitchen"]["goal"]==2000 and len(snap["kitchen"]["saved"])==1
    assert snap["foods"][0]["servings"]==1.5 and snap["foods"][0]["parts"][0]["grams"]==120
    page.reload()
    page.get_by_text("Goal 2000 kcal").wait_for()
    tab("Discover")
    page.get_by_label("Saved recipes").click()
    page.get_by_text("Saved · 1").wait_for()
    tab("Quick add")
    tap("Scan a meal")
    page.get_by_text("Confirm meal").wait_for()
    page.get_by_label("Add ingredient").fill("rice")
    tap("Rice")
    page.get_by_label("Rice grams",exact=True).fill("150")
    tap("Log 195 kcal")
    page.get_by_text("Daily habits").wait_for()
    page.get_by_text("Synced",exact=True).first.wait_for()
    assert page.request.get(url+"/v1/sync",headers=token).json()["foods"][0]["label"]["nutrients"]["kcal"]==195
    tab("Quick add")
    tap("Log food")
    page.get_by_label("Food",exact=True).fill("Lentil dal")
    page.get_by_label("Portion",exact=True).fill("1 bowl")
    tap("Log food")
    page.get_by_text("Daily habits").wait_for()
    tab("Quick add")
    tap("Log food")
    page.get_by_label("Repeat Lentil dal").click()
    page.get_by_text("Daily habits").wait_for()
    page.get_by_text("Synced",exact=True).first.wait_for()
    entries=page.request.get(url+"/v1/sync",headers=token).json()["foods"]
    assert len({i["id"] for i in entries if i["name"]=="Lentil dal"})==2
    page.get_by_label("Remove Lentil dal").first.click()
    tap("Keep meal")
    assert page.get_by_label("Remove Lentil dal").count()==2
    page.get_by_label("Remove Lentil dal").first.click()
    tap("Confirm removal")
    page.get_by_text("Synced",exact=True).first.wait_for()
    entries=page.request.get(url+"/v1/sync",headers=token).json()["foods"]
    assert sum(i["name"]=="Lentil dal" for i in entries)==1
    tab("Today")
    tap("Move library")
    page.get_by_label("Search moves").fill("Dumbbell curl")
    tap("Dumbbell curl")
    tap("Play guide")
    tap("Rotate")
    tap("Pause guide")
    tap("Back to exercises")
    page.get_by_label("Search moves").fill("chest dumbbells")
    tap("Dumbbell floor press")
    page.get_by_test_id("motion-stage").wait_for()
    tap("Back to exercises")
    tap("Seated only")
    tap("Reset filters")
    tap("Choose")
    tap("Core")
    tap("Dead bug")
    page.get_by_test_id("motion-stage").wait_for()
    tap("Back to exercises")
    tap("Choose")
    tap("Any muscle")
    page.get_by_label("Search moves").fill("")
    tap("Machines")
    tap("Lat pulldown")
    stage = page.get_by_test_id("motion-stage")
    original = stage.inner_html()
    page.get_by_label("Next frame", exact=True).click()
    assert stage.inner_html() != original
    page.get_by_label("Slow motion", exact=True).click()
    page.get_by_text("0.5×", exact=True).wait_for()
    tap("Rotate")
    tap("Play guide")
    page.wait_for_timeout(300)
    tap("Pause guide")
    assert stage.inner_html() != original
    browser.close()
    print("Recipe persistence and motion controls passed")
