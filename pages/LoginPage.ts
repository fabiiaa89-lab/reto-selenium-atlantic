import { By, until, WebDriver, WebElement } from 'selenium-webdriver';

export class LoginPage {
  private driver: WebDriver;

  private modalContainer = By.xpath(
    "//*[contains(., 'Te damos la bienvenida')][self::div or self::section or @role='dialog']"
  );

  private inputUsuario = By.xpath(
    ".//input[not(@type='password') and not(@type='hidden') and not(@type='checkbox')]"
  );

  private inputPassword = By.xpath(
    ".//input[@type='password']"
  );

  private btnSubmitLogin = By.xpath(
    ".//button[contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚ', 'abcdefghijklmnopqrstuvwxyzáéíóú'), 'iniciar sesión') or contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚ', 'abcdefghijklmnopqrstuvwxyzáéíóú'), 'ingresar')]"
  );

  private btnCerrarPopup = By.xpath(
    "//button[@aria-label='Close' or @aria-label='Cerrar' or contains(@class, 'close') or contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚ', 'abcdefghijklmnopqrstuvwxyzáéíóú'), 'cerrar') or contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚ', 'abcdefghijklmnopqrstuvwxyzáéíóú'), 'aceptar') or contains(translate(normalize-space(.), 'ABCDEFGHIJKLMNOPQRSTUVWXYZÁÉÍÓÚ', 'abcdefghijklmnopqrstuvwxyzáéíóú'), 'entendido')]"
  );

  constructor(driver: WebDriver) {
    this.driver = driver;
  }

  private async dismissMiddlePopup(): Promise<void> {
    try {
      const buttons: WebElement[] = await this.driver.findElements(this.btnCerrarPopup);
      for (const btn of buttons) {
        if (await btn.isDisplayed()) {
          await btn.click();
          await this.driver.sleep(300);
          return;
        }
      }
    } catch {
      // Continúa si no hay pop-up bloqueante
    }
  }

  private async findVisibleElement(
    locator: By,
    root: WebElement | null = null,
    timeout = 15000
  ): Promise<WebElement> {
    const start = Date.now();
    while (Date.now() - start < timeout) {
      const scope = root || this.driver;
      const elements: WebElement[] = await scope.findElements(locator);
      for (const el of elements) {
        try {
          if ((await el.isDisplayed()) && (await el.isEnabled())) {
            return el;
          }
        } catch {
          // Reintenta ante re-render del DOM
        }
      }
      await this.driver.sleep(250);
    }
    throw new Error('No se encontró un elemento visible y habilitado a tiempo.');
  }

  private async setValueWithEvents(el: WebElement, value: string): Promise<void> {
    await this.driver.executeScript("arguments[0].scrollIntoView({block: 'center'});", el);
    await el.click();
    await el.clear();
    await el.sendKeys(value);
    await this.driver.executeScript(
      `
      const input = arguments[0];
      const val = arguments[1];
      const nativeInputValueSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set;
      if (nativeInputValueSetter) {
        nativeInputValueSetter.call(input, val);
      }
      input.dispatchEvent(new Event('input', { bubbles: true }));
      input.dispatchEvent(new Event('change', { bubbles: true }));
      input.dispatchEvent(new Event('blur', { bubbles: true }));
      `,
      el,
      value
    );
  }

  async login(usuario: string, password: string): Promise<void> {
    await this.dismissMiddlePopup();

    let modal: WebElement | null = null;
    try {
      modal = await this.findVisibleElement(this.modalContainer, null, 8000);
    } catch {
      modal = null;
    }

    const userField = await this.findVisibleElement(this.inputUsuario, modal, 12000);
    await this.setValueWithEvents(userField, usuario);

    const passField = await this.findVisibleElement(this.inputPassword, modal, 12000);
    await this.setValueWithEvents(passField, password);

    await this.dismissMiddlePopup();

    const submitBtn = await this.findVisibleElement(this.btnSubmitLogin, modal, 12000);
    try {
      await submitBtn.click();
    } catch {
      await this.driver.executeScript('arguments[0].click();', submitBtn);
    }
  }

  async closeBrowser(): Promise<void> {
    await this.driver.quit();
  }
}
