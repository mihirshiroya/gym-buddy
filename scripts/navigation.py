"""Exercise signed-in destinations on a small phone viewport."""
import os
from secrets import token_hex
from shutil import which

from playwright.sync_api import sync_playwright

with sync_playwright() as runner:
    browser = runner.chromium.launch(executable_path=which("google-chrome") or which("chromium"))
    page = browser.new_page(viewport={"width": 320, "height": 700})
    page.set_default_timeout(20000)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    url = "http://127.0.0.1:" + os.environ["PORT"]
    handle, password = "nav_" + token_hex(5), token_hex(16)
    response = page.request.post(url + "/v1/auth/register", data={
        "handle": handle, "password": password, "dob": "1990-03-21",
        "consent": dict(version=1, training=True, nutrition=True, health=False, analytics=False),
    })
    assert response.status == 201

    def tap(label):
        page.get_by_text(label, exact=True).first.click()

    def icon(label):
        page.get_by_label(label, exact=True).first.click()

    def tab(label):
        page.get_by_role("tab", name=label, exact=True).click()

    def check(label):
        page.get_by_text(label, exact=True).first.wait_for()
        assert page.evaluate("document.documentElement.scrollWidth <= window.innerWidth + 1"), label

    page.goto(url)
    tap("Already a member? Sign in")
    page.get_by_label("Username").fill(handle)
    page.get_by_label("Password", exact=True).fill(password)
    tap("Sign in")
    check("Start session")
    icon("Calendar")
    check("Your week")
    tab("Today")
    icon("Notifications")
    tap("Sync status")
    check("Retry sync")
    tap("Retry sync")
    check("Server records · 0 workouts · 0 journal entries")
    tab("Workout")
    check("Your session")
    tab("Progress")
    tap("Session history")
    check("Browse workouts")
    icon("Back")
    tap("Weekly review")
    tap("Share a milestone")
    check("Copy summary")
    icon("Profile")
    tap("Health connections")
    check("Choose what to sync")
    icon("Back")
    tap("Explore Plus")
    check("Free plan")
    tap("Check available offers")
    check("No store offers available.")
    tap("Restore purchases")
    check("Restore access")
    tap("Check account access")
    check("No verified subscription yet. Check again after store processing.")
    icon("Profile")
    tap("Help & support")
    tap("Emergency guidance")
    check("Stop exercising now")
    assert not errors, errors
    browser.close()
    print("Small-screen navigation and free account access passed")
