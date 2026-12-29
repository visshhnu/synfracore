# Selenium: pick from a <select>, then wait for the result explicitly.
import os

from selenium import webdriver
from selenium.webdriver.common.by import By
from selenium.webdriver.support import expected_conditions as EC
from selenium.webdriver.support.select import Select
from selenium.webdriver.support.ui import WebDriverWait

BASE = os.environ.get("BASE_URL", "http://127.0.0.1:3300")

options = webdriver.EdgeOptions()
options.add_argument("--headless=new")
driver = webdriver.Edge(options=options)
try:
    wait = WebDriverWait(driver, timeout=5)
    driver.get(f"{BASE}/products")
    wait.until(EC.text_to_be_present_in_element((By.ID, "count"), "12 products"))

    Select(driver.find_element(By.ID, "category")).select_by_value("home")
    Select(driver.find_element(By.ID, "sort")).select_by_value("price_asc")
    wait.until(EC.text_to_be_present_in_element((By.ID, "count"), "4 products"))

    names = [h.text for h in driver.find_elements(By.CSS_SELECTOR, "#list h2")]
    print("home, cheapest first:", names)
    assert names == ["Cushion Cover", "Water Bottle", "Wall Clock", "Desk Lamp"]
    print("PASS filter and sort")
finally:
    driver.quit()
