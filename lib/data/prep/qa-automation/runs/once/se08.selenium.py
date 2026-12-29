# The flaky flag in Selenium: a fixed sleep fails on the slow seeds; an
# explicit wait for the condition passes on all of them.
import os
import time

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.ui import WebDriverWait

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:3300")

options = webdriver.EdgeOptions()
options.add_argument("--headless=new")
driver = webdriver.Edge(options=options)
try:
    sleep_fails, wait_fails = [], []
    for seed in range(1, 11):
        driver.get(f"{BASE}/products?flaky=1&seed={seed}")
        time.sleep(0.5)  # the mistake: guess a time
        if driver.find_element(By.ID, "count").text != "12 products":
            sleep_fails.append(seed)

        driver.get(f"{BASE}/products?flaky=1&seed={seed}")
        try:
            WebDriverWait(driver, timeout=5).until(EC.text_to_be_present_in_element((By.ID, "count"), "12 products"))
        except Exception:
            wait_fails.append(seed)
    print("fixed sleep, failing seeds:", sleep_fails)
    print("explicit wait, failing seeds:", wait_fails)
    assert wait_fails == []
finally:
    driver.quit()
