"""Run against Metro with Python Playwright and Chromium installed."""
from shutil import which
from playwright.sync_api import sync_playwright


with sync_playwright() as playwright:
    browser = playwright.chromium.launch(executable_path=which("chromium"))
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.clock.install()
    page.goto("http://127.0.0.1:3000", timeout=240000)

    def tap(label):
        page.get_by_text(label, exact=True).first.click()

    tap("Your week")
    tap("Seated only")
    tap("Done")
    tap("Start session")
    tap("Yes · urgent help")
    page.get_by_text("Stop exercising now").wait_for()
    tap("Cancel")
    tap("Adapt")
    tap("3 minutes · 1 min each")
    tap("Start session")
    tap("18+ and safe to exercise")
    page.get_by_label("Reps").fill("8")
    tap("Log set")
    page.get_by_text("Set 1 · 8 reps × 0 kg").wait_for()
    page.reload()
    tap("Resume session")
    tap("18+ and safe to exercise")
    page.get_by_text("Set 1 · 8 reps × 0 kg").wait_for()
    tap("Start timer")
    page.get_by_text("Pause", exact=True).wait_for()
    tap("Pause")
    page.clock.run_for(65000)
    for step in range(3):
        tap("Start timer")
        page.get_by_text("Pause", exact=True).wait_for()
        page.clock.run_for(62000)
        tap("Next move" if step < 2 else "Finish")
    tap("Easy")
    page.get_by_text("3 min · Easy").wait_for()
    page.reload()
    tap("Progress")
    page.get_by_text("3 min · Easy").wait_for()
    page.get_by_text("Best reps in one set").wait_for()
    tap("Clear history")
    tap("Delete permanently")
    page.get_by_text("Completed sessions will appear here.").wait_for()
    browser.close()
