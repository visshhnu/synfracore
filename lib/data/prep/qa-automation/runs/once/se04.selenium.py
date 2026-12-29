# Selenium 4 in Python: Selenium Manager finds (or downloads) the right
# driver for the installed browser, so there is no driver path to set.
import os

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:3300")

options = webdriver.EdgeOptions()
options.add_argument("--headless=new")
driver = webdriver.Edge(options=options)
try:
    wait = WebDriverWait(driver, timeout=5)
    driver.get(f"{BASE}/login")
    driver.find_element(By.ID, "email").send_keys("asha.r@example.com")
    driver.find_element(By.ID, "password").send_keys("practice-pass-1")
    driver.find_element(By.CSS_SELECTOR, "button[type=submit]").click()

    wait.until(EC.url_contains("/products"))
    heading = driver.find_element(By.TAG_NAME, "h1").text
    print("browser:", driver.capabilities["browserName"])
    print("landed on:", driver.current_url.replace(BASE, ""), "| heading:", heading)
    assert heading == "Products"
    print("PASS sign in")
finally:
    driver.quit()
