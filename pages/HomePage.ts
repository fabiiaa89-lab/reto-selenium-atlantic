import { Builder, By, until, WebDriver, WebElement } from 'selenium-webdriver';
import chrome from 'selenium-webdriver/chrome';

export class HomePage {
  private driver: WebDriver;
  private url = 'https://www.casinoatlanticcity.com/';

  private btnIniciarSesion = By.xpath(
    "//*[self::button or self::a or @role='button'][contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚ', 'abcdefghijklmnopqrstuvwxyzáéíóú'), 'iniciar sesión') or contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚ', 'abcdefghijklmnopqrstuvwxyzáéíóú'), 'ingresar')]"
  );

  constructor(driver?: WebDriver) {
    if (driver) {
      this.driver = driver;
    } else {
      const options = new chrome.Options();
      options.addArguments('--start-maximized');
      options.addArguments('--disable-notifications');
      options.setUserPreferences({
        'profile.default_content_setting_values.notifications': 2,
        'profile.default_content_setting_values.geolocation': 2,
      });
      this.driver = new Builder().forBrowser('chrome').setChromeOptions(options).build();
    }
  }

  async open(): Promise<void> {
    await this.driver.get(this.url);
    await this.dismissPopupsIfPresent();
  }

  async dismissPopupsIfPresent(): Promise<void> {
    const candidates: By[] = [
      By.xpath("//button[contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚ', 'abcdefghijklmnopqrstuvwxyzáéíóú'), 'aceptar')]"),
      By.xpath("//button[contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚ', 'abcdefghijklmnopqrstuvwxyzáéíóú'), 'entendido')]"),
      By.xpath("//button[@aria-label='Close' or @aria-label='Cerrar' or contains(@class, 'close')]"),
    ];

    for (const locator of candidates) {
      try {
        const els: WebElement[] = await this.driver.findElements(locator);
        for (const el of els) {
          if (await el.isDisplayed()) {
            await el.click();
            await this.driver.sleep(400);
            break;
          }
        }
      } catch {
        // Ignora overlays ausentes o ya cerrados
      }
    }
  }

  async clickIniciarSesionHeader(): Promise<void> {
    const btn = await this.driver.wait(
      until.elementLocated(this.btnIniciarSesion),
      20000
    );
    await this.driver.wait(until.elementIsVisible(btn), 10000);
    await this.driver.executeScript("arguments[0].scrollIntoView({block: 'center'});", btn);
    await this.driver.sleep(300);
    await btn.click();
  }

  getDriver(): WebDriver {
    return this.driver;
  }
}
