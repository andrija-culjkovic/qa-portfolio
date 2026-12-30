"""Optional browser checks against two local copies. No checkout or email."""
import os
import unittest
from urllib.parse import urlparse
from playwright.sync_api import expect, sync_playwright


def local(key, default):
    url = os.getenv(key, default).rstrip("/") + "/"
    if urlparse(url).scheme != "http" or urlparse(url).hostname not in {"127.0.0.1", "localhost"}:
        raise ValueError("Use a local HTTP server")
    return url


ATELJE = local("ATELJE_URL", "http://127.0.0.1:8765/")
SHOP = local("SHOP_URL", "http://127.0.0.1:8080/")


class BrowserCase(unittest.TestCase):
    def setUp(self):
        engine = sync_playwright().start()
        self.addCleanup(engine.stop)
        self.browser = engine.chromium.launch()
        self.addCleanup(self.browser.close)
        self.page = self.browser.new_page(viewport={"width": 390, "height": 844})
        self.page.set_default_timeout(6500)

    def visit(self, url):
        response = self.page.goto(url)
        self.assertEqual(response.status, 200)
        self.assertNotIn("Fatal error", self.page.locator("body").inner_text())


class Atelje(BrowserCase):
    def test_menu_keyboard(self):
        self.visit(ATELJE)
        button = self.page.locator(".hamburger")
        button.press("Enter")
        expect(self.page.locator("#mainNavigation")).to_be_visible()
        self.page.keyboard.press("Escape")
        expect(button).to_be_focused()
        expect(button).to_have_attribute("aria-expanded", "false")
        expect(self.page.locator("#mainNavigation")).to_be_hidden()

    def test_contact(self):
        self.visit(ATELJE)
        p = self.page
        p.locator("#name").fill("Ana Test")
        p.locator("#message").fill("Čačak")
        p.locator("#email").fill("ana@")
        p.locator(".submit-btn").click()
        expect(p.locator("#email:invalid")).to_have_count(1)
        expect(p.locator("#formStatus")).to_be_empty()
        p.locator("#email").fill("ana@example.org")
        p.locator(".submit-btn").click()
        expect(p.locator("#formStatus")).to_contain_text("nije poslata")


class Shop(BrowserCase):
    def test_reselect_model(self):
        self.visit(SHOP + "index.php")
        brand = self.page.locator("#brendSelect")
        model = self.page.locator("#modelSelect")
        brand.select_option(label="Nissan")
        model.select_option(label="370Z")
        brand.select_option(label="Toyota")
        expect(model.locator("option", has_text="GT86")).to_have_count(1)
        expect(model).to_have_value("")
        expect(model.locator("option", has_text="370Z")).to_have_count(0)

    def test_empty_limit_and_zero(self):
        self.visit(SHOP + "katalog.php?cena=")
        expect(self.page.locator(".price").first).to_be_visible()
        self.visit(SHOP + "katalog.php?cena=0")
        expect(self.page.locator(".no-results")).to_be_visible()
        expect(self.page.locator(".price")).to_have_count(0)

    def test_cart_isolation_and_total(self):
        p = self.page
        self.visit(SHOP + "katalog.php")
        card = p.locator(".card").first
        price = int(card.locator(".price").inner_text().split()[0])
        with p.expect_response(lambda r: r.url.endswith("/Handlekorpa.php")) as response:
            card.locator(".btn-korpa").click()
        self.assertTrue(response.value.json()["success"])
        self.visit(SHOP + "korpa.php")
        expect(p.locator(".kolicina-kontrola input")).to_have_value("1")
        p.get_by_role("button", name="+", exact=True).click()
        expect(p.locator(".kolicina-kontrola input")).to_have_value("2")
        expect(p.locator(".total-price strong")).to_have_text(f"{2 * price} €")
        other = self.browser.new_page()
        other.goto(SHOP + "korpa.php")
        expect(other.get_by_text("Vaša korpa je prazna")).to_be_visible()
        p.locator(".btn-delete").click()
        expect(p.get_by_text("Vaša korpa je prazna")).to_be_visible()

    def test_stoptech_370z(self):
        self.visit(SHOP + "katalog.php?brend=Nissan&model=370Z")
        cards = self.page.locator(".card", has_text="StopTech")
        expect(cards).to_have_count(1)
        expect(cards.locator(".price")).to_have_text("2600 €")


if __name__ == "__main__":
    unittest.main(verbosity=2)
