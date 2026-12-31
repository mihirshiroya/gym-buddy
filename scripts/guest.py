"""Exercise a real API and a connected web export on loopback."""
import os
from shutil import which
from playwright.sync_api import sync_playwright

with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=which("google-chrome") or which("chromium"))
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.set_default_timeout(12000)
    posts=[]
    page.on("request",lambda request: posts.append(request.url) if request.method=="POST" else None)
    port=int(os.environ.get("PORT", "3100"))
    page.goto(f"http://127.0.0.1:{port}")

    def tap(label):
        if label in ("Progress","Today","Workout","Discover","Quick add"):
            page.get_by_role("tab",name=label,exact=True).click()
            return
        if label=="Habits":
            tap("Quick add")
        page.get_by_text(label, exact=True).first.click()

    def onboard():
        tap("Get started")
        for answer in ["Improve endurance","Getting back into it","Home · no equipment","3 days","10 minutes"]:
            tap(answer)
            tap("Continue")
        tap("18+ and safe to exercise")
        page.get_by_text("Bodyweight",exact=True).first.wait_for()
        tap("Use this plan")
        tap("Maybe later")
        tap("Continue as guest")
        tap("Quick add")
        tap("Add water")
        page.get_by_text("0 ml",exact=True).wait_for()

    onboard()
    tap("Add a glass · 250 ml")
    page.get_by_text("250 ml",exact=True).wait_for()
    tap("Today")
    tap("Exit guest and clear entries")
    onboard()
    page.get_by_text("Undo a glass").wait_for()
    tap("Progress")
    tap("LAST 30 DAYS")
    page.get_by_text("No mapped sets in the last 30 days").wait_for()
    tap("Today")
    tap("Start session")
    tap("18+ and safe to exercise")
    page.get_by_label("Reps", exact=True).fill("10")
    tap("Log set")
    tap("Save partial session")
    tap("Quads")
    tap("Explore related moves")
    assert page.get_by_label("Search moves").input_value() == "Quads"
    page.get_by_text("Bodyweight squat", exact=True).first.wait_for()
    tap("Progress")
    tap("Achievements")
    page.get_by_text("Earned", exact=True).first.wait_for()
    tap("Workouts")
    tap("View all sessions")
    assert not posts
    browser.close()
    print("Guest onboarding, local journal and exit passed")
