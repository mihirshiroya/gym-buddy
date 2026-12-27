"""Run with a local build served on loopback port 3187."""
from playwright.sync_api import sync_playwright
from shutil import which

with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=which("chromium") or which("google-chrome"))
    page = browser.new_page(viewport={"width": 320, "height": 700})
    page.set_default_timeout(3500)
    errors = []
    page.on("pageerror",lambda error:errors.append(str(error)))
    page.goto("http://127.0.0.1:3187")
    def click(text):
        page.get_by_text(text,exact=True).first.click()
    def menu(name):
        click("Screens")
        page.locator("aside section").get_by_text(name,exact=True).click()
        page.locator("article").first.wait_for()
    click("Screens")
    names=page.locator("aside section button").all_text_contents()
    page.get_by_label("Close",exact=True).click()
    assert len(names)==55
    for name in names:
        menu(name)
        page.locator("article .content").get_by_text("",exact=False).first.wait_for(state="attached")
        info=page.locator(".content").evaluate("(el)=>[el.innerText.length,el.scrollWidth-el.clientWidth]")
        if info[0]<12 or info[1]>1:
            errors.append((name,info))
    print("Screen audit",len(names),errors,flush=True)
    page.get_by_label("Restart").click()
    click("Get started")
    for answer in ["Improve endurance","Just getting started","Home · no equipment","2 days","10 minutes"]:
        click(answer)
        click("Continue")
    click("I’m 18+ and none apply")
    assert "Mon · Thu · 10 minutes" in page.locator("body").inner_text()
    click("Use this plan")
    click("Maybe later")
    click("Explore as guest")
    click("Steady cardio")
    click("Start workout")
    click("I’m 18+ and none apply")
    click("Log set")
    click("Finish workout")
    click("Moderate")
    click("Save workout")
    click("See progress")
    click("Weekly review")
    menu("Meal scan")
    click("Try sample scan")
    click("Confirm and log")
    assert "1770 kcal" in page.locator("body").inner_text()
    menu("Water")
    click("Add a glass")
    assert "1500 ml" in page.locator("body").inner_text()
    menu("Plus")
    click("Continue free")
    menu("Discover")
    page.get_by_label("Save recipe",exact=True).first.click()
    page.get_by_label("Saved",exact=True).click()
    click("Harvest chicken bowl")
    click("Log 520 kcal")
    menu("Privacy")
    click("Usage analytics")
    menu("Delete account")
    click("Clear demo and restart")
    click("Get started")
    assert not errors,errors
    print("Prototype flows passed")
    browser.close()
